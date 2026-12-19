import {test,expect} from '@playwright/test';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8000';
for(const viewport of [{width:1920,height:1080},{width:390,height:844}]){
 test('Lesson 03 '+viewport.width,async({browser},info)=>{
 const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03',{waitUntil:'networkidle'});
 expect(response.status()).toBe(200);
 for(const lang of ['en','ro']){
 await page.evaluate(l=>{sessionStorage.setItem('portfolio-language',l)},lang);
 await page.reload({waitUntil:'networkidle'});
 await expect(page.locator('html')).toHaveAttribute('lang',lang);
 const panels=page.locator('.simulation-panel');await expect(panels).toHaveCount(7);
 for(let i=0;i<7;i++){
 const p=panels.nth(i);await p.scrollIntoViewIfNeeded();await expect(p.locator('svg').first()).toBeVisible();
 const sliders=p.locator('input[type=range]');
 expect(await sliders.count()).toBeGreaterThan(0);
 for(const s of await sliders.all()){
 const before=await p.locator('svg').first().innerHTML();
 await s.evaluate(e=>{e.value=e.value===e.max?e.min:e.max;e.dispatchEvent(new Event('input',{bubbles:true}))});
 expect(await p.locator('svg').first().innerHTML()).not.toBe(before);
 }
 for(const s of await p.locator('select').all()){
 const n=await s.locator('option').count();
 for(let j=0;j<n;j++)await s.selectOption({index:j});
 }
 await p.getByRole('button',{name:/^(Reset|Resetează)$/}).click();
 await p.screenshot({path:info.outputPath(lang+'-sim-'+i+'.png')});
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 await page.screenshot({path:info.outputPath(lang+'-page.png'),fullPage:true});
 }
 expect(errors).toEqual([]);await page.close();
 });
}
