const paths=['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M4 21v-2a8 8 0 0 1 16 0v2','M4 20V4 M4 20h16 M8 16v-4 M12 16V8 M16 16V5','M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z','M3 8l9-5 9 5-9 5z M3 12l9 5 9-5 M3 16l9 5 9-5','M3 6h7l2 2h9v12H3z','M3 5h7l2 2 2-2h7v15h-7l-2 2-2-2H3z','M4 4h4v16H4z M10 4h4v16h-4z M16 5l4-1 3 15-4 1z','M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12 M8 14l-2 7 6-3 6 3-2-7'];
export function card({family,title,meta,status,href,locked=false,ro=false}){
 const a=document.createElement(href&&!locked?'a':'article');a.className='card';a.dataset.family=String(family);if(href&&!locked)a.href=href;
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.classList.add('card-icon');const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',paths[family]);p.setAttribute('fill','none');p.setAttribute('stroke','currentColor');p.setAttribute('stroke-width','1.5');p.setAttribute('stroke-linejoin','round');svg.append(p);
 const h=document.createElement('h3');h.className='card-title';h.textContent=title;a.append(svg,h);
 if(locked){const m=document.createElement('span');m.className='card-meta';m.textContent=ro?'Acces privat':'Private access';a.append(m);return a;}
 if(meta){const m=document.createElement('span');m.className='card-meta';m.textContent=meta;a.append(m);}
 if(status){const labels={'mastered':['Mastered','Stăpânit'],'needs-improvement':['Needs improvement','Necesită îmbunătățire'],'not-passed':['Not passed','Nepromovat'],'not-started':['Not started','Neînceput']};const s=document.createElement('span');s.className='card-status '+status;s.textContent=labels[status][ro?1:0];a.append(s);}
 return a;
}
