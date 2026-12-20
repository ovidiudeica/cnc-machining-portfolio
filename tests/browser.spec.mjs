import {test,expect} from '@playwright/test';
const base=process.env.TEST_BASE_URL||'http://127.0.0.1:8000';
// Existing feature regressions exercise Full reading explicitly; Compact has its own fresh-session coverage.
async function openFull(page){await page.getByRole('button',{name:/^(Full reading|Lectură integrală)$/}).click();}

for(const viewport of [{width:1920,height:1080},{width:390,height:844}]){
 test('Lesson 03 '+viewport.width,async({browser},info)=>{
 const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const response=await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03',{waitUntil:'networkidle'});await openFull(page);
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
 if(await s.isDisabled())continue;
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

for(const viewport of [{width:1920,height:1080},{width:390,height:844}]){
 test('Adaptive lessons '+viewport.width,async({browser},info)=>{
 test.setTimeout(120000);
 const page=await browser.newPage({viewport,isMobile:viewport.width<500,hasTouch:viewport.width<500});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 for(const id of ['intro-intro','intro-02','intro-03']){
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson='+id);await openFull(page);
 for(const lang of ['en','ro']){
 await page.evaluate(l=>sessionStorage.setItem('portfolio-language',l),lang);await page.reload();
 await expect(page.locator('html')).toHaveAttribute('lang',lang);
 const panels=page.locator('.adaptive-tool');await expect(panels).toHaveCount(id==='intro-intro'?4:5);
 const map=panels.nth(0);await map.getByRole('button',{name:/^(Add link|Adaugă legătură)$/}).click();
 const fields=map.locator('fieldset').last().locator('input');await fields.nth(0).fill('CNC');await fields.nth(1).fill('includes');await fields.nth(2).fill('Milling');
 await expect(map.locator('.concept-link').last()).toContainText('Milling');
 await page.reload();await expect(map.locator('.concept-link').last()).toContainText('Milling');
 await map.getByRole('button',{name:/^(Remove link|Elimină legătura)$/}).last().click();
 const flash=panels.nth(1);await flash.getByRole('button',{name:/^(Reveal|Arată)$/}).click();await flash.getByRole('button',{name:/^(Next|Următorul)$/}).click();
 const confidence=panels.nth(2);await confidence.locator('input').fill('test answer');await confidence.locator('select').selectOption('3');await confidence.getByRole('button',{name:/^(Compare|Compară)$/}).click();await confidence.getByRole('button',{name:/^(Needs revision|Necesită recapitulare)$/}).click();await expect(confidence).toContainText(/Suggested next review|Recapitulare sugerată/);
 const data=panels.nth(3).locator('textarea').first();await data.fill('24 mm');await page.reload();await expect(data).toHaveValue('24 mm');
 if(id==='intro-03'){const formula=panels.nth(4);await expect(formula.locator('output')).toContainText('7 mm');await formula.locator('input').nth(1).fill('20');await expect(formula.locator('output')).toContainText('-2 mm');await formula.locator('input').nth(1).fill('0');await expect(formula.locator('output')).toContainText(/positive diameters|diametre pozitive/)}
 if(id==='intro-02'){const procedure=panels.nth(4);for(let i=0;i<4;i++)await procedure.locator('select').nth(i).selectOption(String(i));await procedure.getByRole('button',{name:/^(Check sequence|Verifică succesiunea)$/}).click();await expect(procedure).toContainText(/Correct sequence|Succesiune corectă/);await procedure.getByRole('button',{name:/^(Release part|Eliberează piesa)$/}).click();await expect(procedure).toContainText(/Incorrect:|Incorect:/)}
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
 await panels.first().screenshot({path:info.outputPath(id+'-'+lang+'-map.png')});
 }
 }
 expect(errors).toEqual([]);await page.close();
 });
}

test('v6.1 reliability and backup',async({page})=>{await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);await expect(page.locator('.study-backup')).toBeVisible();const p=page.locator('.simulation-panel').filter({hasText:'Universal axis comparison'});await p.locator('select').selectOption('Lathe');await expect(p.locator('input[type=range]').nth(1)).toBeDisabled();const turn=page.locator('.simulation-panel').filter({hasText:'Turning operations'});await turn.locator('select').selectOption('Boring');await turn.locator('input[type=range]').nth(1).evaluate(e=>{e.value='7';e.dispatchEvent(new Event('input',{bubbles:true}))});await expect(turn).toContainText('ID 38 mm');const dia=page.locator('.simulation-panel').filter({hasText:'Diameter explorer'});await expect(dia).toContainText('OD 100 / ID 20 mm');const expand=p.getByRole('button',{name:'Expand view'});await expand.click();await expect(page.locator('dialog[open]')).toBeVisible();await page.keyboard.press('Escape');await expect(expand).toBeFocused();await expect(page.locator('.study-table-wrap th[scope=col]')).toHaveCount(3);const notes=page.getByRole('textbox',{name:'Personal notes'});await notes.fill('backup verification');const download=page.waitForEvent('download');await page.getByRole('button',{name:'Export study data'}).click();const f=await download;await notes.fill('changed');await page.locator('.study-backup input[type=file]').setInputFiles(await f.path());page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Restore selected backup'}).click();await expect(notes).toHaveValue('backup verification');});

test('HMC positive Z retracts tool from workpiece',async({page})=>{await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);const p=page.locator('.simulation-panel').filter({hasText:'HMC axis explorer'});const tool=p.locator('svg rect[fill="#38bdf8"]');const before=Number(await tool.getAttribute('x'));await p.locator('input[type=range]').nth(2).evaluate(e=>{e.value='20';e.dispatchEvent(new Event('input',{bubbles:true}))});expect(Number(await tool.getAttribute('x'))).toBe(before-20);});

test('Language switch preserves interactive exercise inputs',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-02');await openFull(page);
 const calculator=page.locator('.interactive-panel').filter({hasText:'Dimensional tolerance calculator'});
 await calculator.locator('input[type=number]').first().fill('42');
 const workflow=page.locator('.workflow-order');
 await workflow.locator('li').first().getByRole('button').last().click();
 const order=await workflow.locator('li .workflow-step-name').allTextContents();
 await page.locator('#ro').click();
 await expect(page.locator('.interactive-panel').filter({hasText:'Calculator de toleranțe dimensionale'}).locator('input[type=number]').first()).toHaveValue('42');
 await page.locator('#en').click();
 await expect(workflow.locator('li .workflow-step-name')).toHaveText(order);
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);
 await page.locator('.adaptive-tool').filter({hasText:'Formula explorer'}).locator('input[type=number]').first().fill('30');
 await page.locator('#ro').click();
 await expect(page.locator('.adaptive-tool').filter({hasText:'Explorarea formulei'}).locator('input[type=number]').first()).toHaveValue('30');
});

test('All public pages load in both languages',async({page})=>{const errors=[];page.on('pageerror',e=>errors.push(e.message));for(const file of ['index','roadmap','journal','fundamentals','programming','projects','exercises','glossary','certificates','skills','training','dashboard']){const response=await page.goto(base+'/'+file+'.html');expect(response.status()).toBe(200);await page.locator('#ro').click();await expect(page.locator('html')).toHaveAttribute('lang','ro');await page.locator('#en').click();await expect(page.locator('html')).toHaveAttribute('lang','en');}expect(errors).toEqual([]);});

test('Learning dashboard shows curriculum progress in both languages',async({page})=>{await page.goto(base+'/dashboard.html');await expect(page.locator('#dashboard .metric').first()).toContainText('3/192');await expect(page.locator('#dashboard')).toContainText('26/26');await expect(page.locator('#dashboard a[href*="lesson=intro-04"]')).toBeVisible();await page.locator('#ro').click();await expect(page.locator('#dashboard')).toContainText('Progres pe etape');await expect(page.locator('#dashboard .metric').first()).toContainText('3/192');});

test('Revision centre classifies local review records',async({page})=>{await page.addInitScript(()=>{localStorage.setItem('cnc-study-v57:intro-intro:v6:revision',JSON.stringify([{date:'2020-01-01T00:00:00Z',correct:true,confidence:3}]))});await page.goto(base+'/dashboard.html');const centre=page.locator('#revision-centre');await expect(centre).toContainText('Due now (1)');await expect(centre).toContainText('Not yet reviewed (2)');await page.locator('#ro').click();await expect(centre).toContainText('Scadente (1)');await expect(centre.locator('a[href*="lesson=intro-intro"]')).toBeVisible();});

test('Mistake notebook records wrong quiz answers and supports deletion',async({page})=>{await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-intro');await openFull(page);const form=page.locator('.interactive-panel form');const data=await page.evaluate(()=>fetch('data/portfolio.json').then(r=>r.json()));const quiz=data.modules.flatMap(m=>m.lessons).find(l=>l.id==='intro-intro').revisionQuiz;for(const q of quiz)await form.locator('input[name='+JSON.stringify(q.id)+'][value='+JSON.stringify(String((q.correct+1)%q.options.length))+']').check();await form.getByRole('button',{name:'Check answers'}).click();const mistakes=await page.evaluate(()=>JSON.parse(localStorage.getItem('cnc-study-v57:intro-intro:mistakes')));expect(Array.isArray(mistakes)).toBeTruthy();await page.goto(base+'/dashboard.html');const notebook=page.locator('#mistake-notebook');await expect(notebook).toBeVisible();expect(mistakes.length).toBe(quiz.length);if(mistakes.length){await expect(notebook.locator('article')).toHaveCount(mistakes.length);page.once('dialog',d=>d.accept());await notebook.getByRole('button',{name:'Delete record'}).first().click();await expect(notebook.locator('article')).toHaveCount(mistakes.length-1);}});

test('Retention tracking separates local evidence from historical scores',async({page})=>{await page.addInitScript(()=>{localStorage.setItem('cnc-study-v57:intro-intro:history',JSON.stringify([{date:'2020-01-01T00:00:00Z',score:4,max:6},{date:'2020-01-02T00:00:00Z',score:5,max:6}]))});await page.goto(base+'/dashboard.html');const panel=page.locator('#knowledge-retention');await expect(panel).toBeVisible();await expect(panel.locator('article').first()).toContainText('5/6');await expect(panel.locator('article').first()).toContainText('2 / 2');await expect(page.locator('#dashboard .metric').last()).toContainText('26/26');await page.locator('#ro').click();await expect(panel).toContainText('Monitorizarea retenției cunoștințelor');await expect(panel.locator('article').first()).toContainText('5/6');});

test('Lesson navigation, reading modes, state and print',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);
 const full=page.getByRole('button',{name:'Full reading'}),focus=page.getByRole('button',{name:'Section by section'});
 const topic=page.locator('#topic-0'),other=page.locator('#topic-1'),notes=page.getByRole('textbox',{name:'Personal notes'});
 await expect(full).toHaveAttribute('aria-pressed','true');await expect(topic).toBeVisible();await notes.fill('preserve notes during navigation');
 await focus.click();await expect(focus).toHaveAttribute('aria-pressed','true');await expect(topic).toBeHidden();
 const choose=page.getByLabel('Choose section');await choose.selectOption({label:await choose.locator('option').filter({hasText:await topic.textContent()}).first().textContent()});
 await expect(topic).toBeVisible();await expect(other).toBeHidden();
 await page.getByRole('button',{name:'Next section',exact:true}).click();await expect(other).toBeVisible();await expect(topic).toBeHidden();await expect(other).toBeFocused();
 await page.getByRole('button',{name:'Previous section',exact:true}).click();await expect(topic).toBeFocused();
 await page.locator('.study-toc summary').click();await page.locator('.study-toc a[href="#topic-1"]').click();await expect(other).toBeVisible();
 await page.locator('#ro').click();await expect(page.getByRole('button',{name:'Secțiune cu secțiune'})).toHaveAttribute('aria-pressed','true');await expect(other).toBeVisible();await expect(topic).toBeHidden();
 await page.reload();await expect(other).toBeVisible();await expect(topic).toBeHidden();
 await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(topic).toBeVisible();await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(topic).toBeHidden();
 await page.emulateMedia({media:'print'});await expect(topic).toBeVisible();await expect(page.locator('.lesson-view-controls')).toBeHidden();await page.emulateMedia({media:'screen'});
 await page.getByRole('button',{name:'Lectură integrală'}).click();await expect(topic).toBeVisible();await expect(page.getByRole('textbox',{name:'Notițe personale'})).toHaveValue('preserve notes during navigation');
 expect(errors).toEqual([]);
});

for(const width of [320,390,768,1440]){
 test('v6.2 dashboard and lesson reflow '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/dashboard.html');
  for(const lang of ['en','ro']){
   await page.locator('#'+lang).click();await expect(page.locator('#knowledge-retention')).toBeVisible();
   await expect(page.locator('#dashboard .metric').first()).toContainText('3/192');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
   await page.locator('#menu-toggle').focus();await page.keyboard.press('Enter');
   await expect(page.locator('#navigation-drawer')).toBeVisible();
   await expect(page.locator('#menu-close')).toBeFocused();
   await expect(page.locator('#navigation-drawer a[href="dashboard.html"]')).toBeVisible();
   await expect(page.locator('#navigation-drawer a[href="dashboard.html"]')).toHaveAttribute('aria-current','page');
   await page.keyboard.press('Escape');await expect(page.locator('#menu-toggle')).toBeFocused();
   await expect(page.locator('#menu-toggle')).toHaveAttribute('aria-expanded','false');
   await page.screenshot({path:info.outputPath('dashboard-'+lang+'.png'),fullPage:true});
  }
  await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);
  for(const lang of ['en','ro']){
   await page.locator('#'+lang).click();await expect(page.locator('.lesson-view-controls')).toBeVisible();
   await page.getByRole('button',{name:/^(Section by section|Secțiune cu secțiune)$/}).click();
   await expect(page.locator('#lesson-section-select')).toBeFocused();
   await page.locator('#lesson-section-select').selectOption('0');
   await expect(page.getByRole('button',{name:/^(Previous section|Secțiunea anterioară)$/})).toBeDisabled();
   await page.locator('#lesson-section-select').selectOption('1');
   await expect(page.locator('.lesson-section-controls [role=status]')).toContainText('2/');
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
   await page.getByRole('button',{name:/^(Full reading|Lectură integrală)$/}).click();
   await expect(page.locator('#topic-0')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBeTruthy();
   await page.screenshot({path:info.outputPath('lesson-'+lang+'.png')});
  }
  expect(errors).toEqual([]);await page.close();
 });
}
test('Focused quiz restart preserves section navigation and accessible heading',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-intro');await openFull(page);
 const panel=page.locator('.interactive-panel').filter({has:page.locator('form')});
 const title=await panel.locator('h3').first().textContent();
 await page.getByRole('button',{name:'Section by section'}).click();
 const select=page.getByLabel('Choose section');const option=select.locator('option').filter({hasText:title});
 const index=await option.getAttribute('value');await select.selectOption(index);
 await expect(panel).toBeVisible();
 const id=await panel.locator('h3').first().getAttribute('id');
 await panel.getByRole('button',{name:'Try again'}).click();
 await expect(panel.locator('h3').first()).toBeFocused();
 await expect(panel.locator('h3').first()).toHaveAttribute('id',id);
 await select.selectOption('0');await expect(panel).toBeHidden();
 await select.selectOption(index);await expect(panel).toBeVisible();
});
test('Mixed schema-1 backup restores legacy and v6.2 data without altering historical assessment',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-intro');await openFull(page);
 const data=await page.evaluate(()=>fetch('data/portfolio.json').then(r=>r.json()));
 const q=data.modules.flatMap(m=>m.lessons).find(l=>l.id==='intro-intro').revisionQuiz[0];
 const backup={format:'cnc-study-backup',schema:1,records:[
 ['intro-intro:notes','legacy note'],['intro-intro:history',[{date:'2020-01-01T12:00:00Z',score:4,max:6}]],
 ['intro-intro:v6:revision',[{date:'2020-01-01T12:00:00Z',confidence:3,correct:true}]],
 ['intro-intro:mistakes',[{id:q.id,date:'2020-01-01T12:00:00Z',count:1,selected:(q.correct+1)%q.options.length,resolved:false}]],
 ['intro-intro:view',{mode:'full',section:'overview'}]]};
 await page.locator('.study-backup input[type=file]').setInputFiles({name:'mixed-backup.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:'Restore selected backup'}).click();
 await expect(page.getByRole('textbox',{name:'Personal notes'})).toHaveValue('legacy note');
 await page.goto(base+'/dashboard.html');await expect(page.locator('#revision-centre')).toContainText('Due now (1)');
 await expect(page.locator('#mistake-notebook article')).toHaveCount(1);
 await expect(page.locator('#knowledge-retention article').first()).toContainText('4/6');
 await expect(page.locator('#dashboard .metric').last()).toContainText('26/26');
 await page.locator('#ro').click();await expect(page.locator('#mistake-notebook')).toContainText('Registrul greșelilor');
 page.once('dialog',d=>d.accept());await page.getByRole('button',{name:/Șterge înregistrarea/}).click();
 await expect(page.locator('#mistake-notebook h2')).toBeFocused();
 await expect(page.locator('#dashboard-status')).toContainText('ștearsă');
 await expect(page.locator('#mistake-notebook article')).toHaveCount(0);
 await expect(page.locator('#dashboard .metric').last()).toContainText('26/26');
});

test('AUD-001 hole positioning follows signed relative Z and retains independent XY',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);
 for(const lang of ['en','ro']){
  await page.locator('#'+lang).click();
  const panel=page.locator('.simulation-panel').filter({hasText:lang==='ro'?'Poziționarea găurilor':'Hole positioning'});
  const tool=panel.locator('[data-hole-tool]'),zero=panel.locator('[data-z-zero]'),target=panel.locator('[data-hole-target]');
  const range=panel.locator('input[type=range]'),set=async(i,v)=>range.nth(i).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}))},v);
  await expect(panel).toBeVisible();const origin=Number(await zero.getAttribute('x1'));
  await expect(tool).toHaveAttribute('x',String(origin));
  for(const v of [-20,-10,0,20,40]){await set(2,v);await expect(tool).toHaveAttribute('x',String(origin+v));expect(origin+v+Number(await tool.getAttribute('width'))).toBeLessThanOrEqual(360);}
  await set(0,40);await set(1,-40);await expect(target).toHaveAttribute('cx','150');await expect(target).toHaveAttribute('cy','155');await expect(tool).toHaveAttribute('x',String(origin+40));
  await expect(panel).toContainText(lang==='ro'?'Z pozitiv retrage scula':'Positive Z retracts the tool');
  await panel.getByRole('button',{name:lang==='ro'?'Resetează':'Reset',exact:true}).click();
  await expect(tool).toHaveAttribute('x',String(origin));await expect(target).toHaveAttribute('cx','110');await expect(target).toHaveAttribute('cy','115');
  for(let i=0;i<3;i++)await expect(range.nth(i)).toHaveValue('0');
 }
});
test('AUD-001 boring feed stays axial after radial adjustment',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);
 const panel=page.locator('.simulation-panel').filter({hasText:'Turning operations'});
 await panel.locator('select').selectOption('Boring');
 const sliders=panel.locator('input[type=range]');
 for(const [i,v] of [[1,7],[0,50]])await sliders.nth(i).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}))},v);
 const line=panel.locator('[data-turn-feed]');expect(await line.getAttribute('y1')).toBe(await line.getAttribute('y2'));expect(Number(await line.getAttribute('x2'))).toBeLessThan(Number(await line.getAttribute('x1')));
 await expect(panel).toContainText('ID 38 mm');
 await panel.getByRole('button',{name:'Reset',exact:true}).click();await expect(panel).toContainText('ID 24 mm');
});

