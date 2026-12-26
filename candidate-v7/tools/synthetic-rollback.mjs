import {createSyntheticCAS} from './synthetic-cas.mjs';
import {importSyntheticBundle,exportSyntheticBundle} from './synthetic-bundle.mjs';
import {buildSnapshot} from './unified-snapshot.mjs';
const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
// In-memory synthetic policy registry, not authenticated authority.
export function createSyntheticRollback(initial,expected,maxSnapshots=64){
 if(!Number.isSafeInteger(maxSnapshots)||maxSnapshots<1||maxSnapshots>64)throw Error('Invalid registry capacity');
 const cas=createSyntheticCAS(initial,expected),known=new Map(),revisions=new Set();
 function remember(s){known.set(s.token.digest,s);revisions.add(s.token.revision);}
 remember(cas.snapshot());
 const revoked=new Set(),eligible=new Set();
 function activate(bundle,binding,base,fault='none'){
  if(known.size>=maxSnapshots)throw Error('Registry capacity reached');
  const revision=JSON.parse(importSyntheticBundle(bundle,binding)).revision;
  if(revisions.has(revision))throw Error('Known revision');
  const s=cas.activate(cas.prepare(bundle,binding,base),fault);remember(s);return s;
 }
 function setEligibility(digest,value){
  if(!known.has(digest)||typeof value!=='boolean'||revoked.has(digest))throw Error('Invalid eligibility');
  if(value)eligible.add(digest);else eligible.delete(digest);
 }
 function revoke(digest){if(!known.has(digest))throw Error('Unknown snapshot');revoked.add(digest);eligible.delete(digest);}
 function rollback(digest,revision,base,fault='none'){
  const current=cas.snapshot(),old=known.get(digest);
  if(base!==current.token||!old||old===current||revoked.has(digest)||!eligible.has(digest))throw Error('Rollback denied');
  const prior=JSON.parse(JSON.parse(importSyntheticBundle(old.active,old.expected)).snapshot);
  const now=JSON.parse(current.expected);
  if(prior.manifest.binding.policy!==now.policy)throw Error('Policy mismatch');
  const binding={...now,revision,generation:now.generation+1,baseDigest:current.token.digest};
  const expected=canonical(binding);
  const artifacts=canonical(Object.fromEntries(Object.entries(prior.artifacts).map(([k,v])=>[k,canonical({...JSON.parse(v),binding})])));
  const bundle=exportSyntheticBundle(buildSnapshot(expected,artifacts),expected);
  return activate(bundle,expected,base,fault);
 }
 return Object.freeze({snapshot:cas.snapshot,activate,setEligibility,revoke,rollback});
}
