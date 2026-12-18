/**
 * Agent factory — turns a prompt plus a JSON Schema into a callable agent.
 *
 * Adding an agent is a config object, not a new file of HTTP code:
 *
 *   const agent = createAgent({
 *       name: 'my-agent',
 *       system: 'You are ...',
 *       schema: mySchema,
 *       buildPrompt: (input) => `...`,
 *   });
 *   const result = await agent.run(input);
 *   if (result.available) use(result.data);
 *
 * Two guarantees callers depend on:
 *   - `data` is schema-valid or `available` is false. There is no third state.
 *   - Nothing throws for a missing key, so a test suite runs unchanged without one.
 */

import { LLMClient, LLMError } from './LLMClient';

type JsonSchema = Record<string, unknown>;

function validateSchema(value: unknown, schema: JsonSchema, path = '$'): string[] {
    const errors: string[] = [];
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    const matchesType = (type: unknown): boolean => {
        switch (type) {
            case 'object': return value !== null && typeof value === 'object' && !Array.isArray(value);
            case 'array': return Array.isArray(value);
            case 'string': return typeof value === 'string';
            case 'number': return typeof value === 'number' && Number.isFinite(value);
            case 'integer': return typeof value === 'number' && Number.isInteger(value);
            case 'boolean': return typeof value === 'boolean';
            case 'null': return value === null;
            default: return true;
        }
    };

    if (types[0] !== undefined && !types.some(matchesType)) return [`${path} has an invalid type`];
    if (Array.isArray(schema.enum) && !schema.enum.some(item => Object.is(item, value))) {
        errors.push(`${path} is not an allowed value`);
    }
    if ('const' in schema && !Object.is(schema.const, value)) errors.push(`${path} does not match the required value`);

    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
        const object = value as Record<string, unknown>;
        const properties = (schema.properties ?? {}) as Record<string, JsonSchema>;
        for (const key of (schema.required as string[] | undefined) ?? []) {
            if (!(key in object)) errors.push(`${path}.${key} is required`);
        }
        for (const [key, item] of Object.entries(object)) {
            if (key in properties) errors.push(...validateSchema(item, properties[key], `${path}.${key}`));
            else if (schema.additionalProperties === false) errors.push(`${path}.${key} is not allowed`);
            else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
                errors.push(...validateSchema(item, schema.additionalProperties as JsonSchema, `${path}.${key}`));
            }
        }
    }
    if (Array.isArray(value)) {
        if (typeof schema.minItems === 'number' && value.length < schema.minItems) errors.push(`${path} has too few items`);
        if (typeof schema.maxItems === 'number' && value.length > schema.maxItems) errors.push(`${path} has too many items`);
        if (schema.items && typeof schema.items === 'object') {
            value.forEach((item, index) => errors.push(...validateSchema(item, schema.items as JsonSchema, `${path}[${index}]`)));
        }
    }
    if (typeof value === 'string') {
        if (typeof schema.minLength === 'number' && value.length < schema.minLength) errors.push(`${path} is too short`);
        if (typeof schema.maxLength === 'number' && value.length > schema.maxLength) errors.push(`${path} is too long`);
        if (typeof schema.pattern === 'string' && !new RegExp(schema.pattern).test(value)) errors.push(`${path} does not match the required pattern`);
    }
    if (typeof value === 'number') {
        if (typeof schema.minimum === 'number' && value < schema.minimum) errors.push(`${path} is below the minimum`);
        if (typeof schema.maximum === 'number' && value > schema.maximum) errors.push(`${path} is above the maximum`);
    }

    for (const keyword of ['allOf', 'anyOf', 'oneOf'] as const) {
        const alternatives = schema[keyword] as JsonSchema[] | undefined;
        if (!alternatives) continue;
        const results = alternatives.map(alternative => validateSchema(value, alternative, path));
        const validCount = results.filter(result => result.length === 0).length;
        if (keyword === 'allOf') errors.push(...results.flat());
        else if ((keyword === 'anyOf' && validCount === 0) || (keyword === 'oneOf' && validCount !== 1)) {
            errors.push(`${path} does not satisfy ${keyword}`);
        }
    }
    return errors;
}

interface AgentSpec<TInput> {
    name: string;
    system: string;
    /** JSON Schema the model output must satisfy. */
    schema: object;
    buildPrompt: (input: TInput) => string;
    maxTokens?: number;
    temperature?: number;
    timeoutMs?: number;
}

export type AgentResult<TOutput> =
    | { available: true; data: TOutput; provider: string; latencyMs: number }
    | { available: false; reason: string };

export interface Agent<TInput, TOutput> {
    run(input: TInput): Promise<AgentResult<TOutput>>;
}

/**
 * Pull a JSON object out of a model response. Models wrap JSON in prose or
 * ```json fences often enough that trusting a bare JSON.parse is a bug.
 */
function extractJson(text: string): unknown {
    const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
    const candidate = (fenced ? fenced[1] : text).trim();
    const start = candidate.search(/[[{]/);
    if (start === -1) throw new Error('no JSON found in response');
    const end = Math.max(candidate.lastIndexOf(']'), candidate.lastIndexOf('}'));
    return JSON.parse(candidate.slice(start, end + 1));
}

export function createAgent<TInput, TOutput>(
    spec: AgentSpec<TInput>,
    client: LLMClient = new LLMClient(),
): Agent<TInput, TOutput> {
    return {
        async run(input: TInput): Promise<AgentResult<TOutput>> {
            if (!client.isAvailable) {
                // The normal path in CI. Not an error.
                return { available: false, reason: 'no API key configured' };
            }

            let prompt = spec.buildPrompt(input);

            // Two attempts: the retry feeds the validation error back so the
            // model can correct its own output. A third attempt rarely helps.
            for (let attempt = 1; attempt <= 2; attempt++) {
                try {
                    const completion = await client.complete({
                        system: spec.system,
                        user: prompt,
                        maxTokens: spec.maxTokens,
                        temperature: spec.temperature,
                        timeoutMs: spec.timeoutMs,
                    });

                    const parsed = extractJson(completion.text);
                    const errors = validateSchema(parsed, spec.schema as JsonSchema);
                    if (errors.length === 0) {
                        return {
                            available: true,
                            data: parsed as TOutput,
                            provider: `${completion.provider}/${completion.model}`,
                            latencyMs: completion.latencyMs,
                        };
                    }

                    console.warn(`[${spec.name}] attempt ${attempt} failed schema: ${errors.join('; ')}`);
                    if (attempt === 2) {
                        return { available: false, reason: `output failed schema: ${errors.join('; ')}` };
                    }
                    prompt =
                        `${prompt}\n\nYour previous reply did not match the required schema:\n` +
                        `${errors.map((e) => `- ${e}`).join('\n')}\n` +
                        `Reply again with JSON only, matching the schema exactly.`;
                } catch (error) {
                    const reason = error instanceof LLMError ? error.message : (error as Error).message;
                    console.warn(`[${spec.name}] attempt ${attempt} failed: ${reason}`);
                    if (attempt === 2) return { available: false, reason };
                }
            }

            return { available: false, reason: 'exhausted retries' };
        },
    };
}