// Isolated internal review; no persistence or publication authority.
import {copyReviewJson,validateLearningReview} from './public-learning-records.mjs';
import {parseMetadataJson} from './learning-metadata.mjs';
import {POLICY_VERSION,classifyCategory,assessDestination} from './classification.mjs';
const fail=()=>{throw Error('Invalid achievement metadata');};
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k.split(',').sort().join(',');
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const text=x=>typeof x==='string'&&x.trim().length>0&&x.length<=240;
const date=x=>x===null||typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
const title=x=>x===null||exact(x,'en,ro')&&text(x.en)&&text(x.ro);
const origins=['unknown','self-reported','legacy-unverified','chatgpt-reviewed'];
const categories={skill:['cnc-skills'],course:['curriculum','individual-progress'],certificate:['cnc-certifications','general-certifications'],project:['completed-projects']};
export function validateAchievementMetadata(input,context){
 const x=copyReviewJson(input),c=copyReviewJson(context);
 if(!exact(c,'review,planRevision,plans')||!id(c.planRevision)||!Array.isArray(c.plans))fail();
 const r=validateLearningReview(c.review),plans=new Set();
 for(const p of c.plans){if(!exact(p,'id,title')||!id(p.id)||plans.has(p.id)||p.title===null||!title(p.title))fail();plans.add(p.id);}
 if(!exact(x,'schemaVersion,kind,policyVersion,revision,source,entries,manualReviewRequired,publicationAuthorized')||x.schemaVersion!==1||x.kind!=='achievement-metadata'||x.policyVersion!==POLICY_VERSION||!id(x.revision)||x.manualReviewRequired!==true||x.publicationAuthorized!==false||!Array.isArray(x.entries))fail();
 if(!exact(x.source,'reviewRevision,curriculumRevision,planRevision')||x.source.reviewRevision!==r.revision||x.source.curriculumRevision!==r.records.curriculumRevision||x.source.planRevision!==c.planRevision)fail();
 const ids=new Set(),skills=new Set(r.skills.map(s=>s.id)),evidence=new Map(r.evidence.map(e=>[e.id,e]));
 for(const a of x.entries){
  if(!exact(a,'id,kind,category,classification,title,issuer,date,origin,status,skillId,planId,evidenceIds,officialMastery,practicalVerified,certified')||!id(a.id)||ids.has(a.id)||!Object.hasOwn(categories,a.kind)||!categories[a.kind].includes(a.category)||a.classification!==classifyCategory(a.category)||!title(a.title)||!(a.issuer===null||text(a.issuer))||!date(a.date)||!origins.includes(a.origin)||!['unknown','unverified-claim','definition'].includes(a.status)||a.officialMastery!==false||a.practicalVerified!==false||a.certified!==false||!Array.isArray(a.evidenceIds)||new Set(a.evidenceIds).size!==a.evidenceIds.length)fail();
  ids.add(a.id);
  if(a.status==='unknown'&&(a.origin!=='unknown'||a.date!==null||a.evidenceIds.length))fail();
  if(a.status==='unverified-claim'&&a.origin==='unknown')fail();
  if((a.category==='curriculum')!==(a.status==='definition'))fail();
  if(a.status==='definition'&&(a.date!==null||a.evidenceIds.length))fail();
  if(a.kind==='skill'){if(!skills.has(a.skillId)||a.planId!==null||a.issuer!==null||a.date!==null)fail();}
  else if(a.skillId!==null&&!skills.has(a.skillId))fail();
  if(a.kind==='project'){if(a.planId!==null&&!plans.has(a.planId)||a.issuer!==null)fail();}
  else if(a.planId!==null)fail();
  for(const e of a.evidenceIds){const v=evidence.get(e);if(!v||a.skillId===null||v.skillId!==a.skillId||a.kind==='certificate'&&v.kind!=='certificate')fail();}
 }
 return x;
}
export function readAchievementMetadata(raw,context){return validateAchievementMetadata(parseMetadataJson(raw),context);}
export function projectAchievementReview(input,context){
 const c=copyReviewJson(context),x=validateAchievementMetadata(input,c);
 return {schemaVersion:1,kind:'achievement-internal-review',source:{...x.source,metadataRevision:x.revision},manualReviewRequired:true,publicationAuthorized:false,scope:'selected-records-only',plans:c.plans,entries:x.entries};
}

// Destination eligibility is not approval; explicit selection is mandatory.
export function projectAchievementDestinations(input,context,selection){
 const x=validateAchievementMetadata(input,context),s=copyReviewJson(selection);
 if(!Array.isArray(s)||s.length>1000)fail();
 const entries=new Map(x.entries.map(a=>[a.id,a])),seen=new Set(),rows=[];
 for(const item of s){
  if(!exact(item,'id,destination')||!entries.has(item.id)||seen.has(item.id))fail();
  const a=entries.get(item.id),policy=assessDestination(a.category,item.destination);
  if(!policy.allowed)fail();seen.add(item.id);
  rows.push({id:a.id,category:a.category,classification:a.classification,destination:item.destination,status:a.status});
 }
 return {schemaVersion:1,kind:'achievement-destination-review',source:{...x.source,metadataRevision:x.revision},rows,manualReviewRequired:true,publicationAuthorized:false,migrationAuthorized:false};
}
