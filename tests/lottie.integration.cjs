// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),config=require('../config.json'),{chromium}=require(path.resolve(root,config.playwright)),Composition=require('../public/composition.js');
const source=fs.readFileSync(path.join(root,'examples/lottie-prueba.json'));
const document={version:4,name:'Lottie seek',parameters:[{id:'animation',label:'Animación',type:'lottie',default:'sample'}],lotties:{sample:{name:'lottie-prueba.json',mime:'application/json',data:source.toString('base64')}},html:'<canvas id="visible" data-mgt-lottie="animation"></canvas>',css:'#visible{position:absolute;left:0;top:0;width:160px;height:160px}',render:'void ctx.lottie(ctx.params.animation);',playback:{animation:{end:'loop'}}};
test('Lottie renderiza alfa y reproduce idéntico al buscar fotogramas fuera de orden',async()=>{
 const browser=await chromium.launch({executablePath:config.chromium,headless:true,args:['--no-sandbox']});
 try{const page=await browser.newPage({viewport:{width:160,height:160}}),errors=[];page.on('pageerror',error=>errors.push(error.message));await page.setContent('<iframe sandbox="allow-scripts allow-same-origin" style="width:160px;height:160px;border:0"></iframe>');const html=Composition.documentHTML(document,{width:160,height:160,duration:1,background:'transparent'});await page.locator('iframe').evaluate((element,value)=>element.srcdoc=value,html);const frame=await(await page.$('iframe')).contentFrame();await frame.waitForFunction(()=>!!window.sceneReady);await frame.evaluate(()=>window.sceneReady);
  const pixels=async n=>frame.evaluate(async number=>{await window.setFrame(number);const c=document.querySelector('#visible'),g=c.getContext('2d');return {left:Array.from(g.getImageData(40,80,1,1).data),right:Array.from(g.getImageData(120,80,1,1).data),transparent:Array.from(g.getImageData(0,0,1,1).data),image:c.toDataURL()};},n);
  const first=await pixels(0),last=await pixels(58),again=await pixels(0);assert.equal(first.transparent[3],0);assert(first.left[3]>0);assert(last.right[3]>0);assert.notEqual(first.image,last.image);assert.equal(again.image,first.image);assert.deepEqual(errors,[]);
 }finally{await browser.close();}
});
