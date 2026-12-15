import { Page, expect, test,Locator } from "@playwright/test";

test("Locate the element in a webtable", async ({ page }) => {
await page.goto("https://app.thetestingacademy.com/playwright/tables/webtable");
await page.getByRole('button', {name: '2'}).click();
const lucaRow = await page.locator("table tr").filter({ hasText: "Luca Greco " })
const empRole = await lucaRow.locator('td').nth(2).innerText();
console.log (`Employee Role is - ${empRole}`);
const empMail = await lucaRow.locator('td').nth(3).innerText();
console.log (`Employee mail id is - ${empMail}`);
await expect (lucaRow.locator('td').nth(2)).toHaveText('SDET');
await expect (lucaRow.locator('td').nth(3)).toHaveText('luca@tta.dev');

  await page.pause();
});
