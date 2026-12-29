// Холсты-текстуры: фасады, крыши
import {THREE} from './loader.js';
import {rnd,setSeed,mobile} from './geo.js';
import './renderer.js'; // сначала дождаться (там await)

/* ================= textures ================= */
// на телефоне память видеокарты кончается раньше всего на текстурах: холст рисуем в полном размере
// (координаты в рисовалках не меняются), а в видеокарту отдаём уменьшенную копию, не больше TEX_MAX по стороне
const TEX_K=mobile&&!/[?&]fulltex/.test(location.search)?.5:1,TEX_MAX=mobile?512:4096;
function shrink(c){const k=Math.min(TEX_K,TEX_MAX/Math.max(c.width,c.height));if(k>=1)return c;
 const d=document.createElement('canvas');d.width=Math.max(8,Math.round(c.width*k));d.height=Math.max(8,Math.round(c.height*k));
 const g=d.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(c,0,0,d.width,d.height);
 c.width=c.height=1;// исходный холст больше не нужен: на iOS общая память холстов ограничена
 return d}
function canvasTex(draw,w=512,h=512,srgb=true,rep=true){const c0=document.createElement('canvas');c0.width=w;c0.height=h;draw(c0.getContext('2d'),w,h);const c=shrink(c0);const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;t.generateMipmaps=true;return t}
function noise(g,w,h,a,base,n=9000,sz=3){g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){const v=(rnd()-.5)*a;g.fillStyle=v>0?`rgba(255,255,255,${v})`:`rgba(0,0,0,${-v})`;g.fillRect(rnd()*w,rnd()*h,sz*rnd()+1,sz*rnd()+1)}}
// facade generators: 4x4 cells of 3 m on 512px => 12 m tile
function facade(kind,lit){return canvasTex((g,w,h)=>{setSeed(kind.length*131+(lit?7:0));
 const C=128;if(lit){g.fillStyle='#000';g.fillRect(0,0,w,h)}else noise(g,w,h,.08,kind==='panel'?'#f2f1ec':'#ffffff',6000,4);
 const win=(x,y,ww,hh)=>{if(lit){if(rnd()<.27)ntPane(g,x,y,ww,hh);return}const s=55+rnd()*35|0;const grd=g.createLinearGradient(x,y,x+ww,y+hh);grd.addColorStop(0,`rgb(${s+30},${s+44},${s+60})`);grd.addColorStop(1,`rgb(${s},${s+10},${s+22})`);g.fillStyle=grd;g.fillRect(x,y,ww,hh);g.strokeStyle='#e9e7e1';g.lineWidth=3;g.strokeRect(x,y,ww,hh);g.beginPath();g.moveTo(x+ww/2,y);g.lineTo(x+ww/2,y+hh);g.stroke()};
 const N=lit?8:4;for(let r=0;r<N;r++)for(let c=0;c<N;c++){const X=c*C,Y=h-(r+1)*C;
  if(kind==='panel'){if(!lit){g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;g.strokeRect(X,Y,C,C)}
   const bal=(c%2===1)&&r>0;win(X+30,Y+34,62,54);
   if(bal&&!lit){g.fillStyle='rgba(150,148,140,.95)';g.fillRect(X+14,Y+86,100,30);g.strokeStyle='rgba(80,80,80,.6)';g.lineWidth=2;for(let k=0;k<9;k++){g.beginPath();g.moveTo(X+18+k*11,Y+86);g.lineTo(X+18+k*11,Y+116);g.stroke()}}}
  else if(kind==='office'){win(X+16,Y+30,96,62)}
  else if(kind==='shop'){if(r===0){if(lit){if(rnd()<.6)ntPane(g,X+6,Y+20,C-12,C-24,true)}else{g.fillStyle='#4d5966';g.fillRect(X+4,Y+18,C-8,C-22);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(X+4,Y+18,C-8,10);g.fillStyle='#c94a3a';if(c===1)g.fillRect(X,Y+4,C,12)}}else win(X+26,Y+34,76,56)}
  else if(kind==='house'){if(c%2===0)win(X+36,Y+38,52,58);if(!lit&&c===3&&r===0){g.fillStyle='#6b4a32';g.fillRect(X+44,Y+30,40,C-30)}}
  else if(kind==='garage'){if(r===0&&!lit){g.fillStyle='#8c9196';g.fillRect(X+10,Y+28,C-20,C-28);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=2;for(let k=0;k<8;k++){g.beginPath();g.moveTo(X+10,Y+34+k*11);g.lineTo(X+C-10,Y+34+k*11);g.stroke()}}}
 }},lit?1024:512,lit?1024:512,!lit)}
/* nt: горящее окно — свой оттенок и яркость, переплёт, штора; карта свечения вдвое шире дневной (8x8 окон, период 24 м) */
function ntPane(g,x,y,w,h,shop){const T=['#ffc27a','#ffd9a6','#f3b066','#ffe9c8','#cfe0ff','#e9a24f'],c=T[rnd()*(shop?4:T.length)|0],k=shop?.62:.38+rnd()*.5;
 g.save();g.globalAlpha=k;const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,c);gr.addColorStop(1,'#8a6c48');g.fillStyle=gr;g.fillRect(x+3,y+3,w-6,h-6);
 g.globalAlpha=1;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x+w/2-2,y,4,h);g.fillRect(x,y+h*.3,w,3);
 if(rnd()<.45){g.fillStyle='rgba(30,16,8,.5)';g.fillRect(rnd()<.5?x+3:x+w*.66,y+3,w*.3,h-6)}g.restore()}
const KINDS=['panel','office','shop','house','garage'];
const FT={},FL={};KINDS.forEach(k=>{FT[k]=facade(k,false);FL[k]=k==='garage'?null:facade(k,true);if(FL[k])FL[k].repeat.set(.5,.5)});
const roofTex=canvasTex((g,w,h)=>{noise(g,w,h,.12,'#ffffff',3000,3);g.strokeStyle='rgba(0,0,0,.16)';g.lineWidth=3;for(let y=0;y<h;y+=16){g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}for(let x=0;x<w;x+=32){g.strokeStyle='rgba(0,0,0,.07)';g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke()}},256,256);
const flatTex=canvasTex((g,w,h)=>noise(g,w,h,.16,'#ffffff',5000,4),256,256);
/* ================= labels ================= */
function label(text,opts={}){const fs=opts.fs||44,pad=18;const c=document.createElement('canvas');const g=c.getContext('2d');g.font=`600 ${fs}px "Golos Text",sans-serif`;const w=Math.ceil(g.measureText(text).width)+pad*2;c.width=w;c.height=Math.ceil(fs+pad*1.4);
 g.font=`600 ${fs}px "Golos Text",sans-serif`;g.textBaseline='middle';
 if(opts.bg){g.fillStyle=opts.bg;g.beginPath();if(g.roundRect)g.roundRect(0,0,w,c.height,c.height/2);else g.rect(0,0,w,c.height);g.fill()}
 else{g.lineWidth=9;g.strokeStyle='rgba(10,14,20,.8)';g.lineJoin='round';g.strokeText(text,pad,c.height/2)}g.fillStyle=opts.color||'#fff';g.fillText(text,pad,c.height/2);
 const t=new THREE.CanvasTexture(shrink(c));t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,sizeAttenuation:opts.att!==false});const s=new THREE.Sprite(m);const k=(opts.size||7)/c.height;s.scale.set(c.width*k,c.height*k,1);s.renderOrder=5;return s}

export {shrink,canvasTex,noise,flatTex,KINDS,FT,FL,roofTex,label};
