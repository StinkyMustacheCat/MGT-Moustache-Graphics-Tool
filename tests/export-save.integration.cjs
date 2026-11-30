// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),config=require('../config.json'),{chromium}=require(path.resolve(root,config.playwright));
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));

test('Guardar video usa el tipo real de la exportación MOV o MP4',async()=>{
 const dataRoot=path.join(root,'test-results','export-save-'+crypto.randomUUID()),dataDir=path.join(dataRoot,crypto.createHash('sha256').update(root.toLowerCase()).digest('hex').slice(0,16));
 fs.mkdirSync(dataDir,{recursive:true});let child,browser;
 try{
  child=spawn(process.execPath,[path.join(root,'server.cjs')],{cwd:root,env:{...process.env,MGT_DATA_ROOT:dataRoot},windowsHide:true,stdio:'ignore'});
  let info;for(let i=0;i<200;i++){try{info=JSON.parse(fs.readFileSync(path.join(dataDir,'running.json'),'utf8'));if(info.pid===child.pid)break;}catch{}await delay(100);}
  assert.equal(info?.pid,child.pid,'El servidor local no inició.');
  browser=await chromium.launch({executablePath:config.chromium,headless:true,args:['--no-sandbox']});
  const page=await browser.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(info.url);await page.waitForFunction(()=>initialized===true);
  if(await page.locator('#welcomeDialog').isVisible())await page.click('#startWelcome');
  await page.evaluate(()=>{
   document.querySelector('#exportDialog').showModal();
   window.__saveCapture={};
   window.showSaveFilePicker=async options=>{window.__saveCapture={options,bytes:0,done:false};return {createWritable:async()=>new WritableStream({write(chunk){window.__saveCapture.bytes+=chunk.byteLength;},close(){window.__saveCapture.done=true;}})};};
  });
  for(const [filename,mime,extension] of [['prueba.mov','video/quicktime','.mov'],['prueba.mp4','video/mp4','.mp4']]){
   await page.evaluate(name=>{const link=document.querySelector('#download');link.download=name;link.href='data:application/octet-stream;base64,AQID';link.hidden=false;document.querySelector('#exportStatus').textContent='';},filename);
   await page.locator('#download').click();await page.waitForFunction(()=>window.__saveCapture.done);
   const result=await page.evaluate(()=>window.__saveCapture);
   assert.equal(result.options.suggestedName,filename);
   assert.deepEqual(result.options.types[0].accept,{[mime]:[extension]});
   assert.equal(result.bytes,3);
   assert.equal(await page.locator('#exportStatus').textContent(),'Video guardado.');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser?.close().catch(()=>{});if(child&&!child.killed)child.kill();}
});
