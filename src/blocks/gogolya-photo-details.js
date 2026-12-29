// Гоголя 53 и бывш. «Домострой»: уточнение видимых материалов по пяти CC BY-SA 3.0 кадрам.
// Igor_S 1042566/68, 1042533/622; nachsek 159652. Исторические фото, размеры оценочные.
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {DB} from '../data/db.js';
import {parse,inPolyL} from '../core/geo.js';
import {canvasTex} from '../core/textures.js';
import {LM,M,GM} from '../landmarks/common.js';
import {bake} from '../park/figures.js';
import {geoFrom} from '../core/draping.js';

const rng=s=>()=>((s=s*48271%2147483647)/2147483647);
const noise=(c,w,h,r,n=2000)=>{for(let i=0;i<n;i++){c.fillStyle=r()<.5?'rgba(56,53,48,.10)':'rgba(245,242,231,.13)';c.fillRect(r()*w,r()*h,.7+r()*2,.7+r()*2)}};
const panel=(c,w,h,spanX,spanY,windows)=>{const r=rng(1042622),dx=w*3.0/spanX,dy=h*2.9/spanY;
 c.fillStyle='#afaca4';c.fillRect(0,0,w,h);
 for(let y=0,row=0;y<h;y+=dy,row++)for(let x=0,col=0;x<w;x+=dx,col++){
   const k=(r()-.5)*15;c.fillStyle=`rgb(${Math.round(192+k)},${Math.round(190+k)},${Math.round(181+k)})`;
   c.fillRect(x+1,y+1,dx-2,dy-2);c.fillStyle='rgba(245,242,229,.24)';c.fillRect(x+1,y+1,dx-2,1);
   if(windows){const ww=dx*.57,hh=dy*.57,xx=x+(dx-ww)/2,yy=y+dy*.22;
    c.fillStyle='#827e75';c.fillRect(xx-2,yy-2,ww+4,hh+4);
    c.fillStyle='#d9d9d0';c.fillRect(xx,yy,ww,hh);const t=r(),gr=c.createLinearGradient(xx,yy,xx+ww,yy+hh);gr.addColorStop(0,t<.16?'#aaa89c':'#71828b');gr.addColorStop(1,t<.16?'#77736b':'#3c4a4d');c.fillStyle=gr;c.fillRect(xx+2,yy+2,ww-4,hh-4);
    if(t>.58){c.fillStyle=t>.82?'rgba(219,210,184,.54)':'rgba(201,216,215,.36)';c.fillRect(xx+ww*.53,yy+3,ww*.43,hh-6)}
    c.fillStyle='#dadbd3';c.fillRect(xx+ww*.5-1,yy,2,hh);if(col%3===1)c.fillRect(xx,yy+hh*.32,ww,2);c.fillRect(xx-2,yy+hh,ww+4,2)}
 }
 noise(c,w,h,r,Math.min(16000,w*h/20));
};
const facade=GM('#ffffff','#ffffff',.55);facade.roughness=.91;facade.metalness=0;
facade.map=canvasTex((c,w,h)=>panel(c,w,h,98.5,23.2,true),2048,512,true,false);
facade.emissiveMap=canvasTex((c,w,h)=>{const r=rng(53),dx=w*3/98.5,dy=h*2.9/23.2;c.fillStyle='#000';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){if(r()<.25){c.fillStyle=r()<.7?'#d4a86f':'#b3cbd0';c.fillRect(x+dx*.24,y+dy*.25,dx*.52,dy*.51);c.fillStyle='#303030';c.fillRect(x+dx*.5,y+dy*.25,1,dy*.51)}}},1024,256,true,false);
const end=M('#ffffff',{map:canvasTex((c,w,h)=>panel(c,w,h,12,8.7,false),256,256,true,true),roughness:.95,metalness:0});
const balcony=(i)=>M('#ffffff',{map:canvasTex((c,w,h)=>{
 const r=rng(1042566+i),gr=c.createLinearGradient(0,0,w*.2,h);gr.addColorStop(0,i===3?'#9b9587':'#77858b');gr.addColorStop(1,i===3?'#5e594c':'#47545a');c.fillStyle=gr;c.fillRect(0,0,w,h);
 const n=i===2?4:3;for(let k=0;k<n;k++){const x=k*w/n,t=r();if(t>.48){c.fillStyle=i===3?'rgba(191,164,119,.45)':'rgba(225,226,215,.31)';c.fillRect(x+4,3,w/n-8,h-6);for(let q=x+8;q<x+w/n-4;q+=6){c.fillStyle='rgba(84,84,78,.13)';c.fillRect(q,4,2,h-8)}}}
 c.fillStyle=i===3?'#a69782':i===1?'#dcddd6':'#90989a';for(let x=0;x<=w;x+=w/n)c.fillRect(x-2,0,4,h);c.fillRect(0,h-4,w,4);c.fillRect(0,0,w,4);if(i%2)c.fillRect(0,h*.36,w,3);
 },256,128,true,false),roughness:.38,metalness:.09});
