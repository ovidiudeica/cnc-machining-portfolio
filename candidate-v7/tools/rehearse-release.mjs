import {readFile} from 'node:fs/promises';
import {buildIndex,validateIndex} from '../assets/v7-search/index.mjs';
import catalog from '../assets/v7-training/catalog.mjs';
import {verifyReleasePlan} from '../assets/publication/release-plan.mjs';
import {integratedRelease} from '../assets/publication/integrated-release.mjs';
const read=async p=>JSON.parse(await readFile(new URL(p,import.meta.url),'utf8'));
export async function loadReleaseBase(){
 const contents=Object.fromEntries(await Promise.all(catalog.modules.map(async m=>[m.id,await read('../assets/v7-training/content/'+m.id+'.json')])));
 const [glossary,programs,revision,plans,planGaps]=await Promise.all(['../assets/v7-library/glossary.json','../assets/v7-library/programs.json','../assets/v7-training/revision.json','../assets/v7-training/plans.json','../assets/v7-training/plan-metadata-gaps.json'].map(read));
 const index=buildIndex({contents,glossary,programs,revision,plans,planGaps});validateIndex(index);
 const targets={};for(const n of index)(targets[n.type]??=[]).push(n.key.slice(n.type.length+1));
 return {index,revision,programs,targets};
}
export async function rehearse(input){
 const {index,revision,programs,targets}=await loadReleaseBase();
 if(!input||Object.keys(input).sort().join(',')!=='history,plan'||!await verifyReleasePlan(input.history,input.plan,{targets}))throw Error('Invalid review bundle');
 const release=integratedRelease({index,revision,programs});
 // Synthetic rehearsal gates only; no durable approval or write.
 const active=release.activate(input.history,{expectedGeneration:0,contentReviewed:true,privacyReviewed:true,qaPassed:true,releaseApproved:true,targets});
 const restored=release.rollback({expectedGeneration:1,approved:true});
 if(restored.release.active.length||restored.knowledge.activeRevisions.length||JSON.stringify(restored.knowledge.index)!==JSON.stringify(index))throw Error('Rollback mismatch');
 return {status:'rehearsal-passed',digest:input.plan.digest,activeRevisions:active.knowledge.activeRevisions.length,rollbackVerified:true,published:false};
}
