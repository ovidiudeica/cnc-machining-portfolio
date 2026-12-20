(()=>{const tr=(e,r)=>document.documentElement.lang==="ro"?r:e;const prefix="cnc-study-v57:";const mem=new Map();function get(k,f){if(mem.has(k))return mem.get(k);try{const raw=localStorage.getItem(prefix+k);return raw===null?f:JSON.parse(raw)}catch{return f}}function set(k,v){mem.set(k,v);try{localStorage.setItem(prefix+k,JSON.stringify(v));return true}catch{return false}}function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}function el(tag,t){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;return e}function button(t,fn){const b=el("button",t);b.type="button";b.onclick=fn;return b}
// Schema-1 export/import use the same validation and exact UTF-8 file limit.
const MAX_BACKUP_BYTES=5*1024*1024;
function backupError(code,keys=[]){const e=Error(code);e.code=code;e.keys=keys;return e}
function backup(){
 const records=new Map(),damaged=[];
 let keys;
 try{keys=Array.from({length:localStorage.length},(_,i)=>localStorage.key(i)).filter(k=>k?.startsWith(prefix))}
 catch{throw backupError("storage-read")}
 for(const k of keys){
  let raw;try{raw=localStorage.getItem(k)}catch{throw backupError("storage-read")}
  try{if(raw===null)throw Error("Record disappeared");records.set(k.slice(prefix.length),JSON.parse(raw))}
  catch{damaged.push(k.slice(prefix.length))}
 }
 if(damaged.length)throw backupError("damaged",damaged);
 // Current-session values intentionally win, including unsaved changes after a failed storage write.
 for(const [k,v] of mem)records.set(k,v);
 const b={format:"cnc-study-backup",schema:1,createdAt:new Date().toISOString(),records:[...records]};
 validateBackup(b);return b;
}
function validRecord(k,v){if(typeof k!=="string"||k.length>4096||!k.length)return false;const date=x=>typeof x==="string"&&Number.isFinite(Date.parse(x));const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);const text=x=>typeof x==="string"&&x.length<=200000;const integer=x=>Number.isInteger(x)&&x>=0;const safe=x=>{if(x===null||typeof x==="boolean"||typeof x==="string"||typeof x==="number")return typeof x!=="number"||Number.isFinite(x);if(Array.isArray(x))return x.every(safe);return obj(x)&&Object.keys(x).every(k=>!["__proto__","constructor","prototype"].includes(k)&&safe(x[k]))};if(!safe(v))return false;if(k==="last")return obj(v)&&text(v.id)&&typeof v.url==="string"&&/^\/(?!\/)[^?#\\\u0000-\u001f]*training\.html\?/.test(v.url);if(!/^[a-z0-9-]+:/.test(k))return false;if(k.endsWith(":view"))return obj(v)&&Object.keys(v).length===2&&["full","focus","compact"].includes(v.mode)&&typeof v.section==="string"&&/^(overview|topic-\d+|study-section-\d+|study-personal-\d+)$/.test(v.section);if(k.endsWith(":mistakes"))return Array.isArray(v)&&v.length<=500&&new Set(v.map(a=>a?.id)).size===v.length&&v.every(a=>obj(a)&&text(a.id)&&date(a.date)&&integer(a.count)&&a.count>0&&integer(a.selected)&&typeof a.resolved==="boolean");if(k.endsWith(":scroll"))return typeof v==="number"&&Number.isFinite(v)&&v>=0;if(k.endsWith(":v6:links"))return Array.isArray(v)&&v.length<=1000&&v.every(a=>Array.isArray(a)&&a.length===3&&a.every(text));if(k.endsWith(":v6:revision"))return Array.isArray(v)&&v.length<=100&&v.every(a=>obj(a)&&date(a.date)&&[1,2,3,4].includes(a.confidence)&&typeof a.correct==="boolean");if(k.endsWith(":history"))return Array.isArray(v)&&v.length<=100&&v.every(a=>obj(a)&&date(a.date)&&integer(a.score)&&integer(a.max)&&a.max>0&&a.score<=a.max);if(k.endsWith(":quiz"))return v===null||obj(v)&&Array.isArray(v.ids)&&v.ids.every(text)&&Array.isArray(v.order)&&v.order.every(text)&&obj(v.options)&&Object.values(v.options).every(a=>Array.isArray(a)&&a.every(integer))&&obj(v.answers)&&Object.values(v.answers).every(integer)&&typeof v.graded==="boolean";if(k.endsWith(":v6:confidence"))return ["1","2","3","4"].includes(v);return /:(notes|adaptive-synthesis|text:\d+|review:.+|v6:attempt|v6:data:[0-3])$/.test(k)&&text(v)}
function validateBackup(b){
 if(!b||b.format!=="cnc-study-backup"||b.schema!==1||!Array.isArray(b.records)||b.records.length>10000)throw backupError("format");
 const seen=new Set(),invalid=[];
 for(const row of b.records){
  if(!Array.isArray(row)||row.length!==2||typeof row[0]!=="string")throw backupError("record");
  const k=row[0];let valid=false;try{valid=validRecord(k,row[1])}catch{}
  if(seen.has(k)||!valid)invalid.push(k);seen.add(k);
 }
 if(invalid.length)throw backupError("record",invalid);
 let json;try{json=JSON.stringify(b)}catch{throw backupError("format")}
 if(new TextEncoder().encode(json).byteLength>MAX_BACKUP_BYTES)throw backupError("size");
 return b.records;
}
function restore(b){
 const rows=validateBackup(b),previous=new Map(),attempted=[];
 // Read every original value before touching any record.
 try{for(const [k] of rows)previous.set(k,localStorage.getItem(prefix+k))}
 catch{throw backupError("storage-read")}
 try{for(const [k,v] of rows){attempted.push(k);localStorage.setItem(prefix+k,JSON.stringify(v))}}
 catch{
  let failed=false;
  for(const k of attempted.reverse()){
   try{const v=previous.get(k);if(localStorage.getItem(prefix+k)===v)continue;if(v===null)localStorage.removeItem(prefix+k);else localStorage.setItem(prefix+k,v)}
   catch{failed=true}
  }
  throw backupError(failed?"rollback-incomplete":"rollback");
 }
 for(const [k,v] of rows)mem.set(k,v);return rows.length;
}
function backupMessage(e){
 const messages={
  "storage-read":tr("Local storage could not be read completely. No backup was created or restore started.","Stocarea locală nu a putut fi citită integral. Nu s-a creat o copie și nu a început restaurarea."),
  "damaged":tr("Damaged local records found. No backup created; existing data has not been deleted.","Au fost găsite înregistrări locale deteriorate. Nu s-a creat copia; datele existente nu au fost șterse."),
  "record":tr("Invalid, duplicate or oversized record. No changes were applied.","Înregistrare invalidă, duplicată sau prea mare. Nu s-au aplicat modificări."),
  "format":tr("Invalid backup format.","Format de copie invalid."),
  "size":tr("Backup exceeds the 5 MiB file limit. No data was removed.","Copia depășește limita de 5 MiB. Nu s-au eliminat date."),
  "missing":tr("Select a backup file first.","Selectează mai întâi o copie de siguranță."),
  "rollback":tr("Storage write failed; original records were restored.","Scrierea a eșuat; înregistrările originale au fost restaurate."),
  "rollback-incomplete":tr("Storage write failed and rollback was incomplete. Keep the original backup and do not retry until storage is available.","Scrierea a eșuat și revenirea a fost incompletă. Păstrează copia originală și nu reîncerca până când stocarea este disponibilă.")
 };
 const message=messages[e?.code]||tr("Operation failed. Keep existing data and any original backup.","Operațiunea a eșuat. Păstrează datele existente și orice copie originală.");
 const keys=e?.keys||[];return message+(keys.length?" "+tr("Affected records","Înregistrări afectate")+": "+keys.slice(0,5).map(k=>String(k).slice(0,120)).join(", ")+(keys.length>5?" ("+keys.length+" "+tr("total","în total")+")":""):"");
}
function backupControls(parent){
 const section=el("section");section.className="study-backup";const status=el("p");status.setAttribute("role","status");
 const file=el("input");file.type="file";file.accept=".json,application/json";file.setAttribute("aria-label",tr("Select study backup","Selectează copia de studiu"));
 section.append(el("h2",tr("Learning data backup","Copie de siguranță a studiului")),el("p",tr("Private local data. Export before restoring. Files are unencrypted; do not publish them. Official assessments are not included.","Date locale private. Exportă înainte de restaurare. Fișierele nu sunt criptate; nu le publica. Evaluările oficiale nu sunt incluse.")),el("p",tr("Complete, validated backups only (maximum 5 MiB). If an export fails, keep your existing data and backups; no records are automatically deleted.","Doar copii complete și validate (maximum 5 MiB). Dacă exportul eșuează, păstrează datele și copiile existente; nicio înregistrare nu este ștearsă automat.")),
 button(tr("Export study data","Exportă datele de studiu"),()=>{
  try{const b=backup(),url=URL.createObjectURL(new Blob([JSON.stringify(b)],{type:"application/json"})),a=el("a");a.href=url;a.download="cnc-study-backup-"+b.createdAt.slice(0,10)+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent=tr("Export prepared: "+b.records.length+" validated records","Export pregătit: "+b.records.length+" înregistrări validate")}
  catch(e){status.textContent=tr("Export failed: ","Export eșuat: ")+backupMessage(e)}
 }),file,button(tr("Restore selected backup","Restaurează copia selectată"),async()=>{
  try{const f=file.files[0];if(!f)throw backupError("missing");if(f.size>MAX_BACKUP_BYTES)throw backupError("size");
   let b;try{b=JSON.parse(await f.text())}catch{throw backupError("format")}
   const rows=validateBackup(b);if(!confirm(tr("Restore "+rows.length+" records? Matching local records will be overwritten; other records remain.","Restaurezi "+rows.length+" înregistrări? Datele locale cu aceleași chei vor fi suprascrise; celelalte rămân.")))return;
   restore(b);location.reload()
  }catch(e){status.textContent=tr("Restore failed: ","Restaurare eșuată: ")+backupMessage(e)}
 }),status);parent.append(section)
}

let activeView;
const compactOpenByLesson=new Map();
let lessonNavObserver;
function lessonView(article,key,toc){
 const groups=[],overview={id:"overview",title:tr("Overview","Prezentare"),nodes:[],heading:null};
 groups.push(overview);let current=overview;
 for(const node of [...article.children]){
  if(node===toc)continue;
  const heading=node.matches("h2")?node:node.querySelector(node.matches(".interactive-panel")?":scope > h2, :scope > h3":":scope > h2");
  if(heading){
   current={id:heading.id,title:heading.textContent,nodes:[],heading};groups.push(current);
  }
  current.nodes.push(node);
 }
 const indexFor=id=>groups.findIndex(g=>g.id===id||g.nodes.some(n=>n.id===id||[...n.querySelectorAll("[id]")].some(h=>h.id===id)));
 const hashId=()=>{try{return decodeURIComponent(location.hash.slice(1))}catch{return ""}};
 const saved=get(key+":view",null);
 let mode=["full","focus","compact"].includes(saved?.mode)?"".concat(saved.mode):"compact",index=Math.max(0,indexFor(saved?.section)),printing=false;
 const initialTarget=hashId(),initialIndex=indexFor(initialTarget);
 if(initialTarget&&initialIndex>=0)index=initialIndex;
 const opened=new Set(compactOpenByLesson.get(key)||["overview",groups[index].id]);
 if(initialTarget&&initialIndex>=0)opened.add(groups[index].id);
 const rememberOpen=()=>compactOpenByLesson.set(key,[...opened]);
 const bar=el("section");bar.className="lesson-view-controls";bar.setAttribute("aria-label",tr("Lesson study modes","Moduri de studiu"));
 const modes=el("div");modes.className="lesson-mode-buttons";modes.setAttribute("role","group");modes.setAttribute("aria-label",tr("Study mode","Mod de studiu"));
 const compact=button(tr("Compact","Compact"),()=>changeMode("compact"));
 compact.title=tr("Show expandable lesson sections","Afișează secțiuni extensibile");
 const full=button(tr("Full reading","Lectură integrală"),()=>changeMode("full"));
 const focus=button(tr("Section by section","Secțiune cu secțiune"),()=>changeMode("focus"));
 const print=button(tr("Print / Save PDF","Tipărește / Salvează PDF"),()=>window.print());
 modes.append(compact,focus,full,print);
 const controls=el("div");controls.className="lesson-section-controls";
 const label=el("label",tr("Choose section","Alege secțiunea"));const select=el("select");
 select.id="lesson-section-select";label.htmlFor=select.id;
 groups.forEach((g,i)=>{const o=el("option",(i+1)+". "+g.title);o.value=String(i);select.append(o)});
 select.onchange=()=>go(Number(select.value),true);
 const prev=button(tr("Previous section","Secțiunea anterioară"),()=>go(index-1,true));
 const next=button(tr("Next section","Secțiunea următoare"),()=>go(index+1,true));
 const status=el("p");status.setAttribute("role","status");status.setAttribute("aria-live","polite");
 controls.append(prev,next,status);bar.append(modes,controls);
 const quick=el("nav");quick.className="lesson-quick-nav";quick.setAttribute("aria-label",tr("Quick lesson navigation","Navigare rapidă în lecție"));
 const chooser=el("div");chooser.className="lesson-quick-chooser";chooser.append(label,select);quick.append(chooser);
 const shortcuts=el("div");shortcuts.className="lesson-shortcuts";
 const icons={notes:'<path d="M6 3h12v18H6zM3 7h5M3 12h5M3 17h5M10 8h5M10 12h5"/>',quiz:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m8 9 2 2 4-4M8 15h8"/>',sources:'<path d="M4 4h7a3 3 0 0 1 3 3v14a3 3 0 0 0-3-3H4zM14 7a3 3 0 0 1 3-3h3v14h-3a3 3 0 0 0-3 3"/>'};
 function shortcut(kind,title,description,i){
  if(i<0)return;
  const item=el("div");item.className="lesson-quick-item";
  const b=button("",()=>go(i,true));b.className="lesson-quick-button";b.dataset.quickAction=kind;
  b.innerHTML='<svg class="nav-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+icons[kind]+'</svg>';
  b.append(el("span",title));
  const tip=el("span",description);tip.className="lesson-tooltip";tip.id="lesson-tip-"+kind;tip.setAttribute("role","tooltip");b.setAttribute("aria-describedby",tip.id);
  item.append(b,tip);
  b.addEventListener("keydown",e=>{if(e.key==="Escape")item.classList.add("tooltip-dismissed")});
  b.addEventListener("blur",()=>item.classList.remove("tooltip-dismissed"));
  item.addEventListener("pointerleave",()=>item.classList.remove("tooltip-dismissed"));
  shortcuts.append(item);
 }
 shortcut("notes",tr("Notes","Notițe"),tr("Open personal notes stored on this device","Deschide notițele personale stocate pe acest dispozitiv"),indexFor("study-personal-0"));
 shortcut("quiz",tr("Quiz","Test"),tr("Go to the interactive revision quiz","Mergi la testul interactiv de recapitulare"),groups.findIndex(g=>g.nodes.some(n=>n.matches(".interactive-panel")&&n.querySelector("form"))));
 shortcut("sources",tr("Sources","Surse"),tr("Go to technical references for this lesson","Mergi la referințele tehnice ale lecției"),groups.findIndex(g=>g.heading?.dataset.lessonQuick==="sources"));
 if(shortcuts.children.length)quick.append(shortcuts);
 const savedScroll=get(key+":scroll",0);
 if(savedScroll>0)bar.append(button(tr("Resume saved position","Reia de la poziția salvată"),()=>{if(mode!=="full")go(index,true);else window.scrollTo(0,savedScroll)}));
 article.prepend(bar);bar.after(quick);
 // Buttons control existing nodes; no cloning or remounting of exercises, dialogs or notes.
 groups.forEach((g,i)=>{
  if(!g.nodes.length)return;
  const toggle=button(g.title,()=>{
   if(opened.has(g.id))opened.delete(g.id);else{opened.add(g.id);index=i;persist()}
   rememberOpen();render();
  });
  toggle.className="lesson-disclosure";toggle.dataset.sectionId=g.id;
  toggle.setAttribute("aria-controls",g.nodes.map((n,j)=>{
   if(!n.id)n.id="compact-content-"+i+"-"+j;
   return n.id;
  }).join(" "));
  g.toggle=toggle;g.nodes[0].before(toggle);
 });
 function persist(){set(key+":view",{mode,section:groups[index].id})}
 function visibility(){
  groups.forEach((g,i)=>{
   if(g.toggle){g.toggle.hidden=printing||mode!=="compact";g.toggle.setAttribute("aria-expanded",String(opened.has(g.id)))}
   g.nodes.forEach(n=>{
    const hide=!printing&&(mode==="focus"&&i!==index||mode==="compact"&&!opened.has(g.id));
    if(hide&&!n.hidden){n.dataset.studyModeHidden="true";n.hidden=true}
    else if(!hide&&n.dataset.studyModeHidden==="true"){delete n.dataset.studyModeHidden;n.hidden=false}
   });
  });
 }
 function render(){
  article.dataset.lessonMode=mode;compact.setAttribute("aria-pressed",String(mode==="compact"));full.setAttribute("aria-pressed",String(mode==="full"));focus.setAttribute("aria-pressed",String(mode==="focus"));
  controls.hidden=mode!=="focus";prev.hidden=next.hidden=mode!=="focus";select.value=String(index);prev.disabled=index===0;next.disabled=index===groups.length-1;
  status.textContent=tr("Section ","Secțiunea ")+(index+1)+"/"+groups.length+" — "+groups[index].title;
  visibility();
 }
 function moveTo(node){if(!node)return;node.tabIndex=-1;node.focus({preventScroll:true});node.scrollIntoView({block:"start"})}
 function go(i,move){
  if(!Number.isInteger(i)||i<0||i>=groups.length)return;
  index=i;if(mode==="compact"){opened.add(groups[i].id);rememberOpen()}persist();render();
  if(move){
   const h=groups[i].heading;
   const u=new URL(location.href);u.hash=h?h.id:"";history.replaceState(history.state,"",u);
   moveTo(h||groups[i].nodes[0]||bar);
  }
 }
 function changeMode(value){mode=value;if(mode==="compact"){opened.add(groups[index].id);rememberOpen()}persist();render();if(mode==="focus")select.focus({preventScroll:true})}
 function reveal(id){const i=indexFor(id);if(id&&i>=0)go(i,false)}
 article.addEventListener("click",event=>{
  const link=event.target.closest("a[href^='#']");
  if(!link||event.defaultPrevented||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const id=link.getAttribute("href").slice(1);
  if(indexFor(id)<0)return;
  reveal(id);
  const target=document.getElementById(id);
  if(target){target.tabIndex=-1;target.focus({preventScroll:true})}
 });
 activeView={hash(){reveal(hashId())},print(value){printing=value;visibility()}};
 render();
 // Sticky header and toolbar heights vary by language and viewport. Offset anchor targets accordingly.
 lessonNavObserver?.disconnect();
 const header=document.querySelector("header");
 const measure=()=>{
  if(!article.isConnected)return;
  article.style.setProperty("--lesson-header-height",(header?.getBoundingClientRect().height||0)+"px");
  article.style.setProperty("--lesson-quick-height",quick.getBoundingClientRect().height+"px");
 };
 measure();
 if(typeof ResizeObserver!=="undefined"){lessonNavObserver=new ResizeObserver(measure);if(header)lessonNavObserver.observe(header);lessonNavObserver.observe(quick);}
 requestAnimationFrame(measure);
 article.addEventListener("focusin",event=>{const target=event.target;if(!target.matches("a,button,input,select,textarea,summary,[tabindex]")||quick.contains(target)||bar.contains(target)||target.closest("dialog"))return;requestAnimationFrame(()=>{if(!target.isConnected||document.activeElement!==target)return;const rect=target.getBoundingClientRect(),top=Math.max(header?.getBoundingClientRect().bottom||0,quick.getBoundingClientRect().bottom);if(rect.top<top&&rect.bottom>0&&rect.top<innerHeight&&getComputedStyle(quick).position==="sticky")target.scrollIntoView({block:"start",behavior:"instant"})})});
 if(initialTarget&&initialIndex>=0)requestAnimationFrame(()=>{if(article.isConnected){const raw=document.getElementById(initialTarget),target=raw?.closest("h2,h3")||raw;target?.scrollIntoView({block:"start"})}});
}
window.addEventListener("hashchange",()=>activeView?.hash());
window.addEventListener("beforeprint",()=>activeView?.print(true));
window.addEventListener("afterprint",()=>activeView?.print(false));

function enhance(article,l){const key=l.id;const heads=[...article.querySelectorAll("h2,h3")];const toc=el("details");toc.className="study-toc";toc.append(el("summary",tr("Full lesson contents","Cuprins complet")));heads.forEach((h,i)=>{if(!h.id)h.id="study-section-"+i;const a=el("a",h.textContent);a.href="#"+h.id;toc.append(a)});article.prepend(toc);for(const old of article.querySelectorAll("details:not(.study-toc)"))if(old.querySelector('a[href^="#topic-"]'))old.remove();const tools=el("section");tools.className="study-tools";const notes=el("textarea");notes.rows=5;notes.value=get(key+":notes","");notes.setAttribute("aria-label",tr("Personal notes","Notițe personale"));const status=el("p");status.setAttribute("role","status");notes.oninput=()=>{status.textContent=set(key+":notes",notes.value)?tr("Saved on this device","Salvat pe acest dispozitiv"):tr("Storage unavailable; temporary only","Stocare indisponibilă; doar temporar")};tools.append(el("h2",tr("Personal notes","Notițe personale")),notes,status);const history=el("ol");function refresh(){history.replaceChildren();for(const x of get(key+":history",[]).slice().reverse())history.append(el("li",new Date(x.date).toLocaleString()+" — "+x.score+"/"+x.max))}refresh();tools.append(el("h2",tr("Revision history (local)","Istoric recapitulări (local)")),history,button(tr("Clear revision history","Șterge istoricul recapitulărilor"),()=>{if(confirm(tr("Clear local revision history?","Ștergi istoricul local?"))){set(key+":history",[]);refresh()}}));backupControls(tools);article.append(tools);for(const [i,h] of [...tools.querySelectorAll("h2")].entries()){h.id="study-personal-"+i;const a=el("a",h.textContent);a.href="#"+h.id;toc.append(a)}article.addEventListener("cnc-revision",refresh);for(const [i,ta] of [...article.querySelectorAll("textarea")].filter(x=>x!==notes&&!x.dataset.adaptiveSynthesis).entries()){const k=ta.dataset.reviewKey?key+":review:"+ta.dataset.reviewKey:key+":text:"+i;ta.value=get(k,ta.dataset.legacyReviewKey?get(key+":review:"+ta.dataset.legacyReviewKey,""):get(key+":text:"+i,""));if(ta.dataset.reviewKey)set(k,ta.value);ta.addEventListener("input",()=>set(k,ta.value))}for(const target of article.querySelectorAll("figure,.simulation-panel")){
 const dialog=el("dialog");dialog.className="study-modal";dialog.setAttribute("aria-label",target.querySelector("h3,figcaption")?.textContent||tr("Expanded illustration","Ilustrație mărită"));
 const anchor=el("span");anchor.hidden=true;target.before(anchor,dialog);
 const close=button(tr("Close expanded view","Închide vizualizarea"),()=>dialog.close());
 const b=button(tr("Expand view","Mărește vizualizarea"),()=>{b.hidden=true;dialog.append(close,target);dialog.showModal();close.focus()});
 b.className="study-expand";target.prepend(b);
 dialog.addEventListener("close",()=>{anchor.after(target);b.hidden=false;b.focus({preventScroll:true})});
 }set("last",{url:location.pathname+location.search,id:key});lessonView(article,key,toc);}let timer;window.addEventListener("scroll",()=>{clearTimeout(timer);timer=setTimeout(()=>{const id=new URLSearchParams(location.search).get("lesson");if(id)set(id+":scroll",window.scrollY)},200)},{passive:true});window.CNCStudy={get,set,shuffle,enhance,backup,validateBackup,restore};})();