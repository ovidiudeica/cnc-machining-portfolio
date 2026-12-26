import {createHash} from 'node:crypto';
// Synthetic review contract only. Canonical UTF-8 JSON text, no filesystem or authority.
const names=['graph','index','lessons','projection'];
const hash=s=>createHash('sha256').update(s,'utf8').digest('hex');
const fail=()=>{throw Error('Invalid synthetic snapshot');};
// Reject unpaired UTF-16 surrogates before UTF-8 hashing.
const scalar=s=>{for(let i=0;i<s.length;i++){const n=s.charCodeAt(i);if(n>=0xd800&&n<=0xdbff){const k=s.charCodeAt(++i);if(!(k>=0xdc00&&k<=0xdfff))fail();}else if(n>=0xdc00&&n<=0xdfff)fail();}return s;};
const hex=(s,n)=>typeof s==='string'&&s.length===n&&/^[a-f0-9]+$/.test(s);
function canonical(v,depth=0){
 if(depth>16)fail();
 if(typeof v==='string')return JSON.stringify(scalar(v));
 if(v===null||typeof v==='boolean'||Number.isSafeInteger(v))return JSON.stringify(v);
 if(Array.isArray(v))return '['+v.map(x=>canonical(x,depth+1)).join(',')+']';
 if(typeof v!=='object')fail();
 return '{'+Object.keys(v).sort().map(k=>{if(['__proto__','constructor','prototype'].includes(k))fail();return JSON.stringify(scalar(k))+':'+canonical(v[k],depth+1);}).join(',')+'}';
}
function parse(s,max=1048576){
 if(typeof s!=='string'||Buffer.byteLength(s)>max)fail();
 // Bound nesting before parsing, ignoring delimiters inside JSON strings.
 let depth=0,quoted=false,escaped=false;
 for(const ch of s){if(quoted){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quoted=false;}else if(ch==='"')quoted=true;else if(ch==='{'||ch==='['){if(++depth>17)fail();}else if(ch==='}'||ch===']'){if(--depth<0)fail();}}
 const v=JSON.parse(s);if(canonical(v)!==s)fail();return v;
}
function keys(v,k){if(!v||Array.isArray(v)||typeof v!=='object'||Object.keys(v).length!==k.length||!k.every(x=>Object.hasOwn(v,x)))fail();}
function binding(b){
 keys(b,['sourceCommit','baseDigest','policy','revision','generation']);
 if(!hex(b.sourceCommit,40)||!hex(b.baseDigest,64)||b.policy!=='ADR-V7-001/DC-1'||typeof b.revision!=='string'||!/^synthetic-[a-z0-9-]{1,64}$/.test(b.revision)||!Number.isSafeInteger(b.generation)||b.generation<1)fail();
}
function artifact(s,b,name){
 const a=parse(s);keys(a,['version','kind','binding','data']);
 if(a.version!==1||a.kind!==name||canonical(a.binding)!==canonical(b))fail();
 // Payload schema and classification are deliberately deferred; only fictional empty arrays or synthetic tokens.
 if(!Array.isArray(a.data)||a.data.length>1000||a.data.some(x=>typeof x!=='string'||!/^synthetic-[a-z0-9-]{1,64}$/.test(x)))fail();
 return {bytes:Buffer.byteLength(s),sha256:hash(s)};
}
const digest=m=>hash('cnc-v7-synthetic-snapshot-v1\0'+canonical(m));
export function buildSnapshot(bindingText,artifactsText){
 const b=parse(bindingText,4096);binding(b);
 const a=parse(artifactsText,4194304);keys(a,names);
 const files=Object.fromEntries(names.map(n=>[n,artifact(a[n],b,n)]));
 const manifest={version:1,scope:'synthetic-review-only',binding:b,files,authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false};
 return canonical({manifest,digest:digest(manifest),artifacts:a});
}
export function verifySnapshot(snapshotText,expectedBindingText){
 const s=parse(snapshotText,8388608);keys(s,['manifest','digest','artifacts']);
 const rebuilt=buildSnapshot(expectedBindingText,canonical(s.artifacts));
 if(rebuilt!==snapshotText)fail();
 // Immutable serialized value; callers parse independent copies.
 // A matching digest is not provenance: an independent trusted authority is required.
 return rebuilt;
}
