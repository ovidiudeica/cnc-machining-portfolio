import {recover} from './migration-vault.mjs';
import {emptyRecords} from '../../candidate-v7/assets/private/records.mjs';
import {sealPrivateBundle,openPrivateBundle} from '../../candidate-v7/assets/private/private-records.mjs';
// Separate encrypted files: never coerce legacy evidence into mastery records.
export async function prepareCompatibility(archive,archivePassword,operationalPassword,curriculumRevision){
 await recover(archive,archivePassword);
 const operational=await sealPrivateBundle({version:5,records:emptyRecords(curriculumRevision),reviews:[],skills:[],evidence:[]},operationalPassword);
 await openPrivateBundle(operational,operationalPassword);
 return {archive,operational,legacyVerification:'unverified',migrationComplete:false};
}
export async function verifyCompatibility(pair,archivePassword,operationalPassword){
 if(!pair||pair.legacyVerification!=='unverified'||pair.migrationComplete!==false)throw Error('Invalid compatibility pair');
 const legacy=await recover(pair.archive,archivePassword);
 const operational=await openPrivateBundle(pair.operational,operationalPassword);
 return {legacy,operational};
}
