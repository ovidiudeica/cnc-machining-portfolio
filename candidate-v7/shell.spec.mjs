import {test,expect} from '@playwright/test';for(const lang of ['en','ro'])for(const width of [320,1440])test('candidate navigation '+lang+' '+width,async({page})=>{await page.setViewportSize({width,height:800});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8766/index.html?lang='+lang);await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('.card')).toHaveCount(3);for(const view of ['about','training','library','home']){await page.locator('nav a[href*="view='+view+'&"]').click();await expect(page.locator('nav a[aria-current=page]')).toHaveAttribute('href',new RegExp('view='+view));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}expect(errors).toEqual([]);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});test('candidate root excludes legacy data',async({request})=>{expect((await request.get('http://127.0.0.1:8766/data/portfolio.json')).status()).toBe(404);expect((await request.get('http://127.0.0.1:8766/docs/data/portfolio.json')).status()).toBe(404);});
import {sealPrivateBundle} from './assets/private/private-records.mjs';
const pw='synthetic-candidate-password';const bundle={version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[],attempts:[]},reviews:[],skills:[],evidence:[]};
for(const lang of ['en','ro'])test('private session '+lang,async({page})=>{await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang);await expect(page.locator('.about-grid button')).toHaveCount(6);await page.locator('[data-record=dashboard]').click();await expect(page.locator('#private-detail')).not.toContainText(/Recorded attempts|Încercări înregistrate/);const raw=await sealPrivateBundle(bundle,pw);await page.locator('#private-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(raw)});await page.locator('#private-password').fill(pw);await page.getByRole('button',{name:lang==='ro'?'Deblochează':'Unlock',exact:true}).click();await expect(page.locator('#private-detail')).toContainText(/Recorded attempts: 0|Încercări înregistrate: 0/);await page.getByRole('button',{name:lang==='ro'?'Blochează':'Lock',exact:true}).click();await expect(page.locator('#private-detail')).not.toContainText(/Recorded attempts|Încercări înregistrate/);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});
test('wrong password fails closed',async({page})=>{await page.goto('http://127.0.0.1:8766/index.html?view=about');await page.locator('#private-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(await sealPrivateBundle(bundle,pw))});await page.locator('#private-password').fill('incorrect-password');await page.getByRole('button',{name:'Unlock',exact:true}).click();await expect(page.locator('#private-status')).toHaveText('Unlock failed.');});

import catalog from './assets/v7-training/catalog.mjs';
test('all curriculum content files resolve',async({request})=>{let count=0;for(const m of catalog.modules){const res=await request.get('http://127.0.0.1:8766/assets/v7-training/content/'+m.id+'.json');expect(res.ok()).toBeTruthy();const data=await res.json();for(const l of m.lessons){expect(data[l.id]).toBeTruthy();count++;}}expect(count).toBe(192);});
for(const lang of ['en','ro'])test('training lesson sections '+lang,async({page})=>{await page.setViewportSize({width:390,height:844});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8766/index.html?view=training&lang='+lang);await expect(page.locator('#training-catalog .card')).toHaveCount(4);await page.locator('#training-catalog .card').first().click();await expect(page.locator('#training-catalog .card')).toHaveCount(10);await page.locator('#training-catalog .card').first().click();await page.locator('#training-catalog .card').first().click();await expect(page.locator('#lesson-sections .card')).toHaveCount(6);for(const section of ['theory','visual-lab','exercises','assessment','revision','references']){await page.locator('[data-section='+section+']').click();await expect(page.locator('#lesson-section-panel h3').first()).toBeVisible();await expect(page.locator('#lesson-section-panel')).not.toContainText(/Content could not be loaded|Conținutul nu a putut fi încărcat/);}expect(errors).toEqual([]);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});

for(const lang of ['en','ro'])for(const lesson of ['intro-intro','intro-02','intro-03'])test('interactive practice '+lang+' '+lesson,async({page})=>{await page.setViewportSize({width:390,height:844});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8766/index.html?view=training&stage=STAGE-01&module=intro&lesson='+lesson+'&lang='+lang+'#visual-lab');await expect(page.locator('.legacy-tools').first().locator('svg').first()).toBeVisible();await expect(page.locator('.legacy-tools').first()).not.toContainText(/could not be loaded|nu au putut fi încărcate/);await page.locator('[data-section=revision]').click();await expect(page.locator('.adaptive-tools .adaptive-tool').first()).toBeVisible();expect(await page.evaluate(()=>({study:typeof window.CNCStudy,storage:localStorage.length+sessionStorage.length}))).toEqual({study:'undefined',storage:0});expect(errors).toEqual([]);});

for(const lang of ['en','ro'])for(const width of [320,1440])test('library destinations '+lang+' '+width,async({page})=>{await page.setViewportSize({width,height:800});const errors=[];page.on('pageerror',e=>errors.push(e.message));for(const id of ['glossary','gm-code','formulas','metrology','tools','materials','drawings','machines','controls','tables','modules','documentation']){await page.goto('http://127.0.0.1:8766/index.html?view=library&lang='+lang);await expect(page.locator('#library-grid .card')).toHaveCount(12);await page.locator('[data-library-id='+id+']').click();await expect(page.locator('#library-title')).toBeVisible();await expect(page.locator('section[aria-labelledby=library-title] > div').first()).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}expect(errors).toEqual([]);});
test('library glossary code formula and documentation',async({page})=>{const base='http://127.0.0.1:8766/index.html?view=library&lang=en&record=';await page.goto(base+'glossary');await expect(page.locator('#glossary-results details')).toHaveCount(204);await page.goto(base+'gm-code');await expect(page.locator('#code-results details')).toHaveCount(50);await page.locator('#code-query').fill('G01');await expect(page.locator('#code-results details')).toHaveCount(1);await page.goto(base+'formulas');await page.locator('#diameter-r').fill('15');await expect(page.locator('#diameter output')).toHaveText('30 mm');await page.goto(base+'documentation');await expect(page.locator('#documentation-results details')).toHaveCount(24);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});

for(const lang of ['en','ro'])test('global knowledge '+lang,async({page})=>{await page.setViewportSize({width:390,height:844});const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8766/index.html?lang='+lang);const data=await page.evaluate(async()=>{const {loadKnowledge}=await import('./assets/v7-search/index.mjs');const a=await loadKnowledge();return {count:a.index.length,types:[...new Set(a.index.map(r=>r.type))].length,publicOnly:a.index.every(r=>(['training','library'].includes(r.destination.view)||(['exercise','project'].includes(r.type)&&r.destination.view==='about'&&['exercises','portfolio'].includes(r.destination.params.record))))};});expect(data).toEqual({count:615,types:12,publicOnly:true});await page.locator('#global-search').click();await page.locator('#search-query').fill('G01');await page.locator('#search-type').selectOption('code');await expect(page.locator('#search-results a').first()).toContainText('G01');await page.locator('#search-results a').first().click();await expect(page.locator('#code-reference')).toBeVisible();await expect(page.locator('#global-search')).toBeVisible();await page.locator('#global-search').click();await page.locator('#search-query').fill('diameter');await page.locator('#search-type').selectOption('formula');await expect(page.locator('#search-results a').first()).toBeVisible();await page.locator('#search-results a').first().click();await page.locator('.related-knowledge summary').click();await expect(page.locator('.related-knowledge a').first()).toBeVisible();expect(errors).toEqual([]);});
test('global search available on all four views and keyboard close',async({page})=>{for(const view of ['home','about','training','library']){await page.goto('http://127.0.0.1:8766/index.html?view='+view);await page.locator('#global-search').click();await expect(page.locator('#global-search-dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#global-search-dialog')).not.toBeVisible();await expect(page.locator('#global-search')).toBeFocused();}});

for(const lang of ['en','ro'])test('private mastery views '+lang,async({page})=>{const fixture={version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[{resourceId:'synthetic-resource',currentVersion:'v1',versions:[{id:'v1',criteria:[{id:'c1',required:true,evidenceType:'theory'}]}]}],attempts:[{id:'a1',resourceId:'synthetic-resource',criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',outcomes:{c1:true},origin:'chatgpt-reviewed'}]},reviews:[],skills:[],evidence:[]};await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang);await page.locator('#private-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(await sealPrivateBundle(fixture,pw))});await page.locator('#private-password').fill(pw);await page.getByRole('button',{name:lang==='ro'?'Deblochează':'Unlock',exact:true}).click();await page.locator('[data-record=dashboard]').click();await expect(page.locator('#private-detail')).toContainText('192');await expect(page.locator('#private-detail')).toContainText(/Officially mastered|Promovate oficial/);await page.locator('[data-record=assessments]').click();await page.locator('#private-detail details summary').click();await expect(page.locator('#private-detail')).toContainText(/Yes — unverified|Da — neverificat/);await expect(page.locator('#private-detail')).toContainText('100');await page.getByRole('button',{name:lang==='ro'?'Blochează':'Lock',exact:true}).click();await expect(page.locator('#private-detail')).not.toContainText('synthetic-resource');expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});

for(const lang of ['en','ro'])test('publication staging fails closed '+lang,async({page})=>{await page.goto('http://127.0.0.1:8766/index.html?view=training&lang='+lang);await page.locator('#publication-review summary').click();await page.locator('#publication-file').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({kind:'private-learning',secret:'synthetic-secret'}))});await page.locator('#publication-review button').first().click();await expect(page.locator('#publication-status')).toContainText('blocked-schema');await expect(page.locator('#publication-review')).not.toContainText('synthetic-secret');await page.locator('#publication-review button').nth(1).click();await expect(page.locator('#publication-status')).toHaveText(lang==='ro'?'Niciun pachet pregătit.':'Nothing staged.');expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});

test('release plan refuses empty history',async({page})=>{await page.goto('http://127.0.0.1:8766/index.html?view=training');expect(await page.evaluate(async()=>{const {prepareRelease}=await import('./assets/publication/release-plan.mjs');try{await prepareRelease([]);return false;}catch{return true;}})).toBe(true);await page.locator('#publication-review summary').click();await expect(page.getByRole('button',{name:'Export review plan'})).toBeDisabled();});

for(const lang of ['en','ro'])test('legacy route compatibility '+lang,async({page})=>{for(const [name,view,record] of [['dashboard','about','dashboard'],['roadmap','about','roadmap'],['journal','about','journal'],['skills','about','skills'],['certificates','about','certificates'],['projects','about','portfolio'],['exercises','about','exercises'],['fundamentals','library','modules'],['programming','library','gm-code'],['glossary','library','glossary'],['training','training',null],['about','about',null],['library','library',null]]){await page.goto('http://127.0.0.1:8766/'+name+'.html?lang='+lang);await expect(page.locator('html')).toHaveAttribute('lang',lang);await expect(page.locator('nav a[aria-current=page]')).toBeVisible();const u=new URL(page.url());expect(u.searchParams.get('view')).toBe(view);expect(u.searchParams.get('record')).toBe(record);if(view==='about')await expect(page.locator('#private-status')).toHaveText(lang==='ro'?'Date personale blocate.':'Private records locked.');}});
test('legacy public record and lesson links',async({page})=>{for(const [name,id] of [['glossary','TERM-094'],['programming','HAAS-MILL-G00']]){await page.goto('http://127.0.0.1:8766/'+name+'.html?record='+id);await expect(page.locator('#'+id)).toHaveAttribute('open','');}await page.goto('http://127.0.0.1:8766/training.html?stage=STAGE-01&module=intro&lesson=intro-intro#theory');await expect(page.locator('#training-catalog .lesson-header h2')).toBeVisible();await expect(page.locator('#training-catalog .lesson-header h2')).toHaveText('What is CNC Machining?');expect(new URL(page.url()).searchParams.get('lesson')).toBe('intro-intro');expect(new URL(page.url()).hash).toBe('#theory');});

for(const lang of ['en','ro'])test('public exercise and project plans '+lang,async({page})=>{for(const [route,id,kind,count] of [['exercises','EX-001','exercises',50],['projects','PRJ-001','projects',10]]){await page.goto('http://127.0.0.1:8766/'+route+'.html?lang='+lang+'&record='+id);await expect(page.locator('#public-'+kind+' > details')).toHaveCount(count);await expect(page.locator('#'+id)).toHaveAttribute('open','');await expect(page.locator('#private-status')).toHaveText(lang==='ro'?'Date personale blocate.':'Private records locked.');}});

test('legacy lesson-only deep link preserves context and retires reading mode',async({page})=>{await page.goto('http://127.0.0.1:8766/training.html?lesson=intro-intro&mode=full#theory');await expect(page.locator('#lesson-section-panel #theory')).toBeVisible();let u=new URL(page.url());expect(u.searchParams.get('stage')).toBe('STAGE-01');expect(u.searchParams.get('module')).toBe('intro');expect(u.searchParams.has('mode')).toBe(false);await page.getByRole('link',{name:'Română',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('lang','ro');u=new URL(page.url());expect(u.searchParams.get('lesson')).toBe('intro-intro');expect(u.hash).toBe('#theory');await expect(page.locator('#lesson-section-panel #theory')).toBeVisible();});

for(const lang of ['en','ro'])test('all indexed destinations '+lang,async({page})=>{test.setTimeout(240000);await page.goto('http://127.0.0.1:8766/index.html');const entries=await page.evaluate(async lang=>{const m=await import('/assets/v7-search/index.mjs');return (await m.loadIndex()).map(r=>({key:r.key,href:m.resultHref(r,lang),anchor:r.destination.anchor,plan:r.destination.params.legacyRecord}));},lang);expect(entries.length).toBe(615);for(const e of entries){await test.step(e.key,async()=>{await page.goto('http://127.0.0.1:8766/index.html'+e.href);await expect(page.locator('nav a[aria-current=page]')).toBeVisible();if(e.plan)await expect(page.locator('details[id="'+e.plan+'"][open]')).toHaveCount(1);else if(e.anchor)await expect(page.locator('[id="'+e.anchor+'"]')).toHaveCount(1);else await expect(page.locator('main h2')).toBeVisible();});}});
for(const lang of ['en','ro'])test('all public plan legacy anchors '+lang,async({page})=>{test.setTimeout(120000);await page.goto('http://127.0.0.1:8766/index.html');const plans=await page.evaluate(async()=>await (await fetch('/assets/v7-training/plans.json')).json());for(const [kind,route] of [['exercises','exercises'],['projects','projects']])for(const p of plans[kind]){await page.goto('http://127.0.0.1:8766/'+route+'.html?lang='+lang+'&record='+p.id);await expect(page.locator('[id="'+p.id+'"]')).toHaveAttribute('open','');}});

test('legacy redirects discard arbitrary private identifiers and hashes',async({page})=>{
 for(const route of ['journal','dashboard','skills','exercises','projects','glossary','programming','training']){
 await page.goto('http://127.0.0.1:8766/'+route+'.html?record=PRIVATE_MARKER&lesson=PRIVATE_MARKER&module=PRIVATE_MARKER&stage=PRIVATE_MARKER#PRIVATE_MARKER');
 await page.waitForURL('**/index.html?*');
 expect(page.url()).not.toContain('PRIVATE_MARKER');
 }
});
test('legacy training derives consistent public context from lesson',async({page})=>{
 await page.goto('http://127.0.0.1:8766/training.html?stage=STAGE-04&module=safety&lesson=intro-intro#theory');
 await page.waitForURL('**/index.html?*');
 const u=new URL(page.url());expect(u.searchParams.get('stage')).toBe('STAGE-01');expect(u.searchParams.get('module')).toBe('intro');expect(u.hash).toBe('#theory');
});

test('native route removes private parameters before language navigation',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record=journal&legacyRecord=PRIVATE_MARKER&secret=PRIVATE_MARKER#PRIVATE_MARKER');
 await expect(page.locator('nav a[aria-current=page]')).toBeVisible();
 expect(page.url()).not.toContain('PRIVATE_MARKER');
 await page.getByRole('link',{name:'Română',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('lang','ro');
 expect(page.url()).not.toContain('PRIVATE_MARKER');
});
test('native route rejects unknown anchor and reconciles training context',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&stage=STAGE-04&module=safety&lesson=intro-intro#PRIVATE_MARKER');
 await expect(page.locator('nav a[aria-current=page]')).toBeVisible();
 const u=new URL(page.url());expect(u.searchParams.get('module')).toBe('intro');expect(u.searchParams.get('stage')).toBe('STAGE-01');expect(u.hash).toBe('');
});

test('legacy allowlist matches public source catalogs exactly',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html');
 const result=await page.evaluate(async()=>{
 const {publicRouteIds}=await import('/assets/legacy-routes.mjs');
 const read=async p=>{const r=await fetch('/assets/'+p);if(!r.ok)throw Error('Unavailable catalog');return r.json();};
 const [terms,codes,plans]=await Promise.all([read('v7-library/glossary.json'),read('v7-library/programs.json'),read('v7-training/plans.json')]);
 return {actual:publicRouteIds,expected:{terms:terms.map(x=>x.id),codes:codes.map(x=>x.id),exercises:plans.exercises.map(x=>x.id),portfolio:plans.projects.map(x=>x.id)}};
 });
 expect(result.actual).toEqual(result.expected);
 for(const ids of Object.values(result.actual))expect(new Set(ids).size).toBe(ids.length);
});
test('native route fails closed when public anchor index unavailable',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html');
 const result=await page.evaluate(async()=>{const {sanitizeRoute}=await import('/assets/route-privacy.mjs');const r=await sanitizeRoute('?view=library&record=glossary&secret=PRIVATE_MARKER','#TERM-094',async()=>{throw Error('Unavailable');});return {query:r.q.toString(),hash:r.hash};});
 expect(result).toEqual({query:'view=library&lang=en&record=glossary',hash:''});
});
test('native plan route fails closed when plan catalog unavailable',async({page})=>{
 await page.route('**/v7-training/plans.json',route=>route.abort());
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record=exercises&legacyRecord=EX-001&secret=PRIVATE_MARKER');
 await expect(page.locator('nav a[aria-current=page]')).toBeVisible();
 const u=new URL(page.url());expect(u.searchParams.get('record')).toBe('exercises');expect(u.searchParams.has('legacyRecord')).toBe(false);expect(u.searchParams.has('secret')).toBe(false);
});
test('duplicate route parameters are not propagated',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&view=PRIVATE_MARKER&lang=ro&lang=en&record=journal#PRIVATE_MARKER');
 await expect(page.locator('nav a[aria-current=page]')).toBeVisible();
 expect(new URL(page.url()).search).toBe('?view=home&lang=en');expect(new URL(page.url()).hash).toBe('');
});

test('post-load private fragment removed and language link stays clean',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record=journal');
 await expect(page.locator('nav a[aria-current=page]')).toBeVisible();
 await page.evaluate(()=>{location.hash='PRIVATE_MARKER';});
 await expect.poll(()=>new URL(page.url()).hash).toBe('');
 const toggle=page.getByRole('link',{name:'Română',exact:true});
 await expect(toggle).not.toHaveAttribute('href',/PRIVATE_MARKER/);
 await toggle.click();await expect(page.locator('html')).toHaveAttribute('lang','ro');
 expect(page.url()).not.toContain('PRIVATE_MARKER');
});
test('post-load valid lesson section preserved across language switch',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&lesson=intro-intro#theory');
 await expect(page.locator('#lesson-section-panel #theory')).toBeVisible();
 await page.evaluate(()=>{location.hash='revision';});
 await expect(page.locator('#lesson-section-panel #revision')).toBeVisible();
 const toggle=page.getByRole('link',{name:'Română',exact:true});
 await expect(toggle).toHaveAttribute('href',/#revision$/);
 await toggle.click();await expect(page.locator('html')).toHaveAttribute('lang','ro');
 await expect(page.locator('#lesson-section-panel #revision')).toBeVisible();
});
test('post-load unknown topic anchor is removed',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&lesson=intro-intro#theory');
 await expect(page.locator('#lesson-section-panel #theory')).toBeVisible();
 await page.evaluate(()=>{location.hash='theory-topic-999999';});
 await expect.poll(()=>new URL(page.url()).hash).toBe('');
 await expect(page.getByRole('link',{name:'Română',exact:true})).not.toHaveAttribute('href',/#theory-topic-/);
});

test('rapid fragment changes preserve latest valid section',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&lesson=intro-intro#theory');
 await expect(page.locator('#lesson-section-panel #theory')).toBeVisible();
 await page.evaluate(()=>{location.hash='PRIVATE_MARKER';location.hash='assessment';location.hash='revision';});
 await expect(page.locator('#lesson-section-panel #revision')).toBeVisible();
 await expect(page.getByRole('link',{name:'Română',exact:true})).toHaveAttribute('href',/#revision$/);
 expect(new URL(page.url()).hash).toBe('#revision');
});
test('browser back and forward preserve lesson section context',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&lesson=intro-intro#theory');
 await expect(page.locator('#lesson-section-panel #theory')).toBeVisible();
 await page.evaluate(()=>{location.hash='revision';});
 await expect(page.locator('#lesson-section-panel #revision')).toBeVisible();
 await page.goBack();await expect(page.locator('#lesson-section-panel #theory')).toBeVisible();
 await page.goForward();await expect(page.locator('#lesson-section-panel #revision')).toBeVisible();
 await expect(page.getByRole('link',{name:'Română',exact:true})).toHaveAttribute('href',/#revision$/);
});
test('keyboard skip link focuses main without replacing lesson anchor',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&lesson=intro-intro#theory');
 await expect(page.locator('#lesson-section-panel #theory')).toBeVisible();
 await page.locator('.skip').focus();await page.keyboard.press('Enter');
 await expect(page.locator('main')).toBeFocused();expect(new URL(page.url()).hash).toBe('#theory');
});
test('history traversal with changed query reloads canonical route',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=home');
 await expect(page.locator('nav a[aria-current=page]')).toBeVisible();
 await page.evaluate(()=>{history.pushState(null,'','?view=about&record=journal&secret=PRIVATE_MARKER');history.pushState(null,'','?view=home&lang=en');});
 await page.goBack();
 await expect(page.locator('nav a[aria-current=page]')).toHaveText('About Me');
 expect(page.url()).not.toContain('PRIVATE_MARKER');
});


// ADR-V7-001: candidate About Me six-section regression.
for(const lang of ['en','ro'])for(const width of [320,390,768,1440])test('ADR About Me six cards '+lang+' '+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang);
 const grid=page.locator('.about-grid');
 await expect(grid.locator(':scope > button')).toHaveCount(6);
 await expect(grid.locator('.card-icon')).toHaveCount(6);
 await expect(grid.locator('.card p')).toHaveCount(0);
 await expect.poll(()=>grid.evaluate(g=>{const cards=[...g.children],cols=getComputedStyle(g).gridTemplateColumns.split(' ').length,rects=cards.map(c=>c.getBoundingClientRect());return [1,2,3].includes(cols)&&6%cols===0&&rects.every(r=>Math.abs(r.width-rects[0].width)<1&&Math.abs(r.height-rects[0].height)<1)&&g.scrollWidth<=g.clientWidth+1;})).toBe(true);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await grid.locator('[data-record=dashboard]').focus();await page.keyboard.press('Enter');
 await expect(grid.locator('[data-record=dashboard]')).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('#about-public-detail')).toContainText('192');
 await expect(page.locator('#private-status')).toHaveText(lang==='ro'?'Date personale blocate.':'Private records locked.');
});
for(const lang of ['en','ro'])test('ADR About Me section subviews and historical IDs '+lang,async({page})=>{
 const mappings={dashboard:['dashboard','progress','roadmap'],assessments:['assessments','exercises'],revision:['revision','retention'],skills:['skills'],courses:['courses','certificates'],portfolio:['portfolio']};
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang);
 for(const [section,ids] of Object.entries(mappings)){
  await page.locator('.about-grid [data-record='+section+']').click();
  await expect(page.locator('.about-grid [data-record='+section+']')).toHaveAttribute('aria-pressed','true');
  for(const id of ids){
   if(ids.length>1){await page.locator('[data-subview='+id+']').click();await expect(page.locator('[data-subview='+id+']')).toBeFocused();}
   if(id==='exercises'||id==='portfolio')await expect(page.locator('#about-public-detail #public-'+(id==='exercises'?'exercises':'projects')+' > details')).toHaveCount(id==='exercises'?50:10);
   await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang+'&record='+id);
   await expect(page.locator('.about-grid [data-record='+section+']')).toHaveAttribute('aria-pressed','true');
   if(ids.length>1)await expect(page.locator('[data-subview='+id+']')).toHaveAttribute('aria-pressed','true');
   expect(new URL(page.url()).searchParams.get('record')).toBe(id);
  }
 }
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang+'&record=journal');
 await expect(page.locator('.about-grid [aria-pressed=true]')).toHaveCount(0);
 await expect(page.locator('#about-public-detail')).toContainText(/repository/);
 await expect(page.locator('#private-status')).toHaveText(lang==='ro'?'Date personale blocate.':'Private records locked.');
});
test('ADR About Me public plans independent of encrypted session',async({page})=>{
 const fixture={version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[{resourceId:'synthetic-private-resource',currentVersion:'v1',versions:[{id:'v1',criteria:[{id:'c1',required:true,evidenceType:'theory'}]}]}],attempts:[{id:'a1',resourceId:'synthetic-private-resource',criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',outcomes:{c1:true},origin:'chatgpt-reviewed'}]},reviews:[],skills:[],evidence:[]};
 await page.goto('http://127.0.0.1:8766/exercises.html?record=EX-001');
 await expect(page.locator('#about-public-detail #public-exercises > details')).toHaveCount(50);
 await expect(page.locator('#EX-001')).toHaveAttribute('open','');
 await page.locator('#private-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(await sealPrivateBundle(fixture,pw))});
 await page.locator('#private-password').fill(pw);await page.getByRole('button',{name:'Unlock',exact:true}).click();
 await expect(page.locator('#private-detail')).toContainText('synthetic-private-resource');
 await expect(page.locator('#about-public-detail')).not.toContainText('synthetic-private-resource');
 await expect(page.locator('#EX-001')).toHaveAttribute('open','');
 await page.getByRole('button',{name:'Lock',exact:true}).click();
 await expect(page.locator('main')).not.toContainText('synthetic-private-resource');
 await expect(page.locator('#EX-001')).toHaveAttribute('open','');
 expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});


// ADR-V7-001: synchronized, allowlisted About Me navigation.
for(const lang of ['en','ro'])test('ADR navigation URL, focus and history '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang);
 await page.evaluate(()=>window.__navigationSentinel='synthetic');
 const record=()=>new URL(page.url()).searchParams.get('record');
 const grid=page.locator('.about-grid');
 await grid.locator('[data-record=dashboard]').click();expect(record()).toBe('dashboard');
 await page.locator('[data-subview=roadmap]').click();expect(record()).toBe('roadmap');
 await expect(page.locator('[data-subview=roadmap]')).toBeFocused();
 await grid.locator('[data-record=courses]').click();expect(record()).toBe('courses');
 await page.locator('[data-subview=certificates]').click();expect(record()).toBe('certificates');
 await page.goBack();await expect(page.locator('[data-subview=courses]')).toHaveAttribute('aria-pressed','true');expect(record()).toBe('courses');
 await page.goBack();await expect(page.locator('[data-subview=roadmap]')).toBeFocused();expect(record()).toBe('roadmap');
 await page.goForward();await expect(page.locator('[data-subview=courses]')).toBeFocused();
 await page.goForward();await expect(page.locator('[data-subview=certificates]')).toBeFocused();
 expect(await page.evaluate(()=>window.__navigationSentinel)).toBe('synthetic');
 const toggle=page.getByRole('link',{name:lang==='en'?'Română':'English',exact:true});
 await expect(toggle).toHaveAttribute('href',/record=certificates$/);
 await toggle.click();await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'ro':'en');
 await expect(page.locator('[data-subview=certificates]')).toHaveAttribute('aria-pressed','true');
});
for(const [record,target,other] of [['exercises','EX-050','portfolio'],['portfolio','PRJ-010','assessments']])test('ADR navigation preserves public plan deep link '+record,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record='+record+'&legacyRecord='+target);
 await expect(page.locator('#'+target)).toHaveAttribute('open','');
 await page.locator('.about-grid [data-record='+other+']').click();
 expect(new URL(page.url()).searchParams.has('legacyRecord')).toBe(false);
 await page.goBack();await expect(page.locator('#'+target)).toHaveAttribute('open','');
 const toggle=page.getByRole('link',{name:'Română',exact:true});await expect(toggle).toHaveAttribute('href',new RegExp('legacyRecord='+target+'$'));
 await toggle.click();await expect(page.locator('#'+target)).toHaveAttribute('open','');
 await expect(page.locator('html')).toHaveAttribute('lang','ro');
});
test('ADR navigation private query and fragment are not propagated',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record=exercises&legacyRecord=EX-001&legacyRecord=PRIVATE_MARKER#EX-002');
 await expect(page.locator('.about-grid')).toBeVisible();
 expect(new URL(page.url()).searchParams.has('legacyRecord')).toBe(false);
 await page.evaluate(()=>{history.pushState(null,'','?view=about&lang=en&record=portfolio&legacyRecord=PRIVATE_MARKER&secret=PRIVATE_MARKER#PRIVATE_MARKER');history.pushState(null,'','?view=about&lang=en&record=exercises');});
 await page.goBack();await expect(page.locator('.about-grid [data-record=portfolio]')).toHaveAttribute('aria-pressed','true');
 expect(page.url()).not.toContain('PRIVATE_MARKER');
 await expect(page.getByRole('link',{name:'Română',exact:true})).not.toHaveAttribute('href',/PRIVATE_MARKER/);
 await page.locator('.about-grid [data-record=dashboard]').click();
 expect(new URL(page.url()).search).toBe('?view=about&lang=en&record=dashboard');
 expect(await page.evaluate(()=>history.state)).toBe(null);
});
test('ADR navigation valid plan hash normalizes without reload',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record=exercises');
 await expect(page.locator('#EX-002')).toBeVisible();
 await page.evaluate(()=>{window.__navigationSentinel='synthetic';location.hash='EX-002';});
 await expect.poll(()=>new URL(page.url()).searchParams.get('legacyRecord')).toBe('EX-002');
 await expect(page.locator('#EX-002')).toHaveAttribute('open','');
 expect(new URL(page.url()).hash).toBe('');
 expect(await page.evaluate(()=>window.__navigationSentinel)).toBe('synthetic');
});
test('ADR navigation Owner Mode session stays local across in-page history',async({page})=>{
 const fixture={version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[{resourceId:'synthetic-private-resource',currentVersion:'v1',versions:[{id:'v1',criteria:[{id:'c1',required:true,evidenceType:'theory'}]}]}],attempts:[{id:'a1',resourceId:'synthetic-private-resource',criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',outcomes:{c1:true},origin:'chatgpt-reviewed'}]},reviews:[],skills:[],evidence:[]};
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record=assessments');
 await page.locator('#private-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(await sealPrivateBundle(fixture,pw))});
 await page.locator('#private-password').fill(pw);await page.getByRole('button',{name:'Unlock',exact:true}).click();
 await expect(page.locator('#private-detail')).toContainText('synthetic-private-resource');
 await page.locator('.about-grid [data-record=skills]').click();
 await page.goBack();await expect(page.locator('#private-detail')).toContainText('synthetic-private-resource');
 expect(page.url()).not.toContain('synthetic-private-resource');
 await expect(page.locator('#about-public-detail')).not.toContainText('synthetic-private-resource');
 expect(await page.evaluate(()=>history.state)).toBe(null);
 expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
 await page.getByRole('link',{name:'Română',exact:true}).click();
 await expect(page.locator('#private-status')).toHaveText('Date personale blocate.');
 await expect(page.locator('main')).not.toContainText('synthetic-private-resource');
});


// ADR-V7-001: candidate-only synthetic evidence preview; no publication gate.
for(const lang of ['en','ro'])test('ADR evidence default off and explicit preview '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang+'&record=dashboard&preview=true');
 const toggle=page.locator('.about-preview-toggle'),panel=page.locator('#synthetic-learning-preview');
 await expect(panel).toHaveCount(0);await expect(toggle).toHaveAttribute('aria-pressed','false');
 expect(new URL(page.url()).searchParams.has('preview')).toBe(false);
 await toggle.click();await expect(panel).toBeVisible();await expect(panel).toContainText(lang==='ro'?'Demonstrație sintetică':'Synthetic demonstration');
 await expect(panel).toContainText(lang==='ro'?'Mastery oficial':'Official mastery');
 await expect(page.locator('#private-status')).toHaveText(lang==='ro'?'Date personale blocate.':'Private records locked.');
 await toggle.click();await expect(panel).toHaveCount(0);await expect(toggle).toHaveAttribute('aria-pressed','false');
});
for(const lang of ['en','ro'])test('ADR evidence best latest retention and skills '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang+'&record=assessments');
 await page.locator('.about-preview-toggle').click();
 const p=page.locator('#synthetic-learning-preview'),a=p.locator('[data-synthetic-resource=synthetic-learning-a]');
 await expect(a.locator('[data-result-kind=bestResult]')).toContainText('2/2');
 await expect(a.locator('[data-result-kind=latestResult]')).toContainText('1/2');
 await expect(a.locator('[data-result-kind=latestAttempt]')).toContainText(lang==='ro'?'Incomplet':'Incomplete');
 await expect(p.locator('[data-synthetic-resource=synthetic-learning-b]')).toContainText(lang==='ro'?'Istoric — neverificat':'Legacy — unverified');
 await page.locator('.about-grid [data-record=revision]').click();
 await expect(p.locator('[data-synthetic-retention=synthetic-learning-a]')).toContainText(lang==='ro'?'Reținut':'Recalled');
 await expect(p.locator('[data-synthetic-retention=synthetic-learning-c]')).toContainText(lang==='ro'?'Nerecapitulat':'Not reviewed');
 await page.locator('.about-grid [data-record=skills]').click();
 await expect(p.locator('[data-synthetic-skill=synthetic-skill-a]')).toContainText(lang==='ro'?'Practic verificat':'Practical verified');
 await expect(p.locator('[data-synthetic-skill=synthetic-skill-a] dd').last()).toHaveText(lang==='ro'?'Nu':'No');
 await expect(p).not.toContainText('SYNTHETIC-REFERENCE-NOT-FOR-WEBSITE');
 await page.goBack();await expect(p.locator('[data-synthetic-retention=synthetic-learning-a]')).toBeVisible();
 expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});
test('ADR evidence all six sections without invented credentials or projects',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record=dashboard');
 await page.locator('.about-preview-toggle').click();
 const p=page.locator('#synthetic-learning-preview');
 for(const id of ['dashboard','assessments','revision','skills','courses','portfolio']){
  await page.locator('.about-grid [data-record='+id+']').click();await expect(p).toBeVisible();
  if(id==='courses'){await expect(p).toContainText('No credential is inferred');await page.locator('[data-subview=certificates]').click();await expect(p).toContainText('No credential is inferred');}
  if(id==='portfolio'){await expect(p).toContainText('not evidence of completion');await expect(page.locator('#public-projects > details')).toHaveCount(10);}
 }
 await page.locator('.about-grid [data-record=assessments]').click();await page.locator('[data-subview=exercises]').click();await expect(page.locator('#public-exercises > details')).toHaveCount(50);await expect(p).toContainText('not completed exercises');
 await page.getByRole('link',{name:'Română',exact:true}).click();await expect(page.locator('html')).toHaveAttribute('lang','ro');await expect(p).toHaveCount(0);await expect(page.locator('[data-subview=exercises]')).toHaveAttribute('aria-pressed','true');
});
test('ADR evidence synthetic preview isolated from Owner Mode',async({page})=>{
 const fixture={version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[{resourceId:'synthetic-owner-only',currentVersion:'v1',versions:[{id:'v1',criteria:[{id:'c1',required:true,evidenceType:'theory'}]}]}],attempts:[{id:'a1',resourceId:'synthetic-owner-only',criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',outcomes:{c1:true},origin:'chatgpt-reviewed'}]},reviews:[],skills:[],evidence:[]};
 await page.goto('http://127.0.0.1:8766/index.html?view=about&record=assessments');await page.locator('.about-preview-toggle').click();
 const p=page.locator('#synthetic-learning-preview'),before=await p.innerText();
 await page.locator('#private-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(await sealPrivateBundle(fixture,pw))});
 await page.locator('#private-password').fill(pw);await page.getByRole('button',{name:'Unlock',exact:true}).click();
 await expect(page.locator('#private-detail')).toContainText('synthetic-owner-only');await expect(p).not.toContainText('synthetic-owner-only');expect(await p.innerText()).toBe(before);
 await page.getByRole('button',{name:'Lock',exact:true}).click();await expect(page.locator('main')).not.toContainText('synthetic-owner-only');expect(await p.innerText()).toBe(before);
 expect(page.url()).not.toContain('synthetic-owner-only');expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});


// ADR-V7-001 integration regressions: real candidate DOM, no real evidence.
for(const lang of ['en','ro'])test('ASI browser plan state survives preview and history '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/exercises.html?lang='+lang+'&record=EX-001');
 const plans=page.locator('#public-exercises'),open=plans.locator('#EX-002');
 await expect(plans.locator(':scope > details')).toHaveCount(50);
 await open.locator(':scope > summary').click();await expect(open).toHaveAttribute('open','');
 await page.locator('.about-preview-toggle').click();await expect(page.locator('#synthetic-learning-preview')).toBeVisible();
 await expect(open).toHaveAttribute('open','');await expect(plans.locator('#EX-001')).toHaveAttribute('open','');
 await page.locator('.about-preview-toggle').click();await expect(page.locator('#synthetic-learning-preview')).toHaveCount(0);await expect(open).toHaveAttribute('open','');
 await page.locator('.about-grid [data-record=skills]').click();await page.goBack();await expect(plans.locator('#EX-001')).toHaveAttribute('open','');
 expect(new URL(page.url()).searchParams.get('legacyRecord')).toBe('EX-001');
});
for(const lang of ['en','ro'])test('ASI browser preview owner session and global search isolation '+lang,async({page})=>{
 const fixture={version:5,records:{version:4,curriculumRevision:'synthetic',criteria:[{resourceId:'synthetic-asi-owner-only',currentVersion:'v1',versions:[{id:'v1',criteria:[{id:'c1',required:true,evidenceType:'theory'}]}]}],attempts:[{id:'synthetic-attempt',resourceId:'synthetic-asi-owner-only',criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',outcomes:{c1:true},origin:'chatgpt-reviewed'}]},reviews:[],skills:[],evidence:[]};
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang+'&record=assessments');
 await page.locator('.about-preview-toggle').click();await expect(page.locator('#synthetic-learning-preview')).toContainText('synthetic-learning-a');
 await page.locator('#private-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(await sealPrivateBundle(fixture,pw))});
 await page.locator('#private-password').fill(pw);await page.getByRole('button',{name:lang==='ro'?'Deblochează':'Unlock',exact:true}).click();
 await expect(page.locator('#private-detail')).toContainText('synthetic-asi-owner-only');
 await expect(page.locator('#about-public-detail')).not.toContainText('synthetic-asi-owner-only');
 const index=await page.evaluate(async()=>{const m=await import('/assets/v7-search/index.mjs');return await m.loadIndex();});
 expect(index.length).toBe(615);expect(index.every(r=>(['training','library'].includes(r.destination.view)||(['exercise','project'].includes(r.type)&&r.destination.view==='about'&&['exercises','portfolio'].includes(r.destination.params.record))))).toBe(true);
 expect(JSON.stringify(index)).not.toMatch(/synthetic-asi-owner-only|synthetic-learning-a|NOT-FOR-WEBSITE/);
 await page.locator('#global-search').click();await page.locator('#search-query').fill('G01');await page.locator('#search-type').selectOption('code');
 await expect(page.locator('#search-results a').first()).toContainText('G01');await page.locator('#search-results a').first().click();
 await expect(page.locator('#code-reference')).toBeVisible();await page.goBack();await expect(page.locator('#private-status')).toHaveText(lang==='ro'?'Date personale blocate.':'Private records locked.');
 await expect(page.locator('#synthetic-learning-preview')).toHaveCount(0);await expect(page.locator('main')).not.toContainText('synthetic-asi-owner-only');
 expect(page.url()).not.toContain('synthetic-asi-owner-only');expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});

// CFP-01–03: all candidate visual placements and card identities, EN/RO.
for(const lang of ['en','ro'])test('VRC visual labels and geometry '+lang,async({page})=>{
 const lessons=[['intro','intro-intro'],['intro','intro-02'],['intro','intro-03'],['intro','intro-06'],['drawings','drawings-02'],['drawings','drawings-03'],['metrology','metrology-07'],['tools','tools-05'],['coordinates','coordinates-02'],['coordinates','coordinates-04'],['coordinates','coordinates-08'],['workholding','workholding-02']];
 const seen=[];
 for(const [module,lesson] of lessons){await page.goto('http://127.0.0.1:8766/index.html?view=training&lang='+lang+'&module='+module+'&lesson='+lesson+'#visual-lab');
 const expected=await page.evaluate(async({module,lesson,lang})=>{const data=await(await fetch('/assets/v7-training/content/'+module+'.json')).json(),{projectVisual}=await import('/assets/v7-training/visuals.mjs');return data[lesson].visuals.map(v=>projectVisual(v,lang));},{module,lesson,lang});
 const figures=page.locator('#lesson-section-panel figure[data-visual-id]');await expect(figures).toHaveCount(expected.length);
 for(const [i,v] of expected.entries()){const f=figures.nth(i);await expect(f).toHaveAttribute('data-visual-id',v.id);await expect(f.locator('img')).toHaveAttribute('alt',v.title);await expect(f.locator('figcaption')).toHaveText(v.caption);expect(await f.locator('img').evaluate(async img=>{await img.decode();return decodeURIComponent(img.src.split(',')[1]);})).toBe(v.svg);seen.push(v.id);}
 }
 expect(new Set(seen).size).toBe(16);
 await page.goto('http://127.0.0.1:8766/index.html?view=training&lang='+lang+'&lesson=intro-03#visual-lab');
 const figures=page.locator('#lesson-section-panel figure[data-visual-id]');await expect(figures).toHaveCount(3);expect(await figures.evaluateAll(fs=>fs.map(f=>f.dataset.visualId))).toEqual(['VIS-intro-03-machine-types','VIS-intro-03-turning-axes','VIS-intro-03-origins']);
 expect(await figures.nth(2).locator('img').evaluate(img=>decodeURIComponent(img.src.split(',')[1]))).toContain(lang==='ro'?'>Origine mașină<':'>Machine zero<');
});
for(const lang of ['en','ro'])test('VRC all revision card IDs and model answers '+lang,async({page})=>{
 let count=0;for(const lesson of ['intro-intro','intro-02','intro-03']){
 await page.goto('http://127.0.0.1:8766/index.html?view=training&lang='+lang+'&lesson='+lesson+'#revision');
 const expected=await page.evaluate(async id=>(await(await fetch('/assets/v7-training/revision.json')).json())[id].cards,lesson);
 const box=page.locator('#revision-flashcard'),answer=box.locator('#flashcard-answer');
 for(const [i,c] of expected.entries()){await expect(box).toHaveAttribute('data-card-id',c.id);await expect(box.locator('h4')).toHaveText(c.question[lang]);await expect(answer).toBeHidden();await box.getByRole('button',{name:lang==='ro'?'Arată răspunsul':'Show answer',exact:true}).click();await expect(answer).toHaveText(c.answer[lang]);count++;if(i<expected.length-1)await box.getByRole('button',{name:lang==='ro'?'Următor':'Next',exact:true}).click();}
 await expect(box.getByRole('button',{name:lang==='ro'?'Următor':'Next',exact:true})).toBeDisabled();
 }expect(count).toBe(52);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});


// IAF: practice data is synthetic, source definitions are separate D01.
for(const lang of ['en','ro'])test('IAF quiz randomized feedback and ephemeral retry '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&stage=STAGE-01&module=intro&lesson=intro-intro&lang='+lang+'#assessment');
 const form=page.locator('form[data-practice-quiz]'),fields=form.locator('fieldset');
 await expect(fields).toHaveCount(6);
 const source=await page.evaluate(async()=> (await(await fetch('/assets/v7-training/activities.json')).json())['intro-intro'].quiz);
 const order=await fields.evaluateAll(xs=>xs.map(x=>x.dataset.questionId));
 expect(order.slice().sort()).toEqual(source.map(x=>x.id).sort());
 await form.getByRole('button',{name:lang==='ro'?'Verifică răspunsurile':'Check answers'}).click();await expect(form.locator('[data-quiz-feedback]:visible')).toHaveCount(0);
 for(const q of source){const fs=form.locator('fieldset[data-question-id="'+q.id+'"]');await fs.locator('input[value="'+q.correct+'"]').check();}
 await form.getByRole('button',{name:lang==='ro'?'Verifică răspunsurile':'Check answers'}).click();await expect(form.locator('[data-quiz-feedback]:visible')).toHaveCount(6);
 for(const q of source)await expect(form.locator('fieldset[data-question-id="'+q.id+'"] [data-quiz-feedback]')).toContainText(q.feedback[lang]);
 await page.locator('[data-section=theory]').click();await page.locator('[data-section=assessment]').click();await expect(form.locator('[data-quiz-feedback]:visible')).toHaveCount(6);
 await form.getByRole('button',{name:lang==='ro'?'Reîncearcă':'Retry',exact:true}).click();await expect(form.locator('input:checked')).toHaveCount(0);
 await expect(form.locator('[data-quiz-feedback]:visible')).toHaveCount(0);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});
for(const lang of ['en','ro'])test('IAF adaptive draft comparison and clear '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&stage=STAGE-01&module=intro&lesson=intro-03&lang='+lang+'#revision');
 const p=page.locator('.adaptive-tools'),answer=p.getByLabel(lang==='ro'?'Răspunsul tău':'Your answer'),confidence=p.getByLabel(lang==='ro'?'Certitudine':'Confidence',{exact:true});
 await p.getByRole('button',{name:lang==='ro'?'Adaugă legătură':'Add link'}).click();await p.getByLabel('Concept A',{exact:true}).fill('SYNTHETIC-CONCEPT');
 await expect(confidence).toHaveCount(1);await expect(confidence).toHaveAccessibleName(lang==='ro'?'Certitudine':'Confidence');await expect(confidence).toHaveAttribute('id','adaptive-confidence-intro-03');
 await expect(p.locator('label[for="adaptive-confidence-intro-03"]')).toHaveText(lang==='ro'?'Certitudine':'Confidence');
 await answer.fill('SYNTHETIC-PRACTICE');await confidence.selectOption('3');await p.locator('textarea').first().fill('SYNTHETIC-DATA');
 await p.getByRole('button',{name:lang==='ro'?'Compară':'Compare',exact:true}).click();await p.getByRole('button',{name:lang==='ro'?'Necesită recapitulare':'Needs revision',exact:true}).click();
 await page.locator('[data-section=theory]').click();await page.locator('[data-section=revision]').click();
 await expect(answer).toHaveValue('SYNTHETIC-PRACTICE');await expect(answer).toBeDisabled();await expect(confidence).toHaveValue('3');await expect(p.getByLabel('Concept A',{exact:true})).toHaveValue('SYNTHETIC-CONCEPT');await expect(p.locator('textarea').first()).toHaveValue('SYNTHETIC-DATA');
 await expect(p.getByRole('button',{name:lang==='ro'?'Necesită recapitulare':'Needs revision',exact:true})).toBeDisabled();
 await page.goBack();await expect(answer).toHaveValue('SYNTHETIC-PRACTICE');await expect(confidence).toHaveValue('3');
 await page.goForward();await expect(answer).toHaveValue('SYNTHETIC-PRACTICE');
 await p.getByRole('button',{name:lang==='ro'?'Reîncearcă sarcina':'Retry task',exact:true}).click();await expect(answer).toHaveValue('');await expect(answer).toBeEnabled();await expect(confidence).toHaveValue('1');await expect(confidence).toBeEnabled();await expect(p.getByLabel('Concept A',{exact:true})).toHaveValue('SYNTHETIC-CONCEPT');await expect(p.locator('textarea').first()).toHaveValue('SYNTHETIC-DATA');
 await answer.fill('SYNTHETIC-SECOND');await page.getByRole('button',{name:lang==='ro'?'Șterge practica temporară':'Clear temporary practice',exact:true}).click();await expect(answer).toHaveValue('');await expect(answer).toBeEnabled();await expect(confidence).toHaveValue('1');await expect(p.getByLabel('Concept A',{exact:true})).toHaveCount(0);await expect(p.locator('textarea').first()).toHaveValue('');
 await answer.fill('SYNTHETIC-RESET');await page.reload();await expect(answer).toHaveValue('');expect(await page.evaluate(()=>({storage:localStorage.length+sessionStorage.length,study:typeof window.CNCStudy}))).toEqual({storage:0,study:'undefined'});
});
const iafCases=[
 ['intro-intro','process-selector','tool'],['intro-02','tolerance-calculator','tool'],['intro-02','workflow-sequence','tool'],
 ['intro-intro','cutting-animation','simulation'],['intro-intro','component-3d','simulation'],['intro-02','workflow-explorer','simulation'],
 ...['linear-axes','rotary-axes','remedial-compare','remedial-hmc','remedial-holes','remedial-turn','remedial-diameter'].map(id=>['intro-03',id,'simulation'])
];
for(const [lesson,id,kind] of iafCases)test('IAF individual '+id,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=training&stage=STAGE-01&module=intro&lesson='+lesson+'&lang=en#visual-lab');
 const p=page.locator('[data-'+kind+'-id="'+id+'"]'),status=p.locator('[role=status]');await expect(p).toBeVisible();
 const range=async(i,v)=>p.locator('input[type=range]').nth(i).evaluate((e,v)=>{e.value=String(v);e.dispatchEvent(new Event('input',{bubbles:true}));},v);
 if(id==='process-selector'){await p.locator('select').selectOption('shaft');await expect(status).toContainText('turning');await p.locator('select').selectOption('plate');await expect(status).toContainText('milling');}
 else if(id==='tolerance-calculator'){await p.locator('input').nth(2).fill('100.02');await expect(status).toContainText('Within dimensional limits');await p.locator('input').nth(2).fill('100.08');await expect(status).toContainText('Outside dimensional limits');}
 else if(id==='workflow-sequence'){const initial=["1. Setup and first-part machining","2. Requirements and drawing","3. Final inspection","4. Material preparation","5. Packing and dispatch","6. Process planning","7. First-off inspection","8. Programming","9. Production"];await expect(p.locator('.workflow-step-name')).toHaveText(initial);const before=await p.locator('.workflow-step-name').allTextContents();await p.locator('.workflow-order li').nth(1).getByRole('button',{name:/Move up/}).click();expect(await p.locator('.workflow-step-name').allTextContents()).not.toEqual(before);await p.getByRole('button',{name:'Check sequence',exact:true}).click();await expect(status).toContainText('Not yet correct');await p.getByRole('button',{name:'Reset',exact:true}).click();await expect(p.locator('.workflow-step-name')).toHaveText(initial);expect(await p.locator('.workflow-step-name').allTextContents()).toEqual(before);await expect(status).toBeEmpty();}
 else if(id==='cutting-animation'){await p.locator('select').selectOption('turn');await expect(p.locator('svg')).toContainText('Workpiece rotates');await p.getByRole('button',{name:'Play',exact:true}).click();await expect(status).toHaveText('Playing');await p.getByRole('button',{name:'Pause',exact:true}).click();await expect(status).toHaveText('Paused');await p.getByRole('button',{name:'Reset',exact:true}).click();await expect(status).toHaveText('Reset');}
 else if(id==='component-3d'){await p.locator('select').selectOption('cylinder');await range(0,60);await expect(status).toContainText('60°');await p.getByRole('button',{name:'Reset view'}).click();await expect(status).toContainText('35°');}
 else if(id==='workflow-explorer'){await p.getByRole('button',{name:'Next',exact:true}).click();await expect(status).toContainText('2/9');await range(0,9);await expect(status).toContainText('9/9');await expect(p.getByRole('button',{name:'Next',exact:true})).toBeDisabled();}
 else if(id==='linear-axes'){await range(0,20);await range(1,-10);await expect(status).toContainText('X 20 / Y -10');}
 else if(id==='rotary-axes'){await p.locator('select').selectOption('B');await range(0,45);await expect(status).toHaveText('B = 45°');}
 else if(id==='remedial-compare'){await p.locator('select').selectOption('Lathe');await expect(p.locator('input[type=range]').nth(1)).toBeDisabled();await range(0,15);await expect(status).toContainText('X 15 / Z 0');}
 else if(id==='remedial-hmc'){await range(0,15);await range(2,-10);await expect(status).toContainText('X 15 / Y 0 / Z -10');}
 else if(id==='remedial-holes'){await range(0,10);await range(2,-10);await expect(p.locator('[data-hole-target]')).toHaveAttribute('cx','120');await expect(p.locator('[data-hole-tool]')).toHaveAttribute('x','250');}
 else if(id==='remedial-turn'){await p.locator('select').selectOption('Boring');await range(1,7);await expect(status).toContainText('ID 38 mm');await range(0,50);await expect(status).toContainText('Z 50%');}
 else if(id==='remedial-diameter'){await range(0,80);await range(1,30);await expect(status).toContainText('Wall 25 mm');}
 expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});


// Regression: same fixed sequence, mutable copy, exact reset and lesson-owned state.
for(const lang of ['en','ro'])test('IAR workflow reset and lesson session lifecycle '+lang,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:8766/index.html?view=training&stage=STAGE-01&module=intro&lesson=intro-02&lang='+lang+'#visual-lab');
 const p=page.locator('[data-tool-id="workflow-sequence"]'),names=p.locator('.workflow-step-name'),status=p.locator('[role=status]'),tolerance=page.locator('[data-tool-id="tolerance-calculator"] input').nth(2);
 const initial=(lang==='ro'?['Reglaj și prelucrarea primei piese','Cerințe și desen','Inspecție finală','Pregătire material','Ambalare și expediere','Planificare','Inspecția primei piese','Programare','Producție']:["Setup and first-part machining","Requirements and drawing","Final inspection","Material preparation","Packing and dispatch","Process planning","First-off inspection","Programming","Production"]).map((s,i)=>(i+1)+'. '+s);
 await expect(names).toHaveText(initial);
 const move=()=>p.locator('.workflow-order li').nth(1).getByRole('button',{name:lang==='ro'?/^Mută sus:/:/^Move up:/}).click();
 const reset=p.getByRole('button',{name:lang==='ro'?'Resetează':'Reset',exact:true});
 const check=p.getByRole('button',{name:lang==='ro'?'Verifică ordinea':'Check sequence',exact:true});
 await move();const changed=[...initial];changed[0]='1. '+initial[1].slice(3);changed[1]='2. '+initial[0].slice(3);await expect(names).toHaveText(changed);
 await tolerance.fill('100.02');
 await page.locator('[data-section=theory]').click();await page.locator('[data-section=visual-lab]').click();
 await expect(names).toHaveText(changed);await expect(tolerance).toHaveValue('100.02');
 await check.click();await expect(status).toContainText(lang==='ro'?'Ordinea nu este încă corectă':'Not yet correct');await reset.click();await expect(names).toHaveText(initial);await expect(status).toBeEmpty();
 await move();await reset.click();await reset.click();await expect(names).toHaveText(initial);
 // The correct order is checked by the existing engine after moves, not bypassed.
 const correct=(lang==='ro'?['Cerințe și desen','Planificare','Pregătire material','Programare','Reglaj și prelucrarea primei piese','Inspecția primei piese','Producție','Inspecție finală','Ambalare și expediere']:['Requirements and drawing','Process planning','Material preparation','Programming','Setup and first-part machining','First-off inspection','Production','Final inspection','Packing and dispatch']);
 for(let i=0;i<correct.length;i++){for(let guard=0;guard<9;guard++){const values=(await names.allTextContents()).map(s=>s.replace(/^\d+\. /,''));const j=values.indexOf(correct[i]);expect(j).toBeGreaterThanOrEqual(i);if(j===i)break;await p.locator('.workflow-order li').nth(j).getByRole('button',{name:lang==='ro'?/^Mută sus:/:/^Move up:/}).click();}}
 await expect(names).toHaveText(correct.map((s,i)=>(i+1)+'. '+s));await check.click();await expect(status).toHaveText(lang==='ro'?'Ordine corectă.':'Correct sequence.');
 await page.getByRole('button',{name:lang==='ro'?'Șterge practica temporară':'Clear temporary practice',exact:true}).click();
 await expect(names).toHaveText(initial);await expect(tolerance).toHaveValue('100.08');await expect(status).toBeEmpty();
 await move();await page.reload();await expect(names).toHaveText(initial);
 expect(errors).toEqual([]);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});


// EPM: all public definitions remain available, metadata absence is explicit.
for(const lang of ['en','ro'])test('EPM all plan metadata and preserved definitions '+lang,async({page})=>{
 for(const [kind,route,id] of [['exercises','exercises','EX-050'],['projects','projects','PRJ-010']]){
 await page.goto('http://127.0.0.1:8766/'+route+'.html?lang='+lang+'&record='+id);
 const root=page.locator('#public-'+kind),cards=root.locator(':scope > details');
 const expected=await page.evaluate(async({kind,lang})=>{const [p,m]=await Promise.all(['plans.json','plan-metadata-gaps.json'].map(x=>fetch('/assets/v7-training/'+x).then(r=>r.json())));return p[kind].map(x=>({id:x.id,title:x.title[lang],mode:x.mode[lang],body:x.body?.[lang]??'',solution:x.solution?.[lang]??null,objective:x.objective?.[lang]??null,difficulty:kind==='projects'?x.difficulty[lang]:null,gaps:m.gaps[kind].find(g=>g.id===x.id)?.fields??[]}));},{kind,lang});
 await expect(cards).toHaveCount(expected.length);await expect(root.locator('[data-plan-metadata-unavailable]')).toHaveCount(0);
 const actual=await cards.evaluateAll(xs=>xs.map(d=>({id:d.id,title:d.querySelector(':scope > summary').textContent,paragraphs:[...d.querySelectorAll(':scope > p')].map(p=>p.textContent),solution:d.querySelector(':scope > details > p')?.textContent??null,fields:[...d.querySelectorAll('dd[data-metadata-field]')].map(e=>({field:e.dataset.metadataField,status:e.dataset.metadataStatus,text:e.textContent})),links:d.querySelectorAll('a').length})));
 for(const [i,p] of expected.entries()){
 const a=actual[i];expect(a.id).toBe(p.id);expect(a.title).toBe(p.id+' · '+p.title);expect(a.paragraphs).toEqual([p.mode,p.body,...(kind==='projects'?[p.objective]:[])]);expect(a.solution).toBe(p.solution);expect(a.links).toBe(0);
 expect(a.fields).toEqual((kind==='exercises'?['category','difficulty','links']:['difficulty','links']).map(field=>{const preserved=kind==='projects'&&field==='difficulty',gap=p.gaps.includes(field);return {field,status:preserved?'preserved':gap?'historical-gap':'not-documented',text:preserved?p.difficulty:gap?(lang==='ro'?'Diferență istorică documentată; valoare indisponibilă în sursele separate.':'Documented historical difference; value unavailable in separate sources.'):(lang==='ro'?'Nedocumentat în auditul de paritate; nicio valoare dedusă.':'Not documented in the parity audit; no value inferred.')};}));
 }
 await expect(root.locator('[data-metadata-status=historical-gap]')).toHaveCount(kind==='exercises'?128:8);
 await expect(root.locator('[id="'+id+'"]')).toHaveAttribute('open','');
 await expect(page.locator('#private-status')).toHaveText(lang==='ro'?'Date personale blocate.':'Private records locked.');
 }
 expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});
test('EPM malformed metadata registry fails closed without losing base plans',async({page})=>{
 await page.route('**/plan-metadata-gaps.json',route=>route.fulfill({json:{schemaVersion:1,kind:'educational-plan-metadata-gaps',source:{},gaps:{},injected:'SYNTHETIC-UNREVIEWED'}}));
 await page.goto('http://127.0.0.1:8766/exercises.html?record=EX-004');
 const root=page.locator('#public-exercises');await expect(root.locator(':scope > details')).toHaveCount(50);
 await expect(root.locator('[data-plan-metadata-unavailable]')).toBeVisible();await expect(root.locator('[data-metadata-field]')).toHaveCount(0);await expect(root).not.toContainText('SYNTHETIC-UNREVIEWED');await expect(root.locator('#EX-004')).toHaveAttribute('open','');await expect(root.locator('#EX-004 > details')).toHaveCount(1);
});

// SRN: historical aliases resolve to exact semantic resources in both languages.
for(const lang of ['en','ro'])test('SRN all 59 legacy aliases and canonical targets '+lang,async({page})=>{
 test.setTimeout(120000);await page.goto('http://127.0.0.1:8766/index.html');
 const entries=await page.evaluate(async lang=>{const m=await import('/assets/v7-search/index.mjs');return (await m.loadIndex()).filter(x=>x.anchorAliases).map(x=>({type:x.type,title:x.title[lang],anchor:x.destination.anchor,alias:x.anchorAliases[0],href:m.resultHref(x,lang).split('#')[0]}));},lang);
 expect(entries.length).toBe(59);
 for(const x of entries){await page.goto('http://127.0.0.1:8766/index.html'+x.href+'#'+x.alias);await expect.poll(()=>new URL(page.url()).hash).toBe('#'+x.anchor);const target=page.locator('[id="'+x.anchor+'"]');await expect(target).toHaveCount(1);if(x.type==='topic'){await expect(target).toHaveText(x.title);await expect(target).toBeFocused();}else{await expect(target).toHaveAttribute('open','');await expect(target.locator('summary')).toHaveText(x.title);}await expect(page.getByRole('link',{name:lang==='en'?'Română':'English',exact:true})).toHaveAttribute('href',new RegExp('#'+x.anchor+'$'));}
 expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
});
test('SRN same-page alias history and wrong context fail closed',async({page})=>{
 await page.goto('http://127.0.0.1:8766/training.html?lesson=intro-02&lang=en#theory-topic-2');
 const a='theory-topic-intro-02-manufacturing-workflow',b='theory-topic-intro-02-planning-preparation';await expect(page.locator('#'+a)).toBeFocused();
 await page.evaluate(()=>{location.hash='theory-topic-3';});await expect.poll(()=>new URL(page.url()).hash).toBe('#'+b);await expect(page.locator('#'+b)).toBeFocused();
 await page.goBack();await expect(page.locator('#'+a)).toBeFocused();
 await page.evaluate(()=>{location.hash='theory-topic-intro-03-machine-types';});await expect.poll(()=>new URL(page.url()).hash).toBe('');await expect(page.locator('#theory-topic-intro-03-machine-types')).toHaveCount(0);
 await page.goto('http://127.0.0.1:8766/library.html?record=documentation&lang=en#DOC-001');await expect(page.locator('#documentation-results details[open]')).toHaveCount(1);
 const id=await page.locator('#documentation-results details[open]').getAttribute('id');expect(id).toMatch(/^DOC-[a-z]/);
 await page.evaluate(()=>{location.hash='DOC-002';});await expect.poll(()=>new URL(page.url()).hash).toMatch(/^#DOC-[a-z]/);await expect(page.locator('[id="'+(new URL(page.url()).hash.slice(1))+'"]')).toHaveAttribute('open','');
});
test('SRN reference review preserves sources and distinguishes alternate and indexed-only',async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html?view=library&record=documentation&lang=en#DOC-haas-mill-m-codes-ro');
 const list=page.locator('#documentation-results'),haas=list.locator('#DOC-haas-mill-m-codes-ro');
 await expect(list.locator('[data-reference-availability=retrieved]')).toHaveCount(22);await expect(haas).toHaveAttribute('data-reference-availability','alternate-retrieved');
 await expect(haas.getByRole('link',{name:'Checked official alternate'})).toHaveAttribute('href','https://www.haascnc.com/ro/service/online-operator-s-manuals/mill-operator-s-manual/mill---m-codes.html');
 await expect(haas.getByRole('link',{name:'Original documentation'})).toHaveAttribute('href','https://legacy-aem.haascnc.com/ro/service/online-operator-s-manuals/mill-operator-s-manual/mill---m-codes.html');
 await expect(list.locator('#DOC-ilac-g8')).toHaveAttribute('data-reference-availability','indexed-only');await expect(haas).toContainText('Full technical verification pending');
});

for(const lang of ['en','ro'])test('PES educational status without public print '+lang,async({page})=>{await page.goto('http://127.0.0.1:8766/training.html?lesson=intro-intro&lang='+lang+'#theory');await expect(page.locator('[data-educational-status]')).toHaveAttribute('data-educational-status','developed-theory');await expect(page.locator('.lesson-print-button,#lesson-print-profile,#lesson-print-sheet')).toHaveCount(0);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});
for(const lang of ['en','ro'])test('PESR exact educational model answers '+lang,async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));const url='http://127.0.0.1:8766/index.html?view=training&lang='+lang+'&lesson=intro-intro';await page.goto(url);await expect(page.locator('#lesson-section-panel')).toHaveAttribute('data-ready','true');
 const expected=await page.evaluate(async()=>{const a=(await(await fetch('/assets/v7-training/activities.json')).json())['intro-intro'],r=(await(await fetch('/assets/v7-training/revision.json')).json())['intro-intro'];return {a,r};});
 const exercises=page.locator('[aria-labelledby=exercises] details');await expect(exercises).toHaveCount(expected.a.exercises.length);for(const [i,q] of expected.a.exercises.entries()){await expect(exercises.nth(i).locator('p')).toBeHidden();await exercises.nth(i).locator('summary').click();await expect(exercises.nth(i).locator('p')).toHaveText(q.answer[lang]);}
 const form=page.locator('form[data-practice-quiz]');await expect(form.locator('[data-quiz-feedback]:visible')).toHaveCount(0);for(const q of expected.a.quiz)await form.locator('fieldset[data-question-id="'+q.id+'"] input[value="'+q.correct+'"]').check();await form.getByRole('button',{name:lang==='ro'?'Verifică răspunsurile':'Check answers'}).click();for(const q of expected.a.quiz){const f=form.locator('fieldset[data-question-id="'+q.id+'"] [data-quiz-feedback]');await expect(f).toContainText(q.options[q.correct][lang]);await expect(f).toContainText(q.feedback[lang]);}
 const box=page.locator('#revision-flashcard');for(const [i,q] of expected.r.cards.entries()){await expect(box).toHaveAttribute('data-card-id',q.id);await expect(box.locator('#flashcard-answer')).toBeHidden();await box.getByRole('button',{name:lang==='ro'?'Arată răspunsul':'Show answer',exact:true}).click();await expect(box.locator('#flashcard-answer')).toHaveText(q.answer[lang]);if(i<expected.r.cards.length-1)await box.getByRole('button',{name:lang==='ro'?'Următor':'Next',exact:true}).click();}
 expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);expect(errors).toEqual([]);
 await page.goto(url.replace('intro-intro','intro-04')+'#theory');await expect(page.locator('[data-educational-status]')).toHaveAttribute('data-educational-status','reference-summary');
});

