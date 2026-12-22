import {syntheticSummary} from './progress.mjs';
import {card} from '../v7-design/cards.mjs';
import {attachGrid} from '../v7-design/grid.mjs';
export function renderProgressDemo(section,id,lang){
 if(!['dashboard','progress','roadmap'].includes(id))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a;
 const button=document.createElement('button');button.type='button';button.textContent=tr('Show synthetic example','Arată exemplul sintetic');button.setAttribute('aria-expanded','false');section.append(button);
 const panel=document.createElement('div');panel.hidden=true;panel.id='synthetic-progress';button.setAttribute('aria-controls',panel.id);section.append(panel);
 button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));if(panel.hidden){panel.replaceChildren();return;}
 const s=syntheticSummary(),note=document.createElement('p');note.textContent=tr('Synthetic example only — not your learning results.','Exemplu sintetic — nu reprezintă rezultatele tale.');panel.append(note);
 const grid=document.createElement('div');grid.className='grid';panel.append(grid);
 if(id==='dashboard'){for(const [title,meta] of [[tr('Required lessons','Lecții obligatorii'),s.total],[tr('Mastered','Stăpânite'),s.mastered],[tr('Started','Începute'),s.started],[tr('Not started','Neîncepute'),s.total-s.started]])grid.append(card({family:1,title,meta:String(meta),ro}));}
 else{for(const g of s.groups)grid.append(card({family:3,title:g[lang],meta:g.mastered+' / '+g.total+' '+tr('mastered','stăpânite'),status:g.status,ro}));}
 if(id==='roadmap'){const p=document.createElement('p');const next=s.groups.find(g=>g.status!=='mastered');p.textContent=tr('Next incomplete stage: ','Următoarea etapă incompletă: ')+(next?next[lang]:tr('None','Niciuna'));panel.append(p);}
 const detach=attachGrid(grid);button.addEventListener('click',detach,{once:true});
 });
}
