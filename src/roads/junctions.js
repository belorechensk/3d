// Стыки дорожек: полосы с прямыми углами на изломах и вырезание одной поверхности из другой,
// чтобы дорожки не наезжали друг на друга и бордюр не шёл поперёк прохода
import {H} from '../core/height.js';
import {lerp} from '../core/geo.js';

/* края полосы шириной w вдоль P: в вершине излома точка по биссектрисе, ширина полосы не меняется */
function edges(P,w,closed){const h=w/2,n=P.length,L=[],R=[];
 const dir=i=>{const a=P[i],b=P[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]};
 for(let i=0;i<n;i++){const u=i>0?dir(i-1):closed?dir(n-2):dir(0),v=i<n-1?dir(i):closed?dir(0):dir(n-2);
  let x=-u[1]-v[1],z=u[0]+v[0];const l=Math.hypot(x,z);if(l<1e-6){x=-v[1];z=v[0]}else{x/=l;z/=l}
  const k=h/Math.max(.5,x*-v[1]+z*v[0]);L.push([P[i][0]+x*k,P[i][1]+z*k]);R.push([P[i][0]-x*k,P[i][1]-z*k])}
 return{L,R}}
/* четырёхугольники полосы кусками не длиннее step; вершина [x,z,u,v], u поперёк 0..1, v — путь вдоль */
function strip(P,w,{closed=false,step=2}={}){const{L,R}=edges(P,w,closed),Q=[];let s=0;
 for(let i=0;i<P.length-1;i++){const len=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1]),m=Math.max(1,Math.ceil(len/step));
  const at=(E,t,u)=>[lerp(E[i][0],E[i+1][0],t),lerp(E[i][1],E[i+1][1],t),u,s+len*t];
  for(let k=0;k<m;k++){const q=[at(L,k/m,0),at(L,(k+1)/m,0),at(R,(k+1)/m,1),at(R,k/m,1)];q.seg=i;Q.push(q)}s+=len}
 return Q}
const area=P=>{let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s/2};
const box=P=>{const x=P.map(p=>p[0]),z=P.map(p=>p[1]);return[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]};
/* многоугольник минус выпуклый многоугольник: список выпуклых кусков */
function cutOne(P,C){const a=box(P),b=box(C);if(a[2]<=b[0]||a[0]>=b[2]||a[3]<=b[1]||a[1]>=b[3])return[P];
 const s=Math.sign(area(C))||1,out=[];let cur=P;
 for(let i=0;i<C.length&&cur.length>2;i++){const p=C[i],q=C[(i+1)%C.length],ex=q[0]-p[0],ez=q[1]-p[1];if(Math.hypot(ex,ez)<1e-6)continue;
  const d=cur.map(v=>s*(ex*(v[1]-p[1])-ez*(v[0]-p[0]))),ins=[],ous=[];
  cur.forEach((v,j)=>{const k=(j+1)%cur.length,n=cur[k];(d[j]>=0?ins:ous).push(v);if((d[j]>=0)!==(d[k]>=0)){const t=d[j]/(d[j]-d[k]),m=v.map((c,h)=>lerp(c,n[h],t));ins.push(m);ous.push(m)}});
  if(ous.length>2&&Math.abs(area(ous))>1e-4)out.push(ous);cur=ins}
 return out}
const cut=(P,clips)=>clips.reduce((L,C)=>L.flatMap(q=>cutOne(q,C)),[P]);
/* выпуклый кусок в буфер: по рельефу, лицом вверх */
function emit(P,off,B,uvW,v0=0){for(let i=1;i<P.length-1;i++){let a=P[0],b=P[i],c=P[i+1];const ny=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);if(Math.abs(ny)<1e-6)continue;if(ny<0){const t=b;b=c;c=t}
 for(const p of[a,b,c]){B.p.push(p[0],H(p[0],p[1])+off,p[1]);B.u.push(p[2],(p[3]-v0)/uvW)}}}

export {edges,strip,cut,emit};
