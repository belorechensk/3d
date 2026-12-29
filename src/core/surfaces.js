// Текстуры плитки, мощения и травы
import {rnd} from './geo.js';
import {canvasTex,noise} from './textures.js';

const tileTex=canvasTex((g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.22)';g.lineWidth=2;for(let y=0;y<h;y+=32)for(let x=(y/32%2)*16;x<w;x+=32)g.strokeRect(x,y,32,32);noise(g,w,h,.08,'rgba(0,0,0,0)',3000,2)},256,256);
const plazaTex=canvasTex((g,w,h)=>{g.fillStyle='#bdbab3';g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.10)';g.lineWidth=1.2;const q=w/24;for(let i=0;i<=24;i++){g.beginPath();g.moveTo(i*q,0);g.lineTo(i*q,h);g.stroke();g.beginPath();g.moveTo(0,i*q);g.lineTo(w,i*q);g.stroke()}
 g.fillStyle='#e9e6df';const b=w*.03;g.fillRect(0,0,w,b);g.fillRect(0,h/2-b/2,w,b);g.fillRect(0,0,b,h);g.fillRect(w/2-b/2,0,b,h);g.fillStyle='rgba(120,110,95,.18)';g.fillRect(w*.25-b/2,0,b*.6,h);g.fillRect(w*.75-b/2,0,b*.6,h);g.fillRect(0,h*.25-b/2,w,b*.6);g.fillRect(0,h*.75-b/2,w,b*.6);noise(g,w,h,.07,'rgba(0,0,0,0)',2500,2)},512,512);
const grassTex=canvasTex((g,w,h)=>{noise(g,w,h,.22,'#ffffff',30000,3);for(let i=0;i<120;i++){g.fillStyle=`rgba(${rnd()<.5?'90,70,40':'40,60,20'},${.06+rnd()*.1})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,20+rnd()*80,10+rnd()*40,rnd()*3,0,7);g.fill()}},512,512);

export {grassTex,plazaTex,tileTex};
