import {test, Locator, expect} from '@playwright/test'

test('verify student login page', async ({page}) => {
    await page. goto("https://app.thetestingacademy.com/playwright/multiple_element_filter");
    await page.locator('input[id="email"]').fill("darakhsan.tazeen@gmail.com");
    await page.locator('input[id="password"]').fill("Tazeen@345");
    await page.locator('button[data-testid="login-button"]').click();
})