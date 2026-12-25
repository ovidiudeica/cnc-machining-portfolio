import {validatePublicPackage,sectionIds} from '../publication/public-package.mjs';
const bi=(en,ro)=>({en,ro});
const fixture=()=>({schemaVersion:1,kind:'public-lesson',lessonId:'intro-intro',moduleId:'intro',stageId:'STAGE-01',revision:'synthetic-renderer-v1',previousRevision:null,title:bi('Synthetic lesson','Lecție sintetică'),sections:{theory:[{id:'synthetic-theory',title:bi('Example','Exemplu'),body:bi('Fictional theory','Teorie fictivă')}],'visual-lab':[],exercises:[{id:'synthetic-exercise',question:bi('Fictional question','Întrebare fictivă'),modelAnswer:bi('Synthetic answer','Răspuns sintetic')}],assessment:[{id:'synthetic-criterion',question:bi('Fictional criterion','Criteriu fictiv'),required:true,evidenceType:'theory'}],revision:[],references:[]},searchTerms:[],links:[]});
const graphFixture=()=>({topics:[
 {key:'topic:synthetic-machining-en',title:bi('Synthetic machining','Prelucrare sintetică'),aliases:{en:['machining','cnc fixture'],ro:['prelucrare','fixare cnc']},anchor:'topic-synthetic-machining'},
 {key:'topic:synthetic-measurement-en',title:bi('Synthetic measurement','Măsurare sintetică'),aliases:{en:['measurement','metrology fixture'],ro:['masurare','metrologie fictiva']},anchor:'topic-synthetic-measurement'}
],projects:[{key:'project:synthetic-project-v1',title:bi('Synthetic machining project','Proiect sintetic de prelucrare'),anchor:'review-synthetic-project-v1'}],edges:[
 {from:'topic:synthetic-machining-en',to:'exercise:synthetic-exercise',relation:'contains'},
 {from:'topic:synthetic-machining-en',to:'project:synthetic-project-v1',relation:'links-project'},
 {from:'topic:synthetic-measurement-en',to:'exercise:synthetic-exercise',relation:'supports'}
]});
const exact=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
export function syntheticPackage(){return fixture();}
export function syntheticGraphPackage(graph=graphFixture(),revision='synthetic-renderer-v1'){
 const lesson=fixture();
 lesson.revision=revision;
 return JSON.stringify({kind:'synthetic-graph-review',package:lesson,graph});
}
// Bound nesting before parsing or recursive canonicalization; quoted brackets are ignored.
function boundedJson(raw){
 let depth=0,quoted=false,escaped=false;
 for(const c of raw){
  if(quoted){if(escaped)escaped=false;else if(c==='\\')escaped=true;else if(c==='"')quoted=false;continue;}
  if(c==='"')quoted=true;
  else if(c==='{'||c==='['){if(++depth>32)throw Error('Synthetic JSON depth limit');}
  else if(c==='}'||c===']')depth--;
 }
 return JSON.parse(raw);
}
export function syntheticGraphConfig(raw){
 if(typeof raw!=='string'||bytes(raw).length>8388608)throw Error('Unsupported synthetic graph input');
 if(raw===JSON.stringify(fixture()))return graphFixture();
 let input;
 try{input=boundedJson(raw);}catch{throw Error('Unsupported synthetic graph input');}
 if(JSON.stringify(input)!==raw||!exact(input,['kind','package','graph'])||input.kind!=='synthetic-graph-review'||!input.package||typeof input.package.revision!=='string'||!/^synthetic-[a-z0-9-]{1,64}$/.test(input.package.revision))throw Error('Unsupported synthetic graph input');
 const lesson=fixture();
 lesson.revision=input.package.revision;
 if(JSON.stringify(input.package)!==JSON.stringify(lesson))throw Error('Unsupported synthetic graph input');
 return structuredClone(input.graph);
}
export function projectSyntheticPackage(raw,classification,lang,profile='practice'){
 if(!['D01','D02'].includes(classification)||!['en','ro'].includes(lang)||!['study','practice'].includes(profile)||typeof raw!=='string'||bytes(raw).length>8388608)throw Error('Unsupported synthetic review input');
 let source;
 if(raw===JSON.stringify(fixture()))source=fixture();
 else{
  try{source=boundedJson(raw);}catch{throw Error('Unsupported synthetic review input');}
  if(JSON.stringify(source)!==raw||!exact(source,['kind','package','graph'])||source.kind!=='synthetic-graph-review')throw Error('Unsupported synthetic review input');
  syntheticGraphConfig(raw);
  source=source.package;
 }
 const p=validatePublicPackage(source);
 const sections=Object.fromEntries(sectionIds.map(id=>[id,p.sections[id].map(x=>({id:x.id,...(x.title?{title:x.title[lang]}:{}),...(x.body?{body:x.body[lang]}:{}),...(x.question?{question:x.question[lang]}:{}),...(x.modelAnswer&&profile==='study'?{answer:x.modelAnswer[lang]}:{}),...(id==='assessment'?{required:x.required,evidenceType:x.evidenceType}:{})}))]));
 return {scope:'synthetic-review-only',classification,revision:p.revision,lang,profile,title:p.title[lang],sections,authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false};
}
// Legacy unbound DOM entry point intentionally fails closed.
export function mountSyntheticReview(){throw Error('Verified snapshot required');}
import {renderReviewSections} from './lesson-sections.mjs';
import {printIsolatedReview} from './print-view.mjs';
const canon=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canon).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}';
const bytes=s=>new TextEncoder().encode(s);
const hash=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(s))),x=>x.toString(16).padStart(2,'0')).join('');
// Rebuild the exact narrow snapshot from trusted fixed fixture and caller expected binding; never parse arbitrary snapshot text.
export async function boundSyntheticProjection(snapshot,expectedBinding,raw,classification,lang,profile='practice',restoredSourceRevision=null){
 const p=projectSyntheticPackage(raw,classification,lang,profile);
 if(typeof expectedBinding!=='string'||bytes(expectedBinding).length>4096||typeof snapshot!=='string'||bytes(snapshot).length>8388608)throw Error('Invalid review binding');
 const b=boundedJson(expectedBinding);if(!b||!exact(b,['baseDigest','generation','policy','revision','sourceCommit'])||canon(b)!==expectedBinding||typeof b.sourceCommit!=='string'||!/^[a-f0-9]{40}$/.test(b.sourceCommit)||typeof b.baseDigest!=='string'||!/^[a-f0-9]{64}$/.test(b.baseDigest)||b.policy!=='ADR-V7-001/DC-1'||(restoredSourceRevision===null?b.revision!==p.revision:restoredSourceRevision!==p.revision||b.generation<2)||!Number.isSafeInteger(b.generation)||b.generation<1)throw Error('Invalid review binding');
 if(!/^synthetic-[a-z0-9-]{1,64}$/.test(b.revision))throw Error('Invalid active revision');
 // Restored rendering is a fixed-fixture mapping, not evidence of rollback authorization.
 if(restoredSourceRevision!==null&&(b.generation<3||b.revision===p.revision||(raw!==JSON.stringify(fixture())&&raw!==syntheticGraphPackage(undefined,p.revision))))throw Error('Unsupported restored fixture');
 const packageDigest=await hash(raw),token='synthetic-'+packageDigest,artifacts={},files={};for(const kind of ['graph','index','lessons','projection']){const s=canon({version:1,kind,binding:b,data:[token]});artifacts[kind]=s;files[kind]={bytes:bytes(s).length,sha256:await hash(s)};}
 const manifest={version:1,scope:'synthetic-review-only',binding:b,files,authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false};const digest=await hash('cnc-v7-synthetic-snapshot-v1\0'+canon(manifest));if(snapshot!==canon({manifest,digest,artifacts}))throw Error('Snapshot package mismatch');return {...p,revision:b.revision,binding:b,digest,packageDigest,classificationBasis:'synthetic-label-only'};
}
export async function mountBoundSyntheticReview(parent,...args){const p=await boundSyntheticProjection(...args);if(!parent.isConnected)throw Error('Detached review target');const make=doc=>{const article=doc.createElement('article');article.lang=p.lang;article.dataset.revision=p.revision;article.dataset.digest=p.digest;const h=doc.createElement('h1');h.textContent=p.title;article.append(h);renderReviewSections(doc,article,p);return article;};const button=parent.ownerDocument.createElement('button');button.type='button';button.textContent=p.lang==='ro'?'Imprimă / Salvează PDF':'Print / Save PDF';button.onclick=()=>printIsolatedReview(parent,make);parent.replaceChildren(make(parent.ownerDocument),button);return structuredClone(p);}
