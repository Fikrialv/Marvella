import {test,expect} from '@playwright/test';
test('pantry intake persists and recipes appear',async({page})=>{
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Marvella Pantry'})).toBeVisible();
 await page.getByLabel('Ingredients separated by commas').fill('carrot, potato, onion');
 await page.getByRole('button',{name:'Review ingredients'}).click();
 await page.getByRole('button',{name:/confirm/i}).click();
 await expect(page.getByRole('heading',{name:'Carrot and potato soup'})).toBeVisible();
 await page.reload();
 await expect(page.getByRole('heading',{name:'Carrot and potato soup'})).toBeVisible();
});
test('mobile viewport and manifest',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Marvella Pantry'})).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
 const manifest=await page.request.get('/manifest.webmanifest');
 expect(manifest.ok()).toBeTruthy();
 expect((await manifest.json()).icons.length).toBeGreaterThan(0);
});
