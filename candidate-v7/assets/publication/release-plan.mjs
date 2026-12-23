import {validateHistory} from './versions.mjs';
import {validateContent} from './content-validation.mjs';
import {validatePrivacy} from './privacy-validation.mjs';
import {assessDestination} from '../data/classification.mjs';
import {copyReviewJson} from '../data/public-learning-records.mjs';
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
export async function prepareRelease(history,{targets={},privateMarkers=[]}={}){if(!assessDestination('lessons','website').allowed)throw Error('Destination denied');const candidate=copyReviewJson(history);const {heads}=validateHistory(candidate);if(!heads.size)throw Error('Empty release');for(const p of candidate){if(!validateContent(p,targets).readyForReview||!validatePrivacy(p,{privateMarkers}).clearForReview)throw Error('Review gate failed');}const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(canonical(candidate)))),b=>b.toString(16).padStart(2,'0')).join('');return {version:1,digest,revisions:[...heads.values()].map(p=>({lessonId:p.lessonId,revision:p.revision})),status:'review-required',published:false};}
export async function verifyReleasePlan(history,plan,options){const expected=await prepareRelease(history,options);return canonical(expected)===canonical(plan);}
