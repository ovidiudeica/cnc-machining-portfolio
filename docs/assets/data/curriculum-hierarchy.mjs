// Internal definition hierarchy; never a publication or authority decision.
import catalog from '../v7-training/catalog.mjs';
import {indexCurriculum} from '../v7-training/curriculum.mjs';
import {copyReviewJson} from './public-learning-records.mjs';
import {parseMetadataJson,validateMetadataCompanion} from './learning-metadata.mjs';
import {projectMasteryTruth} from './mastery-identity.mjs';
const fail=()=>{throw Error('Invalid curriculum hierarchy');};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k.split(',').sort().join(',');
const flags=()=>({officialMastery:false,practicalVerified:false,certified:false});
const cmp=(a,b)=>a.id<b.id?-1:a.id>b.id?1:0;
export function curriculumInventory(){
 const i=indexCurriculum(copyReviewJson(catalog));
 return {sourceRevision:catalog.sourceRevision,stages:i.stages.size,modules:i.modules.size,lessons:i.lessons.size};
}
function definitions(){
 const nodes=new Map(),parents=new Map();
 const add=(kind,definitionId,parent)=>{const k=kind+':'+definitionId;nodes.set(k,{kind,definitionId});if(parent)parents.set(k,parent);};
 for(const s of catalog.stages){add('stage',s.id);for(const m of s.moduleIds)add('module',m,'stage:'+s.id);}
 for(const m of catalog.modules)for(const l of m.lessons)add('lesson',l.id,'module:'+m.id);
 return {nodes,parents};
}
// Structural membership comes from catalog; requiredness is an explicit declaration,
// never inferred from membership. Unknown requiredness blocks aggregation.
export function validateCurriculumHierarchy(input,definitionRegistry){
 const x=copyReviewJson(input),registry=copyReviewJson(definitionRegistry);
 if(!Array.isArray(registry)||!exact(x,'schemaVersion,kind,revision,catalogRevision,definitionRevision,nodes,edges,publicationAuthorized')||x.schemaVersion!==1||x.kind!=='curriculum-hierarchy-companion'||!id(x.revision)||!id(x.definitionRevision)||x.catalogRevision!==catalog.sourceRevision||x.publicationAuthorized!==false||!Array.isArray(x.nodes)||!Array.isArray(x.edges))fail();
 const defs=new Map();
 for(const d of registry){if(!exact(d,'id,kind')||!id(d.id)||!['lesson','assessment','exercise','revision'].includes(d.kind)||defs.has(d.id))fail();defs.set(d.id,d.kind);}
 const source=definitions(),nodes=new Map(),keys=new Map(),parents=new Map(),children=new Map();
 for(const n of x.nodes){
  if(!exact(n,'id,kind,definitionId,activityCoverage')||!id(n.id)||!id(n.definitionId)||nodes.has(n.id))fail();
  const k=n.kind+':'+n.definitionId;if(keys.has(k))fail();
  if(n.kind==='activity'){if(!defs.has(n.definitionId)||n.activityCoverage!==null)fail();}
  else if(!source.nodes.has(k)||!(n.kind==='lesson'?['declared-complete','unresolved'].includes(n.activityCoverage):n.activityCoverage===null))fail();
  nodes.set(n.id,n);keys.set(k,n.id);children.set(n.id,[]);
 }
 for(const e of x.edges){
  if(!exact(e,'parentId,childId,requirement')||!['required','optional','unknown'].includes(e.requirement)||!nodes.has(e.parentId)||!nodes.has(e.childId)||parents.has(e.childId))fail();
  const p=nodes.get(e.parentId),c=nodes.get(e.childId);
  if(c.kind==='activity'){if(p.kind!=='lesson')fail();}
  else if(source.parents.get(c.kind+':'+c.definitionId)!==p.kind+':'+p.definitionId)fail();
  parents.set(e.childId,e.parentId);children.get(e.parentId).push(e);
 }
 for(const n of nodes.values())if((n.kind==='stage')===parents.has(n.id))fail();
 // Typed edges enforce increasing depth; explicit traversal also rejects cycles.
 const seen=new Set(),active=new Set();
 function visit(k){if(active.has(k))fail();if(seen.has(k))return;active.add(k);for(const e of children.get(k))visit(e.childId);active.delete(k);seen.add(k);}
 for(const n of nodes.values())if(n.kind==='stage')visit(n.id);
 if(seen.size!==nodes.size)fail();
 return x;
}
export function readCurriculumHierarchy(raw,registry){return validateCurriculumHierarchy(parseMetadataJson(raw),registry);}
export async function aggregateCurriculum(input,metadata,context,identity,asOf){
 const c=copyReviewJson(context),m=validateMetadataCompanion(metadata,c),x=validateCurriculumHierarchy(input,c.definitions);
 if(x.definitionRevision!==c.definitionRevision)fail();
 const truth=await projectMasteryTruth(identity,c.review,asOf),results=new Map(truth.resources.map(r=>[r.resourceId,r]));
 const mapped=new Map(),unresolved=[];
 for(const a of m.activities){
  if(a.mappingStatus!=='declared'){unresolved.push(a.resourceId);continue;}
  if(mapped.has(a.definitionId))fail();mapped.set(a.definitionId,a.resourceId);
 }
 const nodes=new Map(x.nodes.map(n=>[n.id,n])),children=new Map(x.nodes.map(n=>[n.id,[]])),source=definitions(),present=new Set(x.nodes.map(n=>n.kind+':'+n.definitionId));
 for(const e of x.edges)children.get(e.parentId).push(e);
 const rows=new Map();
 function evaluate(n){
  const edges=children.get(n.id),required=edges.filter(e=>e.requirement==='required'),unknown=edges.some(e=>e.requirement==='unknown');
  let status='unavailable',missing=0;
  if(n.kind==='activity'){
   const r=results.get(mapped.get(n.definitionId));status=!r||!r.completedCurrentAttempts?'unavailable':r.masteryCandidate?'criteria-met-unverified':'not-met';
  }else{
   for(const [k,p] of source.parents)if(p===n.kind+':'+n.definitionId&&!present.has(k))missing++;
   for(const e of edges)evaluate(nodes.get(e.childId));
   if(!missing&&!unknown&&required.length&&(n.kind!=='lesson'||n.activityCoverage==='declared-complete')){
    const states=required.map(e=>rows.get(e.childId).status);
    status=states.includes('unavailable')?'unavailable':states.every(s=>s==='criteria-met-unverified')?'criteria-met-unverified':'not-met';
   }
  }
  const row={id:n.id,kind:n.kind,definitionId:n.definitionId,status,requiredChildren:required.length,missingStructuralChildren:missing,...flags()};rows.set(n.id,row);return row;
 }
 for(const n of x.nodes)if(n.kind==='stage')evaluate(n);
 const all=[...rows.values()].sort(cmp),activities=all.filter(r=>r.kind==='activity'),lessons=all.filter(r=>r.kind==='lesson');
 const activityDefs=new Set(activities.map(a=>a.definitionId));
 for(const [d,r] of mapped)if(!activityDefs.has(d))unresolved.push(r);
 for(const r of results.keys())if(!m.activities.some(a=>a.resourceId===r))unresolved.push(r);
 const selected=activities.filter(a=>mapped.has(a.definitionId));
 const completeStructure=[...source.nodes.keys()].every(k=>present.has(k));
 const completeRegistry=c.definitions.every(d=>activityDefs.has(d.id));
 const requiredIds=new Set(x.edges.filter(e=>e.requirement==='required').map(e=>e.childId));
 const requiredAvailable=all.every(r=>!requiredIds.has(r.id)||r.status!=='unavailable')&&all.filter(r=>r.kind==='stage').every(r=>r.status!=='unavailable');
 const completeCoverage=requiredAvailable&&completeStructure&&completeRegistry&&!unresolved.length&&x.edges.every(e=>e.requirement!=='unknown')&&lessons.every(l=>l.requiredChildren>0&&nodes.get(l.id).activityCoverage==='declared-complete')&&all.filter(r=>r.kind!=='activity').every(r=>r.requiredChildren>0);
 const global=completeCoverage?{status:'declared-coverage-unverified',lessonDenominator:lessons.length,candidateLessons:lessons.filter(l=>l.status==='criteria-met-unverified').length}: {status:'unavailable',lessonDenominator:null,candidateLessons:null};
 return {schemaVersion:1,kind:'curriculum-progress-review',source:{hierarchyRevision:x.revision,catalogRevision:x.catalogRevision,definitionRevision:x.definitionRevision,reviewRevision:truth.source.reviewRevision},asOf,inventory:curriculumInventory(),rows:all,selected:{scope:'selected-mapped-activities',denominator:selected.length,candidates:selected.filter(a=>a.status==='criteria-met-unverified').length},global,unresolvedResourceIds:[...new Set(unresolved)].sort(),authenticated:false,publicationAuthorized:false,...flags()};
}
