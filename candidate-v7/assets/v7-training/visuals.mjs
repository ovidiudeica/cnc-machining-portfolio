// Static educational SVG localization. Source geometry stays unchanged.
// This is a label projection, not a general SVG sanitizer or publication gate.
const escapeText=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const labelPattern=/<text\b[^>]*>(.*?)<\/text>/gs;
export function projectVisual(v,lang){
 if(!['en','ro'].includes(lang)||typeof v?.id!=='string'||!/^VIS-[a-z0-9-]+$/.test(v.id)||typeof v.svg!=='string'||!v.labels||Array.isArray(v.labels)||typeof v.labels!=='object')throw Error('Invalid visual');
 const seen=new Set();
 const svg=v.svg.replace(/(<text\b[^>]*>)(.*?)(<\/text>)/gs,(_,start,label,end)=>{
  const pair=Object.hasOwn(v.labels,label)?v.labels[label]:null;
  if(!pair||Object.keys(pair).sort().join(',')!=='en,ro'||!['en','ro'].every(k=>typeof pair[k]==='string'&&pair[k].trim()))throw Error('Missing visual label');
  seen.add(label);return start+escapeText(pair[lang])+end;
 });
 if(seen.size!==Object.keys(v.labels).length||[...v.svg.matchAll(labelPattern)].length===0)throw Error('Invalid visual label inventory');
 if(!['title','caption'].every(k=>['en','ro'].every(l=>typeof v[k]?.[l]==='string'&&v[k][l].trim())))throw Error('Invalid visual text');
 return {id:v.id,title:v.title[lang],caption:v.caption[lang],svg};
}