for(const lang of ['en','ro'])test('LRCS six-section preview lifecycle '+lang,async({page})=>{await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang);await page.locator('.about-preview-toggle').click();for(const id of ['dashboard','assessments','revision','skills','courses','portfolio']){await page.locator('[data-record='+id+']').click();await expect(page.locator('[data-synthetic-contract=v1]')).toBeVisible();}await expect(page.locator('[data-selection-status=empty]')).toContainText(lang==='ro'?'Selecție goală':'Empty selection');await page.locator('[data-record=courses]').click();await expect(page.locator('[data-selection-status=unavailable]')).toContainText(lang==='ro'?'Indisponibil':'Unavailable');await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await expect(page.locator('#synthetic-learning-preview')).toHaveCount(0);await page.reload();await expect(page.locator('#synthetic-learning-preview')).toHaveCount(0);expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});

for(const lang of ['en','ro'])test('LRCI encrypted export and preview isolation '+lang,async({page})=>{
 const {openPrivateBundle}=await import('./assets/private/private-records.mjs');
 const fixture={version:5,records:{version:4,curriculumRevision:'synthetic-export',criteria:[],attempts:[]},reviews:[],skills:[],evidence:[]};
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang+'&record=dashboard');
 await page.locator('.about-preview-toggle').click();await expect(page.locator('[data-synthetic-contract=v1]')).toBeVisible();
 await page.locator('#private-file').setInputFiles({name:'synthetic.json',mimeType:'application/json',buffer:Buffer.from(await sealPrivateBundle(fixture,pw))});
 await page.locator('#private-password').fill(pw);await page.getByRole('button',{name:lang==='ro'?'Deblochează':'Unlock',exact:true}).click();
 const save=page.getByRole('button',{name:lang==='ro'?'Exportă copia criptată':'Export encrypted backup',exact:true});await expect(save).toBeEnabled();
 await page.locator('#private-password').fill(pw);const pending=page.waitForEvent('download');await save.click();const download=await pending;
 const stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);const raw=Buffer.concat(chunks).toString('utf8');{expect(raw).not.toContain('synthetic-export');expect(await openPrivateBundle(raw,pw)).toEqual(fixture);}
 await page.getByRole('button',{name:lang==='ro'?'Blochează':'Lock',exact:true}).click();await expect(save).toBeDisabled();
 await page.evaluate(()=>window.dispatchEvent(new Event('pagehide')));await expect(page.locator('#synthetic-learning-preview')).toHaveCount(0);await page.reload();await expect(save).toBeDisabled();expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
 const index=await page.evaluate(async()=>{const m=await import('/assets/v7-search/index.mjs');return await m.loadIndex();});expect(index.length).toBe(615);expect(JSON.stringify(index)).not.toMatch(/synthetic-export|synthetic-six-section-review|mapped-activities|NOT-FOR-WEBSITE/);
});

