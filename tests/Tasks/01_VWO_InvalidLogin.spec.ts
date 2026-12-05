import {expect, Locator, test} from '@playwright/test'

test('verif the wingyfy error message', async({page}) =>{
    await page.goto("https://wingify.com/free-trial/");
    let userInput: Locator = page.locator('#free-trial-step1-email');
    await userInput.fill("tazeen@gmail.com");
    let userCheck1: Locator = page.locator('#free-trial-step1-gdpr-consent-checkboxcu-marketing-consent-checkbox');
    await userCheck1.check();
     let userCheck2: Locator = page.locator('#free-trial-step1-gdpr-consent-checkboxcu-gdpr-consent-checkbox');
    await userCheck2.check();
    let createAccountButton : Locator = page.locator('button[data-qa="page-su-submit"]').filter({ hasText: 'Create a Free Trial Account' });
    await createAccountButton.click();
    let errorMessage: Locator = page.locator("form[id='free-trial-step1'] div[class*='invalid-reason']");
    let actualMessage = await errorMessage.innerText();
    expect (actualMessage).toContain("gmail.com doesn't look like a business domain. Please use your business email.")
})