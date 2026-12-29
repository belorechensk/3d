// Улицы из DR
import {lmsg} from '../core/loader.js';
import {GP} from '../data/park.js';
import {inPolyL,lerp} from '../core/geo.js';
import {roadSrc} from '../core/center.js';
import {H} from '../core/height.js';
import {mkB,offsetLine} from '../core/draping.js';
import {late} from '../core/late.js';
import {gogolPlan} from '../data/lane-plan.js';

/* ================= roads ================= */
lmsg.textContent='Прокладываю улицы…';
const RW={S:[13,.10],t:[9.5,.095],r:[6.5,.09],u:[6,.09],s:[4,.085],f:[2.4,.12]};
const rB={asph:mkB(),foot:mkB(),walk:mkB(),mark:mkB()};const names={};const seen=new Set();const roadLines=[];
function ribbon(P,w,off,B,uvW,yOff=0){const h=w/2;const pts=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];const len=Math.hypot(b[0]-a[0],b[1]-a[1]);const n=Math.max(1,Math.ceil(len/6));for(let s=0;s<n;s++)pts.push([lerp(a[0],b[0],s/n),lerp(a[1],b[1],s/n)])}pts.push(P[P.length-1]);
 const nr=[];for(let i=0;i<pts.length;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)];const tx=b[0]-a[0],tz=b[1]-a[1],l=Math.hypot(tx,tz)||1;nr.push([-tz/l,tx/l])}
 let acc=0;for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],n0=nr[i],n1=nr[i+1];const seg=Math.hypot(q[0]-p[0],q[1]-p[1]);
  const v=(x,z)=>[x,H(x,z)+off+yOff,z];const L0=v(p[0]+n0[0]*h,p[1]+n0[1]*h),R0=v(p[0]-n0[0]*h,p[1]-n0[1]*h),L1=v(q[0]+n1[0]*h,q[1]+n1[1]*h),R1=v(q[0]-n1[0]*h,q[1]-n1[1]*h);
  B.p.push(...L0,...L1,...R0,...R0,...L1,...R1);const u0=acc/uvW,u1=(acc+seg)/uvW,vw=w/uvW;B.u.push(0,u0,0,u1,vw,u0,vw,u0,0,u1,vw,u1);acc+=seg}}
function disc(p,r,off,B,uvW){const h=(x,z)=>H(x,z)+off;for(let j=0;j<10;j++){const a1=j/10*Math.PI*2,a2=(j+1)/10*Math.PI*2,x2=p[0]+Math.cos(a2)*r,z2=p[1]+Math.sin(a2)*r,x1=p[0]+Math.cos(a1)*r,z1=p[1]+Math.sin(a1)*r;B.p.push(p[0],h(p[0],p[1]),p[1],x2,h(x2,z2),z2,x1,h(x1,z1),z1);B.u.push(p[0]/uvW,p[1]/uvW,(p[0]+Math.cos(a2)*r)/uvW,(p[1]+Math.sin(a2)*r)/uvW,(p[0]+Math.cos(a1)*r)/uvW,(p[1]+Math.sin(a1)*r)/uvW)}}


{const M=[421,445.5],at=(p,x,z)=>Math.hypot(p[0]-x,p[1]-z)<1.5;let n=0;
 roadSrc.forEach(r=>{if(r.n!=='улица 40 лет ВЛКСМ')return;if(at(r.P[0],419.3,443.2)){r.P=[M,...r.P.slice(1)];n++}else if(at(r.P[r.P.length-1],420.1,447.8)){r.P=[...r.P.slice(0,-1),M];n++}});
 if(n===2)roadSrc.push({k:'t',n:'улица 40 лет ВЛКСМ',P:[M,[438,435.2],[456,424.6]]})}
roadSrc.forEach(({k,n,P:P0})=>{let P=P0,bus=false;const st=RW[k]||RW.s;let w=st[0];const off=st[1];if(k==='s'){P=adminDrive(P);if(!P)return}if(n==='улица Ленина'){const q=lenaUnivermag(P);if(!q)return;if(q!==P){P=q;w=12;bus=true}}
 let plan;if(n==='улица Гоголя'){plan=gogolPlan(P);w=plan.w}
 if(k==='f'){ 
  const Dn=[];for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.max(1,Math.ceil(L/2));for(let t=0;t<m;t++)Dn.push([lerp(a[0],b[0],t/m),lerp(a[1],b[1],t/m)])}Dn.push(P[P.length-1]);
  if(Dn.some(p=>inPolyL(p[0],p[1],GP.h))){const R=[];let cur=[];Dn.forEach(p=>{if(inPolyL(p[0],p[1],GP.h)){if(cur.length>1)R.push(cur);cur=[]}else cur.push(p)});if(cur.length>1)R.push(cur);
   R.forEach(Q=>roadLines.push({k,n,P:Q,w}));return}}
 roadLines.push({k,n,P,w,bus,lanes:plan?plan.lanes:bus?3:0,plan});
 if(k!=='f'){ribbon(P,w,off,rB.asph,12);P.forEach(p=>{if(![[456,424.6],[419.1,473.1]].some(e=>Math.hypot(p[0]-e[0],p[1]-e[1])<.5))disc(p,w/2,off,rB.asph,12)});// rd2: у конца отрезка за границей центра торец прямой
 }
 if(n){let len=0;for(let i=1;i<P.length;i++)len+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(!names[n]||names[n].len<len)names[n]={len,P}}});
/* Ленина у универмага: в OSM это основная односторонняя часть (2 полосы) и отдельной линией встречная автобусная полоса
   (psv=yes, vehicle=no) в ~5 м. Рисуем одной проезжей частью в 3 полосы: лишнюю линию убираем, основную расширяем на северо-восток. */
function lenaUnivermag(P){if(P.some(p=>Math.hypot(p[0]+339.8,p[1]+402.9)<2))return null;const z=P.reduce((s,p)=>s+p[1],0)/P.length;return z>-460&&z<-340?offsetLine(P,-1.25):P}
 
function adminDrive(P){const at=(p,x,z,r=3)=>Math.hypot(p[0]-x,p[1]-z)<r,e=P[P.length-1];if(P.every(p=>at(p,-57.5,-22,5)))return null;const i=P.findIndex(p=>at(p,-56,-20));return at(P[0],-99,7)&&i>0&&i<P.length-1?null:P}// сам заезд рисуется стоянкой по бордюрам, блок vz

late.roadLines=roadLines;
export {RW,rB,roadLines,ribbon,disc,names};
