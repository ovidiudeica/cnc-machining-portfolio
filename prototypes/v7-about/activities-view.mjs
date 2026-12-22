import {demoActivities,improvementQueue} from './activities.mjs';
export function renderActivities(section,id,lang){
 if(!['assessments','exercises'].includes(id))return;
 const ro=lang==='ro',tr=(a,b)=>ro?b:a,kind=id==='assessments'?'assessment':'exercise';
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const button=el('button',tr('Show synthetic example','Arată exemplul sintetic'));button.type='button';button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','synthetic-activities');section.append(button);
 const panel=el('div');panel.id='synthetic-activities';panel.hidden=true;section.append(panel);
 button.addEventListener('click',()=>{panel.hidden=!panel.hidden;button.setAttribute('aria-expanded',String(!panel.hidden));panel.replaceChildren();if(panel.hidden)return;
 const rows=demoActivities(kind);panel.append(el('p',tr('Synthetic example only — not your learning results.','Exemplu sintetic — nu reprezintă rezultatele tale.')));
 const label=el('label',tr('Improvement Queue only','Doar activități de îmbunătățit'));const filter=el('input');filter.type='checkbox';label.prepend(filter);panel.append(label);
 const list=el('div');panel.append(list);
 const statuses={'mastered':tr('Mastered','Stăpânit'),'not-started':tr('Not Started','Neînceput'),'not-passed':tr('Not Passed','Nepromovat'),'needs-improvement':tr('Needs Improvement','Necesită îmbunătățire')};
 function draw(){list.replaceChildren();for(const r of filter.checked?improvementQueue(rows):rows){const article=el('article');article.className='card';article.append(el('h3',r.id),el('p',statuses[r.status]),el('p',tr('Best','Cel mai bun')+': '+(r.attempts.length?r.bestCorrect+'/'+r.required:'—')),el('p',tr('Latest','Ultimul')+': '+(r.latestCorrect===null?'—':r.latestCorrect+'/'+r.required)));
 const details=el('details');details.append(el('summary',tr('Attempt history','Istoricul încercărilor')+' ('+r.attempts.length+')'));const ul=el('ul');for(const a of r.attempts)ul.append(el('li',a.at.slice(0,10)+' · '+a.correct+'/'+a.required+' · '+tr('Theory','Teorie')));details.append(ul);article.append(details);list.append(article);}}
 filter.addEventListener('change',draw);draw();
 });
}
