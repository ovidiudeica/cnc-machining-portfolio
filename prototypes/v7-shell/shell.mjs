import {renderLibrary} from '../v7-library/library.mjs';
import {trainingTrail} from '../v7-training/navigation.mjs';
import {renderTraining} from '../v7-training/training.mjs';
import {renderAbout} from '../v7-about/about.mjs';
import {routes,prototypeHref,switchLanguage,breadcrumbs,normalizeLocation} from './routes.mjs';
const state=normalizeLocation(location.search,location.hash);const params=state.params;const ro=params.get('lang')==='ro',lang=ro?'ro':'en';const current=routes.find(r=>r.id===params.get('view'))??routes[0];document.documentElement.lang=lang;
const tr=(en,romanian)=>ro?romanian:en;
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
document.querySelector('.skip').textContent=tr('Skip to content','Sari la conținut');
const header=document.querySelector('#shell'),top=el('div',null,'top'),brand=el('a','CNC / PORTFOLIO','brand');brand.href=prototypeHref('home',lang);const language=el('a',ro?'English':'Română');language.href=switchLanguage(params.toString(),state.hash,ro?'en':'ro');language.lang=ro?'en':'ro';top.append(brand,language);
const menu=el('button',tr('Menu','Meniu'));menu.type='button';menu.setAttribute('aria-controls','navigation');menu.setAttribute('aria-expanded','true');top.append(menu);
const nav=el('nav');nav.id='navigation';nav.setAttribute('aria-label',tr('Main navigation','Navigare principală'));for(const r of routes){const a=el('a',r[lang]);a.href=prototypeHref(r.id,lang);if(r.id===current.id)a.setAttribute('aria-current','page');nav.append(a);}
menu.addEventListener('click',()=>{nav.hidden=!nav.hidden;menu.setAttribute('aria-expanded',String(!nav.hidden));});
const search=el('div',null,'search'),label=el('label',tr('Global Search','Căutare globală'));label.htmlFor='global-search';const input=el('input');input.id='global-search';input.type='search';input.disabled=true;input.placeholder=tr('Available in Stage 09','Disponibil în etapa 09');search.append(label,input);header.append(top,nav,search);
const main=document.querySelector('#main');main.append(el('h1',current[lang]),el('p',tr('Synthetic navigation prototype — no personal records loaded.','Prototip sintetic de navigare — fără date personale.',''),'notice'));if(current.id==='about')main.append(el('p',tr('Private access — not connected','Acces privat — neconectat')));document.title=current[lang]+' | CNC Portfolio prototype';

const crumb=el('nav');crumb.className='breadcrumbs';crumb.setAttribute('aria-label',tr('Breadcrumb','Traseu de navigare'));const trail=current.id==='training'?trainingTrail(params,lang):breadcrumbs(params.toString(),lang);trail.forEach((item,i)=>{if(i===trail.length-1){const s=el('span',item.label);s.setAttribute('aria-current','location');crumb.append(s);}else{const a=el('a',item.label);a.href=item.href;crumb.append(a);const sep=el('span','/');sep.setAttribute('aria-hidden','true');crumb.append(sep);}});main.prepend(crumb);
const footer=el('footer');footer.setAttribute('aria-label',tr('Professional links','Legături profesionale'));for(const [name,url] of [['LinkedIn','https://www.linkedin.com/in/ovidiudeica/'],['GitHub','https://github.com/ovidiudeica']]){const a=el('a',name);a.href=url;footer.append(a);}document.body.append(footer);

if(state.invalid){const warning=el('p',tr('Invalid navigation address. Supported context has been retained.','Adresă de navigare invalidă. Contextul acceptat a fost păstrat.'));warning.setAttribute('role','status');main.append(warning);}
document.querySelector('.skip').addEventListener('click',()=>main.focus());
header.addEventListener('keydown',e=>{if(e.key==='Escape'&&!nav.hidden){nav.hidden=true;menu.setAttribute('aria-expanded','false');menu.focus();}});

if(current.id==='about')renderAbout(main,params,lang);

if(current.id==='training')renderTraining(main,params,lang);

if(current.id==='library')renderLibrary(main,params,lang);
