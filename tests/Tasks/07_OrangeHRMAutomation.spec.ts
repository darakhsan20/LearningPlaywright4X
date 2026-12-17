import {test,Page,expect,Locator} from "@playwright/test"

test("Automate orangeHRM" , async ({page}) => {
    await page.goto("https://opensource-demo.orangehrmlive.com/web/index.php/auth/login");
    await page.getByPlaceholder ('Username').fill ('Admin');
    await page.getByPlaceholder ('Password').fill ('admin123');
    await page.getByRole('button', {name: 'Login'}).click();
    await page.getByText('PIM').click();
    await page.getByRole('button', {name: ' Add '}).click();
    await page.getByRole('textbox', {name: 'First Name'}).fill('dt');
    await page.getByRole('textbox', {name: 'Last Name'}).fill('Tazeen123');
    await page.getByRole('button', {name:' Save '}).click();

    await page.getByText('PIM').first().click();
    await page.getByPlaceholder('Type for hints...').nth(0).fill('dt Tazeen123');
    await page.getByRole('button', {name: ' Search '}).click();

    const allRows = await page.locator('.oxd-table-row').filter({hasText: 'dt Tazeen123'});
    await console.log ('1');
    await allRows.locator(".oxd-checkbox-input").first().check();
    await console.log('2');
   // await page.getByRole('button', {name: ' Delete Selected '}).click();


    await page.pause();

})