const panes=[0,1,2,3].map(balcony);
// Витринные рамы и условное внутреннее отражение у двух видимых по фото входов.
const storefront=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(1042568);c.fillStyle='#e7e5db';c.fillRect(0,0,w,h);for(let i=0;i<5;i++){const x=i*w/5,ww=w/5;
 const g=c.createLinearGradient(x,0,x+ww,h);g.addColorStop(0,'#839295');g.addColorStop(.5,'#4b5b5b');g.addColorStop(1,'#323d3a');c.fillStyle=g;c.fillRect(x+3,3,ww-6,h-6);
 c.fillStyle='rgba(223,232,221,.19)';c.fillRect(x+5,4,ww*.25,h-8);if(r()<.5){c.fillStyle='rgba(174,146,109,.2)';c.fillRect(x+ww*.48,h*.48,ww*.42,h*.46)}
 c.fillStyle='#e7e5db';c.fillRect(x+3,h*.27,ww-6,3)}
 },512,192,true,false),roughness:.35,metalness:.08});
const canopyWhite=M('#dfded6',{roughness:.78}),canopyBlue=M('#214f9e',{roughness:.65,metalness:.1});
const tile=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(53);c.fillStyle='#8f6d59';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){let k=(r()-.5)*20;c.fillStyle=`rgb(${Math.round(171+k)},${Math.round(120+k)},${Math.round(91+k)})`;c.fillRect(i*w/4+1,j*h/4+1,w/4-2,h/4-2)}noise(c,w,h,r,1800)},128,128),roughness:.9});
const railBlue=M('#284f9e',{roughness:.62,metalness:.15}),railWhite=M('#e3e2d8',{roughness:.6,metalness:.15});
const glass=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(1042533),g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#9eb4bd');g.addColorStop(.45,'#647f92');g.addColorStop(1,'#344553');c.fillStyle=g;c.fillRect(0,0,w,h);
 for(let i=0;i<18;i++){const x=r()*w,y=r()*h,rad=8+r()*26,p=c.createRadialGradient(x,y,0,x,y,rad);p.addColorStop(0,'rgba(209,231,222,.11)');p.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=p;c.fillRect(x-rad,y-rad,2*rad,2*rad)}
 c.fillStyle='rgba(221,237,241,.13)';c.beginPath();c.moveTo(0,0);c.lineTo(w*.27,0);c.lineTo(w*.76,h);c.lineTo(w*.49,h);c.closePath();c.fill()},128,256,true,false),roughness:.24,metalness:.18});
const roof=M('#ffffff',{map:canvasTex((c,w,h)=>{for(let x=0;x<w;x++){const a=(x/w*6)%1,v=Math.sin(a*Math.PI)**2;c.fillStyle=`rgb(${Math.round(41+v*20)},${Math.round(77+v*23)},${Math.round(124+v*28)})`;c.fillRect(x,0,1,h)}},128,128,true,true),roughness:.65,metalness:.16,side:THREE.DoubleSide});
const poly=i=>parse(DB.trim().split('\n')[i].split('|')[1]);
const frame=(a,b,P)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[-u[1],u[0]];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(inPolyL(m[0]+n[0]*.3,m[1]+n[1]*.3,P))n=n.map(k=>-k);return{L,u,n,at:(s,d)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d]}};
const plane=(G,F,g,s0,s1,y0,y1,d,m,repeat=null)=>{const ge=new THREE.PlaneGeometry(s1-s0,y1-y0),uv=ge.attributes.uv;for(let i=0;repeat&&i<uv.count;i++)uv.setXY(i,uv.getX(i)*repeat[0],uv.getY(i)*repeat[1]);
 const o=new THREE.Mesh(ge,m),[x,z]=F.at((s0+s1)/2,d);o.position.set(x,g+(y0+y1)/2,z);o.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(o);return o};
const box=(G,F,g,s0,s1,y0,y1,d0,d1,m)=>{const ge=new THREE.BoxGeometry(s1-s0,y1-y0,d1-d0),a=ge.attributes.position,n=ge.attributes.normal,uv=ge.attributes.uv;
 if(m===tile)for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?a.getZ(i):a.getX(i))/1.1,(Math.abs(n.getY(i))>.5?a.getZ(i):a.getY(i))/1.1);
 const o=new THREE.Mesh(ge,m),[x,z]=F.at((s0+s1)/2,(d0+d1)/2);o.position.set(x,g+(y0+y1)/2,z);o.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(o);return o};