test('v6.2.1 technical terminology and X diameter-mode clarification in both languages',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-intro');await openFull(page);
 await expect(page.getByRole('heading',{name:'Accuracy, precision and repeatability',exact:true})).toBeVisible();
 await page.locator('#ro').click();await expect(page.locator('.training-reading')).toContainText('Justețea');
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-02');await openFull(page);
 await expect(page.locator('.training-reading')).toContainText('First Article Inspection (FAI)');
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);
 for(const lang of ['en','ro']){
  await page.locator('#'+lang).click();
  const article=page.locator('.training-reading');
  await expect(article).toContainText(lang==='en'?'physical radial travel':'deplasare radială fizică');
  const question=page.locator('fieldset').filter({has:page.locator('input[name="intro-03-quiz-9"]')});
  await expect(question).toContainText(lang==='en'?'not lathe diameter mode':'nu în modul diametru');
  await expect(question).toContainText('+30 mm');
 }
});

test('AUD-005 reviewed technical sources are rendered bilingually only on audited lessons',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-intro');await openFull(page);
 const data=await page.evaluate(()=>fetch('data/portfolio.json',{cache:'no-cache'}).then(r=>r.json()));
 const intro=data.modules.find(m=>m.id==='intro');
 for(const l of intro.lessons.slice(0,3)){
  await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson='+l.id);await openFull(page);
  for(const lang of ['en','ro']){
   await page.locator('#'+lang).click();
   const article=page.locator('.training-reading');
   await expect(article.getByRole('heading',{name:lang==='en'?'Technical references — documentary review':'Referințe tehnice — verificare documentară',exact:true})).toBeVisible();
   await expect(article).toContainText(lang==='en'?'independent human and practical validation pending':'validarea umană independentă și practică rămân în așteptare');
   for(const r of l.references)await expect(article.getByRole('link',{name:r.title[lang],exact:true})).toHaveAttribute('href',r.url);
  }
 }
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-04');await openFull(page);
 await expect(page.locator('.training-reading')).toContainText('verificarea independentă a surselor este în așteptare');
});

