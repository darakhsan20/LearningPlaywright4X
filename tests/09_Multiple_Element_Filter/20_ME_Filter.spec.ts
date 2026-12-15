import { test, expect, Locator } from '@playwright/test';

test('Basic verify how to handle multiple elements ', async ({ page }) => {

    await page.goto("https://app.thetestingacademy.com/playwright/multiple_element_filter");

    const links = page.locator('a.list-group-item');
    const fg =  links.filter({ hasText : "Forgotten Password"});
    fg.click();
    console.log(fg.getAttribute("href"));
    
    
    const orderHistory = links.filter({ hasText: 'Order History' });

    
    
    await page.pause();






});