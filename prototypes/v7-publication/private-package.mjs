import {validatePrivateBundle,sealPrivateBundle,openPrivateBundle} from '../v7-mastery/private-records.mjs';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const exact=(x,k)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).sort().join(',')===k;
export function validatePrivatePackage(p){if(!exact(p,'bundle,kind,schemaVersion')||p.schemaVersion!==1||p.kind!=='private-learning')throw Error('Invalid private package');const bundle=validatePrivateBundle(p.bundle);if(!id(bundle.records.curriculumRevision))throw Error('Invalid revision');return {schemaVersion:1,kind:'private-learning',bundle};}
export function createPrivatePackage(bundle){return validatePrivatePackage({schemaVersion:1,kind:'private-learning',bundle});}
export async function exportPrivatePackage(p,password){const v=validatePrivatePackage(p);return sealPrivateBundle(v.bundle,password);}
export async function importPrivatePackage(encrypted,password,expectedRevision){if(!id(expectedRevision))throw Error('Expected curriculum revision required');const b=await openPrivateBundle(encrypted,password);if(b.records.curriculumRevision!==expectedRevision)throw Error('Curriculum revision mismatch');return createPrivatePackage(b);}