for(const width of [320,390,768,1440]){
 test('v6.2.2 homepage horizontal actions and global navigation '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:900}});
  try{
   await page.goto(base+'/index.html');
   for(const lang of ['en','ro']){
    await page.locator('#'+lang).click();
    const actions=page.locator('.home-actions'),links=actions.locator('a'),dashboard=links.nth(0),training=links.nth(1);
    await expect(dashboard).toHaveText(lang==='en'?'Dashboard':'Panou de studiu');
    await expect(training).toHaveText(lang==='en'?'CNC Training':'Formare CNC');
    await expect(dashboard).toHaveAttribute('href','dashboard.html');await expect(training).toHaveAttribute('href','training.html');
    await expect(actions.locator('svg[aria-hidden="true"]')).toHaveCount(2);
    const [a,b,h]=await Promise.all([dashboard.boundingBox(),training.boundingBox(),page.locator('.home-hero').boundingBox()]);
    expect(a).not.toBeNull();expect(b).not.toBeNull();expect(h).not.toBeNull();
    expect(Math.abs(a.y-b.y)).toBeLessThan(1);expect(Math.abs(a.width-b.width)).toBeLessThan(1);
    expect(a.x+a.width).toBeLessThanOrEqual(b.x);expect(a.height).toBeGreaterThanOrEqual(44);expect(b.height).toBeGreaterThanOrEqual(44);
    expect(h.y-(a.y+a.height)).toBeLessThanOrEqual(16);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
    await expect(page.locator('.author-widget')).toBeVisible();
    await page.screenshot({path:info.outputPath('homepage-'+lang+'-'+width+'.png')});
    await page.locator('#menu-toggle').focus();await page.keyboard.press('Enter');
    const drawer=page.locator('#navigation-drawer');await expect(drawer).toBeVisible();await expect(page.locator('#menu-close')).toBeFocused();
    const names=lang==='en'?['CNC Training','Technical Library','Professional Portfolio']:['Formare CNC','Bibliotecă tehnică','Portofoliu profesional'];
    await expect(drawer.locator('summary')).toHaveText(names);
    for(let i=0;i<3;i++){const details=drawer.locator('details').nth(i);if(!(await details.evaluate(e=>e.open)))await details.locator('summary').click();}
    const expected=['./','dashboard.html','training.html',...['01','02','03','04'].map(n=>'training.html?stage=STAGE-'+n),'fundamentals.html','programming.html','glossary.html','exercises.html','roadmap.html','journal.html','projects.html','skills.html','certificates.html','./#about'];
    expect(await drawer.locator('nav a').evaluateAll(es=>es.map(e=>e.getAttribute('href')).sort())).toEqual(expected.sort());
    await expect(drawer.locator('details').nth(1).locator('a[href="exercises.html"]')).toBeVisible();
    await expect(drawer.locator('details').nth(2).locator('a[href="skills.html"]')).toBeVisible();
    await expect(drawer.locator('a[href="./"]')).toHaveAttribute('aria-current','page');
    await page.screenshot({path:info.outputPath('navigation-'+lang+'-'+width+'.png')});
    await page.keyboard.press('Escape');await expect(page.locator('#menu-toggle')).toBeFocused();await expect(drawer).not.toBeVisible();
   }
   await page.locator('.home-action-secondary').click();await expect(page).toHaveURL(/dashboard\.html$/);
   await page.goto(base+'/index.html');await page.locator('.home-action-primary').click();await expect(page).toHaveURL(/training\.html$/);
  }finally{await page.close()}
 });
}

