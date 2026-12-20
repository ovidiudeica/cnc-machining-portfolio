import {test,expect} from '@playwright/test';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8000';
const lesson=base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03';
for(const width of [390,1440]){
 test('cross-browser bilingual navigation and study state '+width,async({page})=>{
  await page.setViewportSize({width,height:900});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/index.html');
  await expect(page.locator('.cards .training-grid')).toBeVisible();
  await page.locator('#menu-toggle').click();
  await expect(page.locator('#navigation-drawer')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#navigation-drawer')).toBeHidden();
  await expect(page.locator('#menu-toggle')).toBeFocused();
  await page.goto(base+'/training.html');
  await expect(page.locator('.training-explorer')).toBeVisible();
  await expect(page.locator('.explorer-next a')).toHaveAttribute('href',/lesson=intro-04$/);
  await page.goto(lesson);
  await expect(page.locator('h1')).toHaveText('Machine types and axes');
  await page.getByRole('button',{name:'Full reading',exact:true}).click();
  const notes=page.getByRole('textbox',{name:'Personal notes'});await notes.fill('Cross-browser private note');
  await page.locator('#ro').click();await expect(page.locator('h1')).toHaveText('Tipuri de mașini și axe');
  await expect(page.getByRole('textbox',{name:'Notițe personale'})).toHaveValue('Cross-browser private note');
  await page.reload();await expect(page.getByRole('textbox',{name:'Notițe personale'})).toHaveValue('Cross-browser private note');
  await page.locator('#en').click();await expect(notes).toHaveValue('Cross-browser private note');
  await page.getByRole('button',{name:'Compact',exact:true}).click();
  await expect(page.locator('.lesson-disclosure').first()).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  expect(errors).toEqual([]);
 });
}
test('cross-browser backup and public search',async({page})=>{
 await page.goto(lesson);await expect(page.locator('h1')).toHaveText('Machine types and axes');
 await page.getByRole('button',{name:'Full reading',exact:true}).click();
 const notes=page.getByRole('textbox',{name:'Personal notes'});
 await notes.fill('Backup round trip');
 const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export study data'}).click();const file=await download;
 await notes.fill('Changed');await page.locator('.study-backup input[type=file]').setInputFiles(await file.path());
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Restore selected backup'}).click();
 await expect(notes).toHaveValue('Backup round trip');
 await page.goto(base+'/index.html');await page.locator('[data-global-search]').filter({visible:true}).first().click();
 const dialog=page.locator('dialog[open]');await expect(dialog).toBeVisible();
 await dialog.locator('input[type=search]').fill('Process planning');
 await expect(dialog.locator('.global-search-result-title').first()).toHaveText('Process planning');
 await page.keyboard.press('Escape');await expect(dialog).toBeHidden();
});
