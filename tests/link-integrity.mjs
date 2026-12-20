import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';

const BASE='https://ovidiudeica.github.io/cnc-machining-portfolio/';
const root=path.resolve('docs');
const data=JSON.parse(fs.readFileSync(path.join(root,'data/portfolio.json'),'utf8'));
const pages=fs.readdirSync(root).filter(x=>x.endsWith('.html'));
const html=new Map(pages.map(p=>[p,fs.readFileSync(path.join(root,p),'utf8')]));
const entries=[];
function collect(value,source='data'){
 if(value&&typeof value==='object')for(const [key,v] of Object.entries(value)){
  if((key==='url'||key==='href')&&typeof v==='string')entries.push({url:v,source:source+'.'+key,from:'index.html'});
  collect(v,source+'.'+key);
 }
}
collect(data);
for(const [page,source] of html)for(const m of source.matchAll(/\b(?:href|src)="([^"]+)"/g)){
 if(!m[1].startsWith('data:'))entries.push({url:m[1].replace(/&amp;/g,'&'),source:page,from:page});
}
const ids=new Map([...html].map(([page,source])=>[page,new Set([...source.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]))]));
function internalIssue(url,from='index.html'){
 let u;try{u=new URL(url,BASE+from)}catch{return 'malformed URL'}
 if(!['https:','http:'].includes(u.protocol))return ['mailto:','tel:'].includes(u.protocol)?null:'unsupported scheme';
 if(!u.href.startsWith(BASE))return null;
 const p=decodeURIComponent(u.pathname.slice(new URL(BASE).pathname.length))||'index.html';
 const target=path.resolve(root,p);
 if(!target.startsWith(root+path.sep)||!fs.existsSync(target)||!fs.statSync(target).isFile())return 'missing file';
 if(p==='training.html'){
  const s=u.searchParams.get('stage'),m=u.searchParams.get('module'),l=u.searchParams.get('lesson');
  const stage=data.trainingStages.find(x=>x.id===s),mod=data.modules.find(x=>x.id===m),lesson=mod?.lessons.find(x=>x.id===l);
  if(s&&!stage||m&&(!mod||!stage?.moduleIds.includes(m))||l&&!lesson)return 'invalid training hierarchy';
  if(u.hash){const h=decodeURIComponent(u.hash.slice(1));if(ids.get(p)?.has(h))return null;
   if(/^topic-\d+$/.test(h)&&lesson?.studySections?.[Number(h.slice(6))])return null;
   if(h==='lesson-vocabulary'&&lesson?.vocabulary?.length)return null;
   return 'unverified training anchor';
  }
 }
 if(u.hash&&p!=='training.html'){
  const h=decodeURIComponent(u.hash.slice(1));
  if(ids.get(p)?.has(h))return null;
  if(p==='fundamentals.html'&&data.modules.some(m=>m.id===h||m.lessons.some(l=>l.id===h)))return null;
  if(p==='index.html'&&h==='skills')return null;
  return 'missing or unverified anchor';
 }
 return null;
}
export function checkInternal(){
 const problems=[],external=new Map();let internal=0;
 for(const e of entries){
  let u;try{u=new URL(e.url,BASE+e.from)}catch{problems.push({...e,issue:'malformed URL'});continue}
  if(['http:','https:'].includes(u.protocol)&&!u.href.startsWith(BASE)){
   u.hash='';const key=u.href;const sources=external.get(key)||[];sources.push(e.source);external.set(key,sources);continue;
  }
  if(['mailto:','tel:'].includes(u.protocol))continue;
  internal++;const issue=internalIssue(e.url,e.from);if(issue)problems.push({...e,issue});
 }
 assert.deepEqual(problems,[],'Broken or unsupported internal links');
 assert.equal(internalIssue('missing.html'),'missing file');
 assert.equal(internalIssue('training.html?stage=STAGE-01&module=cam-mill'),'invalid training hierarchy');
 assert.equal(internalIssue('fundamentals.html#missing-anchor'),'missing or unverified anchor');
 console.log('LINK_INTERNAL '+JSON.stringify({occurrences:internal,externalDistinct:external.size,problems:problems.length}));
 return external;
}
export function classify(status){
 if(status>=200&&status<300)return 'reachable';
 if(status===404||status===410)return 'http-missing';
 if([401,403,407,429,451].includes(status))return 'blocked-or-limited';
 return 'unverified';
}
async function probe(url){
 const t=Date.now();
 try{
  const r=await fetch(url,{redirect:'follow',signal:AbortSignal.timeout(12000),headers:{'User-Agent':'CNC-Portfolio-Link-Check/1.0','Accept':'text/html,application/xhtml+xml,image/*,*/*;q=0.5'}});
  const result={url,finalUrl:r.url,status:r.status,result:classify(r.status),durationMs:Date.now()-t};
  await r.body?.cancel().catch(()=>{});return result;
 }catch(e){return {url,status:null,result:'unverified',reason:e.name,durationMs:Date.now()-t}}
}
async function checkExternal(external){
 const queue=[...external.keys()].sort(),results=[];
 await Promise.all(Array.from({length:4},async()=>{for(;;){const url=queue.shift();if(!url)return;const r=await probe(url);results.push({...r,sources:[...new Set(external.get(url))]});console.log('LINK_EXTERNAL '+JSON.stringify(r))}}));
 results.sort((a,b)=>a.url.localeCompare(b.url));
 const summary=Object.fromEntries(['reachable','http-missing','blocked-or-limited','unverified'].map(k=>[k,results.filter(r=>r.result===k).length]));
 fs.mkdirSync('link-evidence',{recursive:true});
 fs.writeFileSync('link-evidence/external-links.json',JSON.stringify({checkedAt:new Date().toISOString(),summary,results},null,2));
 console.log('LINK_SUMMARY '+JSON.stringify(summary));
 // Third-party availability is advisory: never delete references or declare an outage from a blocked request.
 if(summary['http-missing'])console.log('::warning::External HTTP 404/410 responses require manual source review.');
 if(summary['blocked-or-limited']+summary.unverified)console.log('::notice::Blocked or unverified URLs need manual follow-up; not classified as broken.');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 assert.equal(classify(200),'reachable');assert.equal(classify(404),'http-missing');assert.equal(classify(410),'http-missing');assert.equal(classify(403),'blocked-or-limited');assert.equal(classify(503),'unverified');
 const external=checkInternal();if(process.argv.includes('--external'))await checkExternal(external);
}
