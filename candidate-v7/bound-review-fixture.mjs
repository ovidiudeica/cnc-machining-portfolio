import {createHash} from 'node:crypto';
import {buildSnapshot} from './tools/unified-snapshot.mjs';
import {syntheticPackage} from './assets/v7-training/synthetic-review-view.mjs';
const canonical=v=>v===null||typeof v!=='object'?JSON.stringify(v):Array.isArray(v)?'['+v.map(canonical).join(',')+']':'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canonical(v[k])).join(',')+'}';
export function boundFixture(){const raw=JSON.stringify(syntheticPackage()),b={sourceCommit:'a'.repeat(40),baseDigest:'b'.repeat(64),policy:'ADR-V7-001/DC-1',revision:'synthetic-renderer-v1',generation:1},token='synthetic-'+createHash('sha256').update(raw).digest('hex');const expected=canonical(b),snapshot=buildSnapshot(expected,canonical(Object.fromEntries(['graph','index','lessons','projection'].map(kind=>[kind,canonical({version:1,kind,binding:b,data:[token]})]))));return {raw,expected,snapshot};}
