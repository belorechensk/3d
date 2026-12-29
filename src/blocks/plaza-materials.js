// Авторские материалы по wm-3701202 и wm-3701203 (osadvol, 12.09.2013, CC BY-SA 3.0).
// Размер модулей облицовки около 0,6 м, оценка по пропорциям, не обмер.
import {canvasTex} from '../core/textures.js';
import {M} from '../landmarks/common.js';
const rng=seed=>()=>((seed=seed*48271%2147483647)/2147483647);
function tiles(c,w,h,spanX,spanY,dark=false){
 const r=rng(dark?3701203:3701202),dx=w*.6/spanX,dy=h*.6/spanY;
 c.fillStyle=dark?'#414d4b':'#a4a69d';c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){
  const q=(r()-.5)*9,b=dark?[77,87,85]:[205,207,193];
  c.fillStyle='rgb('+b.map(v=>Math.round(v+q)).join(',')+')';c.fillRect(x+.5,y+.5,dx-1,dy-1);
  c.fillStyle='rgba(255,255,255,.07)';c.fillRect(x+1,y+1,dx-2,.7);
 }
}
const tileMat=dark=>M('#ffffff',{map:canvasTex((c,w,h)=>tiles(c,w,h,2.4,2.4,dark),256,256),roughness:.81,metalness:.025});
const cream=tileMat(false),graphite=tileMat(true);
const gold=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(1203);c.fillStyle='#8d8058';c.fillRect(0,0,w,h);
 for(let y=0;y<h;y+=h/2)for(let x=0;x<w;x+=w/2){const q=(r()-.5)*8;c.fillStyle=`rgb(${Math.round(164+q)},${Math.round(147+q)},${Math.round(94+q)})`;c.fillRect(x+1,y+1,w/2-2,h/2-2);c.fillStyle='rgba(238,220,167,.35)';c.fillRect(x+2,y+1,w/2-4,1)}
 },128,128,true,true),roughness:.54,metalness:.22});
const stair=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(2013);c.fillStyle='#99847a';c.fillRect(0,0,w,h);
 for(let i=0;i<6000;i++){c.fillStyle=r()<.5?'rgba(62,47,40,.1)':'rgba(239,224,202,.15)';c.fillRect(r()*w,r()*h,1+r()*2,1+r()*2)}
 },256,256),roughness:.93,metalness:0});
function reflection(c,w,h,seed=42,mode='sky'){
 const r=rng(seed),g=c.createLinearGradient(0,0,w*.18,h);
 const a=mode==='sky'?['#b0c7d4','#829ca9','#596658']:mode==='door'?['#535c4e','#34403a','#263128']:['#71817a','#515e55','#38463c'];
 g.addColorStop(0,a[0]);g.addColorStop(.48,a[1]);g.addColorStop(1,a[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
 const n=mode==='sky'?95:65;
 for(let i=0;i<n;i++){const x=r()*w,y=h*(mode==='sky'?.63:.12)+r()*h*(mode==='sky'?.37:.88),rad=w*(.025+r()*.14);
  const p=c.createRadialGradient(x,y,0,x,y,rad);p.addColorStop(0,i%2?'rgba(163,188,131,.27)':'rgba(23,49,20,.24)');p.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=p;c.fillRect(x-rad,y-rad,2*rad,2*rad)}
 if(mode==='sky'){c.fillStyle='rgba(240,245,243,.13)';c.fillRect(0,h*.26,w,h*.05)}
}
export {tiles,cream,graphite,gold,stair,reflection};
