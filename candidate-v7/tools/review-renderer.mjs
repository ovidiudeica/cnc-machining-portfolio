import {verifySnapshot} from './unified-snapshot.mjs';
// Explicit v1 token-to-review-view mapping. No arbitrary text or legacy DOM activation.
const token='synthetic-renderer-v1';
const copy={en:{title:'Synthetic machining lesson',theory:'Fictional theory example.',question:'Identify the fictional example.',answer:'Synthetic model answer.'},ro:{title:'Lecție sintetică de prelucrare',theory:'Exemplu teoretic fictiv.',question:'Identifică exemplul fictiv.',answer:'Răspuns model sintetic.'}};
export function createReviewRenderer(snapshot,expectedBinding){
 const s=JSON.parse(verifySnapshot(snapshot,expectedBinding));
 for(const name of ['lessons','projection','index','graph']){
  const data=JSON.parse(s.artifacts[name]).data;
  if(data.length!==1||data[0]!==token)throw Error('Unsupported review mapping');
 }
 const binding=JSON.stringify(s.manifest.binding),digest=s.digest;
 function project(lang,profile='practice'){
  if(!['en','ro'].includes(lang)||!['study','practice'].includes(profile))throw Error('Unsupported review view');
  const t=copy[lang];
  return {mappingVersion:1,scope:'synthetic-review-only',classification:'D01',binding:JSON.parse(binding),digest,lang,profile,title:t.title,sections:{theory:[{id:'synthetic-theory',body:t.theory}],'visual-lab':[],exercises:[{id:'synthetic-exercise',question:t.question,...(profile==='study'?{answer:t.answer}:{})}],assessment:[],revision:[],references:[]},authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false};
 }
 return Object.freeze({lesson:project,print:project});
}
