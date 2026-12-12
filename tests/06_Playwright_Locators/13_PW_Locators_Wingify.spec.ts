import {test, expect} from '@playwright/test';

test("Verfiy the error message in the wingify login ", async({ page})=>{


    await page.goto("https://app.wingify.com/#/login");
    let username = page.getByRole('textbox', { name: 'Email address' });
    let password = page.getByRole('textbox', { name: 'Password' });

    await username.fill("admin@vwo.com");
    await password.fill("123");

    await page.getByRole('button', { name: 'Sign in', exact: true })


    // await page.pause();



});