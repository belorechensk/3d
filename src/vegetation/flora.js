// Сборщик геометрии растений и хвоя
import {THREE} from '../core/loader.js';
import {canvasTex} from '../core/textures.js';

/* ================= flora (fl): сборщик геометрии растений и хвоя ================= */
function flRng(sd){let s=sd%2147483647||1;return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function flBuf(){const p=[],n=[],u=[],c=[];
 const v=(a,nn,uv,col)=>{p.push(a[0],a[1],a[2]);n.push(nn[0],nn[1],nn[2]);u.push(uv[0],uv[1]);c.push(col[0],col[1],col[2])};
 const tri=(a,b,d,nn,col,uv=[[0,0],[1,0],[.5,1]],two=false)=>{v(a,nn,uv[0],col);v(b,nn,uv[1],col);v(d,nn,uv[2],col);if(two){v(a,nn,uv[0],col);v(d,nn,uv[2],col);v(b,nn,uv[1],col)}};
 const geo=()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g};
 return{tri,v,geo,count:()=>p.length/9}}
const flAdd=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const flNorm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]};
const flCross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const flRGB=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
// сужающаяся ветка из n граней; u,v - развёртка коры
function flLimb(B,a,b,r0,r1,n,col,vv=[0,1]){const d=flNorm(flAdd(b,a,-1));let s=flCross(d,[1,0,0]);if(Math.hypot(...s)<.1)s=flCross(d,[0,0,1]);s=flNorm(s);const w=flCross(d,s);
 const out=i=>{const t=i/n*6.2832;return flAdd([s[0]*Math.cos(t),s[1]*Math.cos(t),s[2]*Math.cos(t)],w,Math.sin(t))};
 for(let i=0;i<n;i++){const o=out(i),q=out(i+1),A=flAdd(a,o,r0),C=flAdd(a,q,r0),D=flAdd(b,q,r1),E=flAdd(b,o,r1),u0=i/n,u1=(i+1)/n;
  B.v(A,o,[u0,vv[0]],col);B.v(C,q,[u1,vv[0]],col);B.v(D,q,[u1,vv[1]],col);B.v(A,o,[u0,vv[0]],col);B.v(D,q,[u1,vv[1]],col);B.v(E,o,[u0,vv[1]],col)}}
// хвойная лапа: от a к концу b, ширина w, гребень приподнят; 4 треугольника с обеих сторон
function flFrond(B,a,b,w,lift,col,nn){const d=flAdd(b,a,-1),side=flNorm(flCross(d,[0,1,0]));const m=flAdd(a,d,.5),c=flAdd(m,[0,lift,0]),L=flAdd(m,side,w/2),R=flAdd(m,side,-w/2);
 B.tri(a,L,c,nn,col,[[.5,0],[0,.5],[.5,.5]],true);B.tri(a,c,R,nn,col,[[.5,0],[.5,.5],[1,.5]],true);B.tri(c,L,b,nn,col,[[.5,.5],[0,.5],[.5,1]],true);B.tri(c,b,R,nn,col,[[.5,.5],[.5,1],[1,.5]],true)}
const flNeedleTex=canvasTex((g,w,h)=>{g.clearRect(0,0,w,h);const R=flRng(71);g.lineCap='round';
 for(let i=0;i<520;i++){const t=R(),y=(1-t)*h*.97,half=w*.5*Math.min(1,.35+1.5*Math.min(t,1-t)),sd=R()<.5?-1:1,x=w/2+sd*R()*half*.62,l=200+R()*55|0;g.strokeStyle=`rgb(${l},${l},${l})`;g.lineWidth=3+R()*3;g.beginPath();g.moveTo(x,y);g.lineTo(x+sd*(10+R()*half*.45),y-8-R()*20);g.stroke()}
 g.strokeStyle='#b9b0a4';g.lineWidth=6;g.beginPath();g.moveTo(w/2,h);g.lineTo(w/2,h*.06);g.stroke()},128,256,true,false);
const flNeedleM=new THREE.MeshStandardMaterial({color:0xffffff,map:flNeedleTex,alphaTest:.4,roughness:.92,vertexColors:true});

export {flRng,flBuf,flAdd,flNorm,flCross,flRGB,flLimb,flNeedleM,flFrond,flNeedleTex};
