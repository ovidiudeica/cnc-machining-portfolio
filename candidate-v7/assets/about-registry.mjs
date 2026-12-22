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