for(const width of [320,390,768,1440]){
 test('v6.2.2 training explorer hierarchy '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:900}});
  try{
   await page.goto(base+'/training.html');
   const tree=page.locator('.training-explorer');await expect(tree).toBeVisible();
   const data=await page.evaluate(()=>fetch('data/portfolio.json').then(r=>r.json()));
   const stages=data.trainingStages;
   const expected=stages.flatMap(s=>s.moduleIds.flatMap(mid=>data.modules.find(m=>m.id===mid).lessons.map(l=>({id:l.id,status:l.status,href:'training.html?'+new URLSearchParams({stage:s.id,module:mid,lesson:l.id})}))));
   await expect(tree.locator('.explorer-stage')).toHaveCount(4);
   await expect(tree.locator('.explorer-module')).toHaveCount(24);
   await expect(tree.locator('.explorer-lesson')).toHaveCount(192);
   expect(await tree.locator('.explorer-lesson').evaluateAll(es=>es.map(e=>({id:e.dataset.lessonId,status:e.querySelector('.explorer-lesson-status').dataset.status,href:e.querySelector('.explorer-lesson-link').getAttribute('href')})))).toEqual(expected);
   await expect(tree.locator('.explorer-stage[open]')).toHaveCount(1);
   await expect(tree.locator('.explorer-module[open]')).toHaveCount(1);
   await expect(tree.locator('.explorer-stage[data-stage-id="STAGE-01"]')).toHaveJSProperty('open',true);
   await expect(tree.locator('.explorer-module[data-module-id="intro"]')).toHaveJSProperty('open',true);
   await expect(tree.locator('.explorer-next a')).toHaveAttribute('href','training.html?stage=STAGE-01&module=intro&lesson=intro-04');
   for(const lang of ['en','ro']){
    await page.locator('#'+lang).click();
    await expect(tree.locator('.explorer-module[data-module-id="intro"] .explorer-lesson-link').first()).toBeVisible();
    await expect(tree.locator('.explorer-next a')).toHaveText(lang==='en'?'Process planning':'Planificarea procesului');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
    await page.screenshot({path:info.outputPath('explorer-'+lang+'-'+width+'.png')});
   }
   const second=tree.locator('.explorer-stage[data-stage-id="STAGE-02"]'),summary=second.locator(':scope > summary');
   await summary.focus();await page.keyboard.press('Enter');await expect(second).toHaveJSProperty('open',true);
   await page.locator('#en').click();await expect(second).toHaveJSProperty('open',true);
   await page.goto(base+'/training.html?stage=STAGE-03');
   const third=tree.locator('.explorer-stage[data-stage-id="STAGE-03"]');await expect(third).toHaveJSProperty('open',true);
   await expect(third.locator('a[href="training.html?stage=STAGE-03"][aria-current="page"]')).toBeVisible();
   const requirements=third.locator(':scope > .explorer-body > .explorer-description').filter({hasText:'Stage requirements and resources'});
   await requirements.locator('summary').click();await expect(requirements.locator('a[href="programming.html"]')).toBeVisible();
   expect(await requirements.locator('a[href*="module="]').count()).toBe(stages[2].referenceModuleIds.length);
   const target=stages[2].moduleIds[0];
   await page.goto(base+'/training.html?stage=STAGE-03&module='+target);
   await expect(tree.locator('.explorer-module[data-module-id="'+target+'"]')).toHaveJSProperty('open',true);
   await expect(tree.locator('a[aria-current="page"][href="training.html?stage=STAGE-03&module='+target+'"]')).toBeVisible();
   await page.goto(base+'/training.html?stage=STAGE-01&module=intro');
   await tree.locator('.explorer-lesson[data-lesson-id="intro-04"] .explorer-lesson-link').click();
   await expect(page.locator('h1')).toHaveText('Process planning');
   await page.goto(base+'/training.html?stage=STAGE-03&module=intro');
   await expect(page.locator('h1')).toHaveText('Page not found');
  }finally{await page.close()}
 });
}

