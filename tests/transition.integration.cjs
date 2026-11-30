// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{spawn,execFileSync}=require('node:child_process');
const root=process.env.MGT_TEST_ROOT?path.resolve(process.env.MGT_TEST_ROOT):path.resolve(__dirname,'..'),config=JSON.parse(fs.readFileSync(path.join(root,'config.json'),'utf8')),{chromium}=require(path.resolve(root,config.playwright)),temp=path.join(__dirname,'../test-results','transition-'+crypto.randomUUID()),example=fs.existsSync(path.join(root,'examples/transitions/crossfade.mgt.json'))?path.join(root,'examples/transitions/crossfade.mgt.json'):path.resolve(root,'../ejemplos/transiciones/crossfade.mgt.json');
fs.mkdirSync(temp,{recursive:true});const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
(async()=>{
 let child,browser,url,info;
 try{
  const instance=crypto.createHash('sha256').update(root.toLowerCase()).digest('hex').slice(0,16);
  child=spawn(process.execPath,[path.join(root,'server.cjs')],{cwd:root,env:{...process.env,MGT_DATA_ROOT:temp},windowsHide:true,stdio:['ignore','pipe','pipe']});let logs='';for(const stream of [child.stdout,child.stderr])stream.on('data',chunk=>{logs+=chunk.toString();});
  for(let i=0;i<200;i++){try{const running=JSON.parse(fs.readFileSync(path.join(temp,instance,'running.json'),'utf8'));url=running.url;const response=await fetch(url+'/api/info');info=await response.json();break;}catch{await delay(100);}}assert(info,'Servidor no arrancó: '+logs);
  const post=async(route,value)=>{const response=await fetch(url+route,{method:'POST',headers:{Origin:url,'X-Motion-Token':info.token,'Content-Type':'application/json'},body:JSON.stringify(value)});return {response,data:response.headers.get('content-type')?.includes('image/png')?Buffer.from(await response.arrayBuffer()):await response.json()};};
  const capabilities=await(await fetch(url+'/api/transition/v1/capabilities')).json();assert.deepEqual(capabilities.inputSlots,['A','B']);assert.deepEqual(capabilities.transitionContracts,[1]);
  const old={version:2,name:'Composición antigua',parameters:[],html:'',css:'',render:''};const legacy=await post('/api/asset/v2/import',{format:'mgt.json',document:old});assert.equal(legacy.response.status,201);assert.equal(legacy.data.kind,'composition');
  const normalPreflight=await post('/api/asset/v2/preflight',{assetId:legacy.data.assetId,profile:'preview',fps:24});assert.equal(normalPreflight.response.status,200);
  const document=JSON.parse(fs.readFileSync(example,'utf8'));
  const wrong=await post('/api/asset/v2/import',{format:'mgt.json',document});assert.equal(wrong.response.status,400);assert.match(wrong.data.error,/contrato de transiciones/);
  const notTransition=await post('/api/transition/v1/import',{document:old});assert.equal(notTransition.response.status,400);
  const imported=await post('/api/transition/v1/import',{document});assert.equal(imported.response.status,201);const transitionId=imported.data.transitionId;
  const base={transitionId,profile:'preview',fps:30,width:64,height:64,frames:30,cutFrame:90,available:{A:{firstOffset:-15,lastOffset:14},B:{firstOffset:-15,lastOffset:14}},params:{curve:'linear'}};
  const missing=await post('/api/transition/v1/preflight',{...base,available:{A:base.available.A,B:{firstOffset:-14,lastOffset:14}}});assert.equal(missing.response.status,400);assert.match(missing.data.error,/Fotogramas insuficientes en B/);
  const preflight=await post('/api/transition/v1/preflight',base);assert.equal(preflight.response.status,200);assert.deepEqual(preflight.data.requiredOffsets,{first:-15,last:14});
  browser=await chromium.launch({executablePath:path.resolve(root,config.chromium),headless:true});const page=await browser.newPage({viewport:{width:64,height:64}});
  const solid=(color,size=64)=>{const png=execFileSync(path.resolve(root,config.ffmpeg),['-v','error','-f','lavfi','-i','color=c='+color+':s='+size+'x'+size+':d=1','-frames:v','1','-pix_fmt','rgba','-f','image2pipe','-vcodec','png','pipe:1'],{windowsHide:true});assert.equal(png[25],6);return png.toString('base64');};
  const A=solid('red'),B=solid('blue');
  const sample=async(profile,index)=>{const params={...base,profile,frameIndex:index,offset:index-15,inputs:{A,B}};const result=await post('/api/transition/v1/frame',params);assert.equal(result.response.status,200,JSON.stringify(result.data));assert.equal(result.response.headers.get('content-type'),'image/png');return result.data;};
  const last=await sample('preview',29),first=await sample('preview',0),middle=await sample('preview',15),again=await sample('preview',29),final=await sample('final',15);
  assert.equal(first[25],6,'La salida debe ser PNG RGBA8 incluso si el fotograma es opaco.');
  assert.deepEqual(last,again);assert.deepEqual(middle,final);
  const pixel=async(png,x=32,y=32)=>page.evaluate(async value=>{const image=new Image();image.src='data:image/png;base64,'+value.png;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);return [...ctx.getImageData(value.x,value.y,1,1).data];},{png:png.toString('base64'),x,y});
  const pa=await pixel(first),pb=await pixel(last),pm=await pixel(middle);assert(pa[0]>240&&pa[2]<15);assert(pb[2]>240&&pb[0]<15);assert(pm[0]>50&&pm[2]>50&&pm[0]<240&&pm[2]<240);
  const larger=await post('/api/transition/v1/frame',{...base,profile:'final',width:128,height:128,frameIndex:15,offset:0,inputs:{A:solid('red',128),B:solid('blue',128)}});assert.equal(larger.response.status,200);
  const pf=await pixel(larger.data,64,64);assert(Math.abs(pf[0]-pm[0])<3&&Math.abs(pf[2]-pm[2])<3,'Preview y final deben conservar la fase y el color central al cambiar resolución.');
  const transparent=await page.evaluate(()=>{const canvas=document.createElement('canvas');canvas.width=64;canvas.height=64;const ctx=canvas.getContext('2d',{alpha:true});ctx.fillStyle='red';ctx.fillRect(16,16,32,32);return canvas.toDataURL('image/png').split(',')[1];});
  const alphaResult=await post('/api/transition/v1/frame',{...base,frameIndex:0,offset:-15,inputs:{A:transparent,B:transparent}});assert.equal(alphaResult.response.status,200);assert.equal((await pixel(alphaResult.data,4,4))[3],0);assert.equal((await pixel(alphaResult.data,32,32))[3],255);
  const absent=await post('/api/transition/v1/frame',{...base,frameIndex:0,offset:-15,inputs:{A}});assert.equal(absent.response.status,400);assert.match(absent.data.error,/Fotograma PNG B/);
  assert.equal((await post('/api/transition/v1/release',{transitionId})).response.status,200);
  assert.equal((await post('/api/asset/v2/release',{assetId:legacy.data.assetId})).response.status,200);
  console.log('Transition v1: legacy composition, kind rejection, preflight handles, A/B distinct, nonsequential seek, preview/final and release verified.');
 }finally{await browser?.close();if(url&&info)await fetch(url+'/api/shutdown',{method:'POST',headers:{Origin:url,'X-Motion-Token':info.token,'Content-Type':'application/json'},body:'{}'}).catch(()=>{});child?.kill();}
})().catch(error=>{console.error(error);process.exitCode=1;});
