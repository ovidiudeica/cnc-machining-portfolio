import {renderPlans} from './v7-training/plans.mjs';
import {renderPrivateRecords} from './private/views.mjs';
import {aboutSections,aboutSectionFor,aboutDestination} from './about-registry.mjs';
import {privateSession,sealPrivateBundle} from './private/private-records.mjs';
import {attachGrid} from './v7-design/grid.mjs';
import {card} from './v7-design/cards.mjs';
import catalog from './v7-training/catalog.mjs';
// Synthetic renderer is injected only by the isolated browser QA harness.

export function mountAbout(main,lang,{route,navigate,renderSyntheticLearningPreview=null}){
 const ro=lang==='ro',tr=(en,r)=>ro?r:en,session=privateSession();
 let preview=false,epoch=0,selected=aboutDestination(route.get('record'))?.id??null,legacyRecord=route.get('legacyRecord')??null;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const panel=el('section'),grid=el('div'),publicDetail=el('section'),owner=el('section'),detail=el('section');
 panel.className='about-redesign';
 grid.className='about-grid';grid.setAttribute('role','group');grid.setAttribute('aria-label',tr('About Me sections','Secțiuni Despre mine'));
 publicDetail.id='about-public-detail';publicDetail.className='about-public-detail';
 owner.className='about-owner';owner.setAttribute('aria-labelledby','owner-title');
 const ownerTitle=el('h2',tr('Owner Mode — optional','Mod proprietar — opțional'));ownerTitle.id='owner-title';
 const status=el('p');status.id='private-status';status.setAttribute('role','status');
 const file=el('input');file.type='file';file.accept='.json,application/json';file.id='private-file';
 const password=el('input');password.type='password';password.autocomplete='off';password.id='private-password';
 const label=(id,t)=>{const l=el('label',t);l.htmlFor=id;return l;};
 const unlock=el('button',tr('Unlock','Deblochează')),lock=el('button',tr('Lock','Blochează')),save=el('button',tr('Export encrypted backup','Exportă copia criptată'));
 for(const b of [unlock,lock,save])b.type='button';
 const controls=el('div');controls.className='private-controls';
 controls.append(label(file.id,tr('Encrypted manifest','Manifest criptat')),file,label(password.id,tr('Passphrase','Parolă')),password,unlock,lock,save);
 detail.id='private-detail';
 owner.append(ownerTitle,el('p',tr('Optional local access to encrypted records; does not publish them.','Acces local opțional la date criptate; nu le publică.')),status,controls,detail);
 const descriptions={
 dashboard:tr('Explore the curriculum and training roadmap.','Explorează programa și parcursul de formare.'),
 assessments:tr('Explore assessment and exercise plans.','Explorează planurile de evaluare și exerciții.'),
 revision:tr('Explore revision and retention resources.','Explorează resursele de recapitulare și retenție.'),
 skills:tr('Explore the skills matrix.','Explorează matricea competențelor.'),
 courses:tr('Explore courses and certificate sections.','Explorează secțiunile de cursuri și certificate.'),
 portfolio:tr('Explore CNC project plans.','Explorează planurile proiectelor CNC.')
 };
 const buttons=new Map();
 for(const c of aboutSections){
  const b=el('button');b.type='button';b.className='card';b.dataset.record=c.id;b.setAttribute('aria-controls','about-public-detail');
  const visual=card({family:c.family,title:c[lang]});
  const title=el('span',c[lang]);title.className='card-title';
  const description=el('span',descriptions[c.id]);description.className='about-card-description';description.id='about-description-'+c.id;
  b.setAttribute('aria-labelledby','about-title-'+c.id);title.id='about-title-'+c.id;b.setAttribute('aria-describedby',description.id);
  b.append(visual.querySelector('svg'),title,description);buttons.set(c.id,b);
  b.addEventListener('click',()=>navigate(c.id,'card'));grid.append(b);
 }
 const previewToggle=typeof renderSyntheticLearningPreview==='function'?el('button',tr('Show synthetic demonstration','Arată demonstrația sintetică')):null;
 if(previewToggle){
 previewToggle.type='button';previewToggle.className='about-preview-toggle';previewToggle.setAttribute('aria-pressed','false');previewToggle.setAttribute('aria-controls','about-public-detail');
 previewToggle.addEventListener('click',()=>{
  preview=!preview;previewToggle.setAttribute('aria-pressed',String(preview));previewToggle.textContent=preview?tr('Hide synthetic demonstration','Ascunde demonstrația sintetică'):tr('Show synthetic demonstration','Arată demonstrația sintetică');
  // The preview is independent of the existing public plans DOM.
  // Preserve open plan details, scroll position and in-flight plan loading.
  const content=publicDetail.querySelector('#about-public-content');
  if(content){content.querySelector('#synthetic-learning-preview')?.remove();
   if(preview)renderSyntheticLearningPreview(content,selected,lang);
  }
 });
 }
 const intro=el('p',tr('Explore the CNC learning portfolio and training resources.','Explorează portofoliul de învățare CNC și resursele de formare.'));intro.className='about-intro';
 panel.append(intro,grid);if(previewToggle)panel.append(previewToggle);panel.append(publicDetail,owner);main.append(panel);
 const stopGrid=attachGrid(grid,{min:220,gap:16,max:3});
 function renderPublic(focusSubview=false){
  const section=aboutSectionFor(selected);
  for(const [id,b] of buttons)b.setAttribute('aria-pressed',String(section?.id===id));
  publicDetail.replaceChildren();
  if(!selected)return;
  if(selected==='journal'){
   publicDetail.append(el('h2',tr('Learning Journal','Jurnal de învățare')),
    el('p',tr('The technical journal is planned for reviewed repository-only evidence. No private entries or unreviewed links are published here.','Jurnalul tehnic este destinat evidențelor verificate din repository. Aici nu sunt publicate note private sau linkuri neverificate.')));
   return;
  }
  if(!section)return;
  publicDetail.append(el('h2',section[lang]));
  if(section.views.length>1){
   const nav=el('div');nav.className='about-subviews';nav.setAttribute('role','group');nav.setAttribute('aria-label',tr('Section views','Vizualizări ale secțiunii'));
   for(const id of section.views){
    const b=el('button',aboutDestination(id)[lang]);b.type='button';b.dataset.subview=id;
    b.setAttribute('aria-pressed',String(selected===id));b.setAttribute('aria-controls','about-public-content');
    b.addEventListener('click',()=>navigate(id,'subview'));nav.append(b);
   }
   publicDetail.append(nav);
   if(focusSubview)nav.querySelector('[aria-pressed=true]')?.focus();
  }
  const content=el('div');content.id='about-public-content';
  content.append(el('p',tr('Approved individual evidence has not been integrated. No personal results are inferred from public definitions.','Evidențele individuale aprobate nu au fost integrate. Rezultatele personale nu sunt deduse din definițiile publice.')));
  publicDetail.append(content);
  if(section.id==='dashboard'){
   const dl=el('dl');
   for(const [name,value] of [[tr('Curriculum stages','Etape curriculare'),catalog.stages.length],[tr('Curriculum modules','Module curriculare'),catalog.modules.length],[tr('Curriculum lessons','Lecții curriculare'),catalog.modules.reduce((n,m)=>n+m.lessons.length,0)]])dl.append(el('dt',name),el('dd',String(value)));
   content.append(dl);
   if(selected==='roadmap')for(const s of catalog.stages)content.append(el('p',s.title[lang]));
  }
  if(preview)renderSyntheticLearningPreview(content,selected,lang);
  if(selected==='exercises'||selected==='portfolio')void renderPlans(content,lang,selected==='exercises'?'exercises':'projects',legacyRecord);
 }
 function renderPrivate(){
  const b=session.snapshot();
  status.textContent=b?tr('Private session unlocked.','Sesiune privată deblocată.'):tr('Private records locked.','Date personale blocate.');
  save.disabled=!b;detail.replaceChildren();
  if(!selected)return;
  detail.append(el('h3',aboutDestination(selected)[lang]));
  if(!b){detail.append(el('p',tr('Unlock to view records.','Deblochează pentru a vedea datele.')));return;}
  try{renderPrivateRecords(detail,b,selected,lang);}
  catch{detail.replaceChildren(el('p',tr('Records unavailable.','Date indisponibile.')));}
 }
 function clear(){epoch++;session.lock();password.value='';file.value='';renderPrivate();}
 lock.addEventListener('click',clear);
 window.addEventListener('pagehide',()=>{
  clear();
  if(preview){preview=false;previewToggle.setAttribute('aria-pressed','false');previewToggle.textContent=tr('Show synthetic demonstration','Arată demonstrația sintetică');publicDetail.querySelector('#synthetic-learning-preview')?.remove();}
 });
 window.addEventListener('pagehide',e=>{if(!e.persisted)stopGrid();});
 unlock.addEventListener('click',async()=>{
  const f=file.files[0],p=password.value;clear();const g=epoch;
  if(!f||f.size>11*1024*1024){status.textContent=tr('Select a valid encrypted file.','Selectează un fișier criptat valid.');return;}
  try{const raw=await f.text();if(g!==epoch)return;const ok=await session.unlock(raw,p);if(g===epoch&&ok)renderPrivate();}
  catch{if(g===epoch){session.lock();renderPrivate();status.textContent=tr('Unlock failed.','Deblocare eșuată.');}}
 });
 save.addEventListener('click',async()=>{
  const b=session.snapshot(),p=password.value,g=epoch;password.value='';if(!b)return;
  try{const raw=await sealPrivateBundle(b,p);if(g!==epoch)return;const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));const a=el('a');a.href=url;a.download='cnc-private-v5.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
  catch{if(g===epoch)status.textContent=tr('Export failed. Enter a passphrase of at least 12 characters.','Export eșuat. Introdu o parolă de minimum 12 caractere.');}
 });
 renderPublic();renderPrivate();
 return {applyRoute(next,focus){
  const record=aboutDestination(next.get('record'))?.id??null,target=next.get('legacyRecord')??null;
  if(record!==selected||target!==legacyRecord){selected=record;legacyRecord=target;renderPublic();renderPrivate();}
  if(focus==='card')buttons.get(aboutSectionFor(selected)?.id)?.focus();
  if(focus==='subview'||focus==='history'){
   const section=aboutSectionFor(selected),sub=publicDetail.querySelector('[data-subview][aria-pressed=true]');
   if(sub)sub.focus();else if(section)buttons.get(section.id)?.focus();else main.focus();
  }
 }};
}
