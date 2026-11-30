// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const crypto=require('node:crypto');
const Composition=require('./public/composition.js');
const engineVersion=require('./package.json').version;
const FPS=[15,24,30,60],MAX_PIXELS=3840*2160,MAX_PNG_BYTES=24*1024*1024;
const editable=new Set(['text','number','color','boolean','select','font']);
const hash=value=>crypto.createHash('sha256').update(value).digest('hex');
function object(value,label){if(!value||typeof value!=='object'||Array.isArray(value))throw Error(label+' no válido.');}
function keys(value,allowed,label){for(const key of Object.keys(value))if(!allowed.includes(key))throw Error(label+': campo no admitido «'+key+'».');}
function parse(input){
 const raw=typeof input==='string'?JSON.parse(input):input;object(raw,'Documento de transición');
 keys(raw,['kind','contractVersion','id','version','name','seed','recommended','duration','output','parameters','html','css','render','metadata'],'Transición');
 if(raw.kind!=='transition')throw Error('Se requiere kind: "transition"; una composición no es una transición.');
 if(raw.contractVersion!==1)throw Error('Contrato de transición no compatible; se requiere contractVersion: 1.');
 if(typeof raw.id!=='string'||!/^[a-z][a-z0-9.-]{2,79}$/.test(raw.id))throw Error('id de transición no válido.');
 object(raw.duration,'Duración de transición');keys(raw.duration,['min','max','adaptation'],'Duración');
 if(raw.duration.adaptation!=='stretch'||![raw.duration.min,raw.duration.max].every(Number.isFinite)||raw.duration.min<.1||raw.duration.max>30||raw.duration.max<raw.duration.min)throw Error('Duración: requiere min/max entre 0.1 y 30 s y adaptation: "stretch".');
 object(raw.output,'Salida de transición');keys(raw.output,['alpha','colorSpace'],'Salida');
 if(raw.output.alpha!=='straight'||raw.output.colorSpace!=='srgb-bt709-sdr')throw Error('Salida: solo alfa straight y srgb-bt709-sdr.');
 if(!Number.isFinite(raw.recommended?.duration)||raw.recommended.duration<raw.duration.min||raw.recommended.duration>raw.duration.max)throw Error('Duración recomendada fuera del rango de la transición.');
 const document=Composition.parse(Object.fromEntries(Object.entries(raw).filter(([key])=>!['kind','contractVersion','id','duration','output'].includes(key))));
 if(document.version<2||document.stops?.length||document.resources&&Object.keys(document.resources).length||document.scene3d||document.subtitles||document.videos||document.gifs||document.animatedSVGs||document.lotties||document.models||document.playback)throw Error('La transición v1 admite HTML, CSS, SVG inline y Canvas 2D; no admite recursos, 3D, subtítulos ni paradas.');
 if(document.parameters.some(p=>!editable.has(p.type)))throw Error('La transición v1 solo admite parámetros editables text/number/color/boolean/select/font.');
 if(/\b(?:Math\s*\.\s*random|Date\s*(?:\.|\()|performance\s*\.|requestAnimationFrame|setTimeout|setInterval|fetch\s*\(|WebSocket\s*\()/i.test(document.render)||/@keyframes|\banimation(?:-[\w-]+)?\s*:|\btransition(?:-[\w-]+)?\s*:|\burl\s*\(/i.test(document.css)||/\son(?:click|load|mousemove|mouseover|mouseenter)\s*=/i.test(document.html))throw Error('La transición usa un reloj, interacción o recurso autónomo; calcula cada fotograma desde ctx.progress y las entradas A/B.');
 new Function('ctx',document.render);
 return {kind:'transition',contractVersion:1,id:raw.id,version:document.version,name:document.name,recommended:document.recommended,duration:{min:raw.duration.min,max:raw.duration.max,adaptation:'stretch'},output:{alpha:'straight',colorSpace:'srgb-bt709-sdr'},document,sourceHash:hash(JSON.stringify(raw))};
}
function capabilities(){return {engineVersion,transitionContracts:[1],kind:'transition',transport:'http-local',profiles:['preview','final'],fps:FPS,inputFormat:'png-rgba8-base64',inputSlots:['A','B'],outputFormat:'png-rgba8',outputAlpha:'straight',colorSpace:'srgb-bt709-sdr',audio:false,maxPixels:MAX_PIXELS,maxPngBytes:MAX_PNG_BYTES,maxDurationSeconds:30,maxConcurrentFramesPerSession:1};}
function prepare(transition,input={}){
 object(input,'Solicitud de transición');
 const {profile='preview',fps,width,height,frames,cutFrame,available,params={}}=input;
 if(!['preview','final'].includes(profile)||!FPS.includes(fps))throw Error('Perfil o FPS de transición no admitido.');
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<16||height<16||width>4096||height>4096||width*height>MAX_PIXELS||width%2||height%2)throw Error('Dimensiones de transición no admitidas: usa píxeles pares, hasta 3840 × 2160 equivalentes.');
 if(!Number.isInteger(frames)||frames<2||frames>Math.floor(transition.duration.max*fps)||frames<Math.ceil(transition.duration.min*fps))throw Error('Fotogramas fuera del rango de duración de esta transición.');
 if(!Number.isInteger(cutFrame)||cutFrame<0)throw Error('cutFrame debe ser el índice no negativo del primer fotograma entrante.');
 const preFrames=Math.ceil(frames/2),postFrames=frames-preFrames,firstOffset=-preFrames,lastOffset=postFrames-1;
 if(cutFrame<preFrames)throw Error('La transición comienza antes del inicio de la secuencia.');
 object(available,'Cobertura de fotogramas');keys(available,['A','B'],'Cobertura');
 for(const slot of ['A','B']){object(available[slot],'Cobertura '+slot);keys(available[slot],['firstOffset','lastOffset'],'Cobertura '+slot);const range=available[slot];if(!Number.isInteger(range.firstOffset)||!Number.isInteger(range.lastOffset)||range.firstOffset>firstOffset||range.lastOffset<lastOffset)throw Error('Fotogramas insuficientes en '+slot+': se necesitan offsets '+firstOffset+'..'+lastOffset+' respecto al corte.');}
 object(params,'Parámetros de transición');keys(params,transition.document.parameters.map(p=>p.id),'Parámetros');const values=Composition.values(transition.document,params);
 const descriptors=transition.document.parameters.map(p=>({id:p.id,label:p.label,type:p.type,default:p.default,...(p.min===undefined?{}:{min:p.min,max:p.max,step:p.step}),...(p.options?{options:p.options}:{})}));
 const gcd=(a,b)=>b?gcd(b,a%b):a,divisor=gcd(width,height);
 const contract={kind:'transition',transitionContractVersion:1,engineVersion,id:transition.id,name:transition.name,sourceHash:transition.sourceHash,profile,fps,width,height,pixelAspectRatio:{numerator:1,denominator:1},displayAspectRatio:{numerator:width/divisor,denominator:height/divisor},frames,duration:frames/fps,cutFrame,preFrames,postFrames,firstTimelineFrame:cutFrame-preFrames,lastTimelineFrame:cutFrame+postFrames-1,requiredOffsets:{first:firstOffset,last:lastOffset},recommendedDuration:transition.recommended.duration,recommendedAspect:transition.recommended.aspect??null,durationRange:transition.duration,params:values,parameters:descriptors,inputSlots:['A','B'],inputFormat:'png-rgba8-base64',outputFormat:'png-rgba8',alpha:'straight',colorSpace:'srgb-bt709-sdr',audio:false};
 contract.fingerprint=hash(JSON.stringify({engineVersion,sourceHash:transition.sourceHash,profile,fps,width,height,frames,cutFrame,params:values}));
 return contract;
}
function png(value,width,height,slot){
 if(typeof value!=='string'||value.length>Math.ceil(MAX_PNG_BYTES*4/3)+4||!/^[A-Za-z0-9+/]+={0,2}$/.test(value))throw Error('Fotograma PNG '+slot+' no válido o demasiado grande.');
 const bytes=Buffer.from(value,'base64');if(bytes.length<33||bytes.length>MAX_PNG_BYTES||!bytes.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))||bytes.toString('ascii',12,16)!=='IHDR'||bytes.readUInt32BE(16)!==width||bytes.readUInt32BE(20)!==height||bytes[24]!==8||bytes[25]!==6)throw Error('Fotograma '+slot+': se requiere PNG RGBA de 8 bits a '+width+' × '+height+'.');
 return bytes;
}
function checkFrame(contract,input){if(!Number.isInteger(input.frameIndex)||input.frameIndex<0||input.frameIndex>=contract.frames)throw Error('Índice de fotograma fuera de rango.');const offset=input.frameIndex-contract.preFrames;if(input.offset!==offset)throw Error('Offset de fotograma incorrecto; se esperaba '+offset+'.');object(input.inputs,'Entradas A/B');keys(input.inputs,['A','B'],'Entradas');return {A:png(input.inputs.A,contract.width,contract.height,'A'),B:png(input.inputs.B,contract.width,contract.height,'B'),offset};}
function runtime(data,randomAt){
 const root=document.getElementById('root'),style=document.createElement('style');style.textContent=data.document.css;document.head.appendChild(style);
 const initialHTML=data.document.html,draw=new Function('ctx','"use strict";\n'+data.document.render+'\n//# sourceURL=mgt-transition-render.js');
 window.sceneReady=document.fonts.ready;
 window.renderTransitionFrame=async function(input){
  const decode=async source=>{const image=new Image();image.src='data:image/png;base64,'+source;await image.decode();if(image.naturalWidth!==data.width||image.naturalHeight!==data.height)throw Error('El tamaño de la entrada cambió durante el render.');return image;};
  const [inputA,inputB]=await Promise.all([decode(input.A),decode(input.B)]);
  root.innerHTML=initialHTML;
  const progress=input.index/Math.max(1,data.frames-1),time=input.index/data.fps,offset=input.index-data.preFrames;
  const result=draw({root,inputA,inputB,params:{...data.params},width:data.width,height:data.height,frame:input.index,fps:data.fps,time,duration:data.frames/data.fps,progress,authoredTime:progress*data.recommendedDuration,recommendedDuration:data.recommendedDuration,cutOffsetFrames:offset,cutOffsetSeconds:offset/data.fps,seed:data.seed,random:index=>randomAt(data.seed,index)});
  if(result&&typeof result.then==='function')throw Error('render debe ser síncrono.');
  await document.fonts.ready;
 };
}
function documentHTML(transition,contract){
 const data=JSON.stringify({document:transition.document,params:contract.params,width:contract.width,height:contract.height,frames:contract.frames,fps:contract.fps,preFrames:contract.preFrames,recommendedDuration:transition.recommended.duration,seed:transition.document.seed??1}).replace(/</g,'\\u003c');
 return '<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'"><style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}*{box-sizing:border-box}</style></head><body><div id="root" style="position:relative;width:'+contract.width+'px;height:'+contract.height+'px;overflow:hidden;background:transparent"></div><script>('+runtime.toString()+')('+data+','+Composition.randomAt.toString()+');</script></body></html>';
}
async function openRenderer(chromium,executablePath,transition,contract){
 const browser=await chromium.launch({executablePath,headless:true});let page;
 try{
  page=await browser.newPage({viewport:{width:contract.width,height:contract.height},deviceScaleFactor:1});page.setDefaultTimeout(15000);
  await page.route('**/*',route=>route.abort());
  await page.setContent('<style>html,body{margin:0;width:100%;height:100%;overflow:hidden;background:transparent}iframe{border:0;width:100%;height:100%;background:transparent}</style><iframe sandbox="allow-scripts"></iframe>');
  await page.locator('iframe').evaluate((el,html)=>{el.srcdoc=html;},documentHTML(transition,contract));
  const frame=await (await page.$('iframe')).contentFrame();await frame.waitForFunction(()=>!!window.sceneReady);await frame.evaluate(()=>window.sceneReady);
  return {render:async(index,A,B)=>{
    await frame.evaluate(input=>window.renderTransitionFrame(input),{index,A:A.toString('base64'),B:B.toString('base64')});
    const captured=await page.screenshot({type:'png',omitBackground:true,scale:'css'});
    if(captured[25]===6)return captured;
    const rgba=await page.evaluate(async encoded=>{const image=new Image();image.src='data:image/png;base64,'+encoded;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;canvas.getContext('2d',{alpha:true}).drawImage(image,0,0);return canvas.toDataURL('image/png').split(',')[1];},captured.toString('base64'));
    return Buffer.from(rgba,'base64');
  },close:()=>browser.close()};
 }catch(error){await browser.close().catch(()=>{});throw error;}
}
module.exports={parse,capabilities,prepare,png,checkFrame,documentHTML,openRenderer};
