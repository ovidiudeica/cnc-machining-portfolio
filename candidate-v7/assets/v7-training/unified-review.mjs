import {boundSyntheticProjection,syntheticPackage,syntheticGraphPackage} from './synthetic-review-view.mjs';
import {createSyntheticIndex} from '../v7-search/synthetic-index.mjs';
import {createSyntheticGraph} from '../v7-search/synthetic-graph.mjs';
// Isolated synthetic integration; no normal route, persistence or publication authority.
export async function createUnifiedReview(snapshot,expected,raw,classification='D01',restoredSourceRevision=null){
 const sourceRevision=restoredSourceRevision??JSON.parse(expected).revision;
 if(raw!==JSON.stringify(syntheticPackage())&&raw!==syntheticGraphPackage(undefined,sourceRevision))throw Error('Only fixed synthetic review fixtures supported');
 const [en,ro,index,graph]=await Promise.all([
  boundSyntheticProjection(snapshot,expected,raw,classification,'en','practice',restoredSourceRevision),
  boundSyntheticProjection(snapshot,expected,raw,classification,'ro','practice',restoredSourceRevision),
  createSyntheticIndex(snapshot,expected,raw,classification,restoredSourceRevision),
  createSyntheticGraph(snapshot,expected,raw,classification,restoredSourceRevision)
 ]);
 const manifest=JSON.parse(snapshot).manifest;
 for(const v of [ro,index,graph])if(v.digest!==en.digest||v.revision!==en.revision)throw Error('Mixed unified review');
 const flags=['authenticatedApproval','publicationAuthorized','transferAuthorized','published'];
 for(const v of [en,ro,manifest])if(flags.some(k=>v[k]!==false))throw Error('Authority denied');
 return Object.freeze({digest:en.digest,revision:en.revision,files:()=>structuredClone(manifest.files),lesson(lang){if(!['en','ro'].includes(lang))throw Error('Unsupported language');return structuredClone(lang==='en'?en:ro);},index,graph});
}
