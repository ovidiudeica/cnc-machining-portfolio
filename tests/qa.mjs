import {syntheticAssessmentLessons,assertSyntheticAssessments} from './synthetic-assessment-fixture.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const d=JSON.parse(fs.readFileSync('docs/data/portfolio.json','utf8'));
const lessons=d.modules.flatMap(m=>m.lessons);
assert.equal(new Set(lessons.map(l=>l.id)).size,lessons.length);
for(const m of d.modules){assert.equal(d.trainingStages.filter(s=>s.moduleIds.includes(m.id)).length,1);for(const id of m.skillIds)assert(d.skills.some(s=>s.id===id));for(const l of m.lessons){assert(l.title.en&&l.title.ro);for(const q of l.revisionQuiz||[]){assert(Number.isInteger(q.correct)&&q.correct>=0&&q.correct<q.options.length);assert(q.question.en&&q.question.ro)}}}
for(const s of d.trainingStages)for(const id of s.moduleIds)assert(d.modules.some(m=>m.id===id));
assertSyntheticAssessments(assert,syntheticAssessmentLessons());
for(const corrupt of [
 rows=>{rows[0].status='planned';},
 rows=>{rows[1].assessment.maxScore=7;},
 rows=>{rows[2].assessmentAttempts[0].answers[0]='A';},
 rows=>{rows[2].assessmentAttempts[2].passed=false;},
 rows=>{rows[2].assessmentAttempts[3].score=6;},
 rows=>{rows[2].assessmentAttempts[1].answerKey.pop();}
]){const rows=syntheticAssessmentLessons();corrupt(rows);assert.throws(()=>assertSyntheticAssessments(assert,rows),{name:'AssertionError'});}

for(const file of fs.readdirSync('docs').filter(f=>f.endsWith('.js')))new vm.Script(fs.readFileSync('docs/'+file,'utf8'));
const storage=new Map(),window={addEventListener(){}};vm.runInNewContext(fs.readFileSync('docs/study.js','utf8'),{window,localStorage:{get length(){return storage.size},key:i=>[...storage.keys()][i],getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},Map,JSON,Math,TextEncoder});const s=window.CNCStudy;s.set('intro-02:notes','answer 2');assert.equal(s.get('intro-02:notes',''),'answer 2');s.set('intro-02:notes','');assert.equal(s.get('intro-02:notes',null),'');for(let i=0;i<50;i++)assert.equal(Array.from(s.shuffle([0,1,2,3])).sort().join(','),'0,1,2,3');
console.log('Integrity, syntax and local storage/shuffle checks passed');
for(const l of lessons){const qs=l.revisionQuiz||[];assert.equal(new Set(qs.map(q=>q.id)).size,qs.length);for(const q of qs){assert(q.id);assert(q.options.every(o=>o.en&&o.ro));assert(q.feedback.en&&q.feedback.ro)}}
assert(d.modules.every(m=>m.skillIds.length));
s.set('intro-02:notes','answer 3');storage.set('cnc-study-v57:intro-02:notes',JSON.stringify('answer 1'));assert.equal(s.get('intro-02:notes',''),'answer 3');

const l3=lessons.find(l=>l.id==='intro-03');assert(l3);assert(d.journal.some(j=>j.id==='JRN-20261219-INTRO-03'));

class MockElement {
 constructor(tag=''){this.tag=tag;this.attrs={};this.children=[];this.events={};this.value='';this.style={};}
 insertBefore(node,ref){const i=this.children.indexOf(ref);this.children.splice(i<0?this.children.length:i,0,node)}
 append(...nodes){this.children.push(...nodes)}
 replaceChildren(){this.children=[]}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(k,f){this.events[k]=f}
}
for(const lang of ['en','ro']){
 const window={},document={documentElement:{lang},createElement:tag=>new MockElement(tag),createElementNS:(_,tag)=>new MockElement(tag)};
 vm.runInNewContext(fs.readFileSync('docs/simulation.js','utf8'),{window,document,Math,Map});
 for(const id of l3.simulations){
  const root=new MockElement();window.CNCSimulation.render(root,{simulations:[id]});
  assert.equal(root.children.length,2);const panel=root.children[1];assert.equal(panel.className,'section-record interactive-panel simulation-panel',id);
  function visit(n){if(n.events.input){n.value='10';n.events.input()}if(n.events.change)n.events.change();if(n.events.click)n.events.click();for(const c of n.children||[])visit(c)}
  visit(panel);
 }
}
assert.equal(l3.simulations.length,7);
assert.equal(lessons.length,192);
for(const l of lessons.filter(l=>l.status==='completed')){assert(l.assessment);assert(l.assessment.maxScore>0);assert(l.assessment.score>=0&&l.assessment.score<=l.assessment.maxScore);}
console.log('Lesson 03 simulation construction and control smoke checks passed in both languages');

