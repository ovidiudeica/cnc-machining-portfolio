const DAY=86400000;
export function revisionPlan(records,now){
 if(!Number.isFinite(Date.parse(now)))throw Error('Invalid reference date');
 const seen=new Set();return records.map(r=>{
 if(typeof r.id!=='string'||!r.id||seen.has(r.id)||!Number.isFinite(Date.parse(r.reviewedAt))||Date.parse(r.reviewedAt)>Date.parse(now)||!Number.isInteger(r.correct)||!Number.isInteger(r.required)||r.required<1||r.correct<0||r.correct>r.required||!Number.isInteger(r.streak)||r.streak<0||r.streak>100)throw Error('Invalid review');seen.add(r.id);
 const interval=r.correct===r.required?[1,3,7,14,30][Math.min(r.streak,4)]:1;
 const due=new Date(Date.parse(r.reviewedAt)+interval*DAY).toISOString();
 return {...r,interval,due,status:Date.parse(due)<=Date.parse(now)?'due':'scheduled',retention:r.correct===r.required?'recalled':'needs-review'};
 }).sort((a,b)=>a.due.localeCompare(b.due)||a.id.localeCompare(b.id));
}
export function journalTimeline(entries){const seen=new Set();for(const e of entries){if(typeof e.id!=='string'||seen.has(e.id)||!Number.isFinite(Date.parse(e.at))||!['study','assessment','revision'].includes(e.kind))throw Error('Invalid journal entry');seen.add(e.id);}return [...entries].sort((a,b)=>b.at.localeCompare(a.at)||a.id.localeCompare(b.id));}
export function demoReview(){return revisionPlan([{id:'demo-1',reviewedAt:'2026-01-01T00:00:00.000Z',correct:2,required:2,streak:1},{id:'demo-2',reviewedAt:'2026-01-04T00:00:00.000Z',correct:1,required:2,streak:0},{id:'demo-3',reviewedAt:'2026-01-05T00:00:00.000Z',correct:2,required:2,streak:2}],'2026-01-06T00:00:00.000Z');}
export function demoJournal(){return journalTimeline([{id:'demo-j1',at:'2026-01-01T00:00:00.000Z',kind:'study'},{id:'demo-j2',at:'2026-01-03T00:00:00.000Z',kind:'assessment'},{id:'demo-j3',at:'2026-01-05T00:00:00.000Z',kind:'revision'}]);}
