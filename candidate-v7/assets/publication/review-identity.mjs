// Isolated review identity companion. Structural evidence is not authentication.
const fail=()=>{throw Error('Review identity rejected')};
const exact=(x,k)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===k.length&&k.every(v=>Object.hasOwn(x,v));
const sha=x=>typeof x==='string'&&/^[a-f0-9]{40}$/.test(x);
const hex=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,120}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const enc=new TextEncoder();
const decode=new TextDecoder('utf-8',{fatal:true});
const canonical=x=>Array.isArray(x)?'['+x.map(canonical).join(',')+']':x&&typeof x==='object'?'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}':JSON.stringify(x);
async function hash(bytes){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')}
function bytes(x,max){if(!(x instanceof Uint8Array)||x.byteLength<1||x.byteLength>max)fail();return new Uint8Array(x)}
// Canonical wire format intentionally rejects whitespace, duplicate keys, alternate
// escapes and noncanonical order. Only flat, exact schema is supported.
function parse(raw,keys){
 const original=bytes(raw,16384),s=decode.decode(original),x=JSON.parse(s);
 const rebuilt=enc.encode(s);if(rebuilt.length!==original.length||rebuilt.some((v,i)=>v!==original[i]))fail();
 if(!exact(x,keys)||Object.values(x).some(v=>v!==null&&typeof v!=='string'&&typeof v!=='number')||canonical(x)!==s)fail();
 return x;
}
const keys=['version','repositoryId','sourceCommit','sourceTree','candidateDigest','policyVersion','revision','destination','purpose','candidateCommit','prHead'];
const observedKeys=['version','repositoryId','sourceCommit','sourceTree','candidateCommit','prHead'];
function validate(q){
 if(q.version!==1||!id(q.repositoryId)||!sha(q.sourceCommit)||!sha(q.sourceTree)||!hex(q.candidateDigest)||!(id(q.policyVersion)||q.policyVersion==='ADR-V7-001/DC-1')||!id(q.revision)||!['repository','website'].includes(q.destination)||!['pre-exposure-review','release-review'].includes(q.purpose))fail();
 if(q.purpose==='pre-exposure-review'?(q.candidateCommit!==null||q.prHead!==null):(!sha(q.candidateCommit)||!sha(q.prHead)||q.candidateCommit!==q.prHead))fail();
}
export async function prepareReviewIdentity(raw,candidate){
 try{const q=parse(raw,keys);validate(q);if(await hash(bytes(candidate,5*1024*1024))!==q.candidateDigest)fail();
 return {...q,digest:await hash(enc.encode('cnc-v7/review-identity/v1\0'+canonical(q))),authenticatedApproval:false,publicationAuthorized:false,published:false};
 }catch{fail()}
}
// Observations are supplied separately, not trusted merely because they match.
// No provider/checkout reader exists here. Never assert independent verification.
export async function compareReviewObservation(raw,candidate,observation){
 try{const p=await prepareReviewIdentity(raw,candidate),o=parse(observation,observedKeys);
 if(o.version!==1||observedKeys.some(k=>o[k]!==p[k]))fail();
 return {digest:p.digest,structuralMatch:true,checkoutVerified:false,providerVerified:false,status:'independent-evidence-unavailable',authenticatedApproval:false,publicationAuthorized:false,published:false};
 }catch{fail()}
}
