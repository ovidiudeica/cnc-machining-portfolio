// Offline structural boundary only. No trusted provider adapter is installed.
const token=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/.test(x);
const digest=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const snapshot=(x,keys)=>{
 if(x===null||typeof x!=='object'||Object.getPrototypeOf(x)!==Object.prototype||Reflect.ownKeys(x).length!==keys.length)throw Error('structure');
 const out=Object.create(null);
 for(const k of keys){const d=Object.getOwnPropertyDescriptor(x,k);if(!d||!d.enumerable||!Object.hasOwn(d,'value'))throw Error('structure');out[k]=d.value;}
 return Object.freeze(out);
};
const replayIds=x=>{
 if(!Array.isArray(x)||Object.getPrototypeOf(x)!==Array.prototype)throw Error('replay');
 const n=Object.getOwnPropertyDescriptor(x,'length').value;
 if(!Number.isSafeInteger(n)||n<0||n>1000||Reflect.ownKeys(x).length!==n+1)throw Error('replay');
 const ids=new Set();
 for(let i=0;i<n;i++){const d=Object.getOwnPropertyDescriptor(x,String(i));if(!d||!d.enumerable||!Object.hasOwn(d,'value')||!token(d.value)||ids.has(d.value))throw Error('replay');ids.add(d.value);}
 return ids;
};
const binding=['issuer','audience','repositoryId','purpose','digest','head','policy','destination','authorId'];
const claimKeys=[...binding,'actorId','role','approvalId','issuedAt','expiresAt','revoked','revision'];
const result=reason=>Object.freeze({reason,providerIdentity:'unavailable',providerVerified:false,identityAuthenticated:false,reviewerAuthorized:false,independentReviewVerified:false,authenticatedApproval:false,publicationAuthorized:false,published:false});
export function inspectProviderClaim(expected,claim,state){
 try{
 expected=snapshot(expected,binding);claim=snapshot(claim,claimKeys);state=snapshot(state,['now','revision','usedApprovalIds']);
 for(const k of binding){const valid=k==='digest'?digest:k==='head'?sha:k==='policy'?(v=>token(v)||v==='ADR-V7-001/DC-1'):token;if(!valid(expected[k])||claim[k]!==expected[k])return result('binding-mismatch');}
 if(!token(claim.actorId)||!token(claim.approvalId)||claim.role!=='independent-reviewer'||claim.actorId===expected.authorId)return result('identity-or-role-rejected');
 if(!Number.isSafeInteger(state.now)||state.now<0||!Number.isSafeInteger(claim.issuedAt)||!Number.isSafeInteger(claim.expiresAt)||claim.issuedAt<0||claim.issuedAt>state.now||claim.expiresAt<=state.now||claim.expiresAt-claim.issuedAt>300000||claim.revoked!==false)return result('freshness-rejected');
 if(!Number.isSafeInteger(state.revision)||state.revision<0||claim.revision!==state.revision)return result('replay-or-revision-rejected');
 try{if(replayIds(state.usedApprovalIds).has(claim.approvalId))return result('replay-or-revision-rejected');}catch{return result('replay-or-revision-rejected');}
 return result('provider-unavailable');
 }catch{return result('invalid-structure');}
}
