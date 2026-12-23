// ADR-V7-001: classification and destination eligibility only.
// No I/O, persistence, publication, owner approval, or mastery inference.
export const POLICY_VERSION='ADR-V7-001/DC-1';
const groups=Object.freeze({
 D01:Object.freeze(['curriculum','lessons','glossary-references','exercises-simulators']),
 D02:Object.freeze(['training-roadmap','individual-progress','final-results','mastery','cnc-skills','knowledge-retention','completed-projects','cnc-certifications']),
 D03:Object.freeze(['assessment-history','individual-attempts','detailed-answers','technical-journal','competency-evidence','architecture-documentation','qa-reports','version-history','technical-archives']),
 D04:Object.freeze(['professional-profile','professional-experience','education-equivalence','general-certifications','transferable-skills']),
 D05:Object.freeze(['study-preferences','scroll-position','last-lesson']),
 D06:Object.freeze(['original-documents','cv-administrative-documents','credentials','confidential-notes']),
 D07:Object.freeze([])
});
export const categories=Object.freeze(Object.fromEntries(Object.entries(groups).flatMap(([classification,keys])=>keys.map(key=>[key,classification]))));
const destinations=Object.freeze({
 D01:Object.freeze(['repository','website','search-index']),
 D02:Object.freeze(['repository','website','search-index']),
 D03:Object.freeze(['repository']),
 D04:Object.freeze(['linkedin']),
 D05:Object.freeze(['browser']),
 D06:Object.freeze(['restricted-archive']),
 D07:Object.freeze([])
});
export const destinationIds=Object.freeze(['repository','website','search-index','linkedin','browser','restricted-archive']);
export function classifyCategory(category){
 return typeof category==='string'&&Object.hasOwn(categories,category)?categories[category]:'D07';
}
export function assessDestination(category,destination){
 const classification=classifyCategory(category);
 // Credentials are never an archival payload of this project; use separate secure management.
 const allowed=category!=='credentials'&&typeof destination==='string'&&destinations[classification].includes(destination);
 return {policyVersion:POLICY_VERSION,classification,allowed,manualReviewRequired:true,publicationAuthorized:false,
  code:classification==='D07'?'unclassified':!destinationIds.includes(destination)?'unknown-destination':!allowed?'destination-denied':'category-compatible'};
}
// Pilot field contracts are intentionally restricted. They are NOT the canonical
// Learning Records, curriculum or publication schemas. Unmapped categories fail
// closed at payload level until their actual versioned adapters are reviewed.
const id=Object.freeze({type:'id'});
const text=Object.freeze({type:'text'});
const bool=Object.freeze({type:'boolean'});
const object=fields=>Object.freeze({type:'object',fields:Object.freeze(fields)});
const array=item=>Object.freeze({type:'array',item});
const bilingual=object({en:text,ro:text});
const schemas=Object.freeze({
 'curriculum':object({id,title:bilingual}),
 'final-results':object({resourceId:id,criterionVersion:id,outcomes:array(object({criterionId:id,correct:bool}))}),
 'technical-journal':object({id,summary:bilingual}),
 'cnc-certifications':object({id,title:bilingual,issuer:text})
});
export const pilotCategories=Object.freeze(Object.keys(schemas));
const safeId=/^[A-Za-z0-9_-]{1,120}$/;
const unsafeKeys=new Set(['__proto__','prototype','constructor']);
function safeValue(value,schema,budget,depth=0){
 if(--budget.nodes<0||depth>16)return false;
 switch(schema.type){
  case 'id':return typeof value==='string'&&safeId.test(value)&&!unsafeKeys.has(value);
  case 'text':return typeof value==='string'&&value.trim().length>0&&value.length<=4096;
  case 'boolean':return typeof value==='boolean';
  case 'object':{
   if(!value||typeof value!=='object'||Array.isArray(value)||Object.getPrototypeOf(value)!==Object.prototype)return false;
   const keys=Reflect.ownKeys(value),expected=Object.keys(schema.fields);
   if(keys.length!==expected.length||keys.some(k=>typeof k!=='string'||unsafeKeys.has(k)||!Object.hasOwn(schema.fields,k)))return false;
   return expected.every(k=>{
    const d=Object.getOwnPropertyDescriptor(value,k);
    return !!d&&d.enumerable&&Object.hasOwn(d,'value')&&safeValue(d.value,schema.fields[k],budget,depth+1);
   });
  }
  case 'array':{
   if(!Array.isArray(value)||Object.getPrototypeOf(value)!==Array.prototype||value.length>1000||Reflect.ownKeys(value).length!==value.length+1)return false;
   for(let i=0;i<value.length;i++){
    const d=Object.getOwnPropertyDescriptor(value,String(i));
    if(!d||!d.enumerable||!Object.hasOwn(d,'value')||!safeValue(d.value,schema.item,budget,depth+1))return false;
   }
   return true;
  }
  default:return false;
 }
}
// Input is parsed JSON from an isolated, already authorized review context.
// Do not use this alone to approve actual records or to validate arbitrary JS proxies.
export function inspectRecord(category,destination,payload){
 const result=assessDestination(category,destination);
 const report=code=>({...result,eligibleForReview:code==='structural-review-required',code});
 if(!result.allowed)return report(result.code);
 if(!Object.hasOwn(schemas,category))return report('field-policy-unavailable');
 try{
  if(!safeValue(payload,schemas[category],{nodes:10000}))return report('invalid-or-unknown-field');
 }catch{return report('invalid-or-unknown-field');}
 return report('structural-review-required');
}
