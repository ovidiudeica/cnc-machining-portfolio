import {test} from 'node:test';import assert from 'node:assert/strict';import {routes,resolve,prototypeHref} from './routes.mjs';
test('four unique primary routes',()=>{assert.equal(routes.length,4);assert.equal(new Set(routes.map(r=>r.id)).size,4);for(const r of routes)assert.equal(resolve(r.path),r.id)});
test('all twelve legacy landing pages classified',()=>{for(const p of ['index','dashboard','training','roadmap','journal','fundamentals','programming','projects','exercises','glossary','certificates','skills'])assert.ok(resolve(p+'.html'))});
test('unknown route rejected',()=>assert.equal(resolve('unknown.html'),null));
test('language and view encoded from allowlist',()=>{assert.equal(prototypeHref('library','ro'),'?view=library&lang=ro');assert.throws(()=>prototypeHref('bad'));assert.throws(()=>prototypeHref('home','bad'))});

import {deepLink,switchLanguage,breadcrumbs} from './routes.mjs';
test('lesson deep link retains hierarchy and anchor',()=>assert.equal(deepLink('training.html?stage=STAGE-01&module=intro&lesson=intro-04#theory','ro'),'?view=training&lang=ro&source=training.html&stage=STAGE-01&module=intro&lesson=intro-04#theory'));
test('legacy record preserved',()=>assert.equal(deepLink('programming.html?record=HAAS-MILL-G00'),'?view=library&lang=en&source=programming.html&record=HAAS-MILL-G00'));
test('language switch preserves deep link',()=>assert.equal(switchLanguage('?view=training&lang=en&lesson=intro-04','#theory','ro'),'?view=training&lang=ro&lesson=intro-04#theory'));
test('breadcrumbs retain parent identifiers',()=>{const b=breadcrumbs('?view=training&stage=STAGE-01&module=intro&lesson=intro-04','ro');assert.equal(b.length,5);assert.equal(b[3].href,'?view=training&lang=ro&stage=STAGE-01&module=intro');});
test('unsafe external and malformed identifiers rejected',()=>{for(const p of ['https://evil.example/training.html','training.html?lesson=%3Cscript%3E','training.html#%3Cscript%3E','missing.html'])assert.throws(()=>deepLink(p));});
