import test from 'node:test';
import assert from 'node:assert/strict';
import {extractDefinitions} from './skill-definition-extraction.mjs';
const fixture=()=>Array.from({length:22},(_,i)=>({id:'fictional-'+i,title:{en:'Fictional '+i,ro:'Fictiv '+i}}));
test('SK synthetic definition-only count and unresolved mapping',()=>{const f=fixture(),r=extractDefinitions(f);assert.equal(r.definitions.length,22);assert.ok(r.definitions.every(x=>x.mappingStatus==='unresolved'));assert.equal(r.officialMastery,false);assert.equal(r.publicationAuthorized,false);});
test('SK rejects mixed records and incomplete or duplicate definitions',()=>{for(const change of [f=>f.pop(),f=>f.push(f[0]),f=>f[1].id=f[0].id,f=>f[0].level=1,f=>f[0].evidence=[],f=>f[0].title.extra='x']){const f=fixture();change(f);assert.throws(()=>extractDefinitions(f));}});