test('UPM-RQA browser legacy unbound mount denied without DOM mutation',async({page})=>{await page.goto('http://127.0.0.1:8766/index.html');expect(await page.evaluate(async()=>{const m=await import('/assets/v7-training/synthetic-review-view.mjs');const root=document.createElement('div');root.textContent='synthetic-existing';document.body.append(root);try{try{m.mountSyntheticReview(root,JSON.stringify(m.syntheticPackage()),'D01','ro');return false;}catch{return root.textContent==='synthetic-existing'&&root.children.length===0;}}finally{root.remove();}})).toBeTruthy();});

import {boundFixture} from './bound-review-fixture.mjs';
for(const lang of ['en','ro'])for(const profile of ['study','practice'])test('UPM-RQA bound DOM print '+lang+' '+profile,async({page})=>{await page.goto('http://127.0.0.1:8766/index.html');const result=await page.evaluate(async({f,lang,profile})=>{const m=await import('/assets/v7-training/synthetic-review-view.mjs');const root=document.createElement('div');document.body.append(root);const marker=document.createElement('p');marker.textContent='synthetic-parent-only-marker';root.append(marker);const p=await m.mountBoundSyntheticReview(root,f.snapshot,f.expected,f.raw,'D01',lang,profile);document.body.append(marker);let printed;const original=root.append;root.append=function(...nodes){original.apply(this,nodes);for(const n of nodes)if(n.tagName==='IFRAME')n.contentWindow.print=()=>{printed={text:n.contentDocument.body.textContent,digest:n.contentDocument.querySelector('article').dataset.digest};};};try{root.querySelector('button').click();return {printed,digest:p.digest,clean:!root.querySelector('iframe'),sections:root.querySelectorAll('section').length};}finally{root.remove();marker.remove();}},{f:boundFixture(),lang,profile});expect(result.printed.digest).toBe(result.digest);expect(result.printed.text).not.toContain('synthetic-parent-only-marker');expect(result.clean).toBeTruthy();expect(result.sections).toBe(6);const answer=lang==='ro'?'Răspuns sintetic':'Synthetic answer';if(profile==='study')expect(result.printed.text).toContain(answer);else expect(result.printed.text).not.toContain(answer);});

