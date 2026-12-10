import { expect, Locator, test } from "@playwright/test";

test("verif the wingyfy error message", async ({ page }) => {
  await page.goto("https://wingify.com/free-trial/");
  let userInput: Locator = page.locator("#free-trial-step1-email");
  await userInput.fill("tazeen@gmail.com");
  let userCheck1: Locator = page.getByRole("checkbox", {
    name: "Yes, I agree to receive",
  });
  await userCheck1.check();
  let userCheck2: Locator = page.getByRole("checkbox", {
    name: "I agree to Wingify's Privacy",
  });
  await userCheck2.check();
  let createAccountButton: Locator = page.getByRole("button", {
    name: "Create a Free Trial Account",
  });
  await createAccountButton.click();
  let errorMessage: Locator = page.getByText("gmail.com doesn't look like a");
  let actualMessage = await errorMessage.innerText();
  expect(actualMessage).toContain(
    "gmail.com doesn't look like a business domain. Please use your business email.",
  );
  await page.pause();
});
