import {sanitizeRoute} from './route-privacy.mjs';
import {mountPublication} from './publication/staging.mjs';
import {mountSearch} from './v7-search/ui.mjs';
import {renderLibrary} from './v7-library/library.mjs';
import {renderTraining} from './v7-training/training.mjs';
import {mountAbout} from './about.mjs';
const routes=[['home','Home','Acasă'],['about','About Me','Despre mine'],['training','CNC Training','Formare CNC'],['library','Technical Library','Bibliotecă tehnică']];const clean=await sanitizeRoute(location.search,location.hash);const q=clean.q;if(location.search!=='?'+q||location.hash!==clean.hash)history.replaceState(null,'','?'+q+clean.hash);const lang=q.get('lang')==='ro'?'ro':'en',ro=lang==='ro',idx=ro?2:1;const current=routes.find(r=>r[0]===q.get('view'))??routes[0];document.documentElement.lang=lang;const tr=(en,roText)=>ro?roText:en;const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};const href=(id,l=lang)=>'./index.html?'+new URLSearchParams({view:id,lang:l});const link=(r)=>{const a=el('a',r[idx]);a.href=href(r[0]);return a;};const header=document.querySelector('#header'),main=document.querySelector('#main'),top=el('div');top.className='top';top.append(link(routes[0]));const toggle=el('a',ro?'English':'Română');const languageParams=new URLSearchParams(q);languageParams.set('view',current[0]);languageParams.set('lang',ro?'en':'ro');toggle.href='./index.html?'+languageParams+clean.hash;toggle.lang=ro?'en':'ro';top.append(toggle);
let anchorEpoch=0;
async function reconcileAnchor(){
 const epoch=++anchorEpoch, observed=location.hash, observedSearch=location.search;
 if(observedSearch!=='?'+q){location.reload();return;}
 // While validation is pending, language navigation carries no unvalidated fragment.
 toggle.href='./index.html?'+languageParams;
 const next=await sanitizeRoute('?'+q,observed);
 if(epoch!==anchorEpoch||location.hash!==observed||location.search!==observedSearch)return;
 if(location.hash!==next.hash)history.replaceState(null,'','?'+next.q+next.hash);
 const translated=new URLSearchParams(next.q);translated.set('lang',ro?'en':'ro');
 toggle.href='./index.html?'+translated+next.hash;
 if(observed!==next.hash)window.dispatchEvent(new Event('cnc-anchor-normalized'));
}
window.addEventListener('hashchange',reconcileAnchor);
window.addEventListener('popstate',reconcileAnchor);
const nav=el('nav');nav.setAttribute('aria-label',tr('Main navigation','Navigare principală'));for(const r of routes){const a=link(r);if(r===current)a.setAttribute('aria-current','page');nav.append(a);}mountSearch(top,lang);header.append(top,nav);const skip=document.querySelector('.skip');skip.textContent=tr('Skip to content','Sari la conținut');skip.addEventListener('click',event=>{event.preventDefault();main.focus();main.scrollIntoView({block:'start'});});document.title=current[idx]+' | CNC v7';main.append(el('h1',current[idx]));const notice=el('p',tr('Integration candidate — not released.','Versiune în integrare — nepublicată.'));notice.className='notice';main.append(notice);if(current[0]==='home'){const grid=el('div');grid.className='grid';for(const r of routes.slice(1)){const a=link(r);a.className='card';grid.append(a);}main.append(grid);}else if(current[0]==='about'){mountAbout(main,lang);}else if(current[0]==='training'){renderTraining(main,q,lang);mountPublication(main,lang);}else if(current[0]==='library'){renderLibrary(main,q,lang);}else{const status=el('p',current[0]==='about'?tr('Private records locked.','Date personale blocate.'):tr('Content integration pending.','Integrarea conținutului în așteptare.'));status.setAttribute('role','status');main.append(status);}document.querySelector('#footer').append(el('p','CNC · v7.0'));