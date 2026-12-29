// Процедурные материалы исторических кадров гимназии и «Лицея» (159646 / 3701219).
// Цвета и размеры фактуры оценочные; пиксели/логотипы источников не перенесены.
import {canvasTex} from '../core/textures.js';
import {M,GM} from '../landmarks/common.js';
const rng=s=>()=>((s=s*48271%2147483647)/2147483647);
const grain=(c,w,h,r,n,a=.13)=>{for(let i=0;i<n;i++){c.fillStyle=r()<.5?`rgba(47,41,35,${a*r()})`:`rgba(242,239,219,${a*r()})`;c.fillRect(r()*w,r()*h,.7+r()*2,.7+r()*2)}};
function plaster(color,seed){
 return M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(seed);c.fillStyle=color;c.fillRect(0,0,w,h);grain(c,w,h,r,12000,.16);for(let i=0;i<20;i++){const x=r()*w,y=r()*h,d=12+r()*32,g=c.createRadialGradient(x,y,0,x,y,d);g.addColorStop(0,'rgba(95,79,47,.055)');g.addColorStop(1,'rgba(95,79,47,0)');c.fillStyle=g;c.fillRect(x-d,y-d,d*2,d*2)}},256,256),roughness:.95});
}
function glassTex(variant,seed){
 return canvasTex((c,w,h)=>{const r=rng(seed),g=c.createLinearGradient(0,0,w*.25,h);
 g.addColorStop(0,variant===2?'#b3c2c9':'#8093a2');g.addColorStop(.5,'#6e878f');g.addColorStop(1,'#43575c');c.fillStyle=g;c.fillRect(0,0,w,h);
 if(variant===1||variant===2||variant===3){
  const l=variant===2?.06:variant===3?.57:.1,ww=variant===2?.86:variant===3?.38:.42;
  const sh=c.createLinearGradient(l*w,0,(l+ww)*w,0);sh.addColorStop(0,'rgba(219,226,220,.72)');sh.addColorStop(.5,'rgba(205,217,215,.43)');sh.addColorStop(1,'rgba(218,225,220,.76)');c.fillStyle=sh;c.fillRect(l*w,2,ww*w,h-3);
  for(let x=l*w+3;x<(l+ww)*w;x+=4){c.fillStyle='rgba(66,83,84,.13)';c.fillRect(x,3,1,h-6)}
 }
 c.fillStyle='rgba(223,235,238,.065)';c.beginPath();c.moveTo(0,0);c.lineTo(.27*w,0);c.lineTo(.72*w,h);c.lineTo(.51*w,h);c.closePath();c.fill();
 if(variant%2){c.fillStyle='#9ba6a8';c.fillRect(0,h*.28,w,2)}
 c.fillStyle='rgba(35,50,54,.18)';c.fillRect(0,h-3,w,3);
 grain(c,w,h,r,400,.08)},128,256,true,false);
}
function gymMaterials(){
 const wall=plaster('#cabb73',159646),step=plaster('#a19b8e',646);wall.name='gym-photo-plaster';step.name='gym-photo-step';
 const panes=[0,1,2,3].map(v=>{const m=GM('#ffffff','#ffdfad',.12);m.map=glassTex(v,159646+v);m.roughness=.38;m.metalness=.09;m.name='gym-photo-pane-'+v;return m});
 const stone=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(646);c.fillStyle='#a09583';c.fillRect(0,0,w,h);
 // irregular polygonal rubble stones with joints, not circular pebbles
 for(let y=-8;y<h+18;){let hh=15+r()*14,x=-18;
  while(x<w+14){let ww=22+r()*23;const t=(r()-.5)*46;c.fillStyle=`rgb(${Math.round(98+t)},${Math.round(94+t)},${Math.round(82+t)})`;
   c.beginPath();c.moveTo(x+2,y+5);c.lineTo(x+ww*.28,y+1);c.lineTo(x+ww*.79,y+3);c.lineTo(x+ww-2,y+hh*.34);c.lineTo(x+ww*.82,y+hh-2);c.lineTo(x+ww*.25,y+hh-1);c.lineTo(x+2,y+hh*.57);c.closePath();c.fill();x+=ww}
  y+=hh
 }grain(c,w,h,r,3500,.20)},256,128),roughness:.95});
 stone.map.repeat.set(3,1);stone.name='gym-photo-stone';return {wall,step,panes,stone};
}
function liceyBrickDraw(c,w,h,heightOnly=false){
 // 12 bricks / 3 m; 36 rows / 2.85 m. Visible local patch has mixed pale and red masonry.
 const r=rng(3701219),rows=36,rh=h/rows,bw=w/12;c.fillStyle=heightOnly?'#555555':'#b1a99e';c.fillRect(0,0,w,h);
 for(let j=0;j<rows;j++){const light=j<14||j===17||j===18||j===27||j===28;for(let i=-1;i<12;i++){
  const t=(r()-.5)*28,sp=r()<.07,white=light?!sp:sp;
  c.fillStyle=heightOnly?`rgb(${Math.round(177+t/4)},${Math.round(177+t/4)},${Math.round(177+t/4)})`:white?`rgb(${Math.round(213+t)},${Math.round(207+t)},${Math.round(192+t)})`:`rgb(${Math.round(171+t)},${Math.round(111+t)},${Math.round(88+t)})`;
  c.fillRect((i+.5*(j%2))*bw+.8,j*rh+.7,bw-1.6,rh-1.4);
 }}grain(c,w,h,r,8500,heightOnly?.045:.17);
}
function liceyMaterials(){
 const brick=M('#ffffff',{map:canvasTex((c,w,h)=>liceyBrickDraw(c,w,h),512,512),bumpMap:canvasTex((c,w,h)=>liceyBrickDraw(c,w,h,true),512,512,false),bumpScale:.012,roughness:.93,metalness:0});
 const glass=M('#ffffff',{map:glassTex(0,1219),roughness:.31,metalness:.10});
 const glassLit=glassTex(1,1220);
 const tile=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(3701219);c.fillStyle='#a19a8e';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const t=(r()-.5)*17;c.fillStyle=`rgb(${Math.round(192+t)},${Math.round(185+t)},${Math.round(172+t)})`;c.fillRect(i*w/4+.8,j*h/4+.8,w/4-1.6,h/4-1.6)}grain(c,w,h,r,1800,.10)},128,128),roughness:.75});
 brick.name='licey-photo-brick';glass.name='licey-photo-glass';tile.name='licey-photo-tile';return {brick,glass,glassLit,tile};
}
export {gymMaterials,liceyMaterials,plaster};