test('UPM-RHQA browser rejected binding preserves existing DOM and detached target denied',async({page})=>{await page.goto('http://127.0.0.1:8766/index.html');expect(await page.evaluate(async f=>{const m=await import('/assets/v7-training/synthetic-review-view.mjs');const root=document.createElement('div');root.textContent='synthetic-existing';document.body.append(root);try{let denied=false;try{await m.mountBoundSyntheticReview(root,f.snapshot+' ',f.expected,f.raw,'D01','en');}catch{denied=true;}const intact=root.textContent==='synthetic-existing'&&root.children.length===0;root.remove();let detached=false;try{await m.mountBoundSyntheticReview(root,f.snapshot,f.expected,f.raw,'D01','en');}catch{detached=true;}return denied&&intact&&detached&&root.textContent==='synthetic-existing';}finally{root.remove();}},boundFixture())).toBeTruthy();});
test('UPM-RHQA print cleanup on render and print exceptions',async({page})=>{await page.goto('http://127.0.0.1:8766/index.html');expect(await page.evaluate(async()=>{const {printIsolatedReview}=await import('/assets/v7-training/print-view.mjs');const root=document.createElement('div');document.body.append(root);try{let render=false,print=false,append=false;try{printIsolatedReview(root,()=>{throw Error('synthetic-render');});}catch{render=!root.querySelector('iframe');}const original=root.append;root.append=function(n){original.call(this,n);n.contentWindow.print=()=>{throw Error('synthetic-print');};};try{printIsolatedReview(root,d=>d.createElement('article'));}catch{print=!root.querySelector('iframe');}root.append=function(n){original.call(this,n);throw Error('synthetic-append');};try{printIsolatedReview(root,d=>d.createElement('article'));}catch{append=!root.querySelector('iframe');}return render&&print&&append;}finally{root.remove();}})).toBeTruthy();});

