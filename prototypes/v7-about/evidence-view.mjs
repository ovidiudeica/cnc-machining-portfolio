import {demoEvidence} from './evidence.mjs';
import {card} from '../v7-design/cards.mjs';
import {attachGrid} from '../v7-design/grid.mjs';
export function renderEvidence(section,id,lang){
 if(!['skills','courses','certificates','portfolio'].includes(id))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const b=el('button',tr('Show synthetic example','Arată exemplul sintetic'));b.type='button';b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','synthetic-evidence');section.append(b);
 const panel=el('div');panel.id='synthetic-evidence';panel.hidden=true;section.append(panel);let detach=()=>{};
 const labels={'not-assessed':tr('Not assessed','Neevaluat'),theory:tr('Theory evidence','Dovadă teoretică'),simulation:tr('Simulation','Simulare'),practical:tr('Practical','Practic'),planned:tr('Planned','Planificat'),'in-progress':tr('In progress','În desfășurare'),completed:tr('Completed','Finalizat'),'pending-verification':tr('Pending verification','În așteptarea verificării'),verified:tr('Verified','Verificat')};
 b.addEventListener('click',()=>{detach();panel.replaceChildren();panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',String(!panel.hidden));if(panel.hidden)return;
 panel.append(el('p',tr('Synthetic example only — not your learning results.','Exemplu sintetic — nu reprezintă rezultatele tale.')));
 const grid=el('div');grid.className='grid';panel.append(grid);
 for(const r of demoEvidence(id)){const meta=[labels[r.status]];if(id==='portfolio')meta.push(labels[r.mode],r.aiAssisted?tr('AI assisted','Asistat de AI'):tr('No AI assistance declared','Fără asistență AI declarată'));if(id==='certificates'&&r.issuer)meta.push(r.issuer);grid.append(card({family:7,title:r[lang],meta:meta.join(' · '),ro}));}detach=attachGrid(grid);
 });
}
