// Металлические ограждения вдоль бордюров: где они видны на фото улиц (2021). Столбики через 2,4 м и две трубы
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {offsetLine} from '../core/draping.js';
import {roadLines} from './roads.js';
import {distSeg} from '../core/occupancy.js';
import {tri} from '../buildings/common.js';

const RUNS=[// ось улицы, отступ от оси, улица
 [[[-305,74],[-234,179],[-220,200],[-211,214],[-167,279]],[5.2,-5.2],'Интернациональная улица'],
 // фото 29.12.2026: напротив B|Braun и у перекрёстка со Щорса
 [[[-365,-21],[-385,-53]],[-5.8],'Интернациональная улица'],
 [[[-500,-155],[-470,-173]],[5.8],'улица Щорса'],
 [[[-448,-186],[-412,-208]],[-5.8],'улица Щорса'],
 // Красная у дома 84 (фото 29.12.2026): у дальнего тротуара и на углу напротив
 [[[-495,-390.2],[-525,-374.3]],[0],'Красная улица'],
 [[[-476.8,-411.2],[-487.5,-405.8]],[0],'Красная улица']];
const B={p:[],n:[],c:[]},col=new THREE.Color('#9ea3a6');
function bar(a,b,y0,y1,r){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l*r,nz=dx/l*r,ux=dx/l*r,uz=dz/l*r;
 const P=(p,sx,sz,y)=>[p[0]+sx,y,p[1]+sz];const A=a,Bp=b;
 const q=[P(A,-nx-ux,-nz-uz,y0),P(Bp,-nx+ux,-nz+uz,y0),P(Bp,nx+ux,nz+uz,y0),P(A,nx-ux,nz-uz,y0),P(A,-nx-ux,-nz-uz,y1),P(Bp,-nx+ux,-nz+uz,y1),P(Bp,nx+ux,nz+uz,y1),P(A,nx-ux,nz-uz,y1)];
 for(const[i,j,k,m]of[[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]]){tri(B,q[i],q[j],q[k],col);tri(B,q[i],q[k],q[m],col)}}
const near=(x,z,name)=>roadLines.some(r=>{if(r.n===name)return false;const g=r.w/2+(r.k==='f'?1:3.5);for(let i=0;i<r.P.length-1;i++)if(distSeg(x,z,r.P[i],r.P[i+1])<g)return true;return false});
for(const[L,offs,name]of RUNS)for(const d of offs){const O=offsetLine(L,d);let prev=null;
 for(let i=0;i<O.length-1;i++){const a=O[i],b=O[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(len/2.4));
  for(let k=0;k<=n;k++){const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n;if(near(x,z,name)){prev=null;continue}const y=H(x,z);
   bar([x-.001,z],[x+.001,z],y,y+1.05,.03);
   if(prev){const ya=prev[1];// две трубы между столбиками, по высоте земли
    for(const h of[.45,1.0])bar(prev[0],[x,z],(ya+y)/2+h-.025,(ya+y)/2+h+.025,.025)}
   prev=[[x,z],y]}}}
if(B.p.length){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.4}));m.castShadow=m.receiveShadow=true;m.name='railings';scene.add(m)}