for(const lang of ['en','ro'])test('UPM synthetic index isolated navigation '+lang,async({page})=>{await page.goto('http://127.0.0.1:8766/index.html');const result=await page.evaluate(async({f,lang})=>{const {createSyntheticIndex}=await import('/assets/v7-search/synthetic-index.mjs');const a=await createSyntheticIndex(f.snapshot,f.expected,f.raw);const root=document.createElement('div');document.body.append(root);try{a.mount(root,lang);const links=[...root.querySelectorAll('a')];return {digest:root.firstChild.dataset.digest,targets:links.map(l=>{l.click();return document.activeElement.id===l.hash.slice(1);}),text:root.textContent};}finally{root.remove();}},{f:boundFixture(),lang});expect(result.digest).toBe(JSON.parse(boundFixture().snapshot).digest);expect(result.targets).toEqual([true,true]);expect(result.text).not.toMatch(/Synthetic answer|Răspuns sintetic/);});

for(const lang of ['en','ro'])test('UPM unified graph navigation '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html');
 const result=await page.evaluate(async ({lang,f})=>{
  const {createSyntheticGraph}=await import('/assets/v7-search/synthetic-graph.mjs');
  const graph=await createSyntheticGraph(f.snapshot,f.expected,f.raw),root=document.createElement('div');
  root.id='synthetic-topic-graph';
  document.body.append(root);
  const mounted=graph.mount(root,lang);
  return {digest:mounted.digest,revision:mounted.revision};
 },{lang,f:boundFixture()});
 expect(result.digest).toBe(JSON.parse(boundFixture().snapshot).digest);
 expect(result.revision).toBe('synthetic-renderer-v1');
 const link=page.locator('#synthetic-topic-graph a').first();
 await expect(link).toHaveText(lang==='ro'?'Prelucrare sintetică':'Synthetic machining');
 await link.click();
 await expect(page).toHaveURL(/#synthetic-graph-\d+-topic-synthetic-machining$/);
 await expect(page.locator('#synthetic-topic-graph section').first()).toBeFocused();
 await page.goBack();
 await expect(page).not.toHaveURL(/#synthetic-graph-\d+-topic-synthetic-machining$/);
 await page.goForward();
 await expect(page.locator('#synthetic-topic-graph section').first()).toBeFocused();
 await expect(page.locator('#synthetic-topic-graph')).not.toContainText(/Synthetic answer|Răspuns sintetic/);
});

for(const lang of ['en','ro'])test('UPM-44 integrated isolated review '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html');
 const result=await page.evaluate(async({f,lang})=>{
  const {createUnifiedReview}=await import('/assets/v7-training/unified-review.mjs');
  const {mountBoundSyntheticReview}=await import('/assets/v7-training/synthetic-review-view.mjs');
  const u=await createUnifiedReview(f.snapshot,f.expected,f.raw),roots=Array.from({length:3},()=>document.createElement('div'));document.body.append(...roots);
  try{const l=await mountBoundSyntheticReview(roots[0],f.snapshot,f.expected,f.raw,'D01',lang);u.index.mount(roots[1],lang);u.graph.mount(roots[2],lang);
   const digests=roots.map(r=>r.firstChild.dataset.digest);let printed;const append=roots[0].append;roots[0].append=function(...nodes){append.apply(this,nodes);for(const n of nodes)if(n.tagName==='IFRAME')n.contentWindow.print=()=>{printed=n.contentDocument.querySelector('article').dataset.digest;};};roots[0].querySelector('button').click();
   return {digests,printed,revision:l.revision,expected:u.digest,clean:!roots[0].querySelector('iframe'),text:roots.map(r=>r.textContent).join(' '),files:u.files()};
  }finally{u.graph.unmount(roots[2]);roots.forEach(r=>r.remove());}
 },{f:boundFixture(),lang});
 expect(result.digests).toEqual(Array(3).fill(result.expected));expect(result.printed).toBe(result.expected);expect(result.revision).toBe('synthetic-renderer-v1');expect(result.files).toEqual(JSON.parse(boundFixture().snapshot).manifest.files);expect(result.clean).toBeTruthy();expect(result.text).not.toMatch(/Synthetic answer|Răspuns sintetic|D03|D06|D07/);
});

