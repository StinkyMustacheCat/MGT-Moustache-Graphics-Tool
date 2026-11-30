// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const assert=require('node:assert/strict');
const crypto=require('node:crypto');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const config=require(path.join(root,'config.json'));
const {chromium}=require(path.resolve(root,config.playwright));
const fixture=path.join(__dirname,'fixtures','media-input','libx264.mp4');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mgt-video-control-'));
const instance=crypto.createHash('sha256').update(root.toLowerCase()).digest('hex').slice(0,16);
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
let child,browser,url,info;
(async()=>{
 child=spawn(process.execPath,[path.join(root,'server.cjs')],{cwd:root,env:{...process.env,MGT_DATA_ROOT:path.join(temp,'data')},windowsHide:true,stdio:'ignore'});
 for(let i=0;i<200;i++){
  try{const run=JSON.parse(fs.readFileSync(path.join(temp,'data',instance,'running.json')));assert.equal(run.pid,child.pid);url=run.url;info=await(await fetch(url+'/api/info')).json();break;}catch{await delay(100);}
 }
 assert(info,'El servidor de prueba no inició.');
 browser=await chromium.launch({executablePath:path.resolve(root,config.chromium),headless:true});
 const page=await browser.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto(url);await page.waitForFunction(()=>initialized&&ready);
 if(await page.locator('#welcomeDialog').isVisible())await page.click('#startWelcome');
 await page.evaluate(()=>{
  const field=document.createElement('div');field.dataset.layer='overlay';document.body.append(field);
  const doc=MGTVideoTemplate(),p=doc.parameters.find(parameter=>parameter.type==='video');
  window.videoControlResult=null;
  MGTVideoControls.build(p,field,doc,{videoFile:''},async candidate=>{window.videoControlResult=candidate;});
 });
 await page.setInputFiles('#layer-video-file-videoFile',fixture);
 await page.waitForFunction(()=>window.videoControlResult!==null||(!window.imageImporting&&document.querySelector('[data-layer="overlay"] .hint')?.textContent!=='Preparando vídeo…'),{},{timeout:60000});
 const result=await page.evaluate(()=>({candidate:window.videoControlResult,status:document.querySelector('[data-layer="overlay"] .hint')?.textContent}));
 assert(result.candidate,'El reemplazo no llegó al commit: '+result.status);
 const id=result.candidate.parameters.find(parameter=>parameter.id==='videoFile').default;
 assert.match(id,/^video[a-f0-9]{64}$/);
 assert.equal(result.candidate.videos[id].mime,'video/mp4');
 assert.equal(result.candidate.videos[id].name,'libx264.mp4');
 assert.deepEqual(errors,[]);
 console.log('El selector de vídeo calcula SHA-256 y aplica el MP4 preparado.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(async()=>{
 if(browser)await browser.close();
 if(url&&info)try{await fetch(url+'/api/stop',{method:'POST',headers:{Origin:url,'X-Motion-Token':info.token,'Content-Type':'application/json'},body:'{}'});}catch{}
 if(child&&!child.killed)child.kill();
 fs.rmSync(temp,{recursive:true,force:true});
});
