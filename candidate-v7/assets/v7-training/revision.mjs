export function safeReference(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.username&&!u.password?u.href:null;}catch{return null;}}
export function moveCard(index,delta,count){if(!Number.isInteger(count)||count<1||!Number.isInteger(index)||index<0||index>=count||![-1,1].includes(delta))throw Error('Invalid card navigation');return Math.max(0,Math.min(count-1,index+delta));}
export async function renderRevision(panel,section,lessonId,lang){
 if(!['revision','references'].includes(section))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const target=el('div');panel.append(target);const placeholder=panel.querySelector('p');
 try{const response=await fetch(new URL('./revision.json',import.meta.url));if(!response.ok)throw Error('Unavailable');const data=await response.json();if(!target.isConnected)return;placeholder?.remove();const l=data[lessonId];
 if(!l){target.append(el('p',tr('Materials not published yet.','Materialele nu sunt încă publicate.')));return;}
 if(section==='references'){const ul=el('ul');for(const ref of l.references){const li=el('li'),url=safeReference(ref.url);if(url){const a=el('a',ref.title[lang]);a.href=url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);}else li.textContent=ref.title[lang];ul.append(li);}target.append(ul);return;}
 if(l.cards.length){let index=0;const box=el('article');box.className='card';box.id='revision-flashcard';const count=el('p'),question=el('h4'),answer=el('p'),reveal=el('button'),prev=el('button',tr('Previous','Anterior')),next=el('button',tr('Next','Următor'));answer.id='flashcard-answer';reveal.setAttribute('aria-controls',answer.id);count.setAttribute('aria-live','polite');for(const b of [reveal,prev,next])b.type='button';
 function show(){box.dataset.cardId=l.cards[index].id;count.textContent=(index+1)+' / '+l.cards.length;question.textContent=l.cards[index].question[lang];answer.textContent=l.cards[index].answer[lang];answer.hidden=true;reveal.textContent=tr('Show answer','Arată răspunsul');reveal.setAttribute('aria-expanded','false');prev.disabled=index===0;next.disabled=index===l.cards.length-1;}
 reveal.addEventListener('click',()=>{answer.hidden=!answer.hidden;reveal.setAttribute('aria-expanded',String(!answer.hidden));reveal.textContent=answer.hidden?tr('Show answer','Arată răspunsul'):tr('Hide answer','Ascunde răspunsul');});prev.addEventListener('click',()=>{index=moveCard(index,-1,l.cards.length);show();});next.addEventListener('click',()=>{index=moveCard(index,1,l.cards.length);show();});box.append(count,question,answer,reveal,prev,next);target.append(box);show();}
 if(l.terms.length){target.append(el('h4',tr('Technical vocabulary','Vocabular tehnic')));const dl=el('dl');for(const term of l.terms){dl.append(el('dt',term[lang]),el('dd',term[ro?'en':'ro']));}target.append(dl);}
 target.append(el('p',tr('Practice only — no personal revision record is saved.','Doar practică — nu se salvează rezultate personale.')));
 }catch{if(target.isConnected)target.textContent=tr('Content could not be loaded.','Conținutul nu a putut fi încărcat.');}
}