import {createSyntheticRollback} from './tools/synthetic-rollback.mjs';
import {buildSnapshot} from './tools/unified-snapshot.mjs';
import {exportSyntheticBundle} from './tools/synthetic-bundle.mjs';
import {syntheticGraphPackage} from './assets/v7-training/synthetic-review-view.mjs';
import {createHash as rollbackHash} from 'node:crypto';
const rollbackCanon=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(rollbackCanon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+rollbackCanon(v[k])).join(',')+'}';
function restoredFixture(){
 const f=boundFixture(),c=createSyntheticRollback(exportSyntheticBundle(f.snapshot,f.expected),f.expected),first=c.snapshot(),raw=syntheticGraphPackage(undefined,'synthetic-browser-next'),binding={...JSON.parse(f.expected),revision:'synthetic-browser-next',generation:2,baseDigest:first.token.digest},expected=rollbackCanon(binding),token='synthetic-'+rollbackHash('sha256').update(raw).digest('hex'),artifacts=rollbackCanon(Object.fromEntries(['graph','index','lessons','projection'].map(kind=>[kind,rollbackCanon({version:1,kind,binding,data:[token]})]))),next=c.activate(exportSyntheticBundle(buildSnapshot(expected,artifacts),expected),expected,first.token);
 c.setEligibility(first.token.digest,true);const restored=c.rollback(first.token.digest,'synthetic-browser-restored',next.token);
 return {raw:f.raw,snapshot:JSON.parse(restored.active).snapshot,expected:restored.expected,source:first.token.revision,digest:restored.token.digest,revision:restored.token.revision};
}
for(const lang of ['en','ro'])test('UPM-EQA03 restored DOM and print '+lang,async({page})=>{
 await page.goto('http://127.0.0.1:8766/index.html');const f=restoredFixture();
 const result=await page.evaluate(async({f,lang})=>{
  const {createUnifiedReview}=await import('/assets/v7-training/unified-review.mjs');const {mountBoundSyntheticReview}=await import('/assets/v7-training/synthetic-review-view.mjs');
  const roots=Array.from({length:3},()=>document.createElement('div'));document.body.append(...roots);
  try{const u=await createUnifiedReview(f.snapshot,f.expected,f.raw,'D01',f.source);await mountBoundSyntheticReview(roots[0],f.snapshot,f.expected,f.raw,'D01',lang,'practice',f.source);u.index.mount(roots[1],lang);u.graph.mount(roots[2],lang);
   let printed;const append=roots[0].append;roots[0].append=function(...nodes){append.apply(this,nodes);for(const n of nodes)if(n.tagName==='IFRAME')n.contentWindow.print=()=>{const a=n.contentDocument.querySelector('article');printed={revision:a.dataset.revision,digest:a.dataset.digest,text:a.textContent};};};roots[0].querySelector('button').click();
   const denied=[];for(const label of ['D03','D06','D07']){const before=roots[0].innerHTML;try{await mountBoundSyntheticReview(roots[0],f.snapshot,f.expected,f.raw,label,lang,'practice',f.source);denied.push(false);}catch{denied.push(before===roots[0].innerHTML);}}
   const result={metadata:roots.map(r=>[r.firstChild.dataset.revision,r.firstChild.dataset.digest]),printed,denied,clean:!roots[0].querySelector('iframe')};u.graph.unmount(roots[2]);return result;
  }finally{roots.forEach(r=>r.remove());}
 },{f,lang});expect(result.metadata).toEqual(Array(3).fill([f.revision,f.digest]));expect(result.printed.revision).toBe(f.revision);expect(result.printed.digest).toBe(f.digest);expect(result.printed.text).not.toMatch(/Synthetic answer|Răspuns sintetic|D03|D06|D07/);expect(result.denied).toEqual([true,true,true]);expect(result.clean).toBeTruthy();
});

// UPM48: normal shell has no demonstration control or renderer import.
for(const lang of ['en','ro'])test('UPM48 normal shell excludes demonstration '+lang,async({page})=>{
 const requests=[];page.on('request',r=>requests.push(r.url()));
 await page.goto('http://127.0.0.1:8766/index.html?view=about&lang='+lang+'&record=dashboard&preview=true');
 for(const id of ['dashboard','assessments','revision','skills','courses','portfolio']){
  await page.locator('[data-record='+id+']').click();
  await expect(page.locator('.about-preview-toggle,#synthetic-learning-preview')).toHaveCount(0);
 }
 expect(requests.filter(u=>/synthetic-learning-(view|preview)\\.mjs|synthetic-six-sections\\.mjs/.test(u))).toEqual([]);
});
// Preserve every existing demonstration assertion through explicit QA-only injection.
test.beforeEach(async({page},info)=>{
 if(!/^(ADR evidence |ASI browser .*preview|LRCS six-section preview|LRCI encrypted export and preview)/.test(info.title))return;
 await page.route('**/assets/about.mjs',route=>route.fulfill({contentType:'application/javascript',body:
  "import {mountAbout as mount} from './about.mjs?qa-original=1';import {renderSyntheticLearningPreview} from './data/synthetic-learning-view.mjs';export function mountAbout(main,lang,options){return mount(main,lang,{...options,renderSyntheticLearningPreview});}"
 }));
});

/* V7.1.02: safe public lesson fixture, no private records. Exercise actual computed styles. */
for(const lang of ['en','ro'])for(const width of [320,390,768,1024,1440])test('DS shared controls '+lang+' '+width,async({page})=>{
 await page.setViewportSize({width,height:844});
 await page.goto('http://127.0.0.1:8766/index.html?view=training&stage=STAGE-01&module=intro&lesson=intro-intro&lang='+lang);
 await expect(page.locator('#lesson-sections a')).toHaveCount(6);
 await expect(page.locator('.lesson-practice-actions button')).toBeVisible();
 await expect(page.locator('#lesson-section-panel')).toHaveAttribute('data-ready','true');
 const r=await page.evaluate(()=>{
  const channel=x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;};
  const lum=rgb=>{const n=rgb.match(/[0-9.]+/g).slice(0,3).map(Number).map(channel);return .2126*n[0]+.7152*n[1]+.0722*n[2];};
  const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
  const controls=[...document.querySelectorAll('#lesson-sections a,.lesson-practice-actions button')];
  const root=getComputedStyle(document.documentElement);
  return {count:controls.length,tokens:['--cnc-bg','--cnc-surface','--cnc-control-border','--cnc-accent','--cnc-text'].map(k=>root.getPropertyValue(k).trim().toUpperCase()),all:controls.map(el=>{const s=getComputedStyle(el);return {contrast:ratio(s.color,s.backgroundColor),border:ratio(s.borderTopColor,s.backgroundColor),height:el.getBoundingClientRect().height,pressed:el.getAttribute('aria-pressed'),shadow:s.boxShadow};}),overflow:document.documentElement.scrollWidth>innerWidth+1};
 });
 expect(r.count).toBe(7);
 expect(r.tokens).toEqual(['#0B1119','#172331','#647B90','#38BDF8','#E2E8F0']);
 for(const c of r.all){expect(c.contrast).toBeGreaterThanOrEqual(4.5);expect(c.border).toBeGreaterThanOrEqual(3);expect(c.height).toBeGreaterThanOrEqual(44);if(c.pressed==='true')expect(c.shadow).not.toBe('none');}
 expect(r.overflow).toBe(false);
 await page.locator('#lesson-sections a').last().focus();
 await page.keyboard.press('Tab');
 await expect(page.locator('.lesson-practice-actions button')).toBeFocused();
 expect(await page.locator('.lesson-practice-actions button').evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('solid');
 if(width===320||width===768){await page.evaluate(()=>document.documentElement.style.fontSize='200%');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await expect(page.locator('.lesson-practice-actions button')).toBeVisible();}
});

