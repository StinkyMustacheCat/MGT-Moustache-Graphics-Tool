// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),config=require('../config.json'),{chromium}=require(path.resolve(root,config.playwright));
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));

test('El editor carga Lottie y permite ambas entradas desde la interfaz',async()=>{
 const dataRoot=path.join(root,'test-results','lottie-editor-'+crypto.randomUUID()),dataDir=path.join(dataRoot,crypto.createHash('sha256').update(root.toLowerCase()).digest('hex').slice(0,16));
 fs.mkdirSync(dataDir,{recursive:true});let child,browser;
 try{
  child=spawn(process.execPath,[path.join(root,'server.cjs')],{cwd:root,env:{...process.env,MGT_DATA_ROOT:dataRoot},windowsHide:true,stdio:'ignore'});
  let info;for(let i=0;i<200;i++){try{info=JSON.parse(fs.readFileSync(path.join(dataDir,'running.json'),'utf8'));if(info.pid===child.pid)break;}catch{}await delay(100);}
  assert.equal(info?.pid,child.pid,'El servidor local no inició.');
  for(const file of ['lottie-vendor.js','lottie.js','lottie-template.js','lottie-controls.js']){
   const response=await fetch(info.url+'/'+file);assert.equal(response.status,200,file+' debe estar disponible');assert.match(response.headers.get('content-type'),/javascript/);assert((await response.text()).length>100);
  }
  browser=await chromium.launch({executablePath:config.chromium,headless:true,args:['--no-sandbox']});
  const page=await browser.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto(info.url);await page.waitForFunction(()=>initialized===true);
  if(await page.locator('#welcomeDialog').isVisible())await page.click('#startWelcome');
  assert.equal(await page.evaluate(()=>typeof window.MGTLottie?.validate),'function');
  assert.equal(await page.evaluate(()=>typeof window.MGTImportLottie?.add),'function');
  const document={version:4,name:'Lottie vacío',recommended:{duration:2,aspect:'square',resolution:1080},parameters:[{id:'anim',label:'Animación',type:'lottie',default:''}],lotties:{},html:'<canvas data-mgt-lottie="anim"></canvas>',css:'',render:''};
  await page.click('#codeTab');await page.locator('#code').fill(JSON.stringify(document));await page.click('#applyCode');
  await page.waitForFunction(()=>window.MGTTrackUI?.snapshot().some(c=>c.document?.name==='Lottie vacío'));
  assert.equal(await page.locator('#errorPanel').isVisible(),false);
  await page.reload();await page.waitForFunction(()=>initialized===true);
  if(await page.locator('#welcomeDialog').isVisible())await page.click('#startWelcome');
  const checkLottie=async file=>{
   await page.locator('#lottieMediaFile').setInputFiles(file);
   await page.waitForFunction(()=>window.MGTTrackUI?.snapshot().some(c=>c.document?.name?.startsWith('Lottie ·')));
   await page.waitForFunction(()=>document.querySelector('iframe.overlay-view')?.style.visibility==='visible'||document.querySelector('#tracksStatus')?.classList.contains('error'));
   assert.equal(await page.locator('#tracksStatus').evaluate(el=>el.classList.contains('error')),false,await page.locator('#tracksStatus').textContent());
   const frame=await(await page.$('iframe.overlay-view')).contentFrame();
   await frame.waitForFunction(()=>{const c=document.querySelector('canvas[data-mgt-lottie]');if(!c||!c.width||!c.height)return false;const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;return data.some((value,index)=>index%4===3&&value>0);});
  };
  await checkLottie(path.join(root,'examples','lottie-prueba.json'));
  if(process.env.MGT_LOTTIE_TEST_FILE){await page.reload();await page.waitForFunction(()=>initialized===true);if(await page.locator('#welcomeDialog').isVisible())await page.click('#startWelcome');await checkLottie(process.env.MGT_LOTTIE_TEST_FILE);}
  assert.equal(await page.locator('#errorPanel').isVisible(),false);
  assert.deepEqual(errors,[]);
 }
 finally{await browser?.close().catch(()=>{});if(child&&!child.killed)child.kill();}
});
