import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import catalog from './assets/v7-training/catalog.mjs';
import {projectVisual} from './assets/v7-training/visuals.mjs';
const read=async path=>readFile(new URL('./assets/v7-training/'+path,import.meta.url),'utf8');
const json=async path=>JSON.parse(await read(path));
const gitBlob=text=>createHash('sha1').update('blob '+Buffer.byteLength(text)+'\0').update(text).digest('hex');
// TE-PR-01/02: approved six-field semantic correction; other five source baselines unchanged.
const baseline={"intro":"1384dcbc763c8af53c7a8cd6e6ab98da99655149","drawings":"6fb0c8bb4e0119c0e5f1b33ae7204babb88d0368","metrology":"233f44e80971bcaca1ed24f69146876c526ea98a","tools":"945c76c9b6a4b5b142fcdef1dc3e6aef58317135","coordinates":"8a19118d61377dace601c4abcf450aaf9db13eb4","workholding":"77eb8edadec9b7d744c70505cf985ed1f6b04b94"};
const expected=["VIS-coordinates-02-positions","VIS-coordinates-04-cartesian","VIS-coordinates-08-geometry","VIS-drawings-02-orthographic","VIS-drawings-03-tolerance","VIS-intro-02-digital-chain","VIS-intro-02-dimensional-limits","VIS-intro-03-machine-types","VIS-intro-03-origins","VIS-intro-03-turning-axes","VIS-intro-06-digital-chain","VIS-intro-intro-control-chain","VIS-intro-intro-machine-types","VIS-metrology-07-uncertainty","VIS-tools-05-overhang","VIS-workholding-02-location"];
const inventory=async()=>Object.fromEntries(await Promise.all(catalog.modules.map(async m=>[m.id,await json('content/'+m.id+'.json')])));
const visuals=async()=>Object.values(await inventory()).flatMap(m=>Object.values(m).flatMap(l=>l.visuals));
const geometry=s=>s.replace(/(<text\b[^>]*>).*?(<\/text>)/gs,'$1$2');
test('VRC-01 192 lesson records and all 16 stable visual placement IDs',async()=>{
 const all=await inventory(),seen=[];let total=0,withVisuals=0;
 for(const m of catalog.modules){assert.deepEqual(Object.keys(all[m.id]).sort(),m.lessons.map(l=>l.id).sort());for(const l of Object.values(all[m.id])){total++;if(l.visuals.length)withVisuals++;seen.push(...l.visuals.map(v=>v.id));}}
 assert.equal(total,192);assert.equal(withVisuals,12);assert.deepEqual(seen.sort(),expected);assert.equal(new Set(seen).size,16);assert.equal(new Set((await visuals()).map(v=>v.svg)).size,14);
});
test('VRC-02 exact six approved source blobs reconstructed without new metadata',async()=>{
 assert.equal(gitBlob(await read('content/intro.json')),'60480df53b86be5c52083aa65fb681e530ef983c','approved corrected raw intro source');
 for(const [m,hash] of Object.entries(baseline)){const data=await json('content/'+m+'.json');for(const l of Object.values(data)){for(const v of l.visuals){delete v.id;delete v.labels;}for(const t of l.studySections){delete t.id;delete t.legacyAnchor;}}assert.equal(gitBlob(JSON.stringify(data,null,2)),hash,m);}
});
test('VRC-03 EN/RO label projection preserves every geometry',async()=>{
 const all=await inventory();for(const m of Object.values(all))for(const l of Object.values(m))for(const lang of ['en','ro']){
 for(const v of l.visuals){const out=projectVisual(v,lang);assert.equal(geometry(out.svg),geometry(v.svg));assert.equal(out.id,v.id);assert.equal(out.title,v.title[lang]);assert.equal(out.caption,v.caption[lang]);assert.deepEqual([...out.svg.matchAll(/<text\b[^>]*>(.*?)<\/text>/gs)].map(x=>x[1]),[...v.svg.matchAll(/<text\b[^>]*>(.*?)<\/text>/gs)].map(x=>v.labels[x[1]][lang].replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')));}
 }
 const byId=Object.fromEntries((await visuals()).map(v=>[v.id,v]));
 assert.match(projectVisual(byId['VIS-intro-03-origins'],'ro').svg,/>Origine mașină</);assert.match(projectVisual(byId['VIS-drawings-02-orthographic'],'ro').svg,/>LATERAL</);assert.match(projectVisual(byId['VIS-workholding-02-location'],'ro').svg,/>3 puncte necoliniare</);
});
test('VRC-04 missing or unknown label metadata fails closed; text is escaped',async()=>{
 const v=structuredClone((await visuals())[0]),key=Object.keys(v.labels)[0];assert.throws(()=>projectVisual(v,'xx'));const missing=structuredClone(v);delete missing.labels[key];assert.throws(()=>projectVisual(missing,'en'));const extra=structuredClone(v);extra.labels['UNUSED']={en:'Unused',ro:'Neutilizat'};assert.throws(()=>projectVisual(extra,'ro'));v.labels[key].ro='<synthetic>&';assert.match(projectVisual(v,'ro').svg,/&lt;synthetic&gt;&amp;/);assert.doesNotMatch(projectVisual(v,'ro').svg,/<synthetic>/);
});
test('VRC-05 all 52 revision cards retain exact baseline blob, stable IDs and bilingual content',async()=>{
 const raw=await read('revision.json');assert.equal(gitBlob(raw),'9612946437d0f9f25faa6d46f663643af777412b');const data=JSON.parse(raw),ids=[];
 for(const [lesson,count] of [['intro-intro',8],['intro-02',12],['intro-03',32]]){const cards=data[lesson].cards;assert.equal(cards.length,count);for(const [i,c] of cards.entries()){assert.equal(c.id,lesson+'-review-'+String(i+1).padStart(3,'0'));ids.push(c.id);for(const lang of ['en','ro'])for(const key of ['question','answer'])assert.ok(c[key][lang].trim());}}
 assert.equal(new Set(ids).size,52);assert.equal(Object.keys(data).length,3);
});

// VR-01–04: the original projection is unchanged; width is presentation-only.
import {diagramSize} from './assets/v7-training/content-view.mjs';
test('VR readable width preserves all 16 original projections in both languages',async()=>{
 const all=await visuals();assert.equal(all.length,16);let labels=0;
 for(const v of all)for(const lang of ['en','ro']){const p=projectVisual(v,lang),d=diagramSize(p.svg);assert.ok(d.readable*d.font/d.width>=15);assert.deepEqual(d,diagramSize(v.svg));assert.equal(geometry(p.svg),geometry(v.svg));labels+=Object.keys(v.labels).length;}
 assert.equal(labels,126);assert.throws(()=>diagramSize('<svg/>'));
});
