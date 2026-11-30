// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const Transition=require('../transition-v1.cjs'),Composition=require('../public/composition.js'),Asset=require('../mgt-asset-v2.cjs');
const raw=JSON.parse(fs.readFileSync(path.join(__dirname,'../examples/transitions/crossfade.mgt.json'),'utf8'));
const request={profile:'preview',fps:30,width:640,height:360,frames:30,cutFrame:120,available:{A:{firstOffset:-15,lastOffset:14},B:{firstOffset:-15,lastOffset:14}},params:{curve:'smooth'}};

test('legacy and explicit compositions stay compositions; transitions cannot enter their asset contract',()=>{
 const legacy={version:2,name:'Normal',parameters:[],html:'',css:'',render:''};
 assert.equal(Composition.parse(legacy).name,'Normal');
 assert.equal(Composition.parse({...legacy,kind:'composition'}).kind,'composition');
 assert.throws(()=>Composition.parse(raw),/contrato de transiciones/);
 assert.throws(()=>Asset.makeJson(raw),/contrato de transiciones/);
 assert.equal(Asset.prepare(Asset.makeJson(legacy),{profile:'preview',fps:24}).kind,'composition');
});

test('transition manifest demands an explicit kind, stable identity and supported features',()=>{
 const transition=Transition.parse(raw);assert.equal(transition.kind,'transition');assert.equal(transition.id,'mgt.crossfade');
 for(const broken of [{...raw,kind:undefined},{...raw,kind:'composition'},{...raw,contractVersion:2},{...raw,id:'BAD ID'},{...raw,output:{alpha:'premultiplied',colorSpace:'srgb-bt709-sdr'}},{...raw,resources:{x:{}}}])assert.throws(()=>Transition.parse(broken));
 assert.throws(()=>Transition.parse({...raw,render:'Math.random()'}),/reloj/);
 assert.throws(()=>Transition.parse({...raw,css:'@keyframes move{to{opacity:0}}'}),/reloj/);
 assert.deepEqual(Transition.capabilities().inputSlots,['A','B']);
});

test('preflight declares A/B offsets around cut, typed parameters and rejects insufficient handles',()=>{
 const transition=Transition.parse(raw),preview=Transition.prepare(transition,request),final=Transition.prepare(transition,{...request,profile:'final'});
 assert.deepEqual([preview.firstTimelineFrame,preview.lastTimelineFrame,preview.preFrames,preview.postFrames],[105,134,15,15]);
 assert.deepEqual(preview.requiredOffsets,{first:-15,last:14});
 assert.equal(preview.duration,1);assert.equal(final.duration,preview.duration);assert.equal(final.frames,preview.frames);assert.equal(final.fingerprint===preview.fingerprint,false);
 assert.throws(()=>Transition.prepare(transition,{...request,available:{...request.available,B:{firstOffset:-14,lastOffset:14}}}),/Fotogramas insuficientes en B/);
 assert.throws(()=>Transition.prepare(transition,{...request,frames:300}),/Fotogramas fuera/);
 assert.throws(()=>Transition.prepare(transition,{...request,params:{curve:'unknown'}}),/Valor no válido/);
 assert.throws(()=>Transition.prepare(transition,{...request,width:641}),/Dimensiones/);
});

test('frame request requires both RGBA inputs and the exact expected cut offset',()=>{
 const contract=Transition.prepare(Transition.parse(raw),request),header=Buffer.alloc(33);
 Buffer.from([137,80,78,71,13,10,26,10]).copy(header);header.write('IHDR',12,'ascii');header.writeUInt32BE(640,16);header.writeUInt32BE(360,20);header[24]=8;header[25]=6;
 const value=header.toString('base64'),inputs={A:value,B:value};
 assert.equal(Transition.checkFrame(contract,{frameIndex:0,offset:-15,inputs}).offset,-15);
 assert.throws(()=>Transition.checkFrame(contract,{frameIndex:0,offset:-14,inputs}),/Offset/);
 assert.throws(()=>Transition.checkFrame(contract,{frameIndex:0,offset:-15,inputs:{A:value}}),/Fotograma PNG B/);
 assert.throws(()=>Transition.checkFrame(contract,{frameIndex:30,offset:15,inputs}),/Índice/);
});
