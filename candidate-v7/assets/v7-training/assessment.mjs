export function evaluateQuiz(quiz,answers){
 if(!Array.isArray(quiz)||!quiz.length||!Array.isArray(answers)||answers.length!==quiz.length)throw Error('Invalid quiz attempt');
 const ids=new Set();let correct=0,answered=0;
 for(const [i,q] of quiz.entries()){if(typeof q.id!=='string'||ids.has(q.id)||!Array.isArray(q.options)||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)throw Error('Invalid question');ids.add(q.id);const a=answers[i];if(a===null)continue;if(!Number.isInteger(a)||a<0||a>=q.options.length)throw Error('Invalid answer');answered++;if(a===q.correct)correct++;}
 return {correct,total:quiz.length,answered,status:answered!==quiz.length?'incomplete':correct===quiz.length?'perfect':correct===0?'not-passed':'needs-improvement'};
}
// Practice only: identity and correct option indices remain those of source.
function shuffled(items,rng){
 const a=items.slice();for(let i=a.length-1;i>0;i--){const n=rng();if(!Number.isFinite(n)||n<0||n>=1)throw Error('Invalid random source');const j=Math.floor(n*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;
}
export function createPractice(quiz,rng=Math.random){
 evaluateQuiz(quiz,Array(quiz.length).fill(null));
 const order=shuffled(quiz.map((_,i)=>i),rng),options=quiz.map(q=>shuffled(q.options.map((_,i)=>i),rng));
 return {order,options,answers:Array(quiz.length).fill(null),graded:false};
}
export function practiceFeedback(quiz,state){
 const result=evaluateQuiz(quiz,state.answers);
 return {result,feedback:result.status==='incomplete'?[]:quiz.map((q,i)=>({id:q.id,correct:state.answers[i]===q.correct,model:q.options[q.correct],explanation:q.feedback}))};
}
export async function renderActivities(panel,section,lessonId,lang,session=new Map()){
 if(!['exercises','assessment'].includes(section))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const target=el('div');panel.append(target);const placeholder=panel.querySelector('p');
 try{const response=await fetch(new URL('./activities.json',import.meta.url));if(!response.ok)throw Error('Unavailable');const data=await response.json();if(!target.isConnected)return;placeholder?.remove();const l=data[lessonId];
 if(section==='exercises'){if(!l?.exercises.length){target.append(el('p',tr('Exercises not published yet.','Exercițiile nu sunt încă publicate.')));return;}
 for(const [i,e] of l.exercises.entries()){const article=el('article');article.append(el('h4',tr('Exercise ','Exercițiul ')+(i+1)),el('p',e.question[lang]));const details=el('details');details.append(el('summary',tr('Show reference answer','Arată răspunsul de referință')),el('p',e.answer[lang]));article.append(details);target.append(article);}return;}
 target.append(el('p',tr('Practice knowledge check from the existing revision quiz. Results are temporary and do not certify mastery.','Test de practică din chestionarul de recapitulare existent. Rezultatele sunt temporare și nu certifică stăpânirea materiei.')));
 if(!l?.quiz.length){target.append(el('p',tr('No quiz published yet.','Nu există încă un chestionar publicat.')));return;}
 const key='quiz:'+lessonId;let state=session.get(key);if(!state){state=createPractice(l.quiz);session.set(key,state);}
 const form=el('form');form.dataset.practiceQuiz='true';target.append(form);
 function draw(){
  form.replaceChildren();const result=el('p');result.setAttribute('role','status');const feedback=[];
  for(const [position,i] of state.order.entries()){
   const q=l.quiz[i],fs=el('fieldset');fs.style.minWidth='0';fs.dataset.questionId=q.id;fs.append(el('legend',(position+1)+'. '+q.question[lang]));
   for(const j of state.options[i]){const label=el('label');label.style.display='block';const input=el('input');input.type='radio';input.name='q'+i;input.value=String(j);input.checked=state.answers[i]===j;input.addEventListener('change',()=>{if(!state.graded){state.answers[i]=j;result.textContent='';}});label.append(input,document.createTextNode(' '+q.options[j][lang]));fs.append(label);}
   const p=el('p');p.dataset.quizFeedback='true';p.hidden=true;fs.append(p);feedback.push({i,fs,p});form.append(fs);
  }
  const submit=el('button',tr('Check answers','Verifică răspunsurile'));submit.type='submit';const retry=el('button',tr('Retry','Reîncearcă'));retry.type='button';form.append(submit,retry,result);
  function grade(){const {result:r,feedback:details}=practiceFeedback(l.quiz,state);
   if(r.status==='incomplete'){result.textContent=tr('Answer every question first.','Răspunde mai întâi la toate întrebările.');return;}
   state.graded=true;for(const {i,fs,p} of feedback){const d=details[i];p.textContent=(d.correct?tr('Correct. ','Corect. '):tr('Incorrect. ','Incorect. '))+tr('Model answer: ','Răspuns model: ')+d.model[lang]+' — '+(d.explanation?.[lang]??'');p.hidden=false;fs.disabled=true;}
   submit.disabled=true;result.textContent=r.correct+' / '+r.total+' — '+(r.status==='perfect'?tr('Perfect practice result','Rezultat perfect la practică'):tr('Review and retry','Recapitulează și reîncearcă'));
  }
  form.onsubmit=e=>{e.preventDefault();grade();};retry.onclick=()=>{state=createPractice(l.quiz);session.set(key,state);draw();form.querySelector('input')?.focus();};if(state.graded)grade();
 }
 draw();
 }catch{if(target.isConnected)target.textContent=tr('Content could not be loaded.','Conținutul nu a putut fi încărcat.');}
}
