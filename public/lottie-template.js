// SPDX-License-Identifier: GPL-3.0-or-later
window.MGTLottieTemplate=()=>({
 version:4,name:'Lottie · recurso visual',seed:1,recommended:{duration:3,aspect:'horizontal',resolution:1080},
 parameters:[
  {id:'lottieFile',label:'Animación Lottie',type:'lottie',default:''},
  {id:'lottieX',label:'Posición X (%)',type:'number',default:50,min:-100,max:200,step:.1,control:'slider'},
  {id:'lottieY',label:'Posición Y (%)',type:'number',default:50,min:-100,max:200,step:.1,control:'slider'},
  {id:'lottieWidth',label:'Anchura (%)',type:'number',default:70,min:1,max:200,step:1,control:'slider'},
  {id:'lottieHeight',label:'Altura (%)',type:'number',default:70,min:1,max:200,step:1,control:'slider'},
  {id:'lottieOpacity',label:'Opacidad',type:'number',default:1,min:0,max:1,step:.01,control:'slider'},
  {id:'lottieEnd',label:'Al terminar',type:'select',default:'hold',options:['hold','loop','hide']},
  {id:'lottieLinkSize',label:'Vincular anchura y altura',type:'boolean',default:true}
 ],
 playback:{lottieFile:{end:{param:'lottieEnd'}}},lotties:{},
 html:'<canvas id="lottieVisual" data-mgt-lottie="lottieFile"></canvas>',
 css:'#lottieVisual{position:absolute;transform:translate(-50%,-50%);pointer-events:none}',
 render:"const p=ctx.params,el=ctx.root.querySelector('#lottieVisual'),asset=ctx.lottie(p.lottieFile),w=ctx.width*p.lottieWidth/100,h=p.lottieLinkSize&&asset?w*asset.height/asset.width:ctx.height*p.lottieHeight/100;Object.assign(el.style,{left:p.lottieX+'%',top:p.lottieY+'%',width:w+'px',height:h+'px',opacity:p.lottieOpacity,transform:'translate(-50%,-50%)'});"
});
