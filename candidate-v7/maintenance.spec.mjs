import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const origin='http://127.0.0.1:8766';
for(const lang of ['en','ro'])test('CIM candidate navigation and local links '+lang,async({page,request})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const view of ['home','about','training','library']){
  await page.goto(origin+'/index.html?view='+view+'&lang='+lang);
  await expect(page.locator('nav a[aria-current=page]')).toBeVisible();
  const links=await page.locator('nav a[href]').evaluateAll(nodes=>nodes.map(n=>n.href));
  expect(links.length).toBeGreaterThan(0);
  for(const href of links){expect(new URL(href).origin).toBe(origin);expect((await request.get(href)).ok()).toBeTruthy();}
  const localLinks=await page.locator('a[href]').evaluateAll(nodes=>[...new Set(nodes.map(n=>n.href).filter(h=>h.startsWith(location.origin+'/')))]);
  for(const href of localLinks){const url=new URL(href);expect((await request.get(url.href)).ok(),url.pathname).toBeTruthy();}
  console.log('CIM LINKS '+JSON.stringify({view,lang,count:localLinks.length}));
  expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
 }
 expect(errors).toEqual([]);
});
for(const lang of ['en','ro'])test('CIM candidate accessibility inventory '+lang,async({page})=>{
 for(const view of ['home','about','training','library']){
 await page.goto(origin+'/index.html?view='+view+'&lang='+lang);
 await expect(page.locator('nav a[aria-current=page]')).toBeVisible();
 // Serve the pinned test dependency via a test-only same-origin intercepted URL.
 const axeUrl=origin+'/__qa_axe.js';
 await page.unroute(axeUrl);
 await page.route(axeUrl,route=>route.fulfill({contentType:'application/javascript',body:readFileSync(require.resolve('axe-core/axe.min.js'))}));
 await page.addScriptTag({url:axeUrl});
 const result=await page.evaluate(async()=>{const r=await window.axe.run();return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,count:v.nodes.length,targets:v.nodes.map(n=>n.target)})),passes:r.passes.length};});
 console.log('CIM AXE '+JSON.stringify({view,lang,browser:page.context().browser()?.browserType().name(),...result}));expect(result.passes).toBeGreaterThan(0);expect(result.violations).toEqual([]);
 expect(await page.locator('html').getAttribute('lang')).toBe(lang);
 }
});
