import { test, expect, Locator } from '@playwright/test';

test('Basic verify how to handle multiple elements ', async ({ page }) => {

    await page.goto("https://app.thetestingacademy.com/playwright/multiple_element_filter");

    const rightPanelLinks: string[] = await page.locator('a.list-group-item').allInnerTexts();
    console.log(rightPanelLinks.length); 
    
    for(const link of rightPanelLinks){
        console.log(link);
    }

    for(const linkText of rightPanelLinks){
        if( linkText === "Forgotten Password"){
             await page.getByText(linkText).first().click();
        }
    }


    const rightPanelLinks_all =  await page.locator("a.list-group-item").all();
    for(const link of rightPanelLinks_all){
        console.log( await link.getAttribute('href'));
    }



});