for(const id of ['intro-intro','intro-02','intro-03']){
 const l=lessons.find(x=>x.id===id),a=l.adaptive;
 assert(l);
 for(const x of [a.context,a.task,a.solution,a.synthesis,a.mastery,...a.map,...a.compare.flat()])assert(x.en&&x.ro);
 assert.equal(a.sessions.length,l.studySections.length);
 a.sessions.forEach((x,i)=>{assert.equal(x.topic,i);assert.deepEqual(x.title,l.studySections[i].title)});
 assert(a.recall.every(x=>x.en&&x.ro));assert(a.termBreakdown.every(x=>x.en&&x.ro&&x.parts));
}
console.log('Adaptive content integrity and historical assessment checks passed');

// Stable review identities and deliberate repetition metadata.
for(const l of lessons){const ids=new Set();for(const q of l.reviewQuestions||[]){assert(typeof q.id==="string"&&q.id.startsWith(l.id+"-review-"));assert(!ids.has(q.id));ids.add(q.id);if(q.repeatedPractice)assert(l.exercises.some(e=>e.question.en===q.question.en));}if(l.adaptive)assert.equal(l.adaptive.version,"6.1");}

// The storage precedence test uses a legitimate schema-1 note key, so complete export remains valid.
const backup={format:'cnc-study-backup',schema:1,records:[['intro-03:notes','test backup'],['intro-03:v6:links',[['A','includes','B']]]]};
assert.equal(s.restore(backup),2);assert.equal(s.get('intro-03:notes'),'test backup');assert(s.backup().records.some(([k,v])=>k==='intro-03:notes'&&v==='test backup'));assert.throws(()=>s.restore({...backup,records:[...backup.records,backup.records[0]]}));assert.throws(()=>s.restore({...backup,records:[['intro-03:history',[{date:'invalid',score:9,max:2}]]]}));assert.equal(s.get('intro-03:notes'),'test backup');console.log('Backup validation and merge restore passed');

const adaptiveWindow={};vm.runInNewContext(fs.readFileSync('docs/adaptive.js','utf8'),{window:adaptiveWindow,Date,Number,Math});
const schedule=adaptiveWindow.CNCAdaptive.revisionSchedule;
const review=(date,correct=true)=>({date,correct,confidence:3});
const first=review('2026-12-01T10:00:00Z'),early=review('2026-12-01T23:00:00Z'),due=review('2026-12-02T10:00:00Z');
assert.equal(schedule([first,early]).due,Date.parse('2026-12-02T10:00:00Z'));
assert.equal(schedule([first,early,due]).due,Date.parse('2026-12-05T10:00:00Z'));
assert.equal(schedule([first,due,review('2026-12-03T10:00:00Z',false)]).due,Date.parse('2026-12-04T10:00:00Z'));
assert.throws(()=>s.validateBackup({format:'cnc-study-backup',schema:1,records:[['last',{id:'intro-03',url:'//example.com/training.html?lesson=intro-03'}]]}));
console.log('Reliability patch regression checks passed');

const dashboardWindow={};vm.runInNewContext(fs.readFileSync('docs/dashboard.js','utf8'),{window:dashboardWindow,document:{getElementById:()=>null}});const dashboardRows=dashboardWindow.CNCDashboard.records(d),dashboardSummary=dashboardWindow.CNCDashboard.summary(dashboardRows);assert.equal(dashboardSummary.total,lessons.length);assert.equal(dashboardSummary.completed,lessons.filter(l=>l.status==='completed').length);assert.equal(new Set(dashboardRows.map(x=>x.lesson.id)).size,lessons.length);assert.equal(dashboardSummary.score,lessons.filter(l=>l.status==='completed'&&l.assessment?.maxScore>0).reduce((n,l)=>n+l.assessment.score,0));console.log('Dashboard curriculum aggregation passed');