const bar=(G,F,g,a,b,m)=>{const A=F.at(a[0],a[2]),B=F.at(b[0],b[2]),v=new THREE.Vector3(A[0],g+a[1],A[1]),w=new THREE.Vector3(B[0],g+b[1],B[1]),d=w.clone().sub(v),o=new THREE.Mesh(new THREE.BoxGeometry(.048,d.length(),.048),m);o.position.copy(v).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());G.add(o)};
const finish=(G,name)=>{const o=bake(G);o.name=name;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});LM.add(o)};
{
 const P=poly(16),g=Math.max(...P.map(p=>H(...p))),F=frame(P[3],P[0],P),E=frame(P[2],P[3],P),G=new THREE.Group();
 // Только фасад на Гоголя и видимый глухой западный торец; дворовые фасады не домысливаем.
 plane(G,F,g,0,F.L,3.7,26.9,.045,facade);
 plane(G,E,g,0,E.L,0,26.9,.14,end,[E.L/12,26.9/8.7]);
 const ss=[2.4,6.4,22,29,36,52,59,75,82,93];
 for(const s of ss)for(let f=1;f<9;f++){
  const y=f*2.9+.05;plane(G,F,g,s-1.40,s+1.40,y+1.055,y+2.545,.87,panes[(Math.floor(s)+f*3)%4]);
 }
 // По кадрам крупным планом: белый переплёт витрин и выступающий козырёк.
 // Две ближайшие входные зоны из текущей разметки, без утверждения названий арендаторов.
 for(const s of [6,27]){
   plane(G,F,g,s-2.25,s+2.25,.72,2.92,.145,storefront);
   box(G,F,g,s-2.3,s+2.3,3.03,3.19,.15,1.58,canopyWhite);
   box(G,F,g,s-2.3,s+2.3,3.19,3.42,1.50,1.60,canopyBlue);
 }
 // Уже существующие пять площадок крылец: добавляем проступи и наклонные поручни.
 // Число и места площадок сохраняем, новые ступени условны по кадрам 1042566/68.
 for(const s of [6,27,49,71,90]){
  const mat=s<10?railBlue:railWhite;
  for(let i=0;i<3;i++){const d0=1.7+i*.31,h=.465-i*.155;box(G,F,g,s-2.18,s+2.18,-.4,h,d0,d0+.31,tile)}
  for(const dx of [-2.21,2.21]){const x=s+dx;bar(G,F,g,[x,1.51,1.68],[x,.91,2.72],mat);for(const t of[0,.5,1])bar(G,F,g,[x,.62*(1-t),1.68+t*1.04],[x,1.51-.6*t,1.68+t*1.04],mat)}
 }
 finish(G,'gogolya-53-photo-detail');
}
{
 const D=[-111,325.7],C=[-125.5,304.2],A=[-100.3,318.5],B=[-114.8,296.9],P=poly(21),g=Math.max(...P.map(p=>H(...p))),G=new THREE.Group();
 const SW=frame(D,C,[D,C,B,A]),SE=frame(D,A,[D,C,B,A]);
 // Витражи лестницы и входа: карты разных стеклопакетов поверх существующего заполнения, синие стойки остаются видимыми.
 for(let i=0;i<6;i++)for(const [y0,y1] of [[.24,1.72],[1.91,3.42],[3.62,5.12],[5.32,7.04]])plane(G,SW,g,i*1.16+.06,(i+1)*1.16-.06,y0,y1,.71,glass);
 for(let i=0;i<4;i++)for(const [y0,y1] of [[.24,1.72],[1.91,3.42],[3.62,5.12],[5.32,7.04]])plane(G,SE,g,i*.78+.06,(i+1)*.78-.06,y0,y1,.41,glass);
 for(const s of [8.9,11.55,14.2])for(const k of[-.68,0,.68])plane(G,SW,g,s+k-.285,s+k+.285,5.06,6.04,.11,glass);
 for(let i=0;i<6;i++){const a=3.1+i*1.05+.07,b=3.1+(i+1)*1.05-.07;for(const[y0,y1]of[[.48,2.54],[2.7,3.29]])if(i!==2&&i!==3||y0>2)plane(G,SE,g,a,b,y0,y1,.105,glass)}
 // Существующие скаты без изменения конька или контура; профиль синих листов по скату.
 const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],R0=mid(D,A),R1=mid(C,B);
 for(const[a,b]of[[D,C],[A,B]]){const v=(p,y)=>[p[0],g+y,p[1]],pts=[v(a,6.87),v(b,6.87),v(R1,8.37),v(R0,8.37)],p=[],u=[],axis=new THREE.Vector3(...pts[1]).sub(new THREE.Vector3(...pts[0])).normalize(),up=new THREE.Vector3(...pts[3]).sub(new THREE.Vector3(...pts[0])).normalize();
  for(const i of[0,1,2,0,2,3]){p.push(...pts[i]);const q=new THREE.Vector3(...pts[i]).sub(new THREE.Vector3(...pts[0]));u.push(q.dot(axis)/1.2,q.dot(up)/2)}
  const o=new THREE.Mesh(geoFrom(p,u),roof);G.add(o)}
 finish(G,'domostroy-photo-detail');
}