for(const width of [320,390,768,1440]){
 test('v6.2.2 compact lesson modes and disclosure '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const lesson=base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03';
  try{
   await page.goto(lesson);
   const article=page.locator('.training-reading'),compact=page.locator('.lesson-mode-buttons button').first(),topic=page.locator('#topic-0'),other=page.locator('#topic-1');
   const disclosure=id=>article.locator('.lesson-disclosure[data-section-id="'+id+'"]');
   await expect(compact).toHaveAttribute('aria-pressed','true');
   await expect(disclosure('overview')).toHaveAttribute('aria-expanded','true');
   await expect(disclosure('topic-0')).toHaveAttribute('aria-expanded','false');await expect(topic).toBeHidden();
   const compactHeight=await article.evaluate(e=>e.getBoundingClientRect().height);
   await expect(article.locator('.lesson-disclosure').first()).toBeVisible();
   await disclosure('topic-0').focus();await page.keyboard.press('Enter');await expect(topic).toBeVisible();
   await expect(disclosure('topic-0')).toHaveAttribute('aria-expanded','true');
   await expect(other).toBeHidden();
   await disclosure('topic-0').click();await expect(topic).toBeHidden();
   const select=page.locator('#lesson-section-select');
   const index=await select.locator('option').filter({hasText:await topic.textContent()}).first().getAttribute('value');
   await select.selectOption(index);await expect(topic).toBeVisible();await expect(topic).toBeFocused();
   const notesGroup=disclosure('study-personal-0');await notesGroup.click();
   const notes=page.getByRole('textbox',{name:'Personal notes'});await notes.fill('compact mode preservation');
   await notesGroup.click();await expect(notes).toBeHidden();
   await page.getByRole('button',{name:'Full reading'}).click();await expect(notes).toHaveValue('compact mode preservation');
   const fullHeight=await article.evaluate(e=>e.getBoundingClientRect().height);expect(compactHeight).toBeLessThan(fullHeight);console.log('UX_METRIC compact '+width+'px: '+Math.round(compactHeight)+'px vs full '+Math.round(fullHeight)+'px; reduction '+((1-compactHeight/fullHeight)*100).toFixed(1)+'%');
   await page.getByRole('button',{name:'Section by section'}).click();
   await select.selectOption(index);await expect(topic).toBeVisible();await expect(other).toBeHidden();
   await compact.click();await expect(topic).toBeVisible();
   await page.locator('#ro').click();await expect(compact).toHaveAttribute('aria-pressed','true');await expect(topic).toBeVisible();await expect(other).toBeHidden();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
   await page.screenshot({path:info.outputPath('compact-ro-'+width+'.png')});
   await page.evaluate(()=>window.dispatchEvent(new Event('beforeprint')));await expect(other).toBeVisible();await expect(disclosure('topic-0')).toBeHidden();
   await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));await expect(other).toBeHidden();
   await page.emulateMedia({media:'print'});await expect(other).toBeVisible();await expect(article.locator('.study-tools')).toBeHidden();await expect(disclosure('topic-0')).toBeHidden();await page.emulateMedia({media:'screen'});
   await page.reload();await expect(compact).toHaveAttribute('aria-pressed','true');await expect(topic).toBeVisible();
   await page.goto(lesson+'#topic-1');await expect(other).toBeVisible();
   await page.locator('#en').click();await expect(other).toBeVisible();
   await page.getByRole('button',{name:'Full reading'}).click();await expect(page.getByRole('textbox',{name:'Personal notes'})).toHaveValue('compact mode preservation');
   await page.reload();await expect(page.getByRole('button',{name:'Full reading'})).toHaveAttribute('aria-pressed','true');
   expect(errors).toEqual([]);
  }finally{await page.close()}
 });
}
test('v6.2.2 compact mode schema-1 backup round trip',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-intro');
 const backup={format:'cnc-study-backup',schema:1,records:[['intro-intro:view',{mode:'compact',section:'topic-1'}],['intro-intro:notes','compact backup'],['intro-03:view',{mode:'focus',section:'topic-0'}],['intro-02:view',{mode:'full',section:'overview'}]]};
 const result=await page.evaluate(b=>{const s=window.CNCStudy;s.restore(b);return s.backup().records.filter(([k])=>b.records.some(([id])=>id===k))},backup);
 expect(result).toEqual(expect.arrayContaining(backup.records));
 await page.reload();await expect(page.getByRole('button',{name:'Compact',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.locator('#topic-1')).toBeVisible();
 await page.getByRole('button',{name:'Full reading'}).click();await expect(page.getByRole('textbox',{name:'Personal notes'})).toHaveValue('compact backup');
});

for(const width of [320,390,768,1440]){
 test('v6.2.2 persistent quick navigation and contextual tooltips '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const lesson=base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03';
  try{
   await page.goto(lesson);
   const quick=page.locator('.lesson-quick-nav'),select=quick.locator('select');
   await expect(quick).toBeVisible();await expect(page.locator('.training-crumb [aria-current="page"]')).toHaveText('Machine types and axes');
   await expect(page.locator('.training-crumb a[href="./"]')).toBeVisible();
   const top=page.locator('.lesson-links[data-position="top"]'),bottom=page.locator('.lesson-links[data-position="bottom"]');
   for(const nav of [top,bottom]){
    await expect(nav.locator('a[href$="lesson=intro-02"]')).toBeVisible();await expect(nav.locator('a[href$="lesson=intro-04"]')).toBeVisible();
    await expect(nav.locator('a[href="training.html?stage=STAGE-01&module=intro"]')).toBeVisible();
   }
   const shortcut=id=>quick.locator('[data-quick-action="'+id+'"]');
   for(const lang of ['en','ro']){
    await page.locator('#'+lang).click();
    await expect(quick.locator('button')).toHaveCount(3);
    await expect(shortcut('notes')).toHaveText(lang==='en'?'Notes':'Notițe');
    await expect(shortcut('quiz')).toHaveText(lang==='en'?'Quiz':'Test');
    await expect(shortcut('sources')).toHaveText(lang==='en'?'Sources':'Surse');
    for(const id of ['notes','quiz','sources']){
     const b=shortcut(id);await expect(b.locator('svg[aria-hidden="true"]')).toHaveCount(1);
     await expect(b).toHaveAttribute('aria-describedby','lesson-tip-'+id);
     expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);
    }
    await shortcut('notes').focus();await expect(quick.locator('#lesson-tip-notes')).toBeVisible();
    await page.keyboard.press('Escape');await expect(quick.locator('#lesson-tip-notes')).toBeHidden();
    await shortcut('quiz').hover();await expect(quick.locator('#lesson-tip-quiz')).toBeVisible();
    await shortcut('quiz').click();
    const quiz=page.locator('.interactive-panel').filter({has:page.locator('form')});
    await expect(quiz).toBeVisible();await expect(quiz.locator('h3').first()).toBeFocused();
    await shortcut('sources').click();await expect(page.locator('[data-lesson-quick="sources"]')).toBeFocused();
    await shortcut('notes').click();await expect(page.getByRole('textbox',{name:lang==='en'?'Personal notes':'Notițe personale'})).toBeVisible();
    await expect(page.locator('#study-personal-0')).toBeFocused();
    const rects=await page.evaluate(()=>({header:document.querySelector('header').getBoundingClientRect().bottom,quick:document.querySelector('.lesson-quick-nav').getBoundingClientRect().toJSON(),target:document.querySelector('#study-personal-0').getBoundingClientRect().top}));
    expect(rects.quick.top).toBeGreaterThanOrEqual(rects.header-1);
    expect(rects.quick.bottom).toBeLessThan(900);
    expect(rects.target).toBeGreaterThanOrEqual(rects.quick.bottom-2);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
    await page.screenshot({path:info.outputPath('quick-'+lang+'-'+width+'.png')});
    await page.getByRole('button',{name:lang==='en'?'Full reading':'Lectură integrală'}).click();await expect(select).toBeVisible();
    await page.getByRole('button',{name:'Compact',exact:true}).click();
   }
   await page.locator('#en').click();
   await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-04');
   await expect(quick.locator('[data-quick-action="quiz"]')).toHaveCount(0);
   await expect(shortcut('notes')).toBeVisible();
   await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-intro');
   await expect(page.locator('.lesson-links[data-position="top"] a').filter({hasText:'Previous lesson'})).toHaveCount(0);
   const data=await page.evaluate(()=>fetch('data/portfolio.json').then(r=>r.json()));
   const stage=data.trainingStages[0],m=data.modules.find(x=>x.id===stage.moduleIds[0]),next=data.modules.find(x=>x.id===stage.moduleIds[1]);
   await page.goto(base+'/training.html?stage='+stage.id+'&module='+m.id+'&lesson='+m.lessons.at(-1).id);
   await expect(page.locator('.lesson-links[data-position="top"] a').filter({hasText:'Next lesson'})).toHaveAttribute('href','training.html?'+new URLSearchParams({stage:stage.id,module:next.id,lesson:next.lessons[0].id}));
   await page.emulateMedia({media:'print'});await expect(quick).toBeHidden();await expect(page.locator('.lesson-links[data-position="top"]')).toBeHidden();await page.emulateMedia({media:'screen'});
   expect(errors).toEqual([]);
  }finally{await page.close()}
 });
}

