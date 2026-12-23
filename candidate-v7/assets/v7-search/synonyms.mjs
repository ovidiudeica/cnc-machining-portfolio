// Search aliases, not assertions of universal engineering equivalence.
export const synonymGroups=Object.freeze([
['workholding','workpiece clamping','fixarea piesei','prinderea piesei'],
['feed rate','viteza de avans'],
['cutting speed','viteza de aschiere'],
['spindle speed','turatia arborelui principal','turatie arbore principal'],
['surface roughness','rugozitate superficiala','rugozitatea suprafetei'],
['datum','referinta geometrica'],
['backlash','joc mecanic'],
['runout','bataie'],
['repeatability','repetabilitate'],
['coordinate measuring machine','masina de masurat in coordonate','cmm'],
['computer numerical control','comanda numerica computerizata','cnc'],
['computer aided design','proiectare asistata de calculator','cad'],
['computer aided manufacturing','fabricatie asistata de calculator','cam']
].map(g=>Object.freeze(g)));
const boundary='[\\p{L}\\p{N}_]';
const escape=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
export function containsPhrase(field,phrase){return new RegExp('(?<!'+boundary+')'+escape(phrase)+'(?!'+boundary+')','u').test(field);}
export function queryUnits(q){const aliases=synonymGroups.flat().sort((a,b)=>b.length-a.length);const words=q.split(' '),units=[];for(let i=0;i<words.length;){const alias=aliases.find(a=>words.slice(i,i+a.split(' ').length).join(' ')===a);if(alias){units.push({literal:alias,alternatives:synonymGroups.find(g=>g.includes(alias))});i+=alias.split(' ').length;}else{units.push({literal:words[i],alternatives:[]});i++;}}return units;}
