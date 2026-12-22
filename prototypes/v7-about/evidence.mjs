const types={skills:['not-assessed','theory','simulation','practical'],courses:['planned','in-progress','completed'],certificates:['planned','pending-verification','verified'],portfolio:['planned','in-progress','completed']};
export function evidenceRecords(kind,records){
 if(!Object.hasOwn(types,kind)||!Array.isArray(records))throw Error('Invalid evidence collection');
 const seen=new Set();return records.map(r=>{
 if(!r||typeof r.id!=='string'||!/^[a-z0-9-]+$/.test(r.id)||seen.has(r.id)||typeof r.en!=='string'||!r.en.trim()||typeof r.ro!=='string'||!r.ro.trim()||!types[kind].includes(r.status))throw Error('Invalid evidence record');seen.add(r.id);
 if(kind==='portfolio'&&(!['simulation','practical'].includes(r.mode)||typeof r.aiAssisted!=='boolean'))throw Error('Invalid project provenance');
 if(kind==='certificates'&&r.status==='verified'&&(!r.issuer||!r.verificationRef))throw Error('Missing verification evidence');
 if(kind==='skills'&&r.status==='practical'&&!r.evidenceRef)throw Error('Missing practical evidence');
 return {id:r.id,en:r.en,ro:r.ro,status:r.status,...(kind==='portfolio'?{mode:r.mode,aiAssisted:r.aiAssisted}:{}),...(kind==='certificates'?{issuer:r.issuer??null}: {})};
 });
}
export function demoEvidence(kind){
 const fixtures={
 skills:[{id:'skill-1',en:'Drawing interpretation',ro:'Interpretarea desenelor',status:'theory'},{id:'skill-2',en:'Machine setup',ro:'Reglarea mașinii',status:'simulation'},{id:'skill-3',en:'Dimensional inspection',ro:'Control dimensional',status:'not-assessed'}],
 courses:[{id:'course-1',en:'Demo CNC fundamentals',ro:'Fundamente CNC demonstrative',status:'completed'},{id:'course-2',en:'Demo programming course',ro:'Curs demonstrativ de programare',status:'in-progress'},{id:'course-3',en:'Demo advanced machining',ro:'Prelucrare avansată demonstrativă',status:'planned'}],
 certificates:[{id:'cert-1',en:'Demo training certificate',ro:'Certificat demonstrativ de formare',status:'pending-verification',issuer:'Synthetic issuer'},{id:'cert-2',en:'Demo qualification pathway',ro:'Traseu demonstrativ de calificare',status:'planned'}],
 portfolio:[{id:'project-1',en:'Demo process plan',ro:'Plan de proces demonstrativ',status:'completed',mode:'simulation',aiAssisted:true},{id:'project-2',en:'Demo machining project',ro:'Proiect demonstrativ de prelucrare',status:'planned',mode:'practical',aiAssisted:false}]
 };return evidenceRecords(kind,fixtures[kind]);
}
