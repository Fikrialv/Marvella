import {test,expect} from '@playwright/test';
test('pantry intake persists and recipes appear',async({page})=>{
 await page.route('**/rest/v1/ingredients?**',route=>route.abort());
 await page.goto('/');
 await expect(page.getByRole('heading',{name:'Marvella Pantry'})).toBeVisible();
 await page.getByRole('button',{name:'+ Add',exact:true}).click();
 await expect(page.locator('datalist option').first()).toBeAttached();
 await page.getByLabel('Ingredients separated by commas').fill('carrot, potato, onion');
 await page.getByRole('button',{name:'Review ingredients'}).click();
 await page.getByRole('button',{name:/confirm/i}).click();
 await page.getByRole('button',{name:'Recipes',exact:true}).click();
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

test('offline shell survives reload',async({page,context})=>{await page.goto('/');await page.evaluate(()=>navigator.serviceWorker.ready);await page.reload();await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true);await context.setOffline(true);await page.reload();await expect(page.getByRole('heading',{name:'Marvella Pantry'})).toBeVisible();});
