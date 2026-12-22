let engine;
export async function renderAdaptive(panel,section,lessonId,lang){
 if(section!=='revision')return;
 const target=document.createElement('div');target.className='legacy-tools adaptive-tools';panel.append(target);
 try{const response=await fetch(new URL('./adaptive.json',import.meta.url));if(!response.ok)throw Error('Unavailable');const data=await response.json();if(!target.isConnected||!Object.hasOwn(data,lessonId))return;
 await (engine??=import('../../docs/adaptive.js').catch(e=>{engine=undefined;throw e;}));if(!target.isConnected)return;
 if(window.CNCStudy)throw Error('Persistent study service must not be active');
 const notice=document.createElement('p');notice.textContent=lang==='ro'?'Practică temporară: răspunsurile și autoevaluarea nu sunt salvate.':'Temporary practice: answers and self-assessment are not saved.';target.append(notice);
 window.CNCAdaptive.render(target,{id:lessonId,adaptive:data[lessonId]});
 }catch{if(target.isConnected)target.textContent=lang==='ro'?'Instrumentele adaptive nu au putut fi încărcate.':'Adaptive tools could not be loaded.';}
}
