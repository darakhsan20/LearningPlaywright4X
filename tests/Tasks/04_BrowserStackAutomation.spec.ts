import {Page, expect, test} from '@playwright/test'

test("Verify the browserstack order summary", async ({page}) =>{
 await page.goto("https://bstackdemo.com/signin");
 await page.locator('//div[text() = "Select Username"]').click();
 await page.getByText("demouser", {exact: true}).click();
 await page.locator('//div[text() = "Select Password"]').click();
 await page.getByText("testingisfun99", {exact: true}).click();
 await page.getByRole('button', {name: 'Log In'}).click();
 await page.locator('[id="1"]').getByText('Add to cart').click();
 await page.getByText('Checkout', {exact:true}).click();
 await page.getByRole('textbox', {name:'First Name'}).fill('Darakhsan');
 await page.locator('#lastNameInput').fill('Tazeen');
 await page.locator('#addressLine1Input').fill('Bhubaneswar');
 await page.locator('#provinceInput').fill('Odisha');
 await page.locator('#postCodeInput').fill('755010');
 await page.getByRole('button', {name: 'Submit'}).click();
 await page.getByText('Your Order has been successfully placed.', {exact: true}).isVisible();
 await page.pause();
})