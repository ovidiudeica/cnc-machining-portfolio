import {verifySnapshot} from './unified-snapshot.mjs';

const fail=()=>{throw Error('Invalid synthetic bundle');};
const MAX=16*1024*1024;
function canonical(v,depth=0){
 if(depth>16)fail();
 if(typeof v==='string'||v===null||typeof v==='boolean'||Number.isSafeInteger(v))return JSON.stringify(v);
 if(Array.isArray(v))return '['+v.map(x=>canonical(x,depth+1)).join(',')+']';
 if(typeof v!=='object')fail();
 return '{'+Object.keys(v).sort().map(k=>{if(['__proto__','constructor','prototype'].includes(k))fail();return JSON.stringify(k)+':'+canonical(v[k],depth+1);}).join(',')+'}';
}
function parse(s){
 if(typeof s!=='string'||Buffer.byteLength(s)>MAX)fail();
 let depth=0,quoted=false,escaped=false;
 for(const ch of s){if(quoted){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quoted=false;}else if(ch==='"')quoted=true;else if(ch==='{'||ch==='['){if(++depth>17)fail();}else if(ch==='}'||ch===']'){if(--depth<0)fail();}}
 if(depth||quoted)fail();
 const v=JSON.parse(s);
 // Exact canonical equality rejects duplicate keys (including escaped aliases).
 if(canonical(v)!==s)fail();
 return v;
}
export function exportSyntheticBundle(snapshot,expected){
 const text=verifySnapshot(snapshot,expected);
 const s=parse(text),b=s.manifest.binding;
 return parseExport({
  version:1,
  scope:'synthetic-review-only',
  revision:b.revision,
  generation:b.generation,
  digest:s.digest,
  snapshot:text,
  graph:s.artifacts.graph,
  index:s.artifacts.index,
  lessons:s.artifacts.lessons,
  projection:s.artifacts.projection,
  authenticatedApproval:false,
  publicationAuthorized:false,
  transferAuthorized:false,
  published:false
 });
}
export function importSyntheticBundle(text,expected){
 const b=parse(text);
 if(!b||typeof b!=='object'||Array.isArray(b))fail();
 const keys=['version','scope','revision','generation','digest','snapshot','graph','index','lessons','projection','authenticatedApproval','publicationAuthorized','transferAuthorized','published'];
 if(Object.keys(b).length!==keys.length||keys.some(k=>!Object.hasOwn(b,k)))fail();
 if(b.version!==1||b.scope!=='synthetic-review-only'||b.authenticatedApproval!==false||b.publicationAuthorized!==false||b.transferAuthorized!==false||b.published!==false)fail();
 const s=parse(verifySnapshot(b.snapshot,expected));
 if(b.revision!==s.manifest.binding.revision||b.generation!==s.manifest.binding.generation||b.digest!==s.digest)fail();
 for(const k of ['graph','index','lessons','projection'])if(b[k]!==s.artifacts[k])fail();
 return canonical(b);
}

function parseExport(v){const text=canonical(v);parse(text);return text;}
// Pure batch validation; no persistence, private handover, or authority.
// Each successor must bind the preceding verified snapshot digest and generation.
export function importSyntheticBatch(entriesText, predecessorText, predecessorExpected){
 const entries=parse(entriesText);
 if(!Array.isArray(entries)||entries.length<1||entries.length>16)fail();
 let previous=JSON.parse(importSyntheticBundle(predecessorText,predecessorExpected));
 const result=[];const revisions=new Set([previous.revision]);
 for(const entry of entries){
  if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).sort().join(',')!=='bundle,expected')fail();
  const text=importSyntheticBundle(entry.bundle,entry.expected),next=JSON.parse(text);
  const binding=JSON.parse(next.snapshot).manifest.binding;
  if(binding.baseDigest!==previous.digest||next.generation!==previous.generation+1||revisions.has(next.revision))fail();
  revisions.add(next.revision);result.push(text);previous=next;
 }
 return Object.freeze(result);
}
