// Ленина 85 / пятиэтажка за Вечерним рынком и павильоны: osadvol, 12.09.2013,
// Wikimapia 3701186, 3701178/79, CC BY-SA 3.0. Авторские карты, фото не используются как текстуры.
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {DB} from '../data/db.js';
import {parse,inPolyL} from '../core/geo.js';
import {canvasTex} from '../core/textures.js';
import {LM,M,GM} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

const rng=s=>()=>((s=s*48271%2147483647)/2147483647);
const grain=(c,w,h,r,n)=>{for(let i=0;i<n;i++){c.fillStyle=r()<.5?'rgba(43,42,37,.15)':'rgba(235,232,221,.22)';c.fillRect(r()*w,r()*h,.4+r()*1.45,.4+r()*1.45)}};
function panel(c,w,h,night=false){
 const r=rng(3701186),dx=w/4,dy=h/5;
 c.fillStyle=night?'#000':'#a4a49e';c.fillRect(0,0,w,h);
 if(!night){grain(c,w,h,r,45000);for(let i=0;i<4;i++)for(let j=0;j<5;j++){
   const t=r();c.fillStyle=t>.55?'rgba(225,222,210,.09)':'rgba(52,50,45,.045)';c.fillRect(i*dx,j*dy,dx,dy);
   c.strokeStyle='#dad7c7';c.lineWidth=2.8;c.strokeRect(i*dx,j*dy,dx,dy);
 }}
 for(let j=0;j<5;j++)for(let i=0;i<4;i++){
  const x=(i+.22)*dx,y=(j+.23)*dy,ww=dx*.56,hh=dy*(j===4?.64:.52),t=r();
  if(night){if(t>.69){c.fillStyle=t>.85?'#d5ac71':'#c0cdd1';c.fillRect(x+2,y+2,ww-4,hh-4);c.fillStyle='#222';c.fillRect(x+ww*.5-1,y,2,hh)}continue}
  c.fillStyle='#797a73';c.fillRect(x-2,y-2,ww+4,hh+4);
  const g=c.createLinearGradient(x,y,x+ww*.3,y+hh);g.addColorStop(0,'#a5b4bc');g.addColorStop(.45,'#778e92');g.addColorStop(1,'#4a5956');c.fillStyle=g;c.fillRect(x,y,ww,hh);
  if(t>.5){c.fillStyle='rgba(226,223,211,.4)';c.fillRect(x+ww*.08,y+2,ww*.39,hh-4);
   for(let k=x+4;k<x+ww*.47;k+=5){c.fillStyle='rgba(86,86,80,.15)';c.fillRect(k,y+3,1,hh-5)}}
  c.strokeStyle='#eeeae1';c.lineWidth=3;c.strokeRect(x,y,ww,hh);c.fillStyle='#e8e6dd';c.fillRect(x+ww*.50-1.6,y,3.2,hh);c.fillRect(x-2,y+hh,ww+4,2);
  if(j===4){c.strokeStyle='rgba(218,214,204,.8)';c.lineWidth=1;for(let k=4;k<ww;k+=6){c.beginPath();c.moveTo(x+k,y);c.lineTo(x+k,y+hh);c.stroke()}}
 }
}
const facade=GM('#ffffff','#ffffff',.38);facade.roughness=.94;facade.map=canvasTex((c,w,h)=>panel(c,w,h),1024,1024,true,true);facade.emissiveMap=canvasTex((c,w,h)=>panel(c,w,h,true),512,512,true,true);
const end=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(86);c.fillStyle='#aaa9a2';c.fillRect(0,0,w,h);grain(c,w,h,r,10000);c.strokeStyle='#dad6ca';c.lineWidth=2;c.strokeRect(0,0,w,h)},192,192),roughness:.93});
const brick=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(465);c.fillStyle='#a58772';c.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=-1;i<5;i++){const t=(r()-.5)*30;c.fillStyle=`rgb(${Math.round(144+t)},${Math.round(77+t)},${Math.round(57+t)})`;c.fillRect((i+.5*(j%2))*w/4+.8,j*h/16+.5,w/4-1.6,h/16-1)}grain(c,w,h,r,2400)},128,256),roughness:.94});
const sill=M('#bcbab3',{roughness:.89}),recess=M('#51504a',{roughness:.9});
const palette=['#a6a7a3','#dbdbd1','#2c638f','#74434a','#53675d','#ada7a1'];
const screens=palette.map(color=>M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(464);c.fillStyle=color;c.fillRect(0,0,w,h);grain(c,w,h,r,1200);c.fillStyle='rgba(34,33,29,.22)';for(let x=0;x<w;x+=w/3)c.fillRect(x,0,2,h);c.fillStyle='rgba(230,229,215,.55)';c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3)},128,64,true,false),roughness:.83}));
const glazing=[0,1,2,3].map(i=>M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(465+i),g=c.createLinearGradient(0,0,w*.3,h);g.addColorStop(0,'#a4b5bf');g.addColorStop(.7,'#6c8183');g.addColorStop(1,'#3d4e4d');c.fillStyle=g;c.fillRect(0,0,w,h);const n=i===2?4:3;for(let k=0;k<n;k++){const x=k*w/n;if(r()>.48){c.fillStyle=i===3?'rgba(187,161,129,.42)':'rgba(222,225,214,.35)';c.fillRect(x+4,4,w/n-8,h-8)}c.fillStyle=i===3?'#9e9280':'#ebe9df';c.fillRect(x,0,4,h)}c.fillRect(w-4,0,4,h);c.fillRect(0,0,w,4);c.fillRect(0,h-4,w,4);if(i!==2)c.fillRect(0,h*.31,w,3)},256,128,true,false),roughness:.36,metalness:.09}));
const rail=M('#747771',{roughness:.7,metalness:.2});
const storefront=M('#ffffff',{map:canvasTex((c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#8a9c9c');g.addColorStop(1,'#4d5852');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#e1e0d7';for(let x=0;x<w;x+=w/5)c.fillRect(x,0,4,h);c.fillRect(0,0,w,4);c.fillRect(0,h-4,w,4);c.fillRect(0,h*.26,w,3)},256,128),roughness:.44});
const corrugated=color=>M('#ffffff',{map:canvasTex((c,w,h)=>{c.fillStyle=color;c.fillRect(0,0,w,h);for(let x=0;x<w;x+=w/8){const g=c.createLinearGradient(x,0,x+w/8,0);g.addColorStop(0,'rgba(0,0,0,.25)');g.addColorStop(.4,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(0,0,0,.18)');c.fillStyle=g;c.fillRect(x,0,w/8,h)}grain(c,w,h,rng(472),1600)},128,128),roughness:.7,metalness:.1,side:THREE.DoubleSide});
const blueRoof=corrugated('#2e5a9e'),whiteRoof=corrugated('#e4e5e0'),shutter=corrugated('#deded6');
const poly=i=>parse(DB.trim().split('\n')[i].split('|')[1]),base=P=>Math.max(...P.map(p=>H(...p)));
const frame=(a,b,P)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[-u[1],u[0]];if(inPolyL((a[0]+b[0])/2+n[0]*.3,(a[1]+b[1])/2+n[1]*.3,P))n=n.map(x=>-x);return{L,u,n,at:(s,d)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d]}};
function plane(G,F,g,s0,s1,y0,y1,d,m,rep=[1,1],vRange=null){
 const ge=new THREE.PlaneGeometry(s1-s0,y1-y0),uv=ge.attributes.uv;
 // Each tiled facade uses metric horizontal repeats; crop lower floors on the hidden market side.
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*rep[0],vRange?vRange[0]+uv.getY(i)*(vRange[1]-vRange[0]):uv.getY(i)*rep[1]);
 const o=new THREE.Mesh(ge,m),[x,z]=F.at((s0+s1)/2,d);o.position.set(x,g+(y0+y1)/2,z);o.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(o);
}
function box(G,F,g,s0,s1,y0,y1,d0,d1,m){
 const o=new THREE.Mesh(new THREE.BoxGeometry(s1-s0,y1-y0,d1-d0),m),[x,z]=F.at((s0+s1)/2,(d0+d1)/2);
 o.position.set(x,g+(y0+y1)/2,z);o.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(o);
}
function finish(G,name){const o=bake(G);o.name=name;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});LM.add(o);}
for(const id of [464,465]){
 const P=poly(id),F=frame(P[0],id===464?P[1]:P[3],P),g=base(P),G=new THREE.Group();
 // The street-facing facade only. Five storeys, 15.3m; retain OSM footprint and existing roof profile.
 const y0=id===464?.76:3.2,top=15.3;
 plane(G,F,g,0,F.L,y0,top,.042,facade,[F.L/12,1],[(y0-.76)/(top-.76),1]);
 if(id===464){
  plane(G,F,g,0,F.L,-.05,.75,.085,brick,[F.L,.75/1.23]);
  const E=frame(P[3],P[0],P);plane(G,E,g,0,E.L,.76,15.3,.035,end,[E.L/3,5]);
  plane(G,E,g,0,E.L,0,.75,.085,brick,[E.L,.75/1.23]);
  // Long visible cream low entrance volume, from the historical photo. Location/extent approximate.
  box(G,F,g,27,42,.55,3.1,.08,1.18,sill);
  plane(G,F,g,27.15,41.85,1.28,2.84,1.205,storefront,[2.9,1]);
  box(G,F,g,26.8,42.2,3.1,3.32,.04,1.4,brick);
 }
 // Six visible balcony stacks with varied enclosures; occluded zones approximate, not a current inventory.
 const slots=id===464?[5.2,28.6,44.9,61,77,89]:[17,34,49,64,80,97];
 for(const [i,s] of slots.entries())for(let f=1;f<5;f++){
  const y=.76+f*2.9,w=2.28,d=1.03,k=(i*2+f)%6;
  box(G,F,g,s-w/2-.12,s+w/2+.12,y-.09,y+.09,0,d+.10,sill);
  box(G,F,g,s-w/2,s+w/2,y+.09,y+.93,.02,d,screens[k]);
  if((i+f)%5===0){ // open metal railing above a low parapet
    for(const j of [-.8,-.4,0,.4,.8])box(G,F,g,s+j-.02,s+j+.02,y+.93,y+1.2,d-.02,d+.02,rail);
    box(G,F,g,s-w/2,s+w/2,y+1.15,y+1.2,d-.025,d+.025,rail);
  }else{
   box(G,F,g,s-w/2-.04,s-w/2+.04,y+.93,y+2.48,.02,d,sill);
   box(G,F,g,s+w/2-.04,s+w/2+.04,y+.93,y+2.48,.02,d,sill);
   plane(G,F,g,s-w/2,s+w/2,y+.93,y+2.48,d+.012,glazing[(i+f)%4]);
   box(G,F,g,s-w/2-.07,s+w/2+.07,y+2.48,y+2.57,0,d+.06,sill);
  }
 }
 // Roof profiles unchanged. Replace generic square stacks with thin red-brick vent walls
 // and dark elongated vent openings visible in both photos.
 const ridge=frame([(P[0][0]+P[id===464?3:1][0])/2,(P[0][1]+P[id===464?3:1][1])/2],[(P[id===464?1:3][0]+P[2][0])/2,(P[id===464?1:3][1]+P[2][1])/2],P);
 const rh=Math.min(3.4,Math.hypot(P[0][0]-P[id===464?3:1][0],P[0][1]-P[id===464?3:1][1])*.34);
 for(let k=0;k<6;k++){
  const s=(k+.5)*ridge.L/6,y=15.3+rh,center=ridge.at(s,0);
  // Vent walls run across the ridge, as seen in the oblique views; openings on both broad sides.
  const V={n:F.u,at:(a,d)=>[center[0]+F.n[0]*a+F.u[0]*d,center[1]+F.n[1]*a+F.u[1]*d]};
  const W={n:F.u.map(t=>-t),at:(a,d)=>V.at(a,-d)};
  box(G,V,g,-1.2,1.2,y-.68,y+1.15,-.23,.23,brick);
  for(const side of[V,W])for(let j=0;j<7;j++){const x=-.94+j*.31;plane(G,side,g,x-.085,x+.085,y+.76,y+1.02,.241,recess);}
 }
 finish(G,'lenina-panel-photo-'+id);
}
{
 const G=new THREE.Group(),P=poly(472),g=base(P);
 const F={u:[-.816,.578],n:[.578,.816],at:(s,d)=>[212.1-.816*s+.578*d,569.6+.578*s+.816*d]};
 // Same two existing sloping awnings, now with longitudinal sheet-metal ribs in metric UV.
 for(const [s0,s1,y,m] of [[-.4,13.4,4.55,blueRoof],[13.4,22.4,4.1,whiteRoof]]){
  const verts=[],uv=[];for(const[s,d,h]of[[s0,.1,y],[s1,.1,y],[s1,1.7,2.95],[s0,.1,y],[s1,1.7,2.95],[s0,1.7,2.95]]){
   const [x,z]=F.at(s,d);verts.push(x,g+h+.035,z);uv.push((s-s0)/1.2,(d-.1)/1.6);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.computeVertexNormals();G.add(new THREE.Mesh(geo,m));
 }
 // Closed white shop doors in the second photo (not the open doorway). Existing pillars/signs/arch parapet unchanged.
 const D={n:F.n,at:(s,d)=>[159.2-.816*s+.578*d,617.7+.578*s+.816*d]};
 for(let i=0;i<5;i++)if(i!==2){const s=.15+i*5.15+(i%2?3.2:1.8);plane(G,D,g,s-.45,s+.45,.08,2.17,.171,shutter,[.8,1]);}
 finish(G,'vecherniy-market-photo-materials');
}

export {facade,end,screens,glazing};
