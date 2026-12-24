import {validatePublicPackage,sectionIds} from '../publication/public-package.mjs';
const bi=(en,ro)=>({en,ro});
const fixture=()=>({schemaVersion:1,kind:'public-lesson',lessonId:'intro-intro',moduleId:'intro',stageId:'STAGE-01',revision:'synthetic-renderer-v1',previousRevision:null,title:bi('Synthetic lesson','Lecție sintetică'),sections:{theory:[{id:'synthetic-theory',title:bi('Example','Exemplu'),body:bi('Fictional theory','Teorie fictivă')}],'visual-lab':[],exercises:[{id:'synthetic-exercise',question:bi('Fictional question','Întrebare fictivă'),modelAnswer:bi('Synthetic answer','Răspuns sintetic')}],assessment:[{id:'synthetic-criterion',question:bi('Fictional criterion','Criteriu fictiv'),required:true,evidenceType:'theory'}],revision:[],references:[]},searchTerms:[],links:[]});
export function syntheticPackage(){return fixture();}
export function projectSyntheticPackage(raw,classification,lang,profile='practice'){
 if(!['D01','D02'].includes(classification)||!['en','ro'].includes(lang)||!['study','practice'].includes(profile)||typeof raw!=='string'||raw!==JSON.stringify(fixture()))throw Error('Unsupported synthetic review input');
 const p=validatePublicPackage(JSON.parse(raw));
 const sections=Object.fromEntries(sectionIds.map(id=>[id,p.sections[id].map(x=>({id:x.id,...(x.title?{title:x.title[lang]}:{}),...(x.body?{body:x.body[lang]}:{}),...(x.question?{question:x.question[lang]}:{}),...(x.modelAnswer&&profile==='study'?{answer:x.modelAnswer[lang]}:{}),...(id==='assessment'?{required:x.required,evidenceType:x.evidenceType}:{})}))]));
 return {scope:'synthetic-review-only',classification,revision:p.revision,lang,profile,title:p.title[lang],sections,authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false};
}
export function mountSyntheticReview(parent,raw,classification,lang,profile='practice'){
 const p=projectSyntheticPackage(raw,classification,lang,profile);
 const make=()=>{const article=document.createElement('article');article.lang=lang;article.dataset.revision=p.revision;article.dataset.scope=p.scope;const add=(parent,tag,value)=>{const n=document.createElement(tag);n.textContent=value;parent.append(n);};add(article,'h1',p.title);for(const id of sectionIds){const section=document.createElement('section');section.dataset.section=id;add(section,'h2',id);for(const x of p.sections[id]){for(const k of ['title','body','question','answer'])if(x[k]!==undefined)add(section,'p',x[k]);if(id==='assessment')add(section,'p',String(x.required)+' / '+x.evidenceType);}article.append(section);}return article;};
 const view=make(),button=document.createElement('button');button.textContent=lang==='ro'?'Imprimă / Salvează PDF':'Print / Save PDF';button.type='button';button.onclick=()=>{const sheet=make();sheet.dataset.syntheticPrint='true';document.body.append(sheet);try{window.print();}finally{sheet.remove();}};parent.replaceChildren(view,button);return p;
}
