// Граница центра и отбор построек
import {DB,DB_BASE} from '../data/db.js';
import {DR} from '../data/dr.js';
import {DA} from '../data/da.js';
import {DT} from '../data/dt.js';
import {inPoly,lerp,ll,parse} from './geo.js';

/* ================= граница центра ================= */
// ЮЗ — Интернациональная, СВ — улица Мира (обе внутри; у угла Мира и Щорса запас 60 м), ЮВ — улица 40 лет ВЛКСМ (внутри, за ней ничего)
const CENTER=[[-559,-309],[-590,-360],[-525,-470],[-570,-640],[-490,-790],[-400,-870],[-205,-870],[-190,-840],[-95,-745],[-46,-633],[18,-485],[46,-417],[48,-390],[22,-360],[61,-271],[123,-124],[168,-27],[242,127],[328,282],[367,353],[418,436],[424,470],[291,556],[226,598],[101,679],[88,674],[1,546],[-82,428],[-126,364],[-179,286],[-317,81],[-377,-14]];
const inCenter=(x,z)=>inPoly(x,z,CENTER);
// за границей, но в сцене: детсады «Росинка», «Василёк», «Теремок» и спортшкола №1 на Интернациональной, 2А–7 (OSM, docs/sources/interka-khimik.md)
const OUTSIDE=new Set([474,475,476,477]);
const centroid=P=>{let x=0,z=0;P.forEach(p=>{x+=p[0];z+=p[1]});return[x/P.length,z/P.length]};
// мелкие домики и гаражи, стоящие кучками на краю, убираем
const CLEAR=[[[60,240],[242,115],[445,450],[270,560],[105,298]],[[20,-175],[70,-200],[130,-105],[70,-85]],[[-195,-842],[-90,-750],[-40,-635],[24,-486],[53,-417],[52,-385],[18,-362],[-6,-385],[-33,-452],[-97,-600],[-204,-835]]];
const bKeep=(()=>{const originalCount=DB_BASE.trim().split('\n').length;const T=DT.trim().split('\n').map(l=>{const[a,b,t]=l.split(',');const[x,z]=ll(+b,+a);return{x,z,t}});
 return DB.trim().split('\n').map((line,i)=>{const[lv,cs]=line.split('|');const P=parse(cs);if(P.length<3)return null;const[x,z]=centroid(P);if(!inCenter(x,z)&&!OUTSIDE.has(i))return null;
  let tg=null,bd=12;T.forEach(t=>{const d=Math.hypot(t.x-x,t.z-z);if(d<bd){bd=d;tg=t.t}});
  let A=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];A+=a[0]*b[1]-b[0]*a[1]});A=Math.abs(A)/2;
  const small=A<250&&+lv<3&&(!tg||/^(detached|garages?)$/.test(tg));return i<originalCount&&small&&CLEAR.some(C=>inPoly(x,z,C))?null:P})})();
// отрезает ломаную по границе центра, возвращает куски внутри
function clipCenter(P){const out=[];let cur=null;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],ts=[0,1];
 CENTER.forEach((c,j)=>{const d=CENTER[(j+1)%CENTER.length];const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1],den=rx*sz-rz*sx;if(!den)return;const t=((c[0]-a[0])*sz-(c[1]-a[1])*sx)/den,u=((c[0]-a[0])*rz-(c[1]-a[1])*rx)/den;if(t>0&&t<1&&u>=0&&u<=1)ts.push(t)});
 ts.sort((p,q)=>p-q);const at=t=>t===0?a:t===1?b:[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
 for(let k=0;k<ts.length-1;k++){const m=at((ts[k]+ts[k+1])/2);if(inCenter(m[0],m[1])){const p=at(ts[k]),q=at(ts[k+1]);if(!cur||Math.hypot(cur[cur.length-1][0]-p[0],cur[cur.length-1][1]-p[1])>.01){cur=[p];out.push(cur)}cur.push(q)}else cur=null}}
 return out}

// дороги по границе; дворовые проезды и тропинки, ведущие после расчистки в никуда, подрезаем с висячего конца
const roadSrc=(()=>{const src=[],dup=new Set();DR.trim().split('\n').forEach(line=>{if(dup.has(line))return;dup.add(line);const[k,n,cs]=line.split('|');if(/^((Садовый|Рабочий) переулок|переулок Мира)$/.test(n))return;clipCenter(parse(cs)).forEach(P=>src.push({k,n,P}))});
 const seg2=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];const t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz)};
 const near=(p,P,d,closed)=>{for(let i=0;i<P.length-(closed?0:1);i++)if(seg2(p,P[i],P[(i+1)%P.length])<d)return true;return false};
 const parks=DA.trim().split('\n').filter(l=>/^(park|plaza|stadium)\|/.test(l)).map(l=>parse(l.split('|')[1])).filter(P=>inCenter(...centroid(P)));
 const useful=p=>bKeep.some(P=>P&&near(p,P,22,true))||parks.some(P=>inPoly(p[0],p[1],P));
 const minor=src.filter(r=>'suf'.includes(r.k));
 minor.forEach(r=>{const Q=[r.P[0]];for(let i=1;i<r.P.length;i++){const a=r.P[i-1],b=r.P[i];const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let s=1;s<=n;s++)Q.push(s===n?b:[lerp(a[0],b[0],s/n),lerp(a[1],b[1],s/n)])}r.P=Q});
 for(let pass=0;pass<4;pass++)minor.forEach(r=>{const free=p=>!src.some(o=>o!==r&&o.P.length>1&&near(p,o.P,3));
  for(const end of[0,1]){if(r.P.length<2)break;if(!free(r.P[end?r.P.length-1:0]))continue;
   while(r.P.length>1){const p=r.P[end?r.P.length-1:0];if(useful(p)||!free(p)&&pass>0)break;end?r.P.pop():r.P.shift()}}});
 return src.filter(r=>r.P.length>1)})();

export {inCenter,centroid,roadSrc,bKeep,CENTER};
