// SPDX-License-Identifier: GPL-3.0-or-later
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const input=path.join(root,'third-party','lottie-web','package','build','player','lottie_canvas.min.js');
const output=path.join(root,'public','lottie-vendor.js');
const source=fs.readFileSync(input,'utf8');
if(!source.includes('bodymovin')&&!source.includes('lottie'))throw Error('No parece ser el reproductor Lottie.');
fs.writeFileSync(output,'// Generated from lottie-web 5.13.0 (MIT); see third-party/lottie-web/package/LICENSE.md\n'+
 '(function(root){const source='+JSON.stringify(source)+';if(typeof module!==\'undefined\'&&module.exports)module.exports=source;else root.MGTLottiePlayerSource=source;})(typeof window!==\'undefined\'?window:globalThis);\n');
console.log(output);
