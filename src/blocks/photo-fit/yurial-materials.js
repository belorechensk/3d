// Авторские повторяемые материалы по визуальным признакам исторического фото 1042633.
// Не фототекстуры и не копирование пикселей. canvasTex автоматически уменьшает карты на телефонах.
import {canvasTex} from '../../core/textures.js';
import {M} from '../../landmarks/common.js';
import {THREE} from '../../core/loader.js';

const rng=(seed)=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
function grain(c,w,h,r,n,a){for(let i=0;i<n;i++){const k=(r()-.5)*a; c.fillStyle=k>0?'rgba(255,255,255,'+k+')':'rgba(36,19,15,'+(-k)+')';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}}
const brickMap=canvasTex((c,w,h)=>{
 const r=rng(1042633),rows=16,cols=8,bw=w/cols,bh=h/rows;
 c.fillStyle='#a69587';c.fillRect(0,0,w,h);
 for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
  const x=(i+(j%2)*.5)*bw,y=j*bh,v=(r()-.5)*30;
  c.fillStyle='rgb('+[158+v,88+v*.76,61+v*.64].map(Math.round).join(',')+')';
  c.fillRect(x+1.5,y+1.6,bw-3,bh-3.4);
  c.fillStyle='rgba(242,205,173,.14)';c.fillRect(x+2,y+2,bw-4,1.8);
  c.fillStyle='rgba(57,31,21,.16)';c.fillRect(x+2,y+bh-3.3,bw-4,1.5);
 }
 grain(c,w,h,r,8500,.16);
},512,512);
const stoneMap=canvasTex((c,w,h)=>{
 const r=rng(556);c.fillStyle='#c6c2af';c.fillRect(0,0,w,h);
 for(let i=0;i<220;i++){const x=r()*w,y=r()*h,rad=8+r()*65,g=c.createRadialGradient(x,y,1,x,y,rad);g.addColorStop(0,i%2?'rgba(164,143,112,.055)':'rgba(255,254,239,.08)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
 grain(c,w,h,r,10000,.13);
},256,256);
const roofMap=canvasTex((c,w,h)=>{
 const r=rng(431),cols=8,rows=8,dx=w/cols,dy=h/rows;c.fillStyle='#62333f';c.fillRect(0,0,w,h);
 for(let j=0;j<rows;j++)for(let i=-1;i<=cols;i++){
  const x=(i+(j%2)*.5)*dx,y=j*dy,q=(r()-.5)*17;
  const g=c.createLinearGradient(x,y,x,y+dy);
  g.addColorStop(0,'rgb('+[114+q,57+q*.7,72+q*.7].map(Math.round).join(',')+')');
  g.addColorStop(.85,'rgb('+[103+q,48+q*.7,62+q*.7].map(Math.round).join(',')+')');
  g.addColorStop(1,'#542d39');c.fillStyle=g;c.fillRect(x+1,y+1,dx-2,dy-2);
  c.fillStyle='rgba(255,223,222,.11)';c.fillRect(x+2,y+1.5,dx-4,1.5);
  c.fillStyle='rgba(30,13,20,.20)';c.fillRect(x+dx-2.5,y+2,1.5,dy-4);
 }
 grain(c,w,h,r,3500,.12);
},512,256);
const glassMap=canvasTex((c,w,h)=>{
 const r=rng(889);const g=c.createLinearGradient(0,0,w,h);
 g.addColorStop(0,'#9aabb1');g.addColorStop(.25,'#76878e');g.addColorStop(.64,'#4e6066');g.addColorStop(1,'#334044');
 c.fillStyle=g;c.fillRect(0,0,w,h);
 // рассеянное отражение неба/деревьев, без конкретных объектов или чужих снимков
 for(let i=0;i<36;i++){const x=r()*w,y=r()*h*.65,rad=10+r()*42;const h0=c.createRadialGradient(x,y,0,x,y,rad);h0.addColorStop(0,'rgba(225,235,229,.085)');h0.addColorStop(1,'rgba(225,235,229,0)');c.fillStyle=h0;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
 c.fillStyle='rgba(245,247,241,.09)';c.beginPath();c.moveTo(0,0);c.lineTo(w*.18,0);c.lineTo(w*.78,h);c.lineTo(w*.62,h);c.closePath();c.fill();
},128,256,true,false);
const yurialSign=canvasTex((c,w,h)=>{
 c.clearRect(0,0,w,h);c.font='900 84px "Golos Text", Arial, sans-serif';c.textAlign='center';c.textBaseline='middle';
 c.lineJoin='round';c.strokeStyle='#762c25';c.lineWidth=9;c.strokeText('ЮРИАЛ',w/2,h*.52,w*.94);
 const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f5d6a0');g.addColorStop(.45,'#c5a47c');g.addColorStop(1,'#d6b68b');c.fillStyle=g;c.fillText('ЮРИАЛ',w/2,h*.52,w*.94);
},512,112,true,false);
const yuMaterials={
 brick:M('#ffffff',{map:brickMap,bumpMap:brickMap,bumpScale:.014,roughness:.96}),
 stone:M('#ffffff',{map:stoneMap,bumpMap:stoneMap,bumpScale:.008,roughness:.93,side:THREE.DoubleSide}),
 roof:M('#ffffff',{map:roofMap,bumpMap:roofMap,bumpScale:.009,metalness:.12,roughness:.76,side:THREE.DoubleSide}),
 fascia:M('#dce0db',{roughness:.72,metalness:.1}),
 seam:M('#793d4a',{roughness:.7,metalness:.12}),
 frame:M('#eeece4',{roughness:.6,metalness:.08}),
 sill:M('#ada998',{roughness:.9}),
 recess:M('#4a413a',{roughness:.96,side:THREE.DoubleSide}),
 pane:M('#ffffff',{map:glassMap,roughness:.24,metalness:.16,side:THREE.DoubleSide}),
 sign:M('#ffffff',{map:yurialSign,alphaTest:.35,side:THREE.DoubleSide,roughness:.65}),
 metal:M('#696e6c',{metalness:.5,roughness:.6}),
};
export {yuMaterials};
