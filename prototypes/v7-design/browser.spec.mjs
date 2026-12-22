import {test,expect} from '@playwright/test';
for(const width of [320,390,768,1440])for(const ro of [false,true])test('grid '+width+' '+(ro?'RO':'EN'),async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('http://127.0.0.1:8765/prototypes/v7-design/index.html');if(ro)await page.locator('#language').click();await expect(page.locator('.grid')).toHaveCount(8);
 await expect.poll(()=>page.locator('.grid').evaluateAll(gs=>gs.every(g=>{const cards=[...g.children],cols=getComputedStyle(g).gridTemplateColumns.split(' ').length,rects=cards.map(c=>c.getBoundingClientRect());return cards.length%cols===0&&rects.every(r=>Math.abs(r.width-rects[0].width)<1&&Math.abs(r.height-rects[0].height)<1)&&g.scrollWidth<=g.clientWidth+1;}))).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await expect(page.locator('html')).toHaveAttribute('lang',ro?'ro':'en');
 await expect(page.locator('[data-family="Navigation Card"] .card')).toHaveCount(12);
 await expect(page.locator('[data-family="Navigation Card"] .card-status')).toHaveCount(0);
 await expect(page.locator('.card p')).toHaveCount(0);
});
test('keyboard focus and language control',async({page})=>{await page.goto('http://127.0.0.1:8765/prototypes/v7-design/index.html');await page.keyboard.press('Tab');await expect(page.locator('#language')).toBeFocused();await page.keyboard.press('Enter');await expect(page.locator('html')).toHaveAttribute('lang','ro');await page.keyboard.press('Tab');await expect(page.locator('a.card').first()).toBeFocused();});
