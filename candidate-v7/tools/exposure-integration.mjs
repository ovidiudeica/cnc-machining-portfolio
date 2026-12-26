import {createHash} from 'node:crypto';
import {assessDestination,POLICY_VERSION} from '../assets/data/classification.mjs';
import {prepareClassifiedReview} from '../assets/publication/classified-review.mjs';
import {prepareReviewIdentity} from '../assets/publication/review-identity.mjs';
import {inspectProviderClaim} from './provider-authority.mjs';
const deny=reason=>Object.freeze({reason,authenticatedApproval:false,publicationAuthorized:false,transferAuthorized:false,published:false});
const hash=b=>createHash('sha256').update(b).digest('hex');
const copy=b=>{if(!Buffer.isBuffer(b)||!b.length||b.length>5*1024*1024)throw Error();return Buffer.from(b)};
// Trusted local parsed JSON only. No writer, no atomic replay store.
export async function inspectIntegratedExposure({request,options,bytes,identity,expected,claim,state}){try{
 const raw=copy(bytes),wire=copy(identity);
 const q=structuredClone(request),opts=structuredClone(options),e=structuredClone(expected),c=structuredClone(claim),s=structuredClone(state);
 const {plan,payload}=await prepareClassifiedReview(q,opts);
 if(!['repository','website'].includes(plan.destination)||plan.policyVersion!==POLICY_VERSION||plan.categories.some(category=>{const a=assessDestination(category,plan.destination);return !a.allowed||['D06','D07'].includes(a.classification)}))return deny('classification-rejected');
 if(!raw.equals(Buffer.from(JSON.stringify(payload))))return deny('payload-bytes-mismatch');
 const p=await prepareReviewIdentity(wire,raw);
 if(p.purpose!=='pre-exposure-review'||p.sourceCommit!==plan.sourceCommit||p.revision!==plan.revision||p.destination!==plan.destination||p.policyVersion!==plan.policyVersion||p.candidateDigest!==hash(raw))return deny('identity-mismatch');
 const digest=hash(Buffer.from(JSON.stringify(['v7-exposure-integration-v1',plan.digest,p.digest,s.revision])));
 if(e.digest!==digest||e.repositoryId!==p.repositoryId||e.head!==p.sourceCommit||e.policy!==p.policyVersion||e.destination!==p.destination||e.purpose!==p.purpose||!Number.isSafeInteger(s.revision)||s.revision<0)return deny('provider-binding-mismatch');
 return deny(inspectProviderClaim(e,c,s).reason);
 }catch{return deny('invalid-or-unavailable-evidence')}}