const revisionRows=[{lesson:{id:'a',status:'completed',adaptive:{}}},{lesson:{id:'b',status:'completed',adaptive:{}}},{lesson:{id:'c',status:'completed',adaptive:{}}},{lesson:{id:'d',status:'planned',adaptive:{}}}];const revisionData={a:[{date:'2026-12-01T10:00:00Z',correct:true}],b:[{date:'2026-12-03T10:00:00Z',correct:true}]};const revisionItems=dashboardWindow.CNCDashboard.revisions(revisionRows,(k,f)=>revisionData[k.split(':')[0]]||f,schedule,Date.parse('2026-12-03T12:00:00Z'));assert.equal(revisionItems.map(x=>x.status).join(','),'due,upcoming,unreviewed');console.log('Revision centre classification passed');

const mistake={id:'test-question',date:'2026-12-20T10:00:00Z',count:2,selected:1,resolved:false};const mistakeBackup={format:'cnc-study-backup',schema:1,records:[['intro-03:mistakes',[mistake]]]};assert.equal(s.restore(mistakeBackup),1);assert.equal(s.get('intro-03:mistakes')[0].count,2);assert(s.backup().records.some(([k])=>k==='intro-03:mistakes'));assert.throws(()=>s.validateBackup({...mistakeBackup,records:[['intro-03:mistakes',[mistake,mistake]]]}));assert.throws(()=>s.validateBackup({...mistakeBackup,records:[['intro-03:mistakes',[{...mistake,count:0}]]]}));console.log('Mistake notebook backup checks passed');

const retentionData={':history':[{date:'2026-12-01T10:00:00Z',score:6,max:10},{date:'2026-12-01T12:00:00Z',score:8,max:10},{date:'2026-12-02T12:00:00Z',score:9,max:10},{date:'invalid',score:10,max:10}],':v6:revision':[first,due],':mistakes':[{count:2,resolved:false},{count:1,resolved:true}]};const retained=dashboardWindow.CNCDashboard.retention({lesson:{id:'a'}},(k,f)=>retentionData[k.slice(1)]||f,schedule,Date.parse('2026-12-03T12:00:00Z'));assert.equal(retained.latest.score,9);assert.equal(retained.days,2);assert.equal(retained.quizzes.length,3);assert.equal(retained.correct,2);assert.equal(retained.confidence,3);assert.equal(retained.unresolved,1);assert.equal(retained.mistakes,3);assert.equal(retained.due,Date.parse('2026-12-05T10:00:00Z'));const emptyRetention=dashboardWindow.CNCDashboard.retention({lesson:{id:'a'}},(k,f)=>f,schedule);assert.equal(emptyRetention.latest,null);assert.equal(emptyRetention.confidence,null);console.log('Retention evidence aggregation passed');

const viewBackup={format:'cnc-study-backup',schema:1,records:[['intro-03:view',{mode:'focus',section:'topic-0'}]]};
assert.equal(s.restore(viewBackup),1);assert.equal(s.get('intro-03:view').section,'topic-0');
assert(s.backup().records.some(([k,v])=>k==='intro-03:view'&&v.mode==='focus'));
for(const v of [{mode:'invalid',section:'topic-0'},{mode:'focus',section:'bad#id'},{mode:'focus',section:'topic-0',extra:true}])assert.throws(()=>s.validateBackup({...viewBackup,records:[['intro-03:view',v]]}));
console.log('Lesson study view backup validation passed');

