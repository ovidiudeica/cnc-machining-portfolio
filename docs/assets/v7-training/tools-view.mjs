let engines;
function loadEngines(){return engines??=Promise.all([import('../engines/interactive.js'),import('../engines/simulation.js')]).catch(error=>{engines=undefined;throw error;});}
export async function renderTools(panel,section,lessonId,lang,session=new Map()){
 if(section!=='visual-lab')return;
 const target=document.createElement('div');target.className='legacy-tools';panel.append(target);
 try{const response=await fetch(new URL('./tools.json',import.meta.url));if(!response.ok)throw Error('Unavailable');const data=await response.json();if(!target.isConnected)return;const lesson=data[lessonId];if(!lesson)return;
 await loadEngines();if(!target.isConnected)return;
 window.CNCInteractive.render(target,{id:lesson.id,interactiveTools:lesson.interactiveTools},session);
 window.CNCSimulation.render(target,{id:lesson.id,simulations:lesson.simulations});
 }catch{if(target.isConnected)target.textContent=lang==='ro'?'Instrumentele interactive nu au putut fi încărcate.':'Interactive tools could not be loaded.';}
}
