import {boundSyntheticProjection} from '../v7-training/synthetic-review-view.mjs';
import {searchIndex} from './engine.mjs';
// Fixed fixture mapping v1: project is explicitly a synthetic companion, not inferred curriculum metadata.
export async function createSyntheticIndex(snapshot,expected,raw,classification='D01',restoredSourceRevision=null){
 const en=await boundSyntheticProjection(snapshot,expected,raw,classification,'en','practice',restoredSourceRevision),ro=await boundSyntheticProjection(snapshot,expected,raw,classification,'ro','practice',restoredSourceRevision);
 const e=en.sections.exercises[0],q=ro.sections.exercises[0];
 const records=[{key:'exercise:'+e.id,type:'exercise',title:{en:e.question,ro:q.question},body:{en:'',ro:''},anchor:'review-'+e.id},{key:'project:synthetic-project-v1',type:'project',title:{en:'Synthetic machining project',ro:'Proiect sintetic de prelucrare'},body:{en:'Fictional companion project',ro:'Proiect complementar fictiv'},anchor:'review-synthetic-project-v1'}];
 const copy=()=>structuredClone(records);
 return Object.freeze({digest:en.digest,revision:en.revision,records:copy,search(query,type='all'){if(!['all','exercise','project'].includes(type))throw Error('Unsupported filter');return searchIndex(copy(),query,{type});},mount(parent,lang){if(!['en','ro'].includes(lang)||!parent.isConnected)throw Error('Invalid review target');const doc=parent.ownerDocument,root=doc.createElement('div');root.dataset.digest=en.digest;root.dataset.revision=en.revision;for(const r of records){const a=doc.createElement('a');a.href='#'+r.anchor;a.textContent=r.title[lang];root.append(a);const section=doc.createElement('section');section.id=r.anchor;section.tabIndex=-1;section.textContent=r.title[lang];root.append(section);a.onclick=ev=>{ev.preventDefault();section.focus();};}parent.replaceChildren(root);}});
}
