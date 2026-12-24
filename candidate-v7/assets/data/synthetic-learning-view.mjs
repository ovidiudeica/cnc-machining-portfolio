import {syntheticSections} from './synthetic-six-sections.mjs';
import {aboutSectionFor} from '../about-registry.mjs';
import {syntheticWebsiteReview} from './synthetic-learning-preview.mjs';
// Render only the fixed, locally generated contract projection. No exported
// renderer accepting arbitrary objects, private bundle or user input.
export function renderSyntheticLearningPreview(parent,view,lang){
 const tr=(en,ro)=>lang==='ro'?ro:en;
 const el=(tag,t)=>{const n=document.createElement(tag);if(t!==undefined)n.textContent=String(t);return n;};
 const root=el('section');root.id='synthetic-learning-preview';root.setAttribute('aria-labelledby','synthetic-preview-title');
 const h=el('h3',tr('Synthetic demonstration — not personal results','Demonstrație sintetică — nu rezultate personale'));h.id='synthetic-preview-title';
 root.append(h,el('p',tr('Selected fictional records only. Not approved for publication. No official mastery, practical competence or certification is established.','Exclusiv înregistrări fictive selectate. Neaprobate pentru publicare. Nu confirmă Mastery oficial, competență practică sau certificare.')));
 parent.append(root);
 try{
  const section=aboutSectionFor(view);if(section){const summary=syntheticSections('website',[section.id]).sections[0];const block=el('div');block.dataset.syntheticContract='v1';const labels={"mapped-activities":["Mapped example activities","Activități demonstrative mapate"],"assessment-records":["Assessment records","Înregistrări evaluări"],"exercise-records":["Exercise records","Înregistrări exerciții"],"actual-reviews":["Actual review schedules","Programări cu recapitulare efectivă"],"baseline-only":["Baseline-only schedules","Programări doar cu referință inițială"],"skill-metadata":["Skill metadata","Metadate competențe"],"course-definitions":["Course definitions","Definiții cursuri"],"certificate-records":["Certificate records","Înregistrări certificate"],"plan-definitions":["Plan definitions","Definiții planuri"],"project-records":["Project records","Înregistrări proiecte"]};for(const r of summary.rows){const line=el('p',labels[r.kind][lang==='ro'?1:0]+': '+(r.status==='unavailable'?tr('Unavailable','Indisponibil'):r.status==='empty'?tr('Empty selection','Selecție goală'):String(r.count)));line.dataset.selectionStatus=r.status;block.append(line);}root.append(block);}
  const p=syntheticWebsiteReview();
  if(p.publicationAuthorized!==false||p.manualReviewRequired!==true||p.scope!=='selected-records-only')throw Error('Invalid preview');
  const yn=v=>v?tr('Yes — unverified','Da — neverificat'):tr('No','Nu');
  const no=tr('No','Nu');
  const metrics=(target,rows)=>{const dl=el('dl');for(const [key,value] of rows){const dt=el('dt',key),dd=el('dd',value);dl.append(dt,dd);}target.append(dl);};
  const statuses={'criteria-met-unverified':tr('Criteria met — unverified','Criterii îndeplinite — neverificat'),'needs-improvement':tr('Needs improvement','Necesită îmbunătățire'),'not-passed':tr('Not passed','Nepromovat'),incomplete:tr('Incomplete','Incomplet')};
  const origins={'chatgpt-reviewed':tr('ChatGPT-reviewed (synthetic)','Revizuit cu ChatGPT (sintetic)'),'self-reported':tr('Self-reported','Autodeclarat'),'legacy-unverified':tr('Legacy — unverified','Istoric — neverificat')};
  const retention={recalled:tr('Recalled','Reținut'),'needs-review':tr('Needs review','Necesită recapitulare'),'not-reviewed':tr('Not reviewed','Nerecapitulat')};
  root.append(el('p',tr('Review snapshot: ','Revizie de review: ')+p.sourceRevision+' · '+p.asOf));
  if(['dashboard','progress','roadmap'].includes(view)){
   metrics(root,[[tr('Selected example resources','Resurse demonstrative selectate'),p.results.length],
    [tr('Mastery candidates (unverified)','Candidați Mastery (neverificați)'),p.results.filter(x=>x.masteryCandidate).length],
    [tr('Official mastery','Mastery oficial'),p.results.filter(x=>x.officialMastery).length]]);
   root.append(el('p',tr('Not curriculum progress or a completion rate; roadmap definitions are separate.','Nu reprezintă progres curricular sau rată de finalizare; definițiile parcursului sunt separate.')));
  }else if(['assessments','exercises'].includes(view)){
   root.append(el('p',tr('Activity classification is not yet mapped. These are generic selected examples, not completed exercises.','Clasificarea activităților nu este încă mapată. Acestea sunt exemple generale selectate, nu exerciții finalizate.')));
   for(const r of p.results){
    const article=el('article');article.dataset.syntheticResource=r.resourceId;article.append(el('h4',r.resourceId),el('p',tr('Criterion version: ','Versiunea criteriilor: ')+r.currentVersion));
    for(const [key,label] of [['bestResult',tr('Best result','Cel mai bun rezultat')],['latestResult',tr('Latest complete result','Ultimul rezultat complet')],['latestAttempt',tr('Latest attempt','Ultima încercare')]]){
     const row=r[key],block=el('div');block.dataset.resultKind=key;block.append(el('h5',label));
     if(row)metrics(block,[[tr('Mandatory criteria met','Criterii obligatorii îndeplinite'),row.correct+'/'+row.required],[tr('Status','Stare'),statuses[row.status]??tr('Unverified','Neverificat')],[tr('Provenance','Proveniență'),origins[row.origin]??tr('Unverified','Neverificat')],[tr('Date','Dată'),row.at],[tr('Criterion version','Versiunea criteriilor'),row.criterionVersion]]);
     else block.append(el('p',tr('No result in selection','Niciun rezultat în selecție')));
     article.append(block);
    }
    metrics(article,[[tr('Mastery candidate','Candidat Mastery'),yn(r.masteryCandidate)],[tr('Official mastery','Mastery oficial'),no]]);
    root.append(article);
   }
  }else if(['revision','retention'].includes(view)){
   for(const r of p.retention){const a=el('article');a.dataset.syntheticRetention=r.resourceId;a.append(el('h4',r.resourceId));
    metrics(a,[[tr('Retention','Retenție'),retention[r.retention]??tr('Unverified','Neverificat')],[tr('Reviews in selection','Recapitulări în selecție'),r.reviewCount],[tr('Last actual review','Ultima recapitulare efectivă'),r.reviewedAt??'—'],[tr('Provisional due date','Scadență provizorie'),r.due??'—'],[tr('Verification','Verificare'),tr('Unverified','Neverificat')]]);
    root.append(a);}
  }else if(view==='skills'){
   for(const s of p.skills){const a=el('article');a.dataset.syntheticSkill=s.id;a.append(el('h4',s.id));
    metrics(a,[[tr('Theory candidate','Candidat teoretic'),yn(s.theoryCandidate)],[tr('Simulation candidate','Candidat simulare'),yn(s.simulationCandidate)],[tr('Practical verified','Practic verificat'),no],[tr('Certified','Certificat'),no]]);root.append(a);}
  }else if(['courses','certificates'].includes(view)){
   root.append(el('p',tr('Course and certificate metadata are not part of this v1 review contract. No credential is inferred or displayed.','Metadatele cursurilor și certificatelor nu fac parte din contractul v1 de review. Nicio acreditare nu este dedusă sau afișată.')));
  }else if(view==='portfolio'){
   root.append(el('p',tr('Completed project records are not part of this v1 review contract. Public plans remain definitions, not evidence of completion.','Înregistrările proiectelor realizate nu fac parte din contractul v1 de review. Planurile publice rămân definiții, nu dovezi de finalizare.')));
  }else root.remove();
 }catch{root.replaceChildren(h,el('p',tr('Synthetic preview unavailable.','Previzualizare sintetică indisponibilă.')));}
}