for(const width of [320,390,768,1440]){
 test('v6.2.2 global search and visitor orientation '+width,async({browser},info)=>{
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.goto(base+'/index.html');
   await page.locator('.visitor-guide summary').click();await expect(page.locator('.visitor-guide p')).toBeVisible();
   const trigger=page.locator('.home-hero [data-global-search]'),dialog=page.locator('#global-search-dialog'),input=dialog.locator('input'),results=dialog.locator('.global-search-results a');
   await trigger.click();await expect(dialog).toBeVisible();await expect(input).toBeFocused();
   await input.fill('process planning');await expect(results.first()).toHaveAttribute('href',/lesson=intro-04$/);await expect(results.first()).toHaveAttribute('data-result-type','lesson');await expect(results.first().locator('.global-search-result-title')).toHaveText('Process planning');
   await input.fill('zzzz-no-such-topic-123');await expect(dialog.locator('[role=status]')).toContainText('No matching');
   await input.fill('core idea input transformation output');const topic=results.filter({hasText:'Core idea: input, transformation, output'}).first();await expect(topic).toHaveAttribute('href',/lesson=intro-intro#topic-0$/);
   await page.screenshot({path:info.outputPath('search-en-'+width+'.png')});
   await topic.click();await expect(page.locator('#topic-0')).toBeVisible();
   await expect(page).toHaveURL(/lesson=intro-intro#topic-0$/);
   await page.locator('#ro').click();await page.locator('#menu-toggle').click();const menuSearch=page.locator('#navigation-drawer [data-global-search]');await menuSearch.click();
   await expect(input).toBeFocused();await input.fill('planificarea procesului');await expect(results.first()).toHaveAttribute('href',/lesson=intro-04$/);await expect(results.first().locator('.global-search-result-title')).toHaveText('Planificarea procesului');
   await input.fill('tolerante');await expect(results.first()).toBeVisible();expect(await results.count()).toBeLessThanOrEqual(25);
   await page.screenshot({path:info.outputPath('search-ro-'+width+'.png')});
   await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(menuSearch).toBeFocused();
   await page.keyboard.press('Escape');await expect(page.locator('#menu-toggle')).toBeFocused();
   await page.goto(base+'/training.html');await expect(page.locator('.explorer-next a')).toHaveAttribute('href',/lesson=intro-04$/);
   await page.locator('.training-explorer [data-global-search]').click();await input.fill('arbore principal');
   const glossary=results.filter({has:page.locator('.global-search-context',{hasText:'Glosar'})}).first();await expect(glossary).toHaveAttribute('href',/glossary\.html\?record=/);
   await glossary.click();await expect(page.locator('#section-content .section-record')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
   expect(errors).toEqual([]);
  }finally{await page.close()}
 });
}

test('v6.2.2 release search privacy, same-page vocabulary and keyboard focus',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('cnc-study-v57:intro-intro:notes',JSON.stringify('zz-private-sentinel-439281')));
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-intro');
 const dialog=page.locator('#global-search-dialog'),input=dialog.locator('input'),results=dialog.locator('.global-search-results a');
 const open=async()=>{await page.locator('#menu-toggle').click();await page.locator('#navigation-drawer [data-global-search]').click();await expect(input).toBeFocused()};
 await open();await input.fill('zz-private-sentinel-439281');await expect(dialog.locator('[role=status]')).toContainText('No matching');await expect(results).toHaveCount(0);
 await input.fill('computer numerical control');
 const vocabulary=dialog.locator('.global-search-results a[data-result-type="vocabulary"]').filter({has:page.locator('.global-search-result-title',{hasText:'Computer Numerical Control'})}).first();
 await expect(vocabulary).toHaveAttribute('href',/lesson=intro-intro#lesson-vocabulary$/);
 await vocabulary.click();await expect(dialog).not.toBeVisible();await expect(page.locator('#navigation-drawer')).not.toBeVisible();
 await expect(page).toHaveURL(/#lesson-vocabulary$/);const heading=page.locator('h2').filter({has:page.locator('#lesson-vocabulary')});await expect(heading).toBeVisible();await expect(heading).toBeFocused();
 await open();await input.fill('spindle');await expect(results.first()).toHaveAttribute('href','glossary.html?record=TERM-001');
 await page.keyboard.press('Escape');await expect(page.locator('#navigation-drawer [data-global-search]')).toBeFocused();await page.keyboard.press('Escape');await expect(page.locator('#menu-toggle')).toBeFocused();
});
test('v6.2.2 touch landscape navigation stays usable',async({browser})=>{
 const page=await browser.newPage({viewport:{width:667,height:375},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 try{
  await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');
  const quick=page.locator('.lesson-quick-nav');await expect(quick).toHaveCSS('position','static');
  await expect(quick.locator('[data-quick-action="notes"]')).toHaveText('Notes');
  await quick.locator('[data-quick-action="notes"]').tap();await expect(page.getByRole('textbox',{name:'Personal notes'})).toBeVisible();
  await page.locator('#ro').tap();await expect(quick.locator('[data-quick-action="notes"]')).toHaveText('Notițe');
  await expect(quick.locator('select')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2)).toBe(true);
 }finally{await page.close()}
});

test('v6.2.2 search Escape and Close preserve the launching context',async({page})=>{
 await page.goto(base+'/index.html');
 const dialog=page.locator('#global-search-dialog'),input=dialog.locator('input'),home=page.locator('.home-hero [data-global-search]');
 await home.click();await input.fill('process planning');await expect(dialog.locator('.global-search-results a').first()).toBeVisible();
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(home).toBeFocused();
 await page.locator('#menu-toggle').click();const drawer=page.locator('#navigation-drawer'),trigger=drawer.locator('[data-global-search]');
 await trigger.click();await input.fill('spindle');const first=dialog.locator('.global-search-results a').first();await expect(first).toBeVisible();await first.focus();
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(drawer).toBeVisible();await expect(trigger).toBeFocused();
 await trigger.click();await dialog.getByRole('button',{name:'Close',exact:true}).click();await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();
 await page.keyboard.press('Escape');await expect(drawer).not.toBeVisible();await expect(page.locator('#menu-toggle')).toBeFocused();
});

test('v6.2.3 backup export refuses corrupted data with bilingual diagnostics',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);
 await page.evaluate(()=>{localStorage.setItem('cnc-study-v57:intro-02:notes','{broken');localStorage.setItem('cnc-study-v57:intro-intro:notes',JSON.stringify('preserve me'))});
 let downloads=0;page.on('download',()=>downloads++);
 const backup=page.locator('.study-backup');
 await backup.getByRole('button',{name:'Export study data'}).click();
 await expect(backup.locator('[role=status]')).toContainText('Damaged local records found');
 await expect(backup.locator('[role=status]')).toContainText('intro-02:notes');
 await page.locator('#ro').click();
 await backup.getByRole('button',{name:'Exportă datele de studiu'}).click();
 await expect(backup.locator('[role=status]')).toContainText('înregistrări locale deteriorate');
 expect(await page.evaluate(()=>[localStorage.getItem('cnc-study-v57:intro-02:notes'),localStorage.getItem('cnc-study-v57:intro-intro:notes')])).toEqual(['{broken','"preserve me"']);
 expect(downloads).toBe(0);
});
test('v6.2.3 backup size limits and invalid restore do not change local records',async({page})=>{
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03');await openFull(page);
 const backup=page.locator('.study-backup'),notes=page.getByRole('textbox',{name:'Personal notes'});
 await notes.fill('keep my notes');
 await backup.locator('input[type=file]').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{broken')});
 await backup.getByRole('button',{name:'Restore selected backup'}).click();
 await expect(backup.locator('[role=status]')).toContainText('Invalid backup format');await expect(notes).toHaveValue('keep my notes');
 await backup.locator('input[type=file]').setInputFiles({name:'oversized.json',mimeType:'application/json',buffer:Buffer.alloc(5*1024*1024+1,32)});
 await backup.getByRole('button',{name:'Restore selected backup'}).click();
 await expect(backup.locator('[role=status]')).toContainText('5 MiB');await expect(notes).toHaveValue('keep my notes');
 await page.evaluate(()=>localStorage.setItem('cnc-study-v57:intro-02:notes',JSON.stringify('a'.repeat(200001))));
 await backup.getByRole('button',{name:'Export study data'}).click();
 await expect(backup.locator('[role=status]')).toContainText('oversized record');
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('cnc-study-v57:intro-02:notes')).length)).toBe(200001);
});

