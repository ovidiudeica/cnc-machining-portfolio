// Independent fictional assessment records; never derived from historical scores.
export const syntheticAssessmentLessons=()=>[
 {id:'synthetic-a',status:'completed',assessment:{score:4,maxScore:4}},
 {id:'synthetic-b',status:'completed',assessment:{score:6,maxScore:6}},
 {id:'synthetic-c',status:'completed',assessment:{score:5,maxScore:6},assessmentAttempts:[
 {score:0,answers:['B','B','B','B','B','B'],passed:false},
 {score:2,answers:['A','B','B','A','B','B'],passed:false},
 {score:4,answers:['A','A','B','A','B','A'],passed:true},
 {score:5,answers:['A','A','A','B','A','A'],passed:true}
 ].map(a=>({...a,answerKey:['A','A','A','A','A','A']}))},
 {id:'synthetic-d',status:'planned',assessment:{score:0,maxScore:6}}
];
export function assertSyntheticAssessments(assert,lessons){
 for(const [id,score] of [['synthetic-a',4],['synthetic-b',6]]){const l=lessons.find(x=>x.id===id);assert.equal(l.status,'completed');assert.equal(l.assessment.score,score);assert.equal(l.assessment.maxScore,score);}
 const l=lessons.find(x=>x.id==='synthetic-c');assert.equal(l.status,'completed');assert.equal(l.assessment.score,5);assert.deepEqual(l.assessmentAttempts.map(a=>a.score),[0,2,4,5]);
 for(const a of l.assessmentAttempts){assert.equal(a.answers.length,6);assert.equal(a.answerKey.length,6);assert.equal(a.answers.filter((v,i)=>v===a.answerKey[i]).length,a.score);assert.equal(a.passed,a.score>=4);}
}
