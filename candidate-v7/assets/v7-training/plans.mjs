import {validatePlanMetadata,planMetadata} from './plan-metadata.mjs';
export async function renderPlans(parent,lang,kind,legacyRecord=null){
 if(!['exercises','projects'].includes(kind))throw Error('Invalid plan type');
 const tr=(a,b)=>lang==='ro'?b:a,el=(tag,t)=>{const n=document.createElement(tag);if(t)n.textContent=t;return n;};
 const root=el('section');root.id='public-'+kind;parent.append(root);
 root.append(el('h3',kind==='exercises'?tr('Exercise plans','Planuri de exerciții'):tr('Project plans','Planuri de proiecte')),el('p',tr('Public learning definitions — not personal results or evidence of completion.','Definiții educaționale publice — nu rezultate personale sau dovezi de finalizare.')));
 try{
  const response=await fetch(new URL('./plans.json',import.meta.url));if(!response.ok)throw Error('Unavailable');const data=await response.json();if(!root.isConnected)return;
  let registry=null;
  try{const res=await fetch(new URL('./plan-metadata-gaps.json',import.meta.url));if(!res.ok)throw Error('Unavailable');registry=validatePlanMetadata(data,await res.json());}catch{/* Do not infer or display metadata from an invalid registry. */}
  if(!root.isConnected)return;
  if(!registry){const p=el('p',tr('Metadata reconciliation unavailable; no missing values inferred.','Reconcilierea metadatelor este indisponibilă; valorile lipsă nu sunt deduse.'));p.dataset.planMetadataUnavailable='true';root.append(p);}
  const labels={category:tr('Category','Categorie'),difficulty:tr('Difficulty','Dificultate'),links:tr('References','Referințe')};
  const states={'historical-gap':tr('Documented historical difference; value unavailable in separate sources.','Diferență istorică documentată; valoare indisponibilă în sursele separate.'),'not-documented':tr('Not documented in the parity audit; no value inferred.','Nedocumentat în auditul de paritate; nicio valoare dedusă.')};
  for(const p of data[kind]){
   const d=el('details');d.id=p.id;d.append(el('summary',p.id+' · '+p.title[lang]),el('p',p.mode?.[lang]),el('p',p.body?.[lang]));
   if(registry){
    const dl=el('dl');dl.className='plan-metadata';dl.setAttribute('aria-label',tr('Educational metadata','Metadate educaționale'));
    for(const row of planMetadata(kind,p,registry,lang)){const dt=el('dt',labels[row.field]),dd=el('dd',row.value??states[row.status]);dd.dataset.metadataField=row.field;dd.dataset.metadataStatus=row.status;dl.append(dt,dd);}
    d.append(dl);
   }else if(kind==='projects')d.append(el('p',p.difficulty?.[lang]));
   if(kind==='projects')d.append(el('p',p.objective?.[lang]));
   else if(p.solution?.[lang]){const s=el('details');s.append(el('summary',tr('Model solution','Soluție model')),el('p',p.solution[lang]));d.append(s);}
   root.append(d);
  }
  const target=legacyRecord?document.getElementById(legacyRecord):null;if(target&&root.contains(target)){target.open=true;target.scrollIntoView({block:'nearest'});}
 }catch{if(root.isConnected)root.append(el('p',tr('Plans unavailable.','Planuri indisponibile.')));}
}
