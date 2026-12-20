import {test,expect} from '@playwright/test';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
const axe=require.resolve('axe-core/axe.min.js');
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8000';
const routes=[
 ['home','index.html','.cards .training-grid'],['dashboard','dashboard.html','#dashboard .metrics'],
 ['explorer','training.html','.training-explorer'],['lesson','training.html?stage=STAGE-01&module=intro&lesson=intro-03','.lesson-view-controls'],
 ['glossary','glossary.html','.section-record']
];
test('automated accessibility audit of public learning flow',async({page},info)=>{
 test.setTimeout(180000);const evidence=[];
 async function audit(label){
  await page.addScriptTag({path:axe});
  const report=await page.evaluate(async()=>await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
  const row={label,violations:report.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,helpUrl:v.helpUrl,nodes:v.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary}))})),incomplete:report.incomplete.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length}))};
  evidence.push(row);console.log('AXE_RESULT '+JSON.stringify({label,violations:row.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.length})),incomplete:row.incomplete.length}));
 }
 for(const [name,url,ready] of routes){
  await page.setViewportSize({width:390,height:844});await page.goto(base+'/'+url);await expect(page.locator(ready).first()).toBeVisible();
  for(const lang of ['en','ro']){await page.locator('#'+lang).click();await expect(page.locator('html')).toHaveAttribute('lang',lang);await audit(name+'-390-'+lang)}
 }
 await page.setViewportSize({width:1440,height:900});await page.goto(base+'/index.html');await expect(page.locator('.cards .training-grid')).toBeVisible();await page.locator('#en').click();await page.locator('#menu-toggle').click();await expect(page.locator('#navigation-drawer')).toBeVisible();await audit('navigation-dialog-1440-en');
 await info.attach('axe-evidence',{body:JSON.stringify(evidence,null,2),contentType:'application/json'});
 const blockers=evidence.flatMap(r=>r.violations.filter(v=>['critical','serious'].includes(v.impact)).map(v=>({state:r.label,id:v.id,nodes:v.nodes.length})));
 expect(blockers,'Serious/critical automated accessibility findings require remediation').toEqual([]);
});