const mixedBackup={format:'cnc-study-backup',schema:1,records:[...backup.records,...mistakeBackup.records,...viewBackup.records,['intro-03:history',[{date:'2020-01-01T12:00:00Z',score:4,max:10}]],['intro-03:v6:revision',[{date:'2020-01-01T12:00:00Z',correct:true,confidence:3}]]]};
assert.equal(s.restore(mixedBackup),mixedBackup.records.length);
for(const [k,v] of mixedBackup.records)assert.equal(JSON.stringify(s.get(k)),JSON.stringify(v));
const exported=s.backup();s.validateBackup({...exported,records:exported.records.filter(([k])=>mixedBackup.records.some(([id])=>id===k))});
const syntheticLessons=syntheticAssessmentLessons();
const syntheticTheory={id:'synthetic-theory',status:'completed',assessment:{score:0,maxScore:0}};
const syntheticCurriculum={trainingStages:[{id:'stage-a',moduleIds:['module-a']},{id:'stage-b',moduleIds:['module-b']}],modules:[{id:'module-a',lessons:syntheticLessons.slice(0,2)},{id:'module-b',lessons:[...syntheticLessons.slice(2),syntheticTheory]}]};
const syntheticRows=dashboardWindow.CNCDashboard.records(syntheticCurriculum);
assert.deepEqual(Array.from(syntheticRows,r=>r.lesson.id),['synthetic-a','synthetic-b','synthetic-c','synthetic-d','synthetic-theory']);
assert.deepEqual(Array.from(syntheticRows,r=>r.module),['module-a','module-a','module-b','module-b','module-b']);
assert.deepEqual(Array.from(syntheticRows,r=>r.stage.id),['stage-a','stage-a','stage-b','stage-b','stage-b']);
const syntheticSummary=dashboardWindow.CNCDashboard.summary(syntheticRows);
assert.equal(syntheticSummary.score,15);assert.equal(syntheticSummary.max,16);assert.equal(syntheticSummary.completed,4);assert.equal(syntheticSummary.total,5);
syntheticLessons.find(l=>l.id==='synthetic-d').assessment.score=6;
assert.equal(dashboardWindow.CNCDashboard.summary(syntheticRows).score,15);
assert.equal(dashboardWindow.CNCDashboard.summary(syntheticRows).max,16);
assert.throws(()=>s.validateBackup({...mixedBackup,records:[...mixedBackup.records,['intro-03:view',{mode:'bogus',section:'overview'}]]}));
for(const name of ['dashboard.html','dashboard.js'])assert(fs.readFileSync('.github/workflows/browser-qa.yml','utf8').includes(name));
console.log('Mixed legacy/v6.2 backup and published asset coverage passed');

for(const lang of ['en','ro']){
 const simWindow={},doc={documentElement:{lang},createElement:tag=>new MockElement(tag),createElementNS:(_,tag)=>new MockElement(tag)};
 vm.runInNewContext(fs.readFileSync('docs/simulation.js','utf8'),{window:simWindow,document:doc,Math,Map});
 const walk=n=>[n,...n.children.flatMap(walk)];
 const render=id=>{const root=new MockElement();simWindow.CNCSimulation.render(root,{simulations:[id]});return root.children[1]};
 const holes=render('remedial-holes'),find=(p,attr)=>walk(p).find(n=>n.attrs[attr]==='true'),ranges=p=>walk(p).filter(n=>n.tag==='input'&&n.type==='range');
 const [x,y,z]=ranges(holes);const set=(n,v)=>{n.value=String(v);n.events.input()};
 const zero=Number(find(holes,'data-z-zero').attrs.x1);
 assert.equal(zero,260);assert.equal(Number(find(holes,'data-hole-tool').attrs.x),zero);
 for(const v of [-20,-10,0,20,40]){set(z,v);const tool=find(holes,'data-hole-tool');assert.equal(Number(tool.attrs.x),zero+v);assert(Number(tool.attrs.x)>=0&&Number(tool.attrs.x)+Number(tool.attrs.width)<=360);}
 set(x,40);set(y,-40);assert.equal(find(holes,'data-hole-target').attrs.cx,'150');assert.equal(find(holes,'data-hole-target').attrs.cy,'155');assert.equal(Number(find(holes,'data-hole-tool').attrs.x),zero+40);
 walk(holes).find(n=>n.tag==='button'&&n.textContent===(lang==='ro'?'Resetează':'Reset')).events.click();
 assert.equal(Number(find(holes,'data-hole-tool').attrs.x),zero);assert.equal(find(holes,'data-hole-target').attrs.cx,'110');assert.equal(find(holes,'data-hole-target').attrs.cy,'115');
 const turn=render('remedial-turn'),select=walk(turn).find(n=>n.tag==='select');select.value='Boring';select.events.change();const [feed,radial]=ranges(turn);set(radial,7);set(feed,50);
 const trace=find(turn,'data-turn-feed');assert.equal(trace.attrs.y1,trace.attrs.y2);assert(Number(trace.attrs.x2)<Number(trace.attrs.x1));
}
console.log('AUD-001 signed Z geometry, independent XY, reset and axial boring feed passed (EN/RO)');

