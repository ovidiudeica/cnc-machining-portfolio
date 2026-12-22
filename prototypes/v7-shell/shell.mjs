import {routes,prototypeHref} from './routes.mjs';
const params=new URLSearchParams(location.search);const ro=params.get('lang')==='ro',lang=ro?'ro':'en';const current=routes.find(r=>r.id===params.get('view'))??routes[0];document.documentElement.lang=lang;
const tr=(en,romanian)=>ro?romanian:en;
function el(tag,text,cls){const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;}
document.querySelector('.skip').textContent=tr('Skip to content','Sari la conținut');
const header=document.querySelector('#shell'),top=el('div',null,'top'),brand=el('a','CNC / PORTFOLIO','brand');brand.href=prototypeHref('home',lang);const language=el('a',ro?'English':'Română');language.href=prototypeHref(current.id,ro?'en':'ro');language.lang=ro?'en':'ro';top.append(brand,language);
const menu=el('button',tr('Menu','Meniu'));menu.type='button';menu.setAttribute('aria-controls','navigation');menu.setAttribute('aria-expanded','true');top.append(menu);
const nav=el('nav');nav.id='navigation';nav.setAttribute('aria-label',tr('Main navigation','Navigare principală'));for(const r of routes){const a=el('a',r[lang]);a.href=prototypeHref(r.id,lang);if(r.id===current.id)a.setAttribute('aria-current','page');nav.append(a);}
menu.addEventListener('click',()=>{nav.hidden=!nav.hidden;menu.setAttribute('aria-expanded',String(!nav.hidden));});
const search=el('div',null,'search'),label=el('label',tr('Global Search','Căutare globală'));label.htmlFor='global-search';const input=el('input');input.id='global-search';input.type='search';input.disabled=true;input.placeholder=tr('Available in Stage 09','Disponibil în etapa 09');search.append(label,input);header.append(top,nav,search);
const main=document.querySelector('#main');main.append(el('h1',current[lang]),el('p',tr('Synthetic navigation prototype — no personal records loaded.','Prototip sintetic de navigare — fără date personale.',''),'notice'));if(current.id==='about')main.append(el('p',tr('Private access — not connected','Acces privat — neconectat')));document.title=current[lang]+' | CNC Portfolio prototype';