test('v6.2.3 public training metadata follows route, language and readiness',async({page})=>{
 const canonical=page.locator('head link[rel=canonical]'),robots=page.locator('head meta[name=robots]'),desc=page.locator('head meta[name=description]');
 const publicBase='https://ovidiudeica.github.io/cnc-machining-portfolio/';
 await page.goto(base+'/training.html');await expect(page).toHaveTitle('CNC Professional Learning Platform | CNC Portfolio');await expect(canonical).toHaveAttribute('href',publicBase+'training.html');await expect(robots).toHaveAttribute('content','index,follow');
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-03#topic-0');
 await expect(page).toHaveTitle('Machine types and axes | CNC Portfolio');
 await expect(canonical).toHaveAttribute('href',publicBase+'training.html?stage=STAGE-01&module=intro&lesson=intro-03');await expect(robots).toHaveAttribute('content','index,follow');await expect(desc).toHaveAttribute('content',/Completed — theory only/);
 await page.locator('#ro').click();await expect(page).toHaveTitle('Tipuri de mașini și axe | CNC Portfolio');await expect(desc).toHaveAttribute('content',/Finalizată — doar teorie/);
 await page.goto(base+'/training.html?stage=STAGE-01&module=intro&lesson=intro-04');
 await expect(page).toHaveTitle('Planificarea procesului | CNC Portfolio');await expect(robots).toHaveAttribute('content','noindex,follow');await expect(page.locator('.lesson-readiness')).toContainText('lecția completă urmează');
 await page.goto(base+'/training.html?stage=STAGE-01&module=operator-controls&lesson=operator-controls-01');
 await expect(page.locator('h1')).toHaveText('Panou și moduri de operare');await expect(robots).toHaveAttribute('content','noindex,follow');
 await page.goto(base+'/training.html?stage=invalid');await expect(page).toHaveTitle('Pagina nu există | CNC Portfolio');await expect(robots).toHaveAttribute('content','noindex,follow');await expect(canonical).not.toHaveAttribute('href',/.+/);
});
test('v6.2.3 next lesson readiness is transparent on home, dashboard and explorer',async({page})=>{
 for(const route of ['index.html','dashboard.html','training.html']){
  await page.goto(base+'/'+route);await expect(page.locator('.lesson-readiness').first()).toContainText('full lesson pending',{ignoreCase:true});
  await page.locator('#ro').click();await expect(page.locator('.lesson-readiness').first()).toContainText('lecția completă urmează',{ignoreCase:true});
  await page.locator('#en').click();
 }
});

