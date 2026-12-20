(()=>{"use strict";
const normalize=value=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const both=v=>typeof v==="string"?v:[v?.en,v?.ro].filter(Boolean).join(" ");
const local=(v,lang)=>typeof v==="string"?v:v?.[lang]||v?.en||"";
const route=(stage,module,lesson)=>"training.html?"+new URLSearchParams(Object.fromEntries(Object.entries({stage,module,lesson}).filter(([,v])=>v)));
function buildIndex(data){
 const rows=[];
 const add=(type,title,context,href,body)=>{if(!both(title))return;rows.push({type,title,context,href,titleVariants:(typeof title==="string"?[title]:[title.en,title.ro]).filter(Boolean).map(normalize),titleKey:normalize(both(title)),textKey:normalize([both(body),...context.map(both)].join(" "))})};
 for(const s of data.trainingStages||[]){
  add("stage",s.title,[],route(s.id),s.body);
  for(const mid of s.moduleIds||[]){
   const m=data.modules.find(x=>x.id===mid);if(!m)continue;
   add("module",m.title,[s.title],route(s.id,m.id),m.body);
   for(const l of m.lessons||[]){
    const href=route(s.id,m.id,l.id),ctx=[s.title,m.title];
    add("lesson",l.title,ctx,href,l.body);
    for(const [i,t] of (l.studySections||[]).entries())add("topic",t.title,[...ctx,l.title],href+"#topic-"+i,t.body);
    for(const v of l.vocabulary||[])add("vocabulary",{en:v.en,ro:v.ro},[...ctx,l.title],href+"#lesson-vocabulary","");
   }
  }
 }
 for(const g of data.glossary||[])add("glossary",g.title,[], "glossary.html?record="+encodeURIComponent(g.id),g.definition);
 return rows;
}
function search(index,query,limit=25){
 const q=normalize(query);if(!q)return {total:0,results:[]};
 const tokens=q.split(" ").slice(0,12),matches=[];
 for(const r of index){
  if(!tokens.every(t=>r.titleKey.includes(t)||r.textKey.includes(t)))continue;
  // Exact title in either language wins; a dedicated lesson/glossary outranks a duplicated vocabulary entry.
  const exact=r.titleVariants.includes(q),phrase=r.titleVariants.some(v=>v.includes(q));
  const priority={lesson:6,module:5,stage:4,glossary:3,topic:2,vocabulary:1}[r.type]||0;
  const score=(exact?1000:phrase?400:0)+tokens.filter(t=>r.titleKey.includes(t)).length*20+(r.textKey.includes(q)?5:0)+priority*10;
  matches.push({row:r,score});
 }
 matches.sort((a,b)=>b.score-a.score);
 return {total:matches.length,results:matches.slice(0,limit).map(x=>x.row)};
}
window.CNCSearch={normalize,buildIndex,search};
if(typeof document==="undefined")return;
const lang=()=>document.documentElement.lang==="ro"?"ro":"en",tr=(en,ro)=>lang()==="ro"?ro:en;
const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const dialog=el("dialog",undefined,"global-search-dialog");dialog.id="global-search-dialog";dialog.setAttribute("aria-labelledby","global-search-title");
const heading=el("h2");heading.id="global-search-title";
const close=el("button");close.type="button";close.className="global-search-close";
const head=el("div",undefined,"global-search-head");head.append(heading,close);
const label=el("label");label.htmlFor="global-search-input";
const input=el("input");input.type="search";input.id="global-search-input";input.maxLength=160;input.autocomplete="off";
const status=el("p",undefined,"global-search-status");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
const list=el("ul",undefined,"global-search-results");
dialog.append(head,label,input,status,list);document.body.append(dialog);
let index=null,pending=null,failed=false,origin=null;
const kinds={stage:["Stage","Etapă"],module:["Module","Modul"],lesson:["Lesson","Lecție"],topic:["Topic","Subiect"],vocabulary:["Vocabulary","Vocabular"],glossary:["Glossary","Glosar"]};
function render(){
 heading.textContent=tr("Search learning materials","Caută materiale de studiu");close.textContent=tr("Close","Închide");label.textContent=tr("Search lessons, topics and terminology","Caută lecții, subiecte și termeni");input.placeholder=tr("e.g. milling, tolerances, axes","ex. frezare, toleranțe, axe");list.replaceChildren();
 if(failed){status.textContent=tr("Search unavailable. Close and reopen to retry.","Căutarea nu este disponibilă. Închide și redeschide pentru a reîncerca.");return}
 if(!index){status.textContent=tr("Loading public learning materials…","Se încarcă materialele publice…");return}
 if(!normalize(input.value)){status.textContent=tr("Enter a term in English or Romanian.","Introdu un termen în engleză sau română.");return}
 const found=search(index,input.value);
 status.textContent=found.total?tr("Showing "+found.results.length+" of "+found.total+" matches","Se afișează "+found.results.length+" din "+found.total+" rezultate"):tr("No matching materials. Try a shorter or different term.","Niciun rezultat. Încearcă un termen mai scurt sau diferit.");
 for(const row of found.results){
  const li=el("li"),link=el("a");link.href=row.href;link.dataset.resultType=row.type;link.append(el("span",local(row.title,lang()),"global-search-result-title"));
  const crumb=el("span",[tr(...kinds[row.type]),...row.context.map(v=>local(v,lang()))].join(" / "),"global-search-context");
  link.append(crumb);li.append(link);list.append(li);
 }
}
function load(){if(index||pending)return;failed=false;pending=fetch("data/portfolio.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("data");return r.json()}).then(d=>{index=buildIndex(d)}).catch(()=>{failed=true}).finally(()=>{pending=null;if(dialog.open)render()})}
function open(trigger){origin=trigger;failed=false;dialog.showModal();render();load();input.focus()}
// Chromium's search input can consume Escape to clear its value instead of closing a modal.
function dismiss(){if(!dialog.open)return;const trigger=origin;origin=null;dialog.close();if(trigger?.isConnected)trigger.focus({preventScroll:true});}
close.onclick=dismiss;input.addEventListener("input",render);
dialog.addEventListener("keydown",e=>{if(e.key==="Escape"&&!e.isComposing){e.preventDefault();e.stopPropagation();dismiss()}},true);
dialog.addEventListener("cancel",e=>{e.preventDefault();dismiss()});
document.addEventListener("click",e=>{const trigger=e.target.closest("[data-global-search]");if(trigger){e.preventDefault();if(!dialog.open)open(trigger)}});
dialog.addEventListener("close",()=>{if(dialog.open)return;const trigger=origin;origin=null;if(trigger?.isConnected)trigger.focus({preventScroll:true})});
dialog.addEventListener("click",e=>{
 const link=e.target.closest(".global-search-results a");if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const dest=new URL(link.href),same=dest.pathname===location.pathname&&dest.search===location.search;
 origin=null;dialog.close();const drawer=document.getElementById("navigation-drawer");if(drawer?.open)drawer.close();
 if(same&&dest.hash){e.preventDefault();if(location.hash!==dest.hash)location.hash=dest.hash;else window.dispatchEvent(new Event("hashchange"));
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const raw=document.getElementById(decodeURIComponent(dest.hash.slice(1))),target=raw?.closest("h2,h3")||raw;if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:"start"})}}));
 }
});
new MutationObserver(()=>{if(dialog.open)render()}).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
})();