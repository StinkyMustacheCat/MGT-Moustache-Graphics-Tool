// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {spawn}=require('node:child_process');
const root=path.resolve(__dirname,'..'),config=require('../config.json'),{chromium}=require(path.resolve(root,config.playwright)),delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));

test('Escenario + Código sigue la selección, conserva borradores y actualiza el clip sin moverlo',async()=>{
 const dataRoot=path.join(root,'test-results','code-dock-'+crypto.randomUUID()),dataDir=path.join(dataRoot,crypto.createHash('sha256').update(root.toLowerCase()).digest('hex').slice(0,16));fs.mkdirSync(dataDir,{recursive:true});let child,browser;
 try{
  child=spawn(process.execPath,[path.join(root,'server.cjs')],{cwd:root,env:{...process.env,MGT_DATA_ROOT:dataRoot},windowsHide:true,stdio:'ignore'});let info;for(let i=0;i<200;i++){try{info=JSON.parse(fs.readFileSync(path.join(dataDir,'running.json'),'utf8'));if(info.pid===child.pid)break;}catch{}await delay(100);}assert.equal(info?.pid,child.pid);
  browser=await chromium.launch({executablePath:config.chromium,headless:true,args:['--no-sandbox']});const page=await browser.newPage({viewport:{width:1600,height:1000}}),errors=[];page.on('pageerror',error=>errors.push(error.message));await page.goto(info.url);await page.waitForFunction(()=>initialized===true);if(await page.locator('#welcomeDialog').isVisible())await page.click('#startWelcome');
  await page.click('#codeTab');assert.equal(await page.locator('#previewPanel').isVisible(),true);assert.equal(await page.locator('#codePanel').isVisible(),true);assert.equal(await page.locator('#applyCode').textContent(),'Agregar a pista');assert.equal(await page.locator('#code').inputValue(),'');
  const document={version:4,name:'Clip de prueba',recommended:{duration:1,aspect:'square',resolution:1080},parameters:[],html:'<div id="square"></div>',css:'#square{width:100px;height:100px;background:red}',render:''};
  await page.locator('#code').fill(JSON.stringify(document));await page.click('#applyCode');await page.waitForFunction(()=>window.MGTTrackUI?.snapshot().length===1);const before=await page.evaluate(()=>MGTTrackUI.snapshot()[0]);assert.equal(await page.locator('#applyCode').textContent(),'Actualizar este MGT');assert.equal(JSON.parse(await page.locator('#code').inputValue()).name,'Clip de prueba');
  const edited={...JSON.parse(await page.locator('#code').inputValue()),name:'Clip editado'};await page.locator('#code').fill(JSON.stringify(edited));
  await page.locator('.overlay-sub-lane').first().click({position:{x:400,y:18}});assert.equal(await page.locator('#applyCode').textContent(),'Agregar a pista');assert.equal(await page.locator('#code').inputValue(),'');
  await page.locator('.overlay-clip').first().click();assert.equal(await page.locator('#applyCode').textContent(),'Actualizar este MGT');assert.equal(JSON.parse(await page.locator('#code').inputValue()).name,'Clip editado');await page.click('#applyCode');
  const after=await page.evaluate(()=>MGTTrackUI.snapshot()[0]);assert.equal(after.id,before.id);assert.equal(after.start,before.start);assert.equal(after.frames,before.frames);assert.equal(after.document.name,'Clip editado');assert.equal(await page.evaluate(()=>MGTTrackUI.snapshot().length),1);
  await page.locator('#code').fill('{');await page.click('#applyCode');assert.equal(await page.locator('#errorPanel').isVisible(),true);assert.equal((await page.evaluate(()=>MGTTrackUI.snapshot()))[0].document.name,'Clip editado');
  await page.locator('.overlay-sub-lane').first().click({position:{x:400,y:18}});assert.equal(await page.locator('#code').inputValue(),'');await page.locator('#code').fill(JSON.stringify({...document,name:'Segundo MGT'}));await page.click('#applyCode');await page.waitForFunction(()=>MGTTrackUI.snapshot().length===2);assert.equal((await page.evaluate(()=>MGTTrackUI.snapshot()))[1].document.name,'Segundo MGT');
  const divider=page.locator('#codeResize'),rect=await divider.boundingBox();assert(rect?.width>0);const initial=await page.locator('#codePanel').boundingBox();await page.mouse.move(rect.x+rect.width/2,rect.y+rect.height/2);await page.mouse.down();await page.mouse.move(rect.x-100,rect.y+rect.height/2,{steps:4});await page.mouse.up();const resized=await page.locator('#codePanel').boundingBox();assert(resized.width>initial.width+30);
  await page.screenshot({path:path.join(dataRoot,'escenario-codigo.png')});assert.deepEqual(errors,[]);
 }finally{await browser?.close().catch(()=>{});if(child&&!child.killed)child.kill();}
});
