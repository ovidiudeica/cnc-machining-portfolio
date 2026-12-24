// Fixed synthetic fixture only; no caller-supplied records or production loader.
import {syntheticReviewFixture} from './synthetic-learning-preview.mjs';
import {projectLearningActivities} from './learning-activity-review.mjs';
import {projectAchievementReview} from './achievement-metadata.mjs';
import {POLICY_VERSION,assessDestination} from './classification.mjs';
const sections=['dashboard','assessments','revision','skills','courses','portfolio'];
const gate={manualReviewRequired:true,publicationAuthorized:false};
export function syntheticSections(destination,selection){
 if(destination!=='website'||!Array.isArray(selection)||new Set(selection).size!==selection.length||selection.some(x=>!sections.includes(x)))throw Error('Invalid synthetic selection or destination');
 const {review,asOf}=syntheticReviewFixture();
 const definitions=[{id:'synthetic-lesson',kind:'lesson'},{id:'synthetic-assessment',kind:'assessment'}];
 const activities=definitions.map((d,i)=>({id:'synthetic-meta-'+i,resourceId:review.records.criteria[i].resourceId,kind:d.kind,definitionId:d.id,mappingStatus:'declared',origin:'self-reported',verification:'unverified'}));
 const source={reviewRevision:review.revision,curriculumRevision:review.records.curriculumRevision};
 const a=projectLearningActivities({schemaVersion:1,kind:'learning-metadata-companion',policyVersion:POLICY_VERSION,revision:'synthetic-meta',source:{...source,definitionRevision:'synthetic-defs'},activities,...gate},{review,definitions,definitionRevision:'synthetic-defs'},asOf);
 const plans=[{id:'synthetic-plan',title:{en:'Synthetic plan',ro:'Plan sintetic'}}];
 const base={title:null,issuer:null,date:null,origin:'unknown',status:'unknown',skillId:null,planId:null,evidenceIds:[],officialMastery:false,practicalVerified:false,certified:false};
 const entries=[{...base,id:'synthetic-skill-meta',kind:'skill',category:'cnc-skills',classification:'D02',skillId:'synthetic-skill-a'},{...base,id:'synthetic-course',kind:'course',category:'curriculum',classification:'D01',status:'definition'},{...base,id:'synthetic-general',kind:'certificate',category:'general-certifications',classification:'D04'}];
 const e=projectAchievementReview({schemaVersion:1,kind:'achievement-metadata',policyVersion:POLICY_VERSION,revision:'synthetic-achievements',source:{...source,planRevision:'synthetic-plans'},entries,...gate},{review,plans,planRevision:'synthetic-plans'});
 const eligible=c=>assessDestination(c,destination).allowed;
 const row=(category,kind,count)=>{if(!eligible(category))throw Error('Denied category');return {kind,status:count===null?'unavailable':count===0?'empty':'selected',count};};
 const counts=(kind,category)=>e.entries.filter(x=>x.kind===kind&&x.category===category&&eligible(x.category)).length;
 const data={
 dashboard:[row('individual-progress','mapped-activities',a.activities.filter(x=>x.mappingStatus==='declared').length)],
 assessments:[row('final-results','assessment-records',a.activities.filter(x=>x.kind==='assessment').length),row('final-results','exercise-records',a.activities.filter(x=>x.kind==='exercise').length)],
 revision:[row('knowledge-retention','actual-reviews',a.activities.filter(x=>x.revision.reviewedAt!==null).length),row('knowledge-retention','baseline-only',a.activities.filter(x=>x.revision.scheduleStatus==='baseline-only').length)],
 skills:[row('cnc-skills','skill-metadata',counts('skill','cnc-skills'))],
 courses:[row('curriculum','course-definitions',counts('course','curriculum')),row('cnc-certifications','certificate-records',null)],
 portfolio:[row('curriculum','plan-definitions',e.plans.length),row('completed-projects','project-records',counts('project','completed-projects'))]
 };
 return {schemaVersion:1,kind:'synthetic-six-section-review',destination,scope:'selected-records-only',...gate,sections:selection.map(id=>({id,rows:data[id]}))};
}