test('v6.2.3 internal curriculum deep links resolve to actual rendered destinations',async({page})=>{
 test.setTimeout(120000);
 const data=await (await page.request.get(base+'/data/portfolio.json')).json();
 const hrefs=new Set();function collect(x){if(x&&typeof x==='object')for(const [key,v] of Object.entries(x)){if((key==='url'||key==='href')&&typeof v==='string'&&!/^https?:/.test(v))hrefs.add(v);collect(v)}}
 collect(data);
 for(const href of hrefs){
  // A fragment-only navigation can return null; require a successful document load or the exact same document.
  const before=new URL(page.url()),target=new URL(base+'/'+href);
  const response=await page.goto(target.href);
  if(response)expect(response.status(),href).toBe(200);else{before.hash='';const doc=new URL(target);doc.hash='';expect(before.href,href).toBe(doc.href)}
  await expect(page).toHaveURL(target.href);
  if(href.startsWith('training.html')){
   const q=new URL(href,'https://example.invalid/').searchParams;
   const mod=data.modules.find(m=>m.id===q.get('module')),lesson=mod?.lessons.find(l=>l.id===q.get('lesson'));
   await expect(page.locator('#training-content h1')).toHaveText(lesson?.title.en||mod.title.en);
  }else if(href.includes('#')){
   await expect(page.locator('[id="'+href.split('#')[1]+'"]')).toBeVisible();
  }else{
   await expect(page.locator('#section-content')).not.toBeEmpty();
  }
 }
});
test('v6.2.3 measured performance baseline on eight cold browser contexts',async({browser},testInfo)=>{
 const results=[];
 for(const viewport of [{width:390,height:844},{width:1440,height:900}]){
  for(const route of [
   {name:'home',url:'index.html',ready:'.cards .training-grid'},
   {name:'dashboard',url:'dashboard.html',ready:'#dashboard .metrics'},
   {name:'explorer',url:'training.html',ready:'.training-explorer'},
   {name:'lesson03',url:'training.html?stage=STAGE-01&module=intro&lesson=intro-03',ready:'.lesson-view-controls'}
  ]){
   const context=await browser.newContext({viewport,reducedMotion:'reduce'});const page=await context.newPage();
   try{
    await page.addInitScript(()=>{window.__cncLcp=null;try{new PerformanceObserver(list=>{const e=list.getEntries().at(-1);if(e)window.__cncLcp=e.startTime}).observe({type:'largest-contentful-paint',buffered:true})}catch{}});
    const response=await page.goto(base+'/'+route.url);expect(response.status()).toBe(200);
    await expect(page.locator(route.ready).first()).toBeVisible();
    const metrics=await page.evaluate(()=>{
     const readyMs=performance.now(),nav=performance.getEntriesByType('navigation')[0],resources=performance.getEntriesByType('resource'),json=resources.filter(r=>r.name.includes('/data/portfolio.json'));
     return {readyMs:Math.round(readyMs),domContentLoadedMs:Math.round(nav.domContentLoadedEventEnd),loadMs:Math.round(nav.loadEventEnd),lcpObservedMs:window.__cncLcp===null?null:Math.round(window.__cncLcp),resourceCount:resources.length,dataRequests:json.length,dataDecodedBytes:json.reduce((a,r)=>a+r.decodedBodySize,0),dataTransferBytes:json.reduce((a,r)=>a+r.transferSize,0),domNodes:document.getElementsByTagName('*').length};
    });
    expect(metrics.dataRequests).toBeGreaterThan(0);expect(metrics.dataDecodedBytes).toBeGreaterThan(0);expect(metrics.readyMs).toBeGreaterThan(0);
    const sample={route:route.name,width:viewport.width,...metrics};results.push(sample);console.log('PERF_BASELINE '+JSON.stringify(sample));
   }finally{await context.close()}
  }
 }
 await testInfo.attach('performance-baseline',{body:JSON.stringify(results,null,2),contentType:'application/json'});
});
