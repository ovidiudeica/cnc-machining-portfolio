import {boundSyntheticProjection} from './synthetic-review-view.mjs';
import {createSyntheticIndex} from '../v7-search/synthetic-index.mjs';
import {createSyntheticGraph} from '../v7-search/synthetic-graph.mjs';
// Isolated synthetic integration; no normal route, persistence or publication authority.
export async function createUnifiedReview(snapshot,expected,raw,classification='D01'){
 const [en,ro,index,graph]=await Promise.all([
  boundSyntheticProjection(snapshot,expected,raw,classification,'en'),
  boundSyntheticProjection(snapshot,expected,raw,classification,'ro'),
  createSyntheticIndex(snapshot,expected,raw,classification),
  createSyntheticGraph(snapshot,expected,raw,classification)
 ]);
 const manifest=JSON.parse(snapshot).manifest;
 for(const v of [ro,index,graph])if(v.digest!==en.digest||v.revision!==en.revision)throw Error('Mixed unified review');
 const flags=['authenticatedApproval','publicationAuthorized','transferAuthorized','published'];
 for(const v of [en,ro,manifest])if(flags.some(k=>v[k]!==false))throw Error('Authority denied');
 return Object.freeze({digest:en.digest,revision:en.revision,files:()=>structuredClone(manifest.files),lesson(lang){if(!['en','ro'].includes(lang))throw Error('Unsupported language');return structuredClone(lang==='en'?en:ro);},index,graph});
}
