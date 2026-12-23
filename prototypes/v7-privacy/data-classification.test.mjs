import test from 'node:test';
import assert from 'node:assert/strict';
import {POLICY_VERSION,categories,classifyCategory,assessDestination,inspectRecord,destinationIds,pilotCategories} from '../../candidate-v7/assets/data/classification.mjs';

const curriculum=()=>({id:'synthetic-lesson',title:{en:'Synthetic theory',ro:'Teorie sintetică'}});
const result=()=>({resourceId:'synthetic-lesson',criterionVersion:'synthetic-v1',outcomes:[{criterionId:'synthetic-c1',correct:true}]});
const journal=()=>({id:'synthetic-entry',summary:{en:'Synthetic note',ro:'Notă sintetică'}});
const certificate=()=>({id:'synthetic-certificate',title:{en:'Synthetic course',ro:'Curs sintetic'},issuer:'Synthetic provider'});
const deny=(category,destination,payload,code='invalid-or-unknown-field')=>{
 const r=inspectRecord(category,destination,payload);
 assert.equal(r.eligibleForReview,false);assert.equal(r.publicationAuthorized,false);assert.equal(r.code,code);
};
test('DC-01 all 33 ADR categories classified with exact distribution',()=>{
 assert.equal(Object.keys(categories).length,33);
 const counts=Object.values(categories).reduce((a,c)=>(a[c]=(a[c]??0)+1,a),{});
 assert.deepEqual(counts,{D01:4,D02:8,D03:9,D04:5,D05:3,D06:4});
 assert.equal(POLICY_VERSION,'ADR-V7-001/DC-1');
});
test('DC-02 exact category mapping and immutability',()=>{
 assert.ok(Object.isFrozen(categories));assert.throws(()=>{categories.curriculum='D06';},TypeError);
 assert.equal(classifyCategory('curriculum'),'D01');assert.equal(classifyCategory('final-results'),'D02');
 assert.equal(classifyCategory('technical-journal'),'D03');assert.equal(classifyCategory('professional-profile'),'D04');
 assert.equal(classifyCategory('scroll-position'),'D05');assert.equal(classifyCategory('confidential-notes'),'D06');
});
test('DC-03 unknown categories fail closed including prototype names',()=>{
 for(const v of [undefined,null,{},[],1,'','D01','__proto__','constructor','toString','Curriculum',' curriculum'])assert.equal(classifyCategory(v),'D07');
});
test('DC-04 destination matrix exhaustive for 33 categories and six destinations',()=>{
 const expected={D01:['repository','website','search-index'],D02:['repository','website','search-index'],D03:['repository'],D04:['linkedin'],D05:['browser'],D06:['restricted-archive']};
 assert.equal(destinationIds.length,6);
 for(const [category,classification] of Object.entries(categories))for(const destination of destinationIds){
  const r=assessDestination(category,destination);
  assert.equal(r.allowed,category!=='credentials'&&expected[classification].includes(destination));
  assert.equal(r.publicationAuthorized,false);assert.equal(r.manualReviewRequired,true);
 }
});
test('DC-05 D07 denied for every destination',()=>{for(const d of destinationIds)assert.equal(assessDestination('unknown',d).allowed,false);});
test('DC-06 unknown destinations fail closed',()=>{for(const d of ['__proto__','public','Website',null,{},[]])assert.equal(assessDestination('curriculum',d).allowed,false);});
test('DC-07 D03 excluded from Pages and search',()=>{for(const d of ['website','search-index'])deny('technical-journal',d,journal(),'destination-denied');});
test('DC-08 D04 profile not duplicated into public Git',()=>{for(const d of ['repository','website','search-index'])assert.equal(assessDestination('professional-profile',d).allowed,false);});
test('DC-09 D05 operational state not published',()=>{for(const d of ['repository','website','search-index'])assert.equal(assessDestination('study-preferences',d).allowed,false);});
test('DC-10 restricted records and credentials not public',()=>{for(const c of ['original-documents','cv-administrative-documents','credentials','confidential-notes'])for(const d of ['repository','website','search-index'])assert.equal(assessDestination(c,d).allowed,false);assert.equal(assessDestination('credentials','restricted-archive').allowed,false);});
test('DC-11 valid educational pilot is eligible only for review',()=>{const r=inspectRecord('curriculum','website',curriculum());assert.equal(r.eligibleForReview,true);assert.equal(r.publicationAuthorized,false);assert.equal(r.manualReviewRequired,true);});
test('DC-12 valid evidence pilot never grants mastery or publication',()=>{const r=inspectRecord('final-results','repository',result());assert.equal(r.eligibleForReview,true);assert.equal(r.publicationAuthorized,false);assert.equal(Object.hasOwn(r,'officialMastery'),false);});
test('DC-13 journal repository only',()=>{assert.equal(inspectRecord('technical-journal','repository',journal()).eligibleForReview,true);});
test('DC-14 textual certification pilot accepts minimal fields',()=>{assert.equal(inspectRecord('cnc-certifications','website',certificate()).eligibleForReview,true);});
test('DC-15 unimplemented field contracts fail closed',()=>{
 assert.equal(pilotCategories.length,4);
 for(const [c] of Object.entries(categories))if(!pilotCategories.includes(c)&&assessDestination(c,'repository').allowed)deny(c,'repository',{},'field-policy-unavailable');
 deny('confidential-notes','restricted-archive',{},'field-policy-unavailable');
});
test('DC-16 unknown top-level field rejected',()=>{deny('curriculum','website',{...curriculum(),privateNotes:'SYNTHETIC'});});
test('DC-17 unknown nested fields rejected',()=>{const x=curriculum();x.title.extra='SYNTHETIC';deny('curriculum','website',x);});
test('DC-18 unknown fields inside array rejected',()=>{const x=result();x.outcomes[0].answer='SYNTHETIC';deny('final-results','website',x);});
test('DC-19 missing required field rejected',()=>{const x=curriculum();delete x.title.ro;deny('curriculum','website',x);});
test('DC-20 wrong scalar types rejected',()=>{const x=result();x.outcomes[0].correct='true';deny('final-results','website',x);});
test('DC-21 malformed shapes and unsafe keys rejected',()=>{
 for(const x of [null,[],42,'SYNTHETIC',Object.create(null),JSON.parse('{"id":"synthetic","title":{"en":"X","ro":"Y","__proto__":{}}}')])deny('curriculum','website',x);
});
test('DC-22 inherited fields rejected',()=>{deny('curriculum','website',Object.assign(Object.create({id:'synthetic'}),{title:{en:'X',ro:'Y'}}));});
test('DC-23 accessor not invoked',()=>{const x=curriculum();Object.defineProperty(x,'id',{enumerable:true,get(){throw new Error('must not run');}});deny('curriculum','website',x);});
test('DC-24 sparse array and extra array keys rejected',()=>{let x=result();x.outcomes=new Array(1);deny('final-results','website',x);x=result();x.outcomes.extra='SYNTHETIC';deny('final-results','website',x);});
test('DC-25 size and ID limits rejected',()=>{let x=curriculum();x.title.en='X'.repeat(4097);deny('curriculum','website',x);x=curriculum();x.id='constructor';deny('curriculum','website',x);const r=result();r.outcomes=Array.from({length:1001},()=>({criterionId:'synthetic',correct:true}));deny('final-results','website',r);});
test('DC-26 certificate original file and credential number rejected',()=>{for(const key of ['pdf','credentialNumber','signature'])deny('cnc-certifications','website',{...certificate(),[key]:'SYNTHETIC'});});
test('DC-27 no raw values in reports, input unchanged',()=>{const x=curriculum();const before=structuredClone(x);const r=inspectRecord('curriculum','website',x);assert.deepEqual(x,before);assert.ok(!JSON.stringify(r).includes('Synthetic theory'));const bad=inspectRecord('curriculum','website',{...x,'SYNTHETIC-UNKNOWN-KEY':'SYNTHETIC-VALUE'});assert.ok(!JSON.stringify(bad).includes('SYNTHETIC'));});
test('DC-28 category labels and approval flags cannot authorize',()=>{deny('D01','repository',curriculum(),'unclassified');deny('curriculum','website',{...curriculum(),approved:true});assert.equal(assessDestination('curriculum','website').publicationAuthorized,false);});
test('DC-29 free text remains manual review, not semantic clearance',()=>{const x=journal();x.summary.en='Synthetic free text requires manual review';const r=inspectRecord('technical-journal','repository',x);assert.equal(r.eligibleForReview,true);assert.equal(r.manualReviewRequired,true);assert.equal(r.publicationAuthorized,false);});