// GS-01–08: global shell, bilingual responsive layout and preserved navigation.
for(const lang of ['en','ro'])for(const width of [320,390,768,1024,1440])test('GS shell '+lang+' '+width,async({page})=>{
 await page.setViewportSize({width,height:900});await page.goto('http://127.0.0.1:8766/index.html?view=home&lang='+lang);
 const header=page.locator('#header');await expect(header.locator('.shell-brand')).toBeVisible();await expect(header.locator('nav')).toHaveCount(1);await expect(header.locator('nav a')).toHaveCount(4);await expect(header.locator('a[href*="view=home&"]:not(.shell-language-link)')).toHaveCount(1);await expect(header.locator('.shell-languages [aria-current=true]')).toHaveText(lang.toUpperCase());
 for(const view of ['about','training','library','home']){await header.locator('nav a[href*="view='+view+'&"]').click();await expect(header.locator('nav a[aria-current=page]')).toHaveCount(1);await expect(header.locator('nav a[aria-current=page]')).toHaveAttribute('href',new RegExp('view='+view));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();}
 await expect(page.locator('.notice')).toHaveText(lang==='ro'?'Versiune în integrare — nepublicată.':'Integration candidate — not released.');
 for(const a of await header.locator('nav a,.shell-language-link,#global-search').all()){expect((await a.boundingBox()).height).toBeGreaterThanOrEqual(44);}
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.keyboard.press('Tab');await expect(page.locator('.skip')).toBeFocused();await page.keyboard.press('Tab');await expect(header.locator('.shell-language-link')).toBeFocused();
 await header.locator('.shell-language-link').click();await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'ro':'en');await expect(header.locator('nav a[aria-current=page]')).toHaveAttribute('href',/view=home/);
});

/* HP-01–09: actual candidate homepage, public routes only. */
for(const lang of ['en','ro'])for(const width of [320,390,768,1024,1440])test('HP homepage '+lang+' '+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 const base='http://127.0.0.1:8766/index.html?view=';
 await page.goto(base+'home&lang='+lang);
 const hero=page.locator('.home-hero'),primary=hero.locator('.home-primary'),cards=page.locator('.home-destinations .card');
 await expect(hero.locator('h2')).toHaveText(lang==='ro'?'Prelucrare și programare CNC':'CNC Machining & Programming');
 await expect(page.locator('main h1')).toHaveCount(1);
 await expect(primary).toHaveAttribute('href','./index.html?view=training&lang='+lang);
 await expect(cards).toHaveCount(3);
 for(const [i,view] of ['training','library','about'].entries()){
  await expect(cards.nth(i)).toHaveAttribute('href','./index.html?view='+view+'&lang='+lang);
  await expect(cards.nth(i).locator('.home-card-description')).not.toBeEmpty();
 }
 for(const a of await page.locator('.home-primary,.home-destinations .card').all())expect((await a.boundingBox()).height).toBeGreaterThanOrEqual(44);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.locator('#header nav a').last().focus();await page.keyboard.press('Tab');await expect(primary).toBeFocused();
 expect(await primary.evaluate(el=>getComputedStyle(el).outlineStyle)).toBe('solid');
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
 await page.keyboard.press('Enter');await expect(page).toHaveURL(base+'training&lang='+lang);
 for(const [i,view] of ['training','library','about'].entries()){
  await page.goto(base+'home&lang='+lang);await cards.nth(i).click();await expect(page).toHaveURL(base+view+'&lang='+lang);
 }
 await page.goto(base+'home&lang='+lang);
 await page.locator('.shell-language-link').click();await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'ro':'en');
});

// AMR: scoped bilingual About Me presentation and preserved public navigation.
for(const lang of ['en','ro'])for(const width of [320,390,768,1024,1440])test('AMR about '+lang+' '+width,async({page})=>{
 await page.setViewportSize({width,height:900});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:8766/index.html?view=about&lang='+lang;
 await page.goto(base);
 const cards=page.locator('.about-redesign .about-grid>.card');await expect(cards).toHaveCount(6);
 await expect(page.locator('.about-card-description')).toHaveCount(6);
 await expect(page.locator('#private-status')).toHaveText(lang==='ro'?'Date personale blocate.':'Private records locked.');
 await expect(page.locator('#private-password')).toHaveValue('');
 await expect(page.locator('.private-controls button').last()).toBeDisabled();
 await expect(page.locator('.about-preview-toggle,#synthetic-learning-preview')).toHaveCount(0);
 await cards.first().focus();await page.keyboard.press('Tab');await expect(cards.nth(1)).toBeFocused();
 expect(await cards.nth(1).evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');
 for(const id of ['dashboard','assessments','revision','skills','courses','portfolio']){await page.locator('[data-record='+id+']').click();await expect(page.locator('[data-record='+id+']')).toHaveAttribute('aria-pressed','true');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();}
 for(const id of ['dashboard','progress','roadmap','assessments','exercises','journal','revision','retention','skills','courses','certificates','portfolio']){await page.goto(base+'&record='+id);await expect(page.locator('#about-public-detail h2')).toBeVisible();}
 await page.goto(base);await cards.first().click();await cards.nth(1).click();await page.goBack();await expect(cards.first()).toHaveAttribute('aria-pressed','true');await page.goForward();await expect(cards.nth(1)).toHaveAttribute('aria-pressed','true');
 const ratios=await page.evaluate(()=>{const lum=s=>{const v=s.match(/[0-9.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);return [...document.querySelectorAll('.about-card-description')].map(e=>ratio(getComputedStyle(e).color,getComputedStyle(e.closest('button')).backgroundColor));});for(const ratio of ratios)expect(ratio).toBeGreaterThanOrEqual(4.5);
 await page.evaluate(()=>document.documentElement.style.fontSize='200%');expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await page.locator('.shell-language-link').click();await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'ro':'en');expect(errors).toEqual([]);
});

// TCR: actual public catalog, three levels x two languages x five widths.
for(const lang of ['en','ro'])for(const width of [320,390,768,1024,1440])for(const level of ['overview','stage','module'])test('TCR catalog '+level+' '+lang+' '+width,async({page})=>{
 await page.setViewportSize({width,height:900});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 const base='http://127.0.0.1:8766/index.html?view=training&lang='+lang;
 await page.goto(base);
 const catalog=await page.evaluate(async()=> (await import('/assets/v7-training/catalog.mjs')).default);
 expect(catalog.stages).toHaveLength(4);expect(catalog.modules).toHaveLength(24);expect(new Set(catalog.modules.flatMap(m=>m.lessons.map(l=>l.id))).size).toBe(192);
 const stage=catalog.stages[0],module=catalog.modules.find(m=>m.id===stage.moduleIds[0]);
 const route=level==='overview'?base:base+'&stage='+stage.id+(level==='module'?'&module='+module.id:'');
 const items=level==='overview'?catalog.stages:level==='stage'?stage.moduleIds.map(id=>catalog.modules.find(m=>m.id===id)):module.lessons;
 await page.goto(route);const grid=page.locator('.training-redesign .training-grid'),cards=grid.locator('a.card');
 await expect(cards).toHaveCount(items.length);
 for(const [i,item] of items.entries()){
  const p=new URLSearchParams({view:'training',lang});p.set('stage',level==='overview'?item.id:stage.id);if(level!=='overview')p.set('module',level==='stage'?item.id:module.id);if(level==='module')p.set('lesson',item.id);
  await expect(cards.nth(i)).toHaveAttribute('href','?'+p);await expect(cards.nth(i).locator('.card-title')).toHaveText(item.title[lang]);
  const meta=level==='module'?(lang==='ro'?'Lecția ':'Lesson ')+(i+1):level==='stage'?item.lessons.length+' '+(lang==='ro'?'lecții':'lessons'):item.moduleIds.length+' '+(lang==='ro'?'module':'modules')+' · '+item.moduleIds.reduce((n,id)=>n+catalog.modules.find(m=>m.id===id).lessons.length,0)+' '+(lang==='ro'?'lecții':'lessons');
  await expect(cards.nth(i).locator('.card-meta')).toHaveText(meta);
 }
 await expect.poll(async()=>grid.evaluate(e=>{const n=Number(e.style.getPropertyValue('--columns'));return n>0&&e.children.length%n===0})).toBe(true);
 const measures=await cards.evaluateAll(es=>{const lum=s=>{const v=s.match(/[0-9.]+/g).slice(0,3).map(Number).map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};const ratio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);return es.map(e=>{const s=getComputedStyle(e);return {height:e.getBoundingClientRect().height,border:ratio(s.borderTopColor,s.backgroundColor),title:ratio(getComputedStyle(e.querySelector('.card-title')).color,s.backgroundColor),meta:ratio(getComputedStyle(e.querySelector('.card-meta')).color,s.backgroundColor)}})});
 for(const m of measures){expect(m.height).toBeGreaterThanOrEqual(44);expect(m.border).toBeGreaterThanOrEqual(3);expect(m.title).toBeGreaterThanOrEqual(4.5);expect(m.meta).toBeGreaterThanOrEqual(4.5);}
 await cards.first().focus();await page.keyboard.press('Tab');await expect(cards.nth(1)).toBeFocused();expect(await cards.nth(1).evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
 await page.evaluate(async()=>{document.documentElement.style.fontSize='200%';await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
 const reflow=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,offenders:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+1}).map(e=>({tag:e.tagName,id:e.id,className:e.getAttribute('class'),right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width})).slice(0,30)}));
 expect(reflow.scrollWidth<=reflow.viewport+1,JSON.stringify(reflow)).toBe(true);
 await page.evaluate(()=>document.documentElement.style.fontSize='');const href=await cards.first().getAttribute('href');await cards.first().click();await expect(page).toHaveURL(new URL(href,route).href);
 if(level==='module'){await expect(page.locator('#lesson-sections a')).toHaveCount(6);await expect(page.locator('.training-redesign')).toHaveCount(0);}
 await page.goBack();await expect(cards).toHaveCount(items.length);await page.goForward();await expect(page).toHaveURL(new URL(href,route).href);await page.goBack();
 await page.locator('.shell-language-link').click();await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'ro':'en');await expect(cards).toHaveCount(items.length);expect(errors).toEqual([]);
});

