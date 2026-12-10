import {test, expect, Locator} from '@playwright/test'

test('verify make appointment', async ({page}) => {
await page.goto ("https://katalon-demo-cura.herokuapp.com/")
await page.locator('//a[@id="btn-make-appointment"]').click();
await page.locator('//input[@id="txt-username"]').fill ('John Doe');
await page.locator('//input[@id="txt-password"]').fill ('ThisIsNotAPassword');
await page.locator('//button[@id="btn-login"]').click();
let appointmentPage = await page.locator ('//h2[text ()="Make Appointment"]')
await expect (appointmentPage).toBeVisible();
await expect (appointmentPage).toHaveText('Make Appointment');
});