/* Technical content identity and bilingual clarification gates (v6.2.1). */
const protectedIntroIds=[["intro-intro",[["intro-intro-quiz-1",0],["intro-intro-quiz-2",1],["intro-intro-quiz-3",2],["intro-intro-quiz-4",3],["intro-intro-quiz-5",1],["intro-intro-quiz-6",2]],["intro-intro-review-001","intro-intro-review-002","intro-intro-review-003","intro-intro-review-004","intro-intro-review-005","intro-intro-review-006","intro-intro-review-007","intro-intro-review-008"]],["intro-02",[["intro-02-quiz-1",0],["intro-02-quiz-2",1],["intro-02-quiz-3",2],["intro-02-quiz-4",3],["intro-02-quiz-5",0],["intro-02-quiz-6",1],["intro-02-quiz-7",2],["intro-02-quiz-8",3],["intro-02-quiz-9",0],["intro-02-quiz-10",1]],["intro-02-review-001","intro-02-review-002","intro-02-review-003","intro-02-review-004","intro-02-review-005","intro-02-review-006","intro-02-review-007","intro-02-review-008","intro-02-review-009","intro-02-review-010","intro-02-review-011","intro-02-review-012"]],["intro-03",[["intro-03-quiz-1",0],["intro-03-quiz-2",1],["intro-03-quiz-3",2],["intro-03-quiz-4",0],["intro-03-quiz-5",2],["intro-03-quiz-6",1],["intro-03-quiz-7",3],["intro-03-quiz-8",1],["intro-03-quiz-9",0],["intro-03-quiz-10",2]],["intro-03-review-001","intro-03-review-002","intro-03-review-003","intro-03-review-004","intro-03-review-005","intro-03-review-006","intro-03-review-007","intro-03-review-008","intro-03-review-009","intro-03-review-010","intro-03-review-011","intro-03-review-012","intro-03-review-013","intro-03-review-014","intro-03-review-015","intro-03-review-016","intro-03-review-017","intro-03-review-018","intro-03-review-019","intro-03-review-020","intro-03-review-021","intro-03-review-022","intro-03-review-023","intro-03-review-024","intro-03-review-025","intro-03-review-026","intro-03-review-027","intro-03-review-028","intro-03-review-029","intro-03-review-030","intro-03-review-031","intro-03-review-032"]]];
for(const [id,quizKeys,reviewKeys] of protectedIntroIds){
 const l=lessons.find(x=>x.id===id);
 assert.deepEqual(l.revisionQuiz.map(q=>[q.id,q.correct]),quizKeys);
 assert.deepEqual(l.reviewQuestions.map(q=>q.id),reviewKeys);
}
const auditL1=lessons.find(l=>l.id==='intro-intro'),auditL2=lessons.find(l=>l.id==='intro-02');
assert(auditL1.studySections[1].body.en.includes('Trueness'));
assert(auditL1.studySections[1].body.ro.includes('Justețea'));
assert(auditL2.studySections[4].body.en.includes('First Article Inspection (FAI)'));
assert(auditL2.studySections[4].body.ro.includes('First Article Inspection (FAI)'));
const auditX=l3.revisionQuiz.find(q=>q.id==='intro-03-quiz-9');
assert.equal(auditX.options[auditX.correct].en,'+30 mm');
assert(auditX.question.en.includes('not lathe diameter mode'));assert(auditX.question.ro.includes('nu în modul diametru'));
for(const lang of ['en','ro']){assert(auditX.feedback[lang].includes('+15 mm'));assert(l3.reviewQuestions.find(q=>q.id==='intro-03-review-020').answer[lang].includes(lang==='en'?'separate setup':'reglaj separat'));}
assert.equal(lessons.find(l=>l.id==='intro-04').status,'reference');
console.log('AUD-002/003/004 bilingual technical clarifications and stable quiz/review identities passed');

