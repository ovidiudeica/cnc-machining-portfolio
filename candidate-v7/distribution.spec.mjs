import {test,expect} from '@playwright/test';
import {createServer} from 'node:http';
import {readFile,rm} from 'node:fs/promises';
import {join,extname} from 'node:path';
import {rehearseDistribution,distributionPaths} from './tools/distribution-rehearsal.mjs';
const allowed=new Set(distributionPaths);
const mime={'.html':'text/html','.mjs':'text/javascript','.js':'text/javascript','.json':'application/json','.css':'text/css'};
for(const lang of ['en','ro'])test('UPM48 isolated distribution smoke '+lang,async({page,request})=>{
 const {root,publicationAuthorized}=await rehearseDistribution();
 const server=createServer(async(req,res)=>{
  try{const p=new URL(req.url,'http://localhost').pathname.slice(1);
   if(!allowed.has(p)){res.writeHead(404);res.end();return;}
   const bytes=await readFile(join(root,p));res.writeHead(200,{'Content-Type':mime[extname(p)]||'application/octet-stream'});res.end(bytes);
  }catch{res.writeHead(500);res.end();}
 });
 try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  const origin='http://127.0.0.1:'+server.address().port;
  const errors=[],failures=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>failures.push(r.url()));
  page.on('response',r=>{if(r.status()>=400)failures.push(r.url());});
  await page.route('**/*',r=>{if(new URL(r.request().url()).origin!==origin){external.push(r.request().url());return r.abort();}return r.continue();});
  expect(publicationAuthorized).toBe(false);
  await page.goto(origin+'/index.html?lang='+lang);
  for(const view of ['home','about','training','library']){
   await page.locator('nav a[href*="view='+view+'&"]').click();
   await expect(page.locator('nav a[aria-current=page]')).toHaveAttribute('href',new RegExp('view='+view));
   await expect(page.locator('html')).toHaveAttribute('lang',lang);
   await expect(page.locator('main h1')).toBeVisible();
   if(view==='home')await expect(page.locator('.card')).toHaveCount(3);
   if(view==='about'){for(const id of ['dashboard','assessments','revision','skills','courses','portfolio'])await page.locator('[data-record='+id+']').click();await expect(page.locator('.about-preview-toggle,#synthetic-learning-preview')).toHaveCount(0);}
   await page.waitForLoadState('networkidle');
   expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
  }
  for(const p of ['assets/data/synthetic-learning-view.mjs','assets/data/synthetic-learning-preview.mjs','assets/data/synthetic-six-sections.mjs','assets/v7-search/synthetic-graph.mjs','assets/v7-search/synthetic-index.mjs','assets/v7-training/synthetic-review-view.mjs','shell.spec.mjs','tools/distribution-rehearsal.mjs'])expect((await request.get(origin+'/'+p)).status()).toBe(404);
  expect(errors).toEqual([]);expect(failures).toEqual([]);expect(external).toEqual([]);
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));await rm(root,{recursive:true,force:true});}
});
