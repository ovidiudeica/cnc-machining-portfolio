// Offline structural boundary only. No trusted provider adapter is installed.
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(x);
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype&&Reflect.ownKeys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k)&&Object.getOwnPropertyDescriptor(x,k).get===undefined&&Object.getOwnPropertyDescriptor(x,k).set===undefined);
const binding=['issuer','audience','repositoryId','purpose','digest','head','policy','destination','authorId'];
const claimKeys=[...binding,'actorId','role','approvalId','issuedAt','expiresAt','revoked','revision'];
const result=reason=>Object.freeze({reason,providerIdentity:'unavailable',providerVerified:false,identityAuthenticated:false,reviewerAuthorized:false,independentReviewVerified:false,authenticatedApproval:false,publicationAuthorized:false,published:false});
export function inspectProviderClaim(expected,claim,state){
 try{
 if(!exact(expected,binding)||!exact(claim,claimKeys)||!exact(state,['now','revision','usedApprovalIds']))return result('invalid-structure');
 for(const k of binding){const valid=k==='digest'?digest:k==='head'?sha:token;if(!valid(expected[k])||claim[k]!==expected[k])return result('binding-mismatch');}
 if(!token(claim.actorId)||!token(claim.approvalId)||claim.role!=='independent-reviewer'||claim.actorId===expected.authorId)return result('identity-or-role-rejected');
 if(!Number.isSafeInteger(state.now)||state.now<0||!Number.isSafeInteger(claim.issuedAt)||!Number.isSafeInteger(claim.expiresAt)||claim.issuedAt<0||claim.issuedAt>state.now||claim.expiresAt<=state.now||claim.expiresAt-claim.issuedAt>300000||claim.revoked!==false)return result('freshness-rejected');
 if(!Number.isSafeInteger(state.revision)||state.revision<0||claim.revision!==state.revision||!Array.isArray(state.usedApprovalIds)||state.usedApprovalIds.length>1000||!state.usedApprovalIds.every(token)||state.usedApprovalIds.includes(claim.approvalId))return result('replay-or-revision-rejected');
 return result('provider-unavailable');
 }catch{return result('invalid-structure');}
}
