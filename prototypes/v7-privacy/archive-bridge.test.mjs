import test from 'node:test';
import assert from 'node:assert/strict';
import {backup} from './migration-vault.mjs';
import {prepareCompatibility,verifyCompatibility} from './archive-bridge.mjs';
const a='synthetic-archive-password',b='synthetic-operational-password';
const source={modules:[{id:'m',lessons:[{id:'l',status:'completed',assessment:{score:100},recordedAnswers:['synthetic']}]}],journal:[{body:'synthetic'}]};
test('preserve exact archive and never infer mastery',async()=>{const {encrypted}=await backup(source,a);const pair=await prepareCompatibility(encrypted,a,b,'v7');assert.equal(pair.archive,encrypted);assert.equal(pair.migrationComplete,false);const result=await verifyCompatibility(pair,a,b);assert.deepEqual(result.legacy,source);assert.deepEqual(result.operational.records.attempts,[]);assert.deepEqual(result.operational.records.criteria,[]);assert.deepEqual(result.operational.evidence,[]);});
test('reject wrong archive password and swapped envelopes',async()=>{const {encrypted}=await backup(source,a);await assert.rejects(prepareCompatibility(encrypted,b,b,'v7'));const pair=await prepareCompatibility(encrypted,a,b,'v7');await assert.rejects(verifyCompatibility({...pair,archive:pair.operational},a,b));await assert.rejects(verifyCompatibility(pair,a,a));});
