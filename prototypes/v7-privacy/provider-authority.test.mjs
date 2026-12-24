import test from 'node:test';
import assert from 'node:assert/strict';
import {inspectProviderClaim} from '../../candidate-v7/tools/provider-authority.mjs';
const e={issuer:'fixture',audience:'cnc',repositoryId:'repo-1',purpose:'review',digest:'a'.repeat(64),head:'b'.repeat(40),policy:'p1',destination:'preview',authorId:'actor-1'};
const c={...e,actorId:'actor-2',role:'independent-reviewer',approvalId:'approval-1',issuedAt:100,expiresAt:200,revoked:false,revision:1};
const s={now:150,revision:1,usedApprovalIds:[]};
function deny(reason,claim=c,state=s,expected=e){const r=inspectProviderClaim(expected,claim,state);assert.equal(r.reason,reason);for(const k of Object.keys(r).filter(k=>!['reason','providerIdentity'].includes(k)))assert.equal(r[k],false);assert.equal(r.providerIdentity,'unavailable');}
test('AGRA-01 self review and unknown roles denied',()=>{deny('identity-or-role-rejected',{...c,actorId:e.authorId});deny('identity-or-role-rejected',{...c,role:'owner'});});
test('AGRA-02 exact binding and forged flags denied',()=>{for(const k of Object.keys(e))deny('binding-mismatch',{...c,[k]:'wrong'});deny('invalid-structure',{...c,providerVerified:true});});
test('AGRA-03 stale revoked replay and revision denied',()=>{deny('freshness-rejected',{...c,revoked:true});deny('freshness-rejected',c,{...s,now:200});deny('freshness-rejected',{...c,issuedAt:151});deny('replay-or-revision-rejected',c,{...s,revision:2});deny('replay-or-revision-rejected',c,{...s,usedApprovalIds:[c.approvalId]});});
test('AGRA-04 unavailable provider never grants authority',()=>{deny('provider-unavailable');deny('invalid-structure',null);deny('invalid-structure',{...c,get actorId(){throw Error('not read')}});});
