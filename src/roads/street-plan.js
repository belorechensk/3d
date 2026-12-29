// Одностороннее движение, переходы, въезд у администрации, площадь Афганцев
import {inPolyL} from '../core/geo.js';
import {canvasTex} from '../core/textures.js';
import {mkB} from '../core/draping.js';

/* ---------- УЛИЧНАЯ СЕТЬ: одностороннее движение, тротуары, бордюры, переходы, разметка ---------- */
// односторонние участки: oneway=yes в OpenStreetMap; направление движения = порядок точек в DR (диапазоны по z)
const ONEWAY={'улица Ленина':[-470,245],'Интернациональная улица':[-340,360]};// Ленина: универмаг → Гоголя (на юго-восток); Интернациональная: Гоголя → Красная (на северо-запад)
const SIGNALS=[[63,239],[229,133],[-114,357],[408,450],[102,663,1]];// highway/crossing=traffic_signals (OSM); с 1 — только если здесь есть перекрёсток (ждёт ул. 40 лет ВЛКСМ)
const CROSSINGS=[[-364,-437],[-360,-439],[-289,-281],[-142,-59],[29,191],[74,254],[50,245],[75,232],[52,224],[-105,370],[-121,363],[-101,349],[-125,341],[-51,-493],[48,-266],[176,23],[282,524],[271,550],[286,549],[263,538],[291,538],[266,520],[224,462],[395,428],[415,466],[-413,-98],[-297,69],[-316,57]];// highway=crossing (OSM)
const CURB={p:[],u:[]};
 
const rd2Twin=new Set([24,27,2,4,23]);
const isOneWay=r=>{const q=ONEWAY[r.n];if(!q||r.k==='f')return false;const z=r.P.reduce((s,p)=>s+p[1],0)/r.P.length;return z>q[0]&&z<q[1]};


const paverTex=canvasTex((g,w,h)=>{let k=91;const r=()=>(k=(k*48271)%2147483647)/2147483647;g.fillStyle='#8f8f8f';g.fillRect(0,0,w,h);
 for(let j=0;j<12;j++)for(let i=-1;i<6;i++){const v=205+r()*50|0;g.fillStyle=`rgb(${v},${v},${v-3})`;g.fillRect(i*w/6+(j%2)*w/12+1.5,j*h/12+1.5,w/6-3,h/12-3)}},256,256);
const WK={lena:mkB(),red:mkB(),asph:mkB(),lawn:mkB(),yellow:mkB(),zw:mkB(),zy:mkB()};
// потёртая дорожная краска переходов (не светится)
const wearTex=canvasTex((g,w,h)=>{let k=17;const r=()=>(k=(k*48271)%2147483647)/2147483647;g.fillStyle='#d6d6d6';g.fillRect(0,0,w,h);for(let i=0;i<2600;i++){const v=110+r()*140|0;g.fillStyle=`rgba(${v},${v},${v},.45)`;g.fillRect(r()*w,r()*h,1+r()*4,1+r()*3)}},128,128);
 
function vzBez(a,c,b){return Array.from({length:11},(_,i)=>{const t=i/10,u=1-t;return[u*u*a[0]+2*u*t*c[0]+t*t*b[0],u*u*a[1]+2*u*t*c[1]+t*t*b[1]]})}
const VZ=(()=>{// бордюр от кромки Ленина (со скруглением): сторона площади до ворот, сторона парка, восточный край
 const sq=[...vzBez([-102.83,-7.99],[-100,-3.8],[-95,-3.8]),[-79.5,-13.6],[-71.7,-29.8],[-76.8,-36.7],[-66.2,-42.8],[-63.8,-44.5]];
 const park=[...vzBez([-90.11,11.05],[-92.9,6.9],[-89.7,3.07]),[-86.7,-.4],[-81.9,3.8],[-64,-8.2],[-48.5,-19.2],[-48,-21.45]];
 const east=[[-61.3,-40.9],[-56,-33.5],[-49.4,-23.9]];
 // асфальт: чуть заходит на проезжую часть Ленина (там рвётся уличный бордюр), за воротами — проезд во двор вдоль торца
 const poly=[[-103.35,-7.65],...sq,[-52.3,-52.4],[-49.8,-48.8],...east,...park.slice().reverse(),[-90.6,11.4]];
 return{sq,park,east,poly}})();


const AFG=(()=>{const at=(t,d=0)=>{const o=4.83+2.5*t/53.7+d;return[-281-.4841*t+.875*o,-286-.875*t-.4841*o]};
 const rest=[[-287,-326],[-283,-326],[-277,-329],[-270,-334],[-247,-348],[-236,-356],[-227,-354],[-228,-345],[-222,-333],[-232,-320],[-243,-302],[-253,-291],[-270,-294]];
 return{at,rest,P:[at(8.9,-.1),at(44,-.1),...rest],cut:[at(8.9,-1.6),at(44,-1.6),...rest],/* здесь нет уличного бордюра на старой прямой линии */noCurb:[at(8,-1),at(8,-.12),at(53,-.12),at(53,-2.8)],zebra:18.3}})();
 
// точка газона, залезшая на стоянку, отодвигается за бордюр
function vzOut(p){if(!inPolyL(p[0],p[1],VZ.poly))return p;let best=p,bd=1e9;for(let i=0;i<VZ.sq.length-1;i++){const a=VZ.sq[i],b=VZ.sq[i+1],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz))),q=[a[0]+dx*t,a[1]+dz*t],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(d<bd){bd=d;best=q}}
 const k=.2/(bd||1);return[best[0]+(best[0]-p[0])*k,best[1]+(best[1]-p[1])*k]}

export {SIGNALS,CROSSINGS,CURB,rd2Twin,isOneWay,paverTex,WK,wearTex,VZ,AFG,vzOut,ONEWAY};
