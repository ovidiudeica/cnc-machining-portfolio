import {validateRecords} from './records.mjs';
import {retentionSummary} from './retention.mjs';
import {competencyEvidence} from './competency.mjs';
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{fatal:true}),max=5*1024*1024,aad=enc.encode('CNC private learning bundle v5');
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join(',')===k;
// Snapshot JSON data before semantic validation; never evaluate accessors.
function snapshot(value){
 let nodes=0,chars=0;
 function copy(x,d){
  if(++nodes>150000||d>64)throw Error('Invalid JSON limits');
  if(x===null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return x;
  if(typeof x==='string'){chars+=x.length;if(chars>max)throw Error('Size limit');return x;}
  if(!x||typeof x!=='object')throw Error('Invalid JSON');
  const a=Array.isArray(x),keys=Reflect.ownKeys(x);
  if(Object.getPrototypeOf(x)!==(a?Array.prototype:Object.prototype)||a&&(x.length>150000||keys.length!==x.length+1))throw Error('Invalid JSON');
  const out=a?[]:{};
  for(const k of a?Array.from({length:x.length},(_,i)=>String(i)):keys){
   if(typeof k!=='string'||['__proto__','constructor','prototype'].includes(k)||k.includes(','))throw Error('Unsafe key');
   chars+=k.length;if(chars>max)throw Error('Size limit');
   const desc=Object.getOwnPropertyDescriptor(x,k);
   if(!desc||!desc.enumerable||!Object.hasOwn(desc,'value'))throw Error('Invalid JSON descriptor');
   out[k]=copy(desc.value,d+1);
  }
  return out;
 }
 const out=copy(value,0);
 if(enc.encode(JSON.stringify(out)).length>max)throw Error('Size limit');
 return out;
}
export function validatePrivateBundle(b){b=snapshot(b);if(!exact(b,'evidence,records,reviews,skills,version')||b.version!==5)throw Error('Invalid bundle');const m=validateRecords(b.records);retentionSummary(m,b.reviews,'9999-12-31T23:59:59.999Z');competencyEvidence(m,b.skills,b.evidence);return structuredClone(b);}
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,'0')).join('');
function bytes(s,n){if(typeof s!=='string'||s.length!==n*2||!/^[0-9a-f]+$/.test(s))throw Error('Invalid encoding');return Uint8Array.from(s.match(/../g),x=>parseInt(x,16));}
async function key(p,s){if(typeof p!=='string'||p.length<12||p.length>1024)throw Error('Invalid passphrase');const k=await crypto.subtle.importKey('raw',enc.encode(p),'PBKDF2',false,['deriveKey']);return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);}
export async function sealPrivateBundle(bundle,p){const raw=enc.encode(JSON.stringify(validatePrivateBundle(bundle)));if(raw.length>max)throw Error('Size limit');const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad},await key(p,salt),raw);return JSON.stringify({version:5,salt:hex(salt),iv:hex(iv),ciphertext:hex(new Uint8Array(ct))});}
export async function openPrivateBundle(raw,p){if(typeof raw!=='string'||raw.length>2*max+1024)throw Error('Size limit');const e=JSON.parse(raw);if(!exact(e,'ciphertext,iv,salt,version')||e.version!==5||typeof e.ciphertext!=='string'||e.ciphertext.length<32||e.ciphertext.length%2||e.ciphertext.length>2*(max+16))throw Error('Invalid envelope');const salt=bytes(e.salt,16),iv=bytes(e.iv,12),ct=bytes(e.ciphertext,e.ciphertext.length/2);return validatePrivateBundle(JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv,additionalData:aad},await key(p,salt),ct))));}
export function privateSession(){let generation=0,bundle=null;return {async unlock(raw,p){const g=++generation;bundle=null;const b=await openPrivateBundle(raw,p);if(g!==generation)return false;bundle=b;return true;},lock(){generation++;bundle=null;},snapshot(){return bundle?structuredClone(bundle):null;}};}
