export function evaluateQuiz(quiz,answers){
 if(!Array.isArray(quiz)||!quiz.length||!Array.isArray(answers)||answers.length!==quiz.length)throw Error('Invalid quiz attempt');
 const ids=new Set();let correct=0,answered=0;
 for(const [i,q] of quiz.entries()){if(typeof q.id!=='string'||ids.has(q.id)||!Array.isArray(q.options)||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)throw Error('Invalid question');ids.add(q.id);const a=answers[i];if(a===null)continue;if(!Number.isInteger(a)||a<0||a>=q.options.length)throw Error('Invalid answer');answered++;if(a===q.correct)correct++;}
 return {correct,total:quiz.length,answered,status:answered!==quiz.length?'incomplete':correct===quiz.length?'perfect':correct===0?'not-passed':'needs-improvement'};
}
export async function renderActivities(panel,section,lessonId,lang){
 if(!['exercises','assessment'].includes(section))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const target=el('div');panel.append(target);const placeholder=panel.querySelector('p');
 try{const response=await fetch(new URL('./activities.json',import.meta.url));if(!response.ok)throw Error('Unavailable');const data=await response.json();if(!target.isConnected)return;placeholder?.remove();const l=data[lessonId];
 if(section==='exercises'){if(!l?.exercises.length){target.append(el('p',tr('Exercises not published yet.','Exercițiile nu sunt încă publicate.')));return;}
 for(const [i,e] of l.exercises.entries()){const article=el('article');article.append(el('h4',tr('Exercise ','Exercițiul ')+(i+1)),el('p',e.question[lang]));const details=el('details');details.append(el('summary',tr('Show reference answer','Arată răspunsul de referință')),el('p',e.answer[lang]));article.append(details);target.append(article);}return;}
 target.append(el('p',tr('Practice knowledge check from the existing revision quiz. Results are temporary and do not certify mastery.','Test de practică din chestionarul de recapitulare existent. Rezultatele sunt temporare și nu certifică stăpânirea materiei.')));
 if(!l?.quiz.length){target.append(el('p',tr('No quiz published yet.','Nu există încă un chestionar publicat.')));return;}
 const form=el('form'),result=el('p');result.setAttribute('role','status');const answers=Array(l.quiz.length).fill(null);
 for(const [i,q] of l.quiz.entries()){const fs=el('fieldset');fs.style.minWidth='0';fs.append(el('legend',(i+1)+'. '+q.question[lang]));for(const [j,o] of q.options.entries()){const label=el('label');label.style.display='block';const input=el('input');input.type='radio';input.name='q'+i;input.value=String(j);input.addEventListener('change',()=>{answers[i]=j;result.textContent='';});label.append(input,document.createTextNode(' '+o[lang]));fs.append(label);}form.append(fs);}
 const submit=el('button',tr('Check answers','Verifică răspunsurile'));submit.type='submit';const reset=el('button',tr('Retry','Reîncearcă'));reset.type='reset';form.append(submit,reset,result);form.addEventListener('submit',e=>{e.preventDefault();const r=evaluateQuiz(l.quiz,answers);result.textContent=r.status==='incomplete'?tr('Answer every question first.','Răspunde mai întâi la toate întrebările.'):r.correct+' / '+r.total+' — '+(r.status==='perfect'?tr('Perfect practice result','Rezultat perfect la practică'):tr('Review and retry','Recapitulează și reîncearcă'));});form.addEventListener('reset',()=>{answers.fill(null);result.textContent='';});target.append(form);
 }catch{if(target.isConnected)target.textContent=tr('Content could not be loaded.','Conținutul nu a putut fi încărcat.');}
}
