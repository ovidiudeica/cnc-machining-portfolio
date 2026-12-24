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

import {renderReviewSections} from './lesson-sections.mjs';
import {printIsolatedReview} from './print-view.mjs';
const canon=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';
const bytes=s=>new TextEncoder().encode(s);
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(s))),x=>x.toString(16).padStart(2,'0')).join('');
// Rebuild the exact narrow snapshot from trusted fixed fixture and caller expected binding; never parse arbitrary snapshot text.
export async function boundSyntheticProjection(snapshot,expectedBinding,raw,classification,lang,profile='practice'){
 const p=projectSyntheticPackage(raw,classification,lang,profile);
 if(typeof expectedBinding!=='string'||expectedBinding.length>4096||typeof snapshot!=='string'||snapshot.length>8388608)throw Error('Invalid review binding');
 const b=JSON.parse(expectedBinding);if(!b||Object.keys(b).sort().join(',')!=='baseDigest,generation,policy,revision,sourceCommit'||canon(b)!==expectedBinding||typeof b.sourceCommit!=='string'||!/^[a-f0-9]{40}$/.test(b.sourceCommit)||typeof b.baseDigest!=='string'||!/^[a-f0-9]{64}$/.test(b.baseDigest)||b.policy!=='ADR-V7-001/DC-1'||b.revision!==p.revision||!Number.isSafeInteger(b.generation)||b.generation<1)throw Error('Invalid review binding');
 const packageDigest=await hash(raw),token='synthetic-'+packageDigest,artifacts={},files={};for(const kind of ['graph','index','lessons','projection']){const s=canon({version:1,kind,binding:b,data:[token]});artifacts[kind]=s;files[kind]={bytes:bytes(s).length,sha256:await hash(s)};}
 const manifest={version:1,scope:'synthetic-review-only',binding:b,files,authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false};const digest=await hash('cnc-v7-synthetic-snapshot-v1\0'+canon(manifest));if(snapshot!==canon({manifest,digest,artifacts}))throw Error('Snapshot package mismatch');return {...p,binding:b,digest,packageDigest,classificationBasis:'synthetic-label-only'};
}
export async function mountBoundSyntheticReview(parent,...args){const p=await boundSyntheticProjection(...args);const make=doc=>{const article=doc.createElement('article');article.lang=p.lang;article.dataset.revision=p.revision;article.dataset.digest=p.digest;const h=doc.createElement('h1');h.textContent=p.title;article.append(h);renderReviewSections(doc,article,p);return article;};const button=parent.ownerDocument.createElement('button');button.type='button';button.textContent=p.lang==='ro'?'Imprimă / Salvează PDF':'Print / Save PDF';button.onclick=()=>printIsolatedReview(parent,make);parent.replaceChildren(make(parent.ownerDocument),button);return structuredClone(p);}
