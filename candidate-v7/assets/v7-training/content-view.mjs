import {educationalStatus,statusLabel} from './print-view.mjs';
import {projectVisual} from './visuals.mjs';
import {stableTopic} from './anchors.mjs';
// Presentation only: conservative minimum from the authored numeric SVG font sizes.
export function diagramSize(svg){
 const box=svg.match(/viewBox="0 0 (\d+) (\d+)"/),sizes=[...svg.matchAll(/font-size="(\d+)"/g)].map(m=>Number(m[1]));
 if(!box||!sizes.length||sizes.some(n=>n<=0))throw Error('Unsupported diagram dimensions');
 const width=Number(box[1]),font=Math.min(...sizes);if(width<=0||Number(box[2])<=0)throw Error('Invalid diagram dimensions');
 return {width,font,readable:Math.ceil(width*15/font)};
}
export async function renderContent(panel,section,moduleId,lessonId,lang){
 if(!['theory','visual-lab'].includes(section))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const target=el('div');panel.append(target);const placeholder=panel.querySelector('p');
 try{
 if(!/^[A-Za-z0-9_-]+$/.test(moduleId))throw Error('Invalid module');
 const response=await fetch(new URL('./content/'+moduleId+'.json',import.meta.url));if(!response.ok)throw Error('Unavailable');
 const data=await response.json(),l=data[lessonId];if(!l)throw Error('Unavailable');
 if(!target.isConnected)return;placeholder?.remove();
 if(section==='theory'){
 target.append(el('p',l.body[lang]));
 if(l.objectives.length){target.append(el('h4',tr('Objectives','Obiective')));const ul=el('ul');for(const o of l.objectives)ul.append(el('li',o[lang]));target.append(ul);}
 for(const [i,b] of [...l.studySections,...l.examples].entries()){const article=el('article'),h=el('h4',b.title[lang]);if(i<l.studySections.length){const identity=stableTopic(b,lessonId);h.id=identity.id;h.dataset.legacyAnchor=identity.alias;h.tabIndex=-1;}article.append(h,el('p',b.body[lang]));target.append(article);}
 const status=el('p',statusLabel(l,lang));status.dataset.educationalStatus=educationalStatus(l);target.prepend(status);
 }else{
 for(const source of l.visuals){const v=projectVisual(source,lang),f=el('figure');f.dataset.visualId=v.id;const img=el('img');img.alt=v.title;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v.svg);
  const {width,readable}=diagramSize(v.svg);f.classList.add('diagram-viewer');f.dataset.diagramMode='readable';f.style.setProperty('--diagram-native-width',width+'px');f.style.setProperty('--diagram-readable-width',readable/16+'rem');
  const controls=el('div');controls.className='diagram-controls';controls.setAttribute('role','group');controls.setAttribute('aria-label',tr('Diagram presentation: ','Prezentarea diagramei: ')+v.title);
  const read=el('button',tr('Readable view','Vizualizare lizibilă')),fit=el('button',tr('Fit diagram','Diagramă completă'));read.type=fit.type='button';
  const viewport=el('div');viewport.className='diagram-viewport';viewport.tabIndex=0;viewport.setAttribute('role','region');viewport.setAttribute('aria-label',v.title+' — '+tr('diagram; scroll horizontally if needed','diagramă; derulează orizontal dacă este necesar'));viewport.append(img);
  const hint=el('p',tr('Scroll horizontally inside the diagram if needed.','Derulează orizontal în interiorul diagramei dacă este necesar.'));hint.className='diagram-hint';
  function select(mode){f.dataset.diagramMode=mode;read.setAttribute('aria-pressed',String(mode==='readable'));fit.setAttribute('aria-pressed',String(mode==='fit'));hint.hidden=mode==='fit';viewport.scrollLeft=0;}
  read.onclick=()=>select('readable');fit.onclick=()=>select('fit');controls.append(read,fit);f.append(controls,hint,viewport,el('figcaption',v.caption));select('readable');target.append(f);
 }
 if(!l.visuals.length)target.append(el('p',tr('No static visuals available yet.','Nu există încă materiale vizuale statice.')));
 }
 }catch{if(target.isConnected)target.textContent=tr('Content could not be loaded.','Conținutul nu a putut fi încărcat.');}
}
