import {rehearse} from './rehearse-release.mjs';
export async function verifyReview(bundle,review,sourceCommit){
 if(!/^[a-f0-9]{40}$/.test(sourceCommit)||!review||Object.keys(review).sort().join(',')!=='contentReviewed,digest,privacyReviewed,qaPassed,sourceCommit,version'||review.version!==1||review.sourceCommit!==sourceCommit||review.digest!==bundle?.plan?.digest||![review.contentReviewed,review.privacyReviewed,review.qaPassed].every(x=>x===true))throw Error('Review evidence mismatch');
 const report=await rehearse(bundle);
 return {...report,sourceCommit,reviewEvidenceMatched:true,authenticatedApproval:false,published:false};
}
