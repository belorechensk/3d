// Авторские фактуры по снимку wm-3701206 (osadvol, 12.09.2013, CC BY-SA 3.0).
// Масштаб кладки оценочный: кирпич с раствором ≈ 25×8,1 см.
import {canvasTex} from '../core/textures.js';
import {M} from '../landmarks/common.js';
const rng=seed=>()=>((seed=seed*48271%2147483647)/2147483647);
function grain(c,w,h,r,n,a){for(let i=0;i<n;i++){c.fillStyle=r()<.5?`rgba(35,30,20,${a*r()})`:`rgba(255,255,255,${a*r()})`;c.fillRect(r()*w,r()*h,.6+r()*2,.7+r()*2)}}
const masonry=relief=>(c,w,h)=>{const r=rng(3701206),dx=w/8,dy=h/16;
 c.fillStyle=relief?'#595959':'#9b978b';c.fillRect(0,0,w,h);
 for(let j=0;j<16;j++)for(let i=-1;i<8;i++){let x=(i+(j%2)*.5)*dx,y=j*dy,q=(r()-.5)*18;
  c.fillStyle=relief?'#b7b7b7':`rgb(${Math.round(202+q)},${Math.round(200+q)},${Math.round(187+q*.9)})`;
  c.fillRect(x+1.1,y+1.3,dx-2.2,dy-2.6);
  c.fillStyle=relief?'#d5d5d5':'rgba(245,239,221,.23)';c.fillRect(x+1.4,y+1.5,dx-2.7,1.25);
  c.fillStyle=relief?'#8a8a8a':'rgba(55,48,37,.16)';c.fillRect(x+1.4,y+dy-2.6,dx-2.7,1.2);
 }
 grain(c,w,h,r,9000,relief?.09:.16);
};
const brick=M('#ffffff',{map:canvasTex(masonry(false),512,512),bumpMap:canvasTex(masonry(true),512,512,false),bumpScale:.015,roughness:.94,metalness:0});
const concreteMap=canvasTex((c,w,h)=>{const r=rng(193);c.fillStyle='#a5a197';c.fillRect(0,0,w,h);grain(c,w,h,r,12000,.23)},256,256);
const concrete=M('#ffffff',{map:concreteMap,roughness:.95,metalness:0});
const plinth=M('#ffffff',{map:concreteMap,color:'#303235',roughness:.91,metalness:0});
// Единое поле отражений на разных стёклах; рисунок условный, без фотопикселей.
const reflected=kind=>(c,w,h)=>{const r=rng(700+kind),g=c.createLinearGradient(0,0,w*.15,h);
 const palette=[['#485a4e','#26372b','#182820'],['#82999f','#657c87','#3c4e50'],['#8b9791','#68776e','#434f42'],['#939f92','#768879','#455548']][kind];
 g.addColorStop(0,palette[0]);g.addColorStop(.44,palette[1]);g.addColorStop(1,palette[2]);c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<160;i++){const x=r()*w,y=(kind===1?.35:0)*h+r()*h*(kind===1?.65:1),rad=8+r()*36;
  const p=c.createRadialGradient(x,y,0,x,y,rad);p.addColorStop(0,i%2?(kind===3?'rgba(189,206,164,.28)':'rgba(159,184,132,.16)'):(kind===3?'rgba(15,37,18,.22)':'rgba(8,23,16,.14)'));p.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=p;c.fillRect(x-rad,y-rad,rad*2,rad*2)}
 if(kind===2){for(let x=0;x<w;x+=8){c.fillStyle='rgba(17,26,18,.17)';c.fillRect(x,0,2,h);c.fillStyle='rgba(226,230,213,.1)';c.fillRect(x+2,0,2,h)}}
 if(kind===1){c.fillStyle='rgba(224,237,242,.12)';c.fillRect(0,h*.18,w,h*.11)}
};
const panes=[0,1,2,3].map(k=>M('#ffffff',{map:canvasTex(reflected(k),256,256,true,false),roughness:.23,metalness:.15}));
export {brick,concrete,plinth,panes};
