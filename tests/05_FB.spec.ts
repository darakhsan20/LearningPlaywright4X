import {test,expect} from '@playwright/test'

test("Verify The Testing Academy Works", async ({page}) => {
    await page.goto ("https://facebook.com")
})
