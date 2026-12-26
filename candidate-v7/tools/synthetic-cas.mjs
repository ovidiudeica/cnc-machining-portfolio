import {importSyntheticBundle,importSyntheticBatch} from './synthetic-bundle.mjs';
// Single-process synthetic harness. No durable storage or publication authority.
export function createSyntheticCAS(initial,expected){
 const first=importSyntheticBundle(initial,expected);
 const token=b=>{const {generation,digest,revision}=JSON.parse(b);return Object.freeze({generation,digest,revision});};
 let state=Object.freeze({active:first,expected,token:token(first)});
 const tickets=new WeakMap();
 const faults=new Set(['none','interrupt','corrupt','cleanup']);
 const snapshot=()=>state;
 function prepare(bundle,binding,base){
  if(base!==state.token)throw Error('Stale token');
  const [active]=importSyntheticBatch(JSON.stringify([{bundle,expected:binding}]),state.active,state.expected);
  const ticket=Object.freeze({});
  tickets.set(ticket,{base,next:Object.freeze({active,expected:binding,token:token(active)})});
  return ticket;
 }
 function activate(ticket,fault='none'){
  if(!faults.has(fault))throw Error('Unknown fault');
  const entry=tickets.get(ticket);tickets.delete(ticket);
  if(!entry||entry.base!==state.token)throw Error('Stale ticket');
  if(fault==='interrupt')throw Error('Interrupted staging');
  const staged=fault==='corrupt'?entry.next.active.slice(0,-1):entry.next.active;
  importSyntheticBundle(staged,entry.next.expected);
  if(fault==='cleanup')throw Error('Synthetic cleanup failure before swap');
  state=entry.next;
  return state;
 }
 return Object.freeze({snapshot,prepare,activate});
}
