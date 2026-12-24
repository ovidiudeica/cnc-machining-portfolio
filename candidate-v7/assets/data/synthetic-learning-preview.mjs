// Candidate-only synthetic demonstration. No arbitrary evidence inputs, import,
// URL switch, storage, approval token or real-data source. Remove/review this
// preview at release integration; it is not an approved publication path.
import {createLearningReview,createWebsiteLearningReview} from './public-learning-records.mjs';
const at=n=>'2026-01-0'+n+'T00:00:00.000Z';
const model=id=>({resourceId:id,currentVersion:'v2',versions:[
 {id:'v1',criteria:[{id:'c1',required:true,evidenceType:'theory'}]},
 {id:'v2',criteria:[{id:'c1',required:true,evidenceType:'theory'},{id:'c2',required:true,evidenceType:'simulation'}]}
]});
const attempt=(id,resourceId,criterionVersion,day,outcomes,origin='chatgpt-reviewed')=>({id,resourceId,criterionVersion,at:at(day),outcomes,origin});
export function syntheticReviewFixture(){
 const a='synthetic-learning-a',b='synthetic-learning-b',c='synthetic-learning-c';
 const bundle={version:5,records:{version:4,curriculumRevision:'synthetic-curriculum',criteria:[model(a),model(b),model(c)],attempts:[
  attempt('synthetic-old',a,'v1',1,{c1:true}),
  attempt('synthetic-best',a,'v2',2,{c1:true,c2:true}),
  attempt('synthetic-latest',a,'v2',3,{c1:true,c2:false}),
  attempt('synthetic-partial',a,'v2',4,{c1:true}),
  attempt('synthetic-legacy',b,'v2',2,{c1:true,c2:true},'legacy-unverified'),
  attempt('synthetic-baseline',c,'v2',2,{c1:true,c2:true})
 ]},reviews:[{id:'synthetic-review',resourceId:a,criterionVersion:'v2',at:at(5),outcomes:{c1:true,c2:true}}],
 skills:[{id:'synthetic-skill-a',resources:[a]},{id:'synthetic-skill-b',resources:[b]}],
 evidence:[{id:'synthetic-practical-claim',skillId:'synthetic-skill-a',kind:'practical',reference:'SYNTHETIC-REFERENCE-NOT-FOR-WEBSITE',aiAssisted:true},
 {id:'synthetic-certificate-claim',skillId:'synthetic-skill-b',kind:'certificate',reference:'SYNTHETIC-CERTIFICATE-NOT-FOR-WEBSITE',aiAssisted:false}]};
 const review=createLearningReview(bundle,{criteria:[a,b,c],attempts:bundle.records.attempts.map(x=>x.id),reviews:['synthetic-review'],skills:['synthetic-skill-a','synthetic-skill-b'],evidence:bundle.evidence.map(x=>x.id)},'synthetic-preview-v1');
 return {review,asOf:at(8),selection:{results:[a,b,c],retention:[a,b,c],skills:['synthetic-skill-a','synthetic-skill-b']}};
}

export function syntheticWebsiteReview(){const {review,selection,asOf}=syntheticReviewFixture();return createWebsiteLearningReview(review,selection,asOf);}