const expectedReviewedReferences=[["intro-intro",["https://jcgm.bipm.org/vim/en/2.13.html","https://jcgm.bipm.org/vim/en/2.14.html","https://jcgm.bipm.org/vim/en/2.15.html","https://jcgm.bipm.org/vim/en/2.20.html","https://jcgm.bipm.org/vim/en/2.21.html","https://www.sandvik.coromant.com/en-gb/knowledge/milling","https://www.sandvik.coromant.com/en-us/knowledge/general-turning/external-turning","https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---basic-programming.html","https://www.linuxcnc.org/docs/html/gcode/machining-center.html","https://occupational-maps.skillsengland.education.gov.uk/maps/occupation/OCC1305","https://www.hse.gov.uk/work-equipment-machinery/puwer-overview.htm","https://www.hse.gov.uk/work-equipment-machinery/training-competence.htm"]],["intro-02",["https://occupational-maps.skillsengland.education.gov.uk/maps/occupation/OCC1305","https://www.hse.gov.uk/work-equipment-machinery/puwer-overview.htm","https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---part-setup.html","https://help.autodesk.com/cloudhelp/ENU/Fusion-CAM/files/MFG-OVERVIEW-MILLING-WORKFLOW.htm","https://help.autodesk.com/cloudhelp/ENU/Fusion-CAM/files/MFG-POST-PROCESSING-OVERVIEW.htm","https://iaqg.org/standard/9102-first-article-inspection-requirement/","https://ilac.org/publications-and-resources/ilac-guidance-series/"]],["intro-03",["https://www.polimill.polimi.it/en/digital-machining/l1-001/","https://www.linuxcnc.org/docs/html/gcode/machining-center.html","https://www.linuxcnc.org/docs/stable/html/gcode/g-code.html","https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---basic-programming.html","https://haascnc.com/service/online-operator-s-manuals/mill-operator-s-manual/mill---part-setup.html","https://haascnc.com/service/online-operator-s-manuals/lathe-operator-s-manual/lathe---part-setup.html","https://www.sandvik.coromant.com/en-us/knowledge/general-turning/external-turning","https://www.sandvik.coromant.com/en-gb/knowledge/boring","https://www.autodesk.com/products/fusion-360/blog/3-axis-vs-5-axis-machining/"]]];
for(const [id,urls] of expectedReviewedReferences){
 const l=lessons.find(x=>x.id===id);
 assert.equal(l.referenceValidation.status,'documentary-reviewed');assert.equal(l.referenceValidation.date,'2026-12-20');
 assert.deepEqual(l.references.map(r=>r.url),urls);assert.equal(new Set(urls).size,urls.length);
 for(const r of l.references){assert(r.title.en&&r.title.ro);assert.equal(new URL(r.url).protocol,'https:');}
}
assert.deepEqual(lessons.filter(l=>l.referenceValidation?.status==='documentary-reviewed').map(l=>l.id),expectedReviewedReferences.map(x=>x[0]));
console.log('AUD-005 scoped reference metadata, bilingual titles and exact source URLs passed (offline checks only)');

const compactBackup={format:'cnc-study-backup',schema:1,records:[['intro-03:view',{mode:'compact',section:'topic-1'}],['intro-02:view',{mode:'full',section:'overview'}],['intro-intro:view',{mode:'focus',section:'topic-0'}]]};
assert.equal(s.restore(compactBackup),3);assert.equal(s.get('intro-03:view').mode,'compact');
s.validateBackup({...s.backup(),records:s.backup().records.filter(([k])=>compactBackup.records.some(([id])=>id===k))});
assert.throws(()=>s.validateBackup({...compactBackup,records:[['intro-03:view',{mode:'compact',section:'bad#id'}]]}));
console.log('v6.2.2 compact, full and focus schema-1 preferences passed');

const searchWindow={};vm.runInNewContext(fs.readFileSync('docs/search.js','utf8'),{window:searchWindow,URLSearchParams});
const searchApi=searchWindow.CNCSearch,publicSearchIndex=searchApi.buildIndex(d);
assert.equal(publicSearchIndex.filter(r=>r.type==='stage').length,4);assert.equal(publicSearchIndex.filter(r=>r.type==='module').length,24);assert.equal(publicSearchIndex.filter(r=>r.type==='lesson').length,192);
assert.equal(publicSearchIndex.filter(r=>r.type==='topic').length,lessons.reduce((n,l)=>n+(l.studySections||[]).length,0));
assert.equal(searchApi.normalize('  TOLERANȚE și precizie '),'tolerante si precizie');
assert(searchApi.search(publicSearchIndex,'process planning').results.some(r=>r.href.endsWith('lesson=intro-04')));
assert(searchApi.search(publicSearchIndex,'planificarea procesului').results.some(r=>r.href.endsWith('lesson=intro-04')));
assert.equal(searchApi.search(publicSearchIndex,'zzzz-no-such-topic-123').total,0);assert.equal(searchApi.search(publicSearchIndex,' ').total,0);assert(searchApi.search(publicSearchIndex,'CNC').results.length<=25);
assert(fs.readFileSync('.github/workflows/browser-qa.yml','utf8').includes('search.js'));
console.log('v6.2.2 public bilingual search index, ranking, bounds and deployed asset coverage passed');

