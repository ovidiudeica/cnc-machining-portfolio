import {createHash,randomBytes,pbkdf2Sync,createHmac,timingSafeEqual} from 'node:crypto';
const names=['repository.v2.json','browser.v2.json','learning.v5.json'];
const digest=s=>createHash('sha256').update(s,'utf8').digest('hex');
const mac=(salt,body,password)=>createHmac('sha256',pbkdf2Sync(password,salt,600000,32,'sha256')).update('CNC owner backup set v1\n'+body).digest();
export function sealSet(files,password){
 const salt=randomBytes(16).toString('hex');
 const body=JSON.stringify(names.map(n=>[n,digest(files[n])]));
 return JSON.stringify({version:1,salt,body,tag:mac(salt,body,password).toString('hex')});
}
export function verifySet(raw,files,password){
 const m=JSON.parse(raw);
 if(m.version!==1||typeof m.salt!=='string'||!/^[a-f0-9]{32}$/.test(m.salt)||typeof m.tag!=='string'||!/^[a-f0-9]{64}$/.test(m.tag)||m.body!==JSON.stringify(names.map(n=>[n,digest(files[n])])))throw Error('Backup set mismatch');
 if(!timingSafeEqual(Buffer.from(m.tag,'hex'),mac(m.salt,m.body,password)))throw Error('Backup set authentication failed');
}
export async function readSet(read,password){
 const files=Object.fromEntries(await Promise.all(names.map(async n=>[n,await read(n)])));
 verifySet(await read('backup-set.json'),files,password);return files;
}