/* ULI: 84 dedicated regression scenarios, A–I. Historical public Print/mode cases superseded; isolated review cases above remain unchanged. */
const uliBase=(lang,lesson='intro-intro')=>'http://127.0.0.1:8766/index.html?view=training&stage=STAGE-01&module=intro&lesson='+lesson+'&lang='+lang;
const uliIds=['theory','visual-lab','exercises','assessment','revision','references'];
const uliWidths=[320,390,768,1024,1440];
const uliReady=async page=>expect(page.locator('#lesson-section-panel')).toHaveAttribute('data-ready','true');
const uliLink=(page,id)=>page.locator('#lesson-sections a[data-section="'+id+'"]');
const uliReset=page=>page.locator('.lesson-practice-actions button');
const uliAnswer=(page,lang)=>page.locator('.adaptive-tools').getByLabel(lang==='ro'?'Răspunsul tău':'Your answer');
const uliClean=async page=>expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);
const uliSections=async page=>{await uliReady(page);await expect(page.locator('#lesson-sections a')).toHaveCount(6);await expect(page.locator('.reading-part')).toHaveCount(6);expect(await page.locator('.reading-part').evaluateAll(xs=>xs.map(x=>x.getAttribute('aria-labelledby')))).toEqual(uliIds);for(const id of uliIds){await expect(page.locator('#'+id)).toHaveCount(1);await expect(page.locator('#'+id)).toBeVisible();}};
for(const lang of ['en','ro']){
 for(const width of uliWidths)test('ULR-A responsive '+lang+' '+width,async({page})=>{await page.setViewportSize({width,height:844});await page.goto(uliBase(lang));await uliSections(page);await expect(page.locator('.lesson-header h2')).toBeVisible();await expect(page.locator('[data-educational-status]')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);await page.evaluate(async()=>{document.documentElement.style.fontSize='200%';await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);});
 for(const id of uliIds)test('ULR-B anchor '+lang+' '+id,async({page})=>{await page.goto(uliBase(lang));await uliReady(page);await page.locator('#theory').evaluate(e=>e.dataset.testIdentity='preserved');await uliLink(page,id).click();await expect(page.locator('#'+id)).toBeFocused();await expect(uliLink(page,id)).toHaveAttribute('aria-current','location');expect(new URL(page.url()).hash).toBe('#'+id);await expect(page.locator('#theory')).toHaveAttribute('data-test-identity','preserved');});
 for(const [label,query,legacy] of [['none','',false],['compact','&mode=compact',false],['section','&mode=section',false],['full','&mode=full',false],['legacy','&mode=full',true],['duplicate','&mode=bad&mode=compact',false]])test('ULR-C route '+lang+' '+label,async({page})=>{await page.goto((legacy?'http://127.0.0.1:8766/training.html?lesson=intro-intro&lang='+lang:uliBase(lang))+query+'#revision');await uliSections(page);const u=new URL(page.url());expect(u.searchParams.has('mode')).toBe(false);expect(u.searchParams.get('lesson')).toBe('intro-intro');expect(u.hash).toBe('#revision');await page.locator('.shell-language-link').click();await uliSections(page);await expect(page.locator('html')).toHaveAttribute('lang',lang==='en'?'ro':'en');expect(new URL(page.url()).hash).toBe('#revision');});
 for(const kind of ['history','alias','rapid','lesson'])test('ULR-D navigation '+lang+' '+kind,async({page})=>{const base=uliBase(lang,kind==='alias'?'intro-02':'intro-intro');if(kind==='rapid'){let release;const gate=new Promise(r=>release=r);await page.route('**/content/intro.json',async r=>{await gate;await r.continue();});try{await page.goto(base+'#theory',{waitUntil:'domcontentloaded'});await expect(page.locator('#theory')).toBeVisible();await page.evaluate(()=>{location.hash='theory-topic-0';location.hash='assessment';location.hash='revision';});}finally{release();}await uliReady(page);await expect(page.locator('#revision')).toBeFocused();await expect(page.locator('.shell-language-link')).toHaveAttribute('href',/#revision$/);return;}await page.goto(base+'#theory');await uliReady(page);if(kind==='history'){await uliLink(page,'revision').click();await page.goBack();await expect(page.locator('#theory')).toBeFocused();await page.goForward();await expect(page.locator('#revision')).toBeFocused();}else if(kind==='alias'){await page.evaluate(()=>location.hash='theory-topic-2');await expect(page.locator('#theory-topic-intro-02-manufacturing-workflow')).toBeFocused();await page.evaluate(()=>location.hash='theory-topic-3');await expect(page.locator('#theory-topic-intro-02-planning-preparation')).toBeFocused();await page.goBack();await expect(page.locator('#theory-topic-intro-02-manufacturing-workflow')).toBeFocused();}else{const nav=page.locator('.lesson-navigation'),href=await nav.locator('a').last().getAttribute('href');await nav.locator('a').last().click();await expect(page).toHaveURL(new URL(href,base).href);await page.goBack();await uliSections(page);expect(new URL(page.url()).searchParams.get('lesson')).toBe('intro-intro');}});
 for(const kind of ['anchors','reset','reload','departure'])test('ULR-E practice '+lang+' '+kind,async({page})=>{await page.goto(uliBase(lang,'intro-03')+'#revision');await uliReady(page);const answer=uliAnswer(page,lang);await answer.fill('SYNTHETIC-ULI');if(kind==='anchors'){await uliLink(page,'theory').click();await page.goBack();await expect(answer).toHaveValue('SYNTHETIC-ULI');await page.goForward();await expect(answer).toHaveValue('SYNTHETIC-ULI');}else{if(kind==='reset'){await uliReset(page).click();await uliReady(page);await expect(answer).toHaveValue('');let release,seen;const gate=new Promise(r=>release=r),started=new Promise(r=>seen=r);let requests=0;await page.route('**/adaptive.json',async r=>{if(++requests===1){seen();await gate;}await r.continue();});try{await page.reload({waitUntil:'domcontentloaded'});await started;await uliReset(page).click();}finally{release();}}else if(kind==='reload')await page.reload();else{await page.locator('.lesson-navigation a').last().click();await page.goBack();}await uliReady(page);await expect(answer).toHaveValue('');await expect(answer).toBeEditable();}await uliClean(page);});
 for(const [lesson,visual,adaptive] of [['intro-intro',3,4],['intro-02',3,5],['intro-03',7,5]])for(const kind of ['visual','adaptive'])test('ULR-F tools '+lang+' '+lesson+' '+kind,async({page})=>{await page.goto(uliBase(lang,lesson));await uliReady(page);await expect(page.locator('[aria-labelledby=visual-lab] .interactive-panel')).toHaveCount(visual);await expect(page.locator('.adaptive-tools .adaptive-tool')).toHaveCount(adaptive);if(kind==='visual'){await expect(page.locator('[aria-labelledby=visual-lab] .legacy-tools svg').first()).toBeVisible();await uliLink(page,'visual-lab').click();}else{const answer=uliAnswer(page,lang);await answer.fill('SYNTHETIC-TOOL');await uliLink(page,'visual-lab').click();await uliLink(page,'revision').click();await expect(answer).toHaveValue('SYNTHETIC-TOOL');}await uliClean(page);});
 for(const kind of ['controls','exports','review'])test('ULR-G retirement '+lang+' '+kind,async({page})=>{await page.goto(uliBase(lang));await uliReady(page);if(kind==='controls'){await expect(page.locator('.lesson-print-controls,.lesson-print-button,#lesson-print-profile,#lesson-print-sheet,.reading-controls,[data-reading-mode]')).toHaveCount(0);}else if(kind==='exports'){expect(await page.evaluate(async()=>Object.keys(await import('/assets/v7-training/print-view.mjs')).sort())).toEqual(['educationalStatus','printIsolatedReview','statusLabel']);}else{expect(await page.evaluate(async()=>{const {printIsolatedReview}=await import('/assets/v7-training/print-view.mjs');const p=document.createElement('div');document.body.append(p);const append=p.append;let printed=false;p.append=function(n){append.call(this,n);n.contentWindow.print=()=>{printed=n.contentDocument.body.textContent==='SYNTHETIC-REVIEW';};};try{printIsolatedReview(p,d=>{const a=d.createElement('article');a.textContent='SYNTHETIC-REVIEW';return a;});return printed&&!p.querySelector('iframe');}finally{p.remove();}})).toBe(true);}});
 for(const width of uliWidths)test('ULR-H accessible '+lang+' '+width,async({page})=>{await page.setViewportSize({width,height:844});await page.goto(uliBase(lang));await uliReady(page);const links=page.locator('#lesson-sections a');for(const a of await links.all())expect((await a.boundingBox()).height).toBeGreaterThanOrEqual(44);await links.first().focus();await page.keyboard.press('Tab');await expect(links.nth(1)).toBeFocused();expect(await links.nth(1).evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');await page.keyboard.press('Enter');await expect(page.locator('#visual-lab')).toBeFocused();expect(await page.locator('#visual-lab').evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');});
 for(const lesson of ['intro-intro','intro-03','intro-04'])test('ULR-I privacy '+lang+' '+lesson,async({page})=>{const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{if(new URL(r.request().url()).origin!=='http://127.0.0.1:8766'){external.push(r.request().url());return r.abort();}return r.continue();});await page.goto(uliBase(lang,lesson));await uliSections(page);expect(await page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i);})).toEqual([]);await expect(page.locator('#lesson-section-panel')).not.toContainText(/could not be loaded|nu a putut fi încărcat|nu au putut fi încărcate/i);await uliClean(page);expect(errors).toEqual([]);expect(external).toEqual([]);});
}

// VRQ: 122 scenarios grouped into 32 browser tests (A/B cover 16 placements per configuration).
const vrLessons=[['intro','intro-intro'],['intro','intro-02'],['intro','intro-03'],['intro','intro-06'],['drawings','drawings-02'],['drawings','drawings-03'],['metrology','metrology-07'],['tools','tools-05'],['coordinates','coordinates-02'],['coordinates','coordinates-04'],['coordinates','coordinates-08'],['workholding','workholding-02']];
const vrFields=page=>page.locator('.adaptive-tools textarea[data-adaptive-synthesis]');
const vrFigure=page=>page.locator('figure[data-visual-id]').first();
const vrGo=async(page,lang,module,lesson,anchor='visual-lab')=>{await page.goto('http://127.0.0.1:8766/index.html?view=training&lang='+lang+'&module='+module+'&lesson='+lesson+'#'+anchor);await uliReady(page);};
const vrMode=(f,mode)=>f.locator('.diagram-controls button').nth(mode==='readable'?0:1);
const vrMetrics=f=>f.evaluate(async f=>{const img=f.querySelector('img'),v=f.querySelector('.diagram-viewport');await img.decode();const svg=decodeURIComponent(img.src.split(',')[1]),box=svg.match(/viewBox="0 0 (\d+) (\d+)"/),fonts=[...svg.matchAll(/font-size="(\d+)"/g)].map(m=>+m[1]);return {effective:Math.min(...fonts)*img.getBoundingClientRect().width/+box[1],width:img.getBoundingClientRect().width,viewport:v.clientWidth,scroll:v.scrollWidth,document:document.documentElement.scrollWidth,window:innerWidth};});
for(const lang of ['en','ro']){
 for(const width of [320,390,1440])test('VRQ-'+(width===1440?'B':'A')+' all 16 diagrams '+lang+' '+width,async({page})=>{test.setTimeout(120000);await page.setViewportSize({width,height:844});let count=0;for(const [module,lesson] of vrLessons){await vrGo(page,lang,module,lesson);const figures=page.locator('figure[data-visual-id]');const expected=await page.evaluate(async({module,lesson,lang})=>{const data=await(await fetch('/assets/v7-training/content/'+module+'.json')).json(),{projectVisual}=await import('/assets/v7-training/visuals.mjs');return data[lesson].visuals.map(v=>projectVisual(v,lang));},{module,lesson,lang});await expect(figures).toHaveCount(expected.length);for(const [i,v] of expected.entries()){const f=figures.nth(i);await expect(f).toHaveAttribute('data-visual-id',v.id);await expect(f).toHaveAttribute('data-diagram-mode','readable');await expect(f.locator('img')).toHaveCount(1);await expect(f.locator('img')).toHaveAttribute('alt',v.title);await expect(f.locator('figcaption')).toHaveText(v.caption);expect(await f.locator('img').evaluate(img=>decodeURIComponent(img.src.split(',')[1]))).toBe(v.svg);const m=await vrMetrics(f);expect(m.effective).toBeGreaterThanOrEqual(14);expect(m.document).toBeLessThanOrEqual(m.window+1);await vrMode(f,'fit').click();const fit=await vrMetrics(f);expect(fit.scroll).toBeLessThanOrEqual(fit.viewport+1);expect(fit.document).toBeLessThanOrEqual(fit.window+1);await vrMode(f,'readable').click();count++;}}expect(count).toBe(16);});
 for(const width of uliWidths)test('VRQ-C all adaptive forms '+lang+' '+width,async({page})=>{await page.setViewportSize({width,height:844});for(const lesson of ['intro-intro','intro-02','intro-03']){await vrGo(page,lang,'intro',lesson,'revision');const fields=vrFields(page);await expect(fields).toHaveCount(4);const boxes=await fields.evaluateAll(es=>es.map(e=>{const b=e.getBoundingClientRect(),l=e.parentElement,s=getComputedStyle(l);return {x:b.x,w:b.width,top:b.top,labelTop:l.getBoundingClientRect().top,gap:s.rowGap,associated:e.labels.length===1&&e.labels[0]===l};}));for(const b of boxes){expect(Math.abs(b.x-boxes[0].x)).toBeLessThanOrEqual(1);expect(Math.abs(b.w-boxes[0].w)).toBeLessThanOrEqual(1);expect(b.top).toBeGreaterThan(b.labelTop);expect(b.gap).toBe('8px');expect(b.associated).toBe(true);}expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}});
 for(const kind of ['keyboard','toggle','scroll','navigation'])test('VRQ-D diagram interaction '+lang+' '+kind,async({page,browser})=>{await page.setViewportSize({width:390,height:844});await vrGo(page,lang,'intro','intro-03');const f=vrFigure(page),read=vrMode(f,'readable'),fit=vrMode(f,'fit'),viewport=f.locator('.diagram-viewport');await expect(read).toHaveAttribute('aria-pressed','true');if(kind==='keyboard'){await read.focus();expect(await read.evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');await page.keyboard.press('Tab');await expect(fit).toBeFocused();await page.keyboard.press('Space');await expect(f).toHaveAttribute('data-diagram-mode','fit');await page.keyboard.press('Tab');await expect(viewport).toBeFocused();expect(await viewport.evaluate(e=>getComputedStyle(e).outlineStyle)).toBe('solid');}else if(kind==='toggle'){for(const b of [read,fit])expect((await b.boundingBox()).height).toBeGreaterThanOrEqual(44);await fit.click();await expect(fit).toHaveAttribute('aria-pressed','true');await expect(read).toHaveAttribute('aria-pressed','false');await read.click();await expect(read).toHaveAttribute('aria-pressed','true');const touch=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});try{const mobile=await touch.newPage();await vrGo(mobile,lang,'intro','intro-03');const mf=vrFigure(mobile);await vrMode(mf,'fit').tap();await expect(mf).toHaveAttribute('data-diagram-mode','fit');await vrMode(mf,'readable').tap();await expect(mf).toHaveAttribute('data-diagram-mode','readable');}finally{await touch.close();}}else if(kind==='scroll'){await viewport.focus();await page.keyboard.press('ArrowRight');await expect.poll(()=>viewport.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0);await viewport.evaluate(e=>e.scrollLeft=e.scrollWidth);expect(await viewport.evaluate(e=>Math.abs(e.scrollWidth-e.clientWidth-e.scrollLeft))).toBeLessThanOrEqual(1);await fit.click();expect(await viewport.evaluate(e=>e.scrollLeft)).toBe(0);}else{await fit.click();await uliLink(page,'revision').click();await page.goBack();await expect(f).toHaveAttribute('data-diagram-mode','fit');await page.goForward();await expect(f).toHaveAttribute('data-diagram-mode','fit');}});
 for(const kind of ['retain','reset'])test('VRQ-E synthesis practice '+lang+' '+kind,async({page})=>{await vrGo(page,lang,'intro','intro-03','revision');const fields=vrFields(page);await expect(fields).toHaveCount(4);for(let i=0;i<4;i++)await fields.nth(i).fill('SYNTHETIC-VR-'+i);await vrMode(vrFigure(page),'fit').click();await uliLink(page,'visual-lab').click();await uliLink(page,'revision').click();for(let i=0;i<4;i++)await expect(fields.nth(i)).toHaveValue('SYNTHETIC-VR-'+i);if(kind==='reset'){await uliReset(page).click();await uliReady(page);for(let i=0;i<4;i++)await expect(fields.nth(i)).toHaveValue('');await expect(vrFigure(page)).toHaveAttribute('data-diagram-mode','readable');}await uliClean(page);});
 for(const width of [320,1440])test('VRQ-F privacy and reflow '+lang+' '+width,async({page})=>{const errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));await page.route('**/*',r=>{if(new URL(r.request().url()).origin!=='http://127.0.0.1:8766'){external.push(r.request().url());return r.abort();}return r.continue();});await page.setViewportSize({width,height:844});await vrGo(page,lang,'intro','intro-03');await page.evaluate(async()=>{document.documentElement.style.fontSize='200%';await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});for(const f of await page.locator('figure[data-visual-id]').all()){const m=await vrMetrics(f);expect(m.effective).toBeGreaterThanOrEqual(28);expect(m.document).toBeLessThanOrEqual(m.window+1);await vrMode(f,'fit').click();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);}await uliClean(page);expect(errors).toEqual([]);expect(external).toEqual([]);});
}
