export const aboutCards=Object.freeze([
['dashboard','Learning Dashboard','Tablou de bord'],
['progress','My Progress','Progresul meu'],
['roadmap','Training Roadmap','Parcurs de formare'],
['assessments','My Assessments','Evaluările mele'],
['exercises','My Exercises','Exercițiile mele'],
['journal','Learning Journal','Jurnal de învățare'],
['revision','My Revision','Recapitulările mele'],
['retention','Knowledge Retention','Retenția cunoștințelor'],
['skills','Skills Matrix','Matricea competențelor'],
['courses','CNC Courses','Cursuri CNC'],
['certificates','CNC Certificates','Certificate CNC'],
['portfolio','CNC Portfolio','Portofoliu CNC']
].map(([id,en,ro])=>Object.freeze({id,en,ro})));
export function aboutHref(id,lang='en'){if(!aboutCards.some(c=>c.id===id)||!['en','ro'].includes(lang))throw Error('Invalid About Me destination');return '?view=about&lang='+lang+'&record='+id;}
export function aboutDestination(id){return aboutCards.find(c=>c.id===id)??null;}

// ADR-V7-001: six primary destinations; retain the twelve historical IDs
// for existing deep links, private views and route allowlists.
export const aboutSections=Object.freeze([
 ['dashboard','Learning Progress & Roadmap','Progres și parcurs de formare',1,['dashboard','progress','roadmap']],
 ['assessments','Assessments & Exercises','Evaluări și exerciții',2,['assessments','exercises']],
 ['revision','Revision & Retention','Recapitulare și retenție',3,['revision','retention']],
 ['skills','Skills Matrix','Matricea competențelor',1,['skills']],
 ['courses','Courses & Certificates','Cursuri și certificate',7,['courses','certificates']],
 ['portfolio','CNC Portfolio','Portofoliu CNC',4,['portfolio']]
].map(([id,en,ro,family,views])=>Object.freeze({id,en,ro,family,views:Object.freeze(views)})));
export function aboutSectionFor(record){
 return aboutSections.find(s=>s.views.includes(record))??null;
}