for(const q of ['process planning','planificarea procesului'])assert.equal(searchApi.search(publicSearchIndex,q).results[0].href,'training.html?stage=STAGE-01&module=intro&lesson=intro-04');
assert.equal(searchApi.search(publicSearchIndex,'spindle').results[0].href,'glossary.html?record=TERM-001');
assert.equal(searchApi.search(publicSearchIndex,'arbore principal').results[0].href,'glossary.html?record=TERM-001');
assert.equal(publicSearchIndex.filter(r=>r.type==='vocabulary').length,lessons.reduce((n,l)=>n+(l.vocabulary||[]).length,0));
assert.equal(publicSearchIndex.filter(r=>r.type==='glossary').length,d.glossary.length);
for(const r of publicSearchIndex){
 const u=new URL(r.href,'https://example.invalid/');
 if(r.type==='glossary'){assert.equal(u.pathname,'/glossary.html');assert(d.glossary.some(g=>g.id===u.searchParams.get('record')));continue;}
 assert.equal(u.pathname,'/training.html');const stage=d.trainingStages.find(x=>x.id===u.searchParams.get('stage'));assert(stage);
 if(r.type==='stage')continue;
 const mid=u.searchParams.get('module');assert(stage.moduleIds.includes(mid));const m=d.modules.find(x=>x.id===mid);assert(m);
 if(r.type==='module')continue;
 const l=m.lessons.find(x=>x.id===u.searchParams.get('lesson'));assert(l);
 if(r.type==='topic')assert(l.studySections[Number(u.hash.slice(7))]);
 if(r.type==='vocabulary')assert.equal(u.hash,'#lesson-vocabulary');
}
console.log('v6.2.2 exact bilingual ranking and all public search routes passed');

// Public asset inventory: every script/style exists, is declared once per page, and has consistent cache keys.
const publicPages=fs.readdirSync('docs').filter(p=>p.endsWith('.html'));
const referencedAssets=new Map();
for(const page of publicPages){
 const html=fs.readFileSync('docs/'+page,'utf8'),used=new Set();
 for(const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)){
  const [file,version]=match[1].split('?');
  if(/^https?:|^\/\//.test(file))continue;
  assert(fs.existsSync('docs/'+file),page+' missing asset '+file);
  assert(!used.has(file),page+' duplicate asset '+file);used.add(file);
  assert(version?.startsWith('v='),page+' missing asset version '+file);
  if(referencedAssets.has(file))assert.equal(version,referencedAssets.get(file),page+' inconsistent cache key '+file);
  else referencedAssets.set(file,version);
 }
 for(const file of ['style.css','shell.js','language.js','search.js'])assert(used.has(file),page+' missing shared asset '+file);
}
for(const file of fs.readdirSync('docs').filter(p=>p.endsWith('.js')))assert(referencedAssets.has(file),'Unreferenced top-level browser script: '+file);
console.log('Public script/style inventory, duplicate references and cache-key consistency passed');

