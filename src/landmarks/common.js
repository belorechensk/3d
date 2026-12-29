// Материалы и помощники для крупных объектов
import {THREE,lmsg} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,mkB} from '../core/draping.js';
import {disc,ribbon,roadLines} from '../roads/roads.js';
import {foot} from '../buildings/common.js';

/* ================= landmarks: Горпарк, площадь у администрации, стела у автовокзала ================= */
lmsg.textContent='Ставлю аттракционы, фонтаны и стелу…';
const LM=new THREE.Group();scene.add(LM);const hooks=[],nightHooks=[];let parkOn=false,flowerOn=false;
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6,metalness:.05},o));
const glowM=[];const GM=(c,e,k=4)=>{const m=M(c,{emissive:e,emissiveIntensity:0,roughness:.35});m.userData.k=k;glowM.push(m);return m};
const place=(obj,x,z,dy=0,ry=0)=>{obj.position.set(x,H(x,z)+dy,z);obj.rotation.y=ry;obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});LM.add(obj);return obj};
const blockFoot=(x,z,r,n=10)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*6.2832;P.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}foot.push(P)};
const circleP=(x,z,r,n=28)=>{const P=[];for(let i=0;i<n;i++){const a=i/n*6.2832;P.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}return P};
const pavB=mkB();
const pave=(P,block=true)=>{drapedPoly(P,.078,6,3,pavB);if(block)foot.push(P)};
const pathB=mkB(),curbB=mkB();
const path=(P,w)=>{ribbon(P,w,.12,pathB,4);P.forEach(p=>disc(p,w/2,.12,pathB,4));roadLines.push({k:'f',n:'',P,w})};
const stripeTex=(cols,n)=>canvasTex((g,w,h)=>{for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];g.fillRect(i*w/n,0,w/n+1,h)}},256,32,true,true);
function prism(len,wid,rh){const L=len/2,W=wid/2;const v=[-L,0,-W, L,0,-W, L,rh,0, -L,0,-W, L,rh,0, -L,rh,0, L,0,W, -L,0,W, -L,rh,0, L,0,W, -L,rh,0, L,rh,0, L,0,-W, L,0,W, L,rh,0, -L,0,W, -L,0,-W, -L,rh,0];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.computeVertexNormals();return g}
function gableHouse(len,wid,h,rh,wc,rc){const g=new THREE.Group();const b=new THREE.Mesh(new THREE.BoxGeometry(len,h,wid),M(wc,{roughness:.85}));b.position.y=h/2;g.add(b);const r=new THREE.Mesh(prism(len+.6,wid+.8,rh),M(rc,{roughness:.55,side:THREE.DoubleSide}));r.position.y=h;g.add(r);return g}

const setParkOn=v=>(parkOn=v);
const setFlowerOn=v=>(flowerOn=v);
export {hooks,parkOn,M,GM,stripeTex,glowM,place,LM,nightHooks,flowerOn,blockFoot,circleP,pave,curbB,path,gableHouse,pavB,pathB,setParkOn,setFlowerOn};
