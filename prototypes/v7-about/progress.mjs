import {progress} from '../v7-privacy/learning-records.mjs';
export function learningSummary(manifest,curriculum,stages){
 const records=progress(manifest,curriculum),map=new Map(records.map(r=>[r.id,r])),seen=new Set();
 function aggregate(ids){const rows=ids.map(id=>{if(!map.has(id)||seen.has(id))throw Error('Invalid hierarchy');seen.add(id);return map.get(id)});return counts(rows);}
 function counts(rows){const total=rows.length,mastered=rows.filter(r=>r.status==='mastered').length,started=rows.filter(r=>r.status!=='not-started').length;return {total,mastered,started,status:total&&mastered===total?'mastered':started?'needs-improvement':'not-started'};}
 const groups=stages.map(s=>({...s,...aggregate(s.ids)}));if(seen.size!==records.length)throw Error('Incomplete hierarchy');return {records,groups,...counts(records)};
}
export function syntheticSummary(){
 const resources=Array.from({length:8},(_,i)=>({id:'demo-'+(i+1),criterionVersion:'v1',required:['a','b']}));
 const curriculum={revision:'demo-v1',resources};
 const attempt=(i,outcomes)=>({id:'attempt-'+i,resourceId:'demo-'+i,criterionVersion:'v1',at:'2026-01-01T00:00:00.000Z',evidenceType:'theory',outcomes});
 return learningSummary({version:3,curriculumRevision:'demo-v1',attempts:[attempt(1,{a:true,b:true}),attempt(2,{a:true,b:false}),attempt(3,{a:false,b:false})]},curriculum,[{id:'operator',en:'Operator',ro:'Operator',ids:['demo-1','demo-2']},{id:'setter',en:'Setter',ro:'Reglor',ids:['demo-3','demo-4']},{id:'programmer',en:'Programmer',ro:'Programator',ids:['demo-5','demo-6']},{id:'advanced',en:'CAD/CAM & Advanced Machining',ro:'CAD/CAM și prelucrare avansată',ids:['demo-7','demo-8']}]);
}
