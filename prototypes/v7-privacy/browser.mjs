import {backup,recover} from './migration-vault.mjs';
const $=id=>document.getElementById(id);
const fixture={modules:[{id:'synthetic-module',lessons:[{id:'synthetic-lesson',recordedAnswers:['synthetic-only']}]}]};
let epoch=0;
function lock(){++epoch;$('pass').value='';$('file').value='';$('status').textContent='Locked';}
$('lock').addEventListener('click',lock);
$('export').addEventListener('click',async()=>{const token=++epoch,p=$('pass').value;$('pass').value='';try{const b=await backup(fixture,p);if(token!==epoch)return;const url=URL.createObjectURL(new Blob([b.encrypted],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='synthetic-backup.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('status').textContent='Exported';}catch{if(token===epoch)$('status').textContent='Rejected';}});
$('recover').addEventListener('click',async()=>{const token=++epoch,p=$('pass').value,f=$('file').files[0];$('pass').value='';$('file').value='';try{if(!f||f.size>11*1024*1024)throw Error();const d=await recover(await f.text(),p);if(token!==epoch)return;$('status').textContent=d.modules?.[0]?.lessons?.[0]?.recordedAnswers?.[0]==='synthetic-only'?'Recovered':'Unexpected fixture';}catch{if(token===epoch)$('status').textContent='Rejected';}});
