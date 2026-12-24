import {projectVisual} from './visuals.mjs';
import {safeReference} from './revision.mjs';
export function printProjection(l,a={},r={},lang='en'){
 const t=x=>x?.[lang]??'';
 return {body:t(l.body),objectives:l.objectives.map(t),theory:[...l.studySections,...l.examples].map(x=>({title:t(x.title),body:t(x.body)})),visuals:l.visuals.map(x=>projectVisual(x,lang)),exercises:(a.exercises??[]).map(x=>t(x.question)),quiz:(a.quiz??[]).map(x=>({question:t(x.question),options:x.options.map(t)})),revision:(r.cards??[]).map(x=>({question:t(x.question),answer:t(x.answer)})),terms:(r.terms??[]).map(x=>[t(x),x[lang==='ro'?'en':'ro']]),references:(r.references??[]).map(x=>({title:t(x.title),url:safeReference(x.url)}))};
}
export function mountPrint(parent,lang,moduleId,lessonId,title){
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,el=(tag,text)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;};
 const button=el('button',tr('Print / Save PDF','Imprimă / Salvează PDF'));button.type='button';button.className='lesson-print-button';const status=el('p');status.setAttribute('role','status');status.className='print-status';parent.append(button,status);
 button.onclick=async()=>{button.disabled=true;status.textContent=tr('Preparing document…','Se pregătește documentul…');let sheet;
 try{if(!/^[A-Za-z0-9_-]+$/.test(moduleId))throw Error('Invalid module');const load=async path=>{const res=await fetch(new URL(path,import.meta.url));if(!res.ok)throw Error('Unavailable');return res.json();};const [c,a,r]=await Promise.all([load('./content/'+moduleId+'.json'),load('./activities.json'),load('./revision.json')]);const p=printProjection(c[lessonId],a[lessonId],r[lessonId],lang);
 document.querySelector('#lesson-print-sheet')?.remove();sheet=el('article');sheet.id='lesson-print-sheet';sheet.lang=lang;sheet.append(el('h1',title),el('p',lessonId),el('p',tr('Educational material — static study copy. Interactive activities remain on the website.','Material educațional — copie statică de studiu. Activitățile interactive rămân pe website.')));
 function section(name){const s=el('section');s.append(el('h2',name));sheet.append(s);return s;}
 function list(s,items){const ul=el('ul');for(const item of items)ul.append(el('li',item));s.append(ul);}
 function empty(s){s.append(el('p',tr('No published material yet.','Nu există încă materiale publicate.')));}
 const theory=section(tr('Theory','Teorie'));theory.append(el('p',p.body));if(p.objectives.length){theory.append(el('h3',tr('Objectives','Obiective')));list(theory,p.objectives);}for(const x of p.theory)theory.append(el('h3',x.title),el('p',x.body));if(!p.theory.length)theory.append(el('p',tr('Reference summary — full theory pending.','Rezumat de referință — teoria completă în așteptare.')));
 const visual=section(tr('Visual Lab','Laborator vizual'));for(const x of p.visuals){const f=el('figure'),img=el('img');f.dataset.visualId=x.id;img.alt=x.title;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(x.svg);f.append(img,el('figcaption',x.caption));visual.append(f);}if(!p.visuals.length)empty(visual);
 const exercises=section(tr('Exercises','Exerciții'));if(p.exercises.length)list(exercises,p.exercises);else empty(exercises);
 const assessment=section(tr('Assessment — practice questions','Evaluare — întrebări de practică'));for(const q of p.quiz){assessment.append(el('h3',q.question));list(assessment,q.options);}if(!p.quiz.length)empty(assessment);
 const revision=section(tr('Revision','Recapitulare'));for(const q of p.revision)revision.append(el('h3',q.question),el('p',q.answer));if(p.terms.length)list(revision,p.terms.map(x=>x.join(' — ')));if(!p.revision.length&&!p.terms.length)empty(revision);
 const refs=section(tr('References','Referințe'));if(p.references.length)list(refs,p.references.map(x=>x.title+(x.url?' — '+x.url:'')));else empty(refs);
 document.body.append(sheet);await Promise.all([...sheet.querySelectorAll('img')].map(img=>img.decode()));if(document.fonts)await document.fonts.ready;document.body.classList.add('lesson-printing');window.print();status.textContent='';
 }catch{status.textContent=tr('Document could not be prepared.','Documentul nu a putut fi pregătit.');}finally{document.body.classList.remove('lesson-printing');sheet?.remove();button.disabled=false;}
 };
}
