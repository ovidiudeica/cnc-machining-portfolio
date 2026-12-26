// Records only documented absence, never recovered historical values or approval.
const source=Object.freeze({"audit":"V7_CONTENT_PRESERVATION_SIGNOFF.md","auditBlob":"2eb3dc97f08e0ae9837ce479f0a7d78e2e3c2a54","checkpoint":"198eea2d1cbe78178b01673f448e978570be2c71","plansBlob":"7949858a8b0d7d91e2db0c6260e52374c84b0a7f"});
const kinds=Object.freeze(['exercises','projects']);
const fields=Object.freeze({exercises:Object.freeze(['category','difficulty','links']),projects:Object.freeze(['difficulty','links'])});
const exact=(o,keys)=>o!==null&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const ids=(kind)=>Array.from({length:kind==='exercises'?50:10},(_,i)=>(kind==='exercises'?'EX-':'PRJ-')+String(i+1).padStart(3,'0'));
export function validatePlanMetadata(plans,manifest){
 if(!exact(plans,kinds)||!exact(manifest,['schemaVersion','kind','source','gaps'])||manifest.schemaVersion!==1||manifest.kind!=='educational-plan-metadata-gaps'||!exact(manifest.source,Object.keys(source))||!Object.keys(source).every(k=>manifest.source[k]===source[k])||!exact(manifest.gaps,kinds))throw Error('Invalid plan metadata registry');
 const result=new Map();
 for(const kind of kinds){
  const expected=ids(kind),list=plans[kind],rows=manifest.gaps[kind];
  if(!Array.isArray(list)||list.length!==expected.length||list.some((p,i)=>p?.id!==expected[i])||!Array.isArray(rows))throw Error('Invalid plan identities');
  const byId=new Map(list.map(p=>[p.id,p]));const seen=new Set(),counts={};
  for(const row of rows){
   if(!exact(row,['id','fields'])||!byId.has(row.id)||seen.has(row.id)||!Array.isArray(row.fields)||!row.fields.length||new Set(row.fields).size!==row.fields.length||row.fields.some(f=>!fields[kind].includes(f)||Object.hasOwn(byId.get(row.id),f)))throw Error('Invalid documented plan gap');
   seen.add(row.id);result.set(row.id,new Set(row.fields));for(const f of row.fields)counts[f]=(counts[f]??0)+1;
  }
  const required=kind==='exercises'?{category:40,difficulty:46,links:42}:{links:8};
  if(seen.size!==(kind==='exercises'?47:8)||Object.keys(counts).length!==Object.keys(required).length||Object.keys(required).some(k=>counts[k]!==required[k]))throw Error('Incomplete gap registry');
  for(const p of list){
   // A new value requires a separately reviewed contract, not merely a JSON field.
   for(const f of fields[kind])if(Object.hasOwn(p,f)&&!(kind==='projects'&&f==='difficulty'&&exact(p[f],['en','ro'])&&['en','ro'].every(l=>typeof p[f][l]==='string'&&p[f][l].trim())))throw Error('Unreviewed plan metadata value');
  }
 }
 return result;
}
export function planMetadata(kind,plan,registry,lang){
 if(!kinds.includes(kind)||!ids(kind).includes(plan?.id)||!(registry instanceof Map)||!['en','ro'].includes(lang))throw Error('Invalid metadata request');
 return fields[kind].map(field=>{
  const known=kind==='projects'&&field==='difficulty';
  const status=known?'preserved':registry.get(plan.id)?.has(field)?'historical-gap':'not-documented';
  return {field,status,value:known?plan.difficulty[lang]:null};
 });
}
