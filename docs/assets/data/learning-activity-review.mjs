// Isolated selected-record adapter, not a website projection or mastery authority.
import {copyReviewJson,validateLearningReview} from './public-learning-records.mjs';
import {validateMetadataCompanion} from './learning-metadata.mjs';
import {resultSummary} from '../private/results.mjs';
import {retentionSummary} from '../private/retention.mjs';
const row=r=>r===null?null:{...r,status:r.status==='mastered'?'criteria-met-unverified':r.status};
export function projectLearningActivities(input,context,asOf){
 const c=copyReviewJson(context),m=validateMetadataCompanion(input,c),r=validateLearningReview(c.review);
 if(typeof asOf!=='string'||!Number.isFinite(Date.parse(asOf))||new Date(asOf).toISOString()!==asOf||r.records.attempts.some(a=>a.at>asOf))throw Error('Invalid activity snapshot date');
 const retention=retentionSummary(r.records,r.reviews,asOf),mapping=new Map(m.activities.map(a=>[a.resourceId,a]));
 const schedules=new Map(retention.schedule.map(a=>[a.id,a])),reviews=new Map();
 for(const a of retention.history){const list=reviews.get(a.resourceId)??[];list.push({id:a.id,at:a.at,criterionVersion:a.criterionVersion,current:a.current,correct:a.correct,required:a.required,origin:'unknown',verification:'unverified'});reviews.set(a.resourceId,list);}
 const activities=r.records.criteria.map(model=>{
  const a=mapping.get(model.resourceId),s=resultSummary(r.records,model.resourceId),schedule=schedules.get(model.resourceId);
  return {resourceId:model.resourceId,metadataId:a?.id??null,kind:a?.kind??null,definitionId:a?.definitionId??null,mappingStatus:a?.mappingStatus??'not-declared',origin:a?.origin??'unknown',verification:'unverified',
   currentVersion:model.currentVersion,criterionVersions:model.versions,
   results:{bestResult:row(s.bestResult),latestResult:row(s.latestResult),latestAttempt:row(s.latestAttempt),latestOverallAttempt:row(s.latestOverallAttempt),history:s.history.map(row),historicalResults:s.historicalResults.map(row),officialMastery:false},
   revision:{recordedReviews:reviews.get(model.resourceId)??[],scheduleStatus:schedule?(schedule.baselineOnly?'baseline-only':'review-based'):'unavailable',reviewedAt:schedule&&!schedule.baselineOnly?schedule.reviewedAt:null,baselineAt:schedule?.baselineOnly?schedule.reviewedAt:null,due:schedule?.due??null,reviewCount:schedule?.reviewCount??0,verification:'unverified'}};
 });
 return {schemaVersion:1,kind:'learning-activity-review',source:{...m.source,metadataRevision:m.revision},asOf,scope:'selected-records-only',manualReviewRequired:true,publicationAuthorized:false,definitions:c.definitions,activities};
}
