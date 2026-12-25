// Synthetic definition-only input contract. No filesystem access or legacy parser.
import {copyReviewJson} from '../../candidate-v7/assets/data/public-learning-records.mjs';
export function extractDefinitions(input){
 const rows=copyReviewJson(input),fail=()=>{throw Error('Invalid definition-only input');};
 if(!Array.isArray(rows)||rows.length!==22)fail();const seen=new Set();
 const definitions=rows.map(r=>{if(!r||Object.keys(r).sort().join(',')!=='id,title'||typeof r.id!=='string'||!/^[A-Za-z0-9_-]{1,120}$/.test(r.id)||seen.has(r.id)||!r.title||Object.keys(r.title).sort().join(',')!=='en,ro'||!['en','ro'].every(k=>typeof r.title[k]==='string'&&r.title[k].trim()&&r.title[k].length<=240))fail();seen.add(r.id);return {id:r.id,title:r.title,mappingStatus:'unresolved'};});
 return {schemaVersion:1,definitions,manualReviewRequired:true,publicationAuthorized:false,officialMastery:false};
}
