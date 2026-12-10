import {Page,test,expect} from '@playwright/test';

test("verify the salesforce login page", async({page}) =>
{
    await page.goto("https://login.salesforce.com/?login=1");
    await page.getByRole('textbox', {name: 'username'}).fill("tazeen@gmail.com");
    await page.getByRole('button', {name: 'Log In'}).click();
    await page.getByRole('textbox', {name: 'password'}).fill("Tazeen123");
    await page.getByRole('button', {name:'Log In'}).click();
    await page.pause();


});