import { Page, expect, test } from "@playwright/test";

test("Locate the element in a webtable", async ({ page }) => {
  await page.goto("https://app.thetestingacademy.com/playwright/webtable");
  await page
    .locator("table tr")
    .filter({ hasText: "Kabir Khan" })
    .locator("//td[1]/input")
    .check();

  await page.pause();
});
