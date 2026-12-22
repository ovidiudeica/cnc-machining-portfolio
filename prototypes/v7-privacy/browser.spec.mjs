import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
test('synthetic backup export import and no network after load',async({page},info)=>{
const requests=[];await page.goto('http://127.0.0.1:8765/prototypes/v7-privacy/browser.html');await page.waitForLoadState('networkidle');page.on('request',r=>requests.push(r.url()));
const pass='synthetic browser passphrase';await page.locator('#pass').fill(pass);
const download=page.waitForEvent('download');await page.locator('#export').click();const d=await download;const file=info.outputPath('synthetic-backup.json');await d.saveAs(file);await expect(page.locator('#status')).toHaveText('Exported');expect(await fs.readFile(file,'utf8')).not.toContain('synthetic-only');
await page.locator('#file').setInputFiles(file);await page.locator('#pass').fill(pass);await page.locator('#recover').click();await expect(page.locator('#status')).toHaveText('Recovered');
await page.locator('#file').setInputFiles(file);await page.locator('#pass').fill('wrong synthetic passphrase');await page.locator('#recover').click();await expect(page.locator('#status')).toHaveText('Rejected');
await page.locator('#lock').click();await expect(page.locator('#status')).toHaveText('Locked');expect(await page.locator('#pass').inputValue()).toBe('');expect(await page.evaluate(()=>[localStorage.length,sessionStorage.length])).toEqual([0,0]);expect(requests.filter(x=>!x.startsWith('blob:'))).toEqual([]);
});
