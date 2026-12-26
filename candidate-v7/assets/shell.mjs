import {sanitizeRoute} from './route-privacy.mjs';
import {mountPublication} from './publication/staging.mjs';
import {mountSearch} from './v7-search/ui.mjs';
import {renderLibrary} from './v7-library/library.mjs';
import {renderTraining} from './v7-training/training.mjs';
import {mountAbout} from './about.mjs';
import {aboutHref} from './about-registry.mjs';
const routes=[['home','Home','Acasă'],['about','About Me','Despre mine'],['training','CNC Training','Formare CNC'],['library','Technical Library','Bibliotecă tehnică']];const clean=await sanitizeRoute(location.search,location.hash);let q=clean.q;if(location.search!=='?'+q||location.hash!==clean.hash)history.replaceState(null,'','?'+q+clean.hash);const lang=q.get('lang')==='ro'?'ro':'en',ro=lang==='ro',idx=ro?2:1;const current=routes.find(r=>r[0]===q.get('view'))??routes[0];document.documentElement.lang=lang;const tr=(en,roText)=>ro?roText:en;const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};const href=(id,l=lang)=>'./index.html?'+new URLSearchParams({view:id,lang:l});const link=(r)=>{const a=el('a',r[idx]);a.href=href(r[0]);return a;};const header=document.querySelector('#header'),main=document.querySelector('#main'),top=el('div');top.className='top';const brand=el('div');brand.className='shell-brand';const mark=el('span','CNC');mark.className='shell-mark';mark.setAttribute('aria-hidden','true');const identity=el('div');identity.className='shell-identity';const brandTitle=el('strong','CNC MACHINING');const subtitle=el('span',tr('Technical learning platform','Platformă de formare tehnică'));identity.append(brandTitle,subtitle);brand.append(mark,identity);top.append(brand);const tools=el('div');tools.className='shell-tools';top.append(tools);const toggle=el('a',ro?'English':'Română');function updateLanguage(params,hash=''){const translated=new URLSearchParams(params);translated.set('lang',ro?'en':'ro');toggle.href='./index.html?'+translated+hash;}updateLanguage(q,clean.hash);toggle.lang=ro?'en':'ro';const languages=el('div');languages.className='shell-languages';languages.setAttribute('role','group');languages.setAttribute('aria-label',tr('Language','Limbă'));const selectedLanguage=el('span',ro?'RO':'EN');selectedLanguage.setAttribute('aria-current','true');selectedLanguage.lang=lang;toggle.className='shell-language-link';languages.append(selectedLanguage,toggle);tools.append(languages);
let anchorEpoch=0,aboutController=null;
function navigateAbout(record,focus){
 // Only a registered public section identifier can enter history. Never copy
 // location.search, the private manifest, or a caller-provided history state.
 const next=new URLSearchParams(aboutHref(record,lang));
 ++anchorEpoch;
 const target='?'+next;
 if(location.search!==target||location.hash)history.pushState(null,'',target);
 q=next;updateLanguage(q);
 aboutController.applyRoute(q,focus);
}
async function reconcileAnchor(event){
 const epoch=++anchorEpoch,observed=location.hash,observedSearch=location.search;
 // Until async validation completes the language link uses only the last
 // validated query, never a raw query or fragment from the address bar.
 updateLanguage(q);
 const next=await sanitizeRoute(observedSearch,observed);
 if(epoch!==anchorEpoch||location.hash!==observed||location.search!==observedSearch)return;
 const target='?'+next.q+next.hash;
 if(location.search+location.hash!==target)history.replaceState(null,'',target);
 if(current[0]==='about'&&next.q.get('view')==='about'&&next.q.get('lang')===lang){
  q=next.q;updateLanguage(q,next.hash);
  aboutController?.applyRoute(q,event.type==='popstate'?'history':null);
  return;
 }
 if(next.q.toString()!==q.toString()){location.reload();return;}
 q=next.q;updateLanguage(q,next.hash);
 if(observed!==next.hash)window.dispatchEvent(new Event('cnc-anchor-normalized'));
}
window.addEventListener('hashchange',reconcileAnchor);
window.addEventListener('popstate',reconcileAnchor);
const nav=el('nav');nav.setAttribute('aria-label',tr('Main navigation','Navigare principală'));for(const r of routes){const a=link(r);if(r===current)a.setAttribute('aria-current','page');nav.append(a);}mountSearch(tools,lang);header.append(top,nav);const skip=document.querySelector('.skip');skip.textContent=tr('Skip to content','Sari la conținut');skip.addEventListener('click',event=>{event.preventDefault();main.focus();main.scrollIntoView({block:'start'});});document.title=current[idx]+' | CNC v7';main.append(el('h1',current[idx]));const notice=el('p',tr('Integration candidate — not released.','Versiune în integrare — nepublicată.'));notice.className='notice';main.append(notice);if(current[0]==='home'){const hero=el('section');hero.className='home-hero';hero.setAttribute('aria-labelledby','home-hero-title');const eyebrow=el('p',tr('Structured technical learning','Formare tehnică structurată'));eyebrow.className='home-eyebrow';const heading=el('h2',tr('CNC Machining & Programming','Prelucrare și programare CNC'));heading.id='home-hero-title';const intro=el('p',tr('Explore CNC machining through structured lessons and technical reference materials.','Explorează prelucrarea CNC prin lecții structurate și materiale tehnice de referință.'));const primary=el('a',tr('Explore CNC Training','Explorează formarea CNC'));primary.href=href('training');primary.className='home-primary';hero.append(eyebrow,heading,intro,primary);const section=el('section');section.className='home-destinations';section.setAttribute('aria-labelledby','home-destinations-title');const title=el('h2',tr('Explore the platform','Explorează platforma'));title.id='home-destinations-title';const grid=el('div');grid.className='grid';const descriptions={training:tr('Structured lessons and practice activities.','Lecții structurate și activități practice.'),library:tr('Engineering references and technical resources.','Referințe inginerești și resurse tehnice.'),about:tr('Professional background and learning portfolio.','Experiență profesională și portofoliu de formare.')};for(const id of ['training','library','about']){const r=routes.find(item=>item[0]===id);const a=link(r);a.className='card';const name=el('span',r[idx]);name.className='home-card-title';const desc=el('span',descriptions[id]);desc.className='home-card-description';a.replaceChildren(name,desc);grid.append(a);}section.append(title,grid);main.append(hero,section);}else if(current[0]==='about'){aboutController=mountAbout(main,lang,{route:q,navigate:navigateAbout});}else if(current[0]==='training'){renderTraining(main,q,lang);mountPublication(main,lang);}else if(current[0]==='library'){renderLibrary(main,q,lang);}else{const status=el('p',current[0]==='about'?tr('Private records locked.','Date personale blocate.'):tr('Content integration pending.','Integrarea conținutului în așteptare.'));status.setAttribute('role','status');main.append(status);}document.querySelector('#footer').append(el('p','CNC · v7.0'));