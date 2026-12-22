import {demoReview,demoJournal} from './retention.mjs';
export function renderRetention(section,id,lang){
 if(!['journal','revision','retention'].includes(id))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const button=el('button',tr('Show synthetic example','Arată exemplul sintetic'));button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','synthetic-review');section.append(button);
 const panel=el('div');panel.id='synthetic-review';panel.hidden=true;section.append(panel);
 button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));panel.replaceChildren();if(panel.hidden)return;
 panel.append(el('p',tr('Synthetic example only — not your learning results.','Exemplu sintetic — nu reprezintă rezultatele tale.')));
 const list=el('div');panel.append(list);
 if(id==='journal'){const labels={study:tr('Study','Studiu'),assessment:tr('Assessment','Evaluare'),revision:tr('Revision','Recapitulare')};for(const e of demoJournal()){const a=el('article');a.className='card';a.append(el('h3',labels[e.kind]),el('span',e.at.slice(0,10)));list.append(a);}return;}
 const rows=demoReview();panel.prepend(el('p',tr('Demo reference date: 2026-01-06','Data de referință demonstrativă: 2026-01-06')));
 const label=el('label',tr('Due only','Doar scadente')),filter=el('input');filter.type='checkbox';label.prepend(filter);panel.insertBefore(label,list);
 function draw(){list.replaceChildren();for(const r of rows.filter(r=>!filter.checked||r.status==='due')){const a=el('article');a.className='card';a.append(el('h3',r.id));if(id==='revision')a.append(el('span',tr('Next review: ','Următoarea recapitulare: ')+r.due.slice(0,10)),el('span',r.status==='due'?tr('Due','Scadentă'):tr('Scheduled','Programată')));else a.append(el('span',tr('Recall: ','Reamintire: ')+r.correct+'/'+r.required),el('span',r.retention==='recalled'?tr('Recalled','Reamintit'):tr('Needs review','Necesită recapitulare')));list.append(a);}}
 filter.addEventListener('change',draw);draw();
 });
}
