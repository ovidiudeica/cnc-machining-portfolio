let engine;
export async function renderAdaptive(panel,section,lessonId,lang,session=new Map()){
 if(section!=='revision')return;
 const target=document.createElement('div');target.className='legacy-tools adaptive-tools';panel.append(target);
 try{const response=await fetch(new URL('./adaptive.json',import.meta.url));if(!response.ok)throw Error('Unavailable');const data=await response.json();if(!target.isConnected||!Object.hasOwn(data,lessonId))return;
 await (engine??=import('../engines/adaptive.js').catch(e=>{engine=undefined;throw e;}));if(!target.isConnected)return;
 if(window.CNCStudy)throw Error('Persistent study service must not be active');
 const notice=document.createElement('p');notice.textContent=lang==='ro'?'Practică temporară: răspunsurile rămân doar în memoria acestei pagini, până la resetare sau părăsire.':'Temporary practice: answers remain only in this page memory until reset or departure.';target.append(notice);
 window.CNCAdaptive.render(target,{id:lessonId,adaptive:data[lessonId]},session);
 }catch{if(target.isConnected)target.textContent=lang==='ro'?'Instrumentele adaptive nu au putut fi încărcate.':'Adaptive tools could not be loaded.';}
}
