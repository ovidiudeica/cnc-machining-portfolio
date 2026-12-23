import {backup,recover} from './migration-vault.mjs';
const MAX_BACKUP_BYTES=5*1024*1024;
function backupError(code){return Error(code)}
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

function checked(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>MAX_BACKUP_BYTES)throw Error('size');
 const b=JSON.parse(raw);validateBackup(b);
 if(Object.keys(b).sort().join(',')!=='createdAt,format,records,schema'||typeof b.createdAt!=='string'||!Number.isFinite(Date.parse(b.createdAt)))throw Error('format');
 return b;
}
// Store original export text in an encrypted private root; never interpret its URLs or restore to storage.
export async function archiveBrowserExport(raw,password){
 checked(raw);
 const result=await backup({trainingPhase:{kind:'legacy-browser-schema1',raw}},password);
 return result.encrypted;
}
export async function recoverBrowserExport(encrypted,password){
 const source=await recover(encrypted,password);
 if(Object.keys(source).join(',')!=='trainingPhase'||source.trainingPhase?.kind!=='legacy-browser-schema1'||Object.keys(source.trainingPhase).sort().join(',')!=='kind,raw')throw Error('wrong archive type');
 const raw=source.trainingPhase.raw;checked(raw);return raw;
}