// v6.2.3: isolated storage fault injection; never touch actual user data.
function backupHarness(entries=[],faults={}){
 const state=new Map(entries),w={addEventListener(){}},prefix='cnc-study-v57:';
 const localStorage={get length(){if(faults.enumerate)throw Error('blocked');return state.size},key:i=>[...state.keys()][i],
 getItem:k=>{if(faults.read?.(k))throw Error('blocked');return state.get(k)??null},
 setItem:(k,v)=>{if(faults.write?.(k,v))throw Error('quota');state.set(k,v)},
 removeItem:k=>{if(faults.remove?.(k))throw Error('blocked');state.delete(k)}};
 vm.runInNewContext(fs.readFileSync('docs/study.js','utf8'),{window:w,localStorage,TextEncoder,Map,JSON,Math});
 return {api:w.CNCStudy,state,prefix,faults};
}
const pk='cnc-study-v57:',noteA=pk+'intro-intro:notes',noteB=pk+'intro-02:notes',noteC=pk+'intro-03:notes';
const damaged=backupHarness([[noteA,'"first"'],[noteB,'{broken'],[noteC,'"third"']]);
damaged.api.set('intro-intro:notes','new first');
assert.throws(()=>damaged.api.backup(),e=>e.code==='damaged'&&e.keys.includes('intro-02:notes'));
assert.equal(damaged.state.get(noteB),'{broken');assert.equal(damaged.state.get(noteC),'"third"');
const unreadable=backupHarness([[noteA,'"first"'],[noteC,'"third"']],{read:k=>k===noteC});
unreadable.api.set('intro-02:notes','current');
assert.throws(()=>unreadable.api.backup(),e=>e.code==='storage-read');
unreadable.faults.enumerate=true;assert.throws(()=>unreadable.api.backup(),e=>e.code==='storage-read');
const invalid=backupHarness([[noteA,JSON.stringify('a'.repeat(200001))]]);
assert.throws(()=>invalid.api.backup(),e=>e.code==='record'&&e.keys.includes('intro-intro:notes'));
assert.equal(JSON.parse(invalid.state.get(noteA)).length,200001);
const large=backupHarness(Array.from({length:27},(_,i)=>[pk+'intro-03:review:test-'+i,JSON.stringify('ă'.repeat(100000))]));
assert.throws(()=>large.api.backup(),e=>e.code==='size');
const valid=backupHarness([[noteA,'"first"'],['unrelated','untouched'],[noteC,'"third"']]);
valid.faults.write=k=>k===noteB;assert.equal(valid.api.set('intro-02:notes','unsaved but recoverable'),false);
const complete=valid.api.backup();assert.equal(complete.records.length,3);assert(complete.records.some(([k,v])=>k==='intro-02:notes'&&v==='unsaved but recoverable'));
const restored=backupHarness([['unrelated','untouched'],[pk+'intro-03:scroll','15']]);
const parsed=JSON.parse(JSON.stringify(complete));assert.equal(restored.api.restore(parsed),3);
assert.equal(restored.api.get('intro-02:notes'),'unsaved but recoverable');assert.equal(restored.state.get('unrelated'),'untouched');assert.equal(restored.api.get('intro-03:scroll'),15);
assert.equal(restored.api.validateBackup(restored.api.backup()).length,4);
const failRead=backupHarness([[noteA,'"old"'],[noteB,'"old two"']],{read:k=>k===noteB});
const replacement={format:'cnc-study-backup',schema:1,records:[['intro-intro:notes','new'],['intro-02:notes','new two']]};
assert.throws(()=>failRead.api.restore(replacement),e=>e.code==='storage-read');assert.equal(failRead.state.get(noteA),'"old"');
const rollback=backupHarness([[noteA,'"old"']],{write:k=>k===noteB});
assert.throws(()=>rollback.api.restore(replacement),e=>e.code==='rollback');assert.equal(rollback.state.get(noteA),'"old"');assert(!rollback.state.has(noteB));
const incomplete=backupHarness([[noteA,'"old"']],{write:(k,v)=>k===noteB||k===noteA&&v==='"old"'});
assert.throws(()=>incomplete.api.restore(replacement),e=>e.code==='rollback-incomplete');
assert.throws(()=>restored.api.validateBackup({...replacement,records:[['last',{id:'intro-03',url:'/\\evil.test/training.html?lesson=intro-03'}]]}));
assert.throws(()=>restored.api.validateBackup({...replacement,records:[['intro-03:scroll',Infinity]]}));
console.log('v6.2.3 complete backup, shared UTF-8 limit, corrupt/read/write failure, merge and rollback checks passed');

 // v6.2.3 public landing metadata and canonical sitemap coverage.
 const publicBaseUrl='https://ovidiudeica.github.io/cnc-machining-portfolio/';
 const sitemapText=fs.readFileSync('docs/sitemap.xml','utf8'),sitemapUrls=[...sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
 assert.equal(sitemapUrls.length,publicPages.length);assert.equal(new Set(sitemapUrls).size,publicPages.length);
 for(const page of publicPages){
  const url=publicBaseUrl+(page==='index.html'?'':page),html=fs.readFileSync('docs/'+page,'utf8');
  assert(sitemapUrls.includes(url),page+' missing sitemap URL');
  assert(html.includes('<link rel="canonical" href="'+url+'">'),page+' canonical mismatch');
  assert(/<title>[^<]+<\/title>/.test(html),page+' missing title');
  assert(/<meta name="description" content="[^"]+">/.test(html),page+' missing description');
  for(const property of ['og:title','og:description','og:url'])assert(html.includes('property="'+property+'"'),page+' missing '+property);
 }
 assert(fs.readFileSync('docs/robots.txt','utf8').includes('Sitemap: '+publicBaseUrl+'sitemap.xml'));
 assert(fs.readFileSync('.github/workflows/browser-qa.yml','utf8').includes('sitemap.xml robots.txt'));
 console.log('v6.2.3 canonical public landing routes, metadata, sitemap and published parity coverage passed');
