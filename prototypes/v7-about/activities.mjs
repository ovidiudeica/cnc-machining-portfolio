import {progress,validate} from '../v7-privacy/learning-records.mjs';
export function activityRecords(manifest,curriculum,kind){
 if(!['assessment','exercise'].includes(kind))throw Error('Unknown activity kind');
 const m=validate(manifest,curriculum),rows=progress(m,curriculum);
 return rows.filter(r=>curriculum.resources.find(x=>x.id===r.id).kind===kind).map(r=>({...r,attempts:m.attempts.filter(a=>a.resourceId===r.id).sort((a,b)=>a.at.localeCompare(b.at)||a.id.localeCompare(b.id)).map(a=>({id:a.id,at:a.at,evidenceType:a.evidenceType,correct:Object.values(a.outcomes).filter(v=>v===true).length,required:r.required}))}));
}
export function improvementQueue(rows){return rows.filter(r=>r.status==='not-passed'||r.status==='needs-improvement');}
export function demoActivities(kind){
 const resources=['assessment','exercise'].flatMap(k=>Array.from({length:4},(_,i)=>({id:k+'-'+(i+1),kind:k,criterionVersion:'v1',required:['a','b']})));
 const attempts=resources.flatMap(r=>{const n=Number(r.id.at(-1));if(n===4)return [];return (n===1?[{a:true,b:true},{a:true,b:false}]:n===2?[{a:true,b:false}]:[{a:false,b:false}]).map((outcomes,i)=>({id:r.id+'-try-'+i,resourceId:r.id,criterionVersion:'v1',at:'2026-01-0'+(i+1)+'T00:00:00.000Z',evidenceType:'theory',outcomes}));});
 return activityRecords({version:3,curriculumRevision:'demo',attempts},{revision:'demo',resources},kind);
}
