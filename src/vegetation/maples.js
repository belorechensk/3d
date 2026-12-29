// Клёны и смена сезонов
import {THREE} from '../core/loader.js';
import {rnd,setSeed} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {trees} from './tree-places.js';

// клён: ровный ствол, скелетные ветви от 2,3 м, округлая широкая крона; геометрия из настоящих ветвей
function mapleGeo(sd){setSeed(sd);const wp=[],lp=[],ln=[],lu=[];const V=(x,y,z)=>new THREE.Vector3(x,y,z);const C=V(0,5.4,0);
 const limb=(a,b,r0,r1,n)=>{const d=b.clone().sub(a).normalize();const u=V(1,0,0).cross(d);if(u.lengthSq()<1e-4)u.set(0,0,1);u.normalize();const w=d.clone().cross(u);
  const ring=(c,r,i)=>{const t=i/n*6.2832;return c.clone().addScaledVector(u,Math.cos(t)*r).addScaledVector(w,Math.sin(t)*r)};
  for(let i=0;i<n;i++){const p=ring(a,r0,i),q=ring(a,r0,i+1),e=ring(b,r1,i+1),f=ring(b,r1,i);for(const v of[p,q,e,p,e,f])wp.push(v.x,v.y,v.z)}};
 const leaf=p=>{const c=p.clone().add(V((rnd()-.5)*.7,(rnd()-.5)*.6,(rnd()-.5)*.7));const out=c.clone().sub(C).normalize().add(V(0,.7,0)).normalize();
  const u=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize(),w=u.clone().cross(V(rnd()-.5,rnd()-.5,rnd()-.5)).normalize(),h=.3+rnd()*.14;
  const q=(i,j)=>c.clone().addScaledVector(u,i*h).addScaledVector(w,j*h);const Q=[[q(-1,-1),0,0],[q(1,-1),1,0],[q(1,1),1,1],[q(-1,1),0,1]];
  for(const k of[0,1,2,0,2,3,0,2,1,0,3,2]){const[v,s,t]=Q[k];lp.push(v.x,v.y,v.z);ln.push(out.x,out.y,out.z);lu.push(s,t)}};
 const grow=(a,dir,len,r,dp)=>{const mid=a.clone().addScaledVector(dir,len*.55).add(V((rnd()-.5)*len*.16,(rnd()-.5)*len*.1,(rnd()-.5)*len*.16));const b=a.clone().addScaledVector(dir,len).add(V(0,len*.08,0));
  const n=dp>2?6:dp>1?4:3;limb(a,mid,r,r*.82,n);limb(mid,b,r*.82,r*.62,n);
  if(dp<=0){for(let i=0;i<4;i++)leaf(b);leaf(mid);return}
  if(dp===1)for(let i=0;i<2;i++)leaf(b);
  const side=V(rnd()-.5,rnd()-.5,rnd()-.5).cross(dir).normalize();
  for(const[from,k]of[[b,1],[b,-1],[mid,rnd()<.5?1.4:-1.4]]){const d=dir.clone().addScaledVector(side,k*(.55+rnd()*.3)).add(V((rnd()-.5)*.5,.16+rnd()*.2,(rnd()-.5)*.5)).normalize();grow(from.clone(),d,len*(.66+rnd()*.12),r*(from===mid?.45:.58),dp-1)}};
 limb(V(0,0,0),V(0,.5,0),.33,.24,8);limb(V(0,.5,0),V(0,2.3,0),.24,.19,8);limb(V(0,2.3,0),V(0,4.2,0),.19,.13,7);
 grow(V(0,4.1,0),V((rnd()-.5)*.2,1,(rnd()-.5)*.2).normalize(),1.7,.12,3);
 for(let i=0;i<6;i++){const az=i/6*6.2832+rnd()*.6,el=.3+(i%3)*.2+rnd()*.15;grow(V(0,2.3+i*.3,0),V(Math.cos(az)*Math.cos(el),Math.sin(el),Math.sin(az)*Math.cos(el)),2.1+rnd()*.4,.11,3)}
 const wood=new THREE.BufferGeometry();wood.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wood.computeVertexNormals();
 const fol=new THREE.BufferGeometry();fol.setAttribute('position',new THREE.Float32BufferAttribute(lp,3));fol.setAttribute('normal',new THREE.Float32BufferAttribute(ln,3));fol.setAttribute('uv',new THREE.Float32BufferAttribute(lu,2));
 return{wood,fol}}
// пучок пятилопастных кленовых листьев
const leafTex=canvasTex((g,w,h)=>{g.clearRect(0,0,w,h);setSeed(17);const pts=[[0,-1],[.18,-.55],[.55,-.68],[.46,-.28],[.98,-.18],[.62,.14],[.72,.44],[.2,.36],[.04,.7],[-.04,.7],[-.2,.36],[-.72,.44],[-.62,.14],[-.98,-.18],[-.46,-.28],[-.55,-.68],[-.18,-.55]];
 for(let i=0;i<42;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*w*.34,x=w/2+Math.cos(a)*d,y=h/2+Math.sin(a)*d,r=17+rnd()*11,t=rnd()*6.283;const l=200+rnd()*55|0;g.fillStyle=`rgb(${l},${l},${l})`;g.beginPath();pts.forEach(([px,py],k)=>{const X=x+(px*Math.cos(t)-py*Math.sin(t))*r,Y=y+(px*Math.sin(t)+py*Math.cos(t))*r;k?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();g.fill()}},256,256,true,false);
const woodM=new THREE.MeshStandardMaterial({color:0x6a5c50,roughness:1,side:THREE.DoubleSide});
const leafM=new THREE.MeshStandardMaterial({color:0xffffff,map:leafTex,alphaTest:.5,roughness:.9});
const maples=[];{let k=0;[11,23,37,59].forEach((sd,v)=>{const all=trees.filter(t=>t[4]===v);if(!all.length)return;const{wood,fol}=mapleGeo(sd),cells=new Map();
 all.forEach(t=>{const key=Math.floor(t[0]/220)+'|'+Math.floor(t[1]/220);let c=cells.get(key);if(!c)cells.set(key,c={list:[],ord:[]});c.list.push(t);c.ord.push(k++)});
 for(const{list,ord}of cells.values()){const w=new THREE.InstancedMesh(wood,woodM,list.length),l=new THREE.InstancedMesh(fol,leafM,list.length);w.castShadow=w.receiveShadow=l.castShadow=l.receiveShadow=true;scene.add(w,l);maples.push({list,ord,w,l})}})}
const dm=new THREE.Object3D();const tcol=new THREE.Color();
function placeTrees(S){setSeed(31);const autumn=S.n==='Осень',per=autumn?3:2,R=Array.from({length:trees.length*per},()=>rnd());maples.forEach(m=>{m.list.forEach(([x,z,s,rot],i)=>{let j=m.ord[i]*per;const next=()=>R[j++];dm.position.set(x,H(x,z),z);dm.rotation.set(0,rot,0);dm.scale.set(s,s,s);dm.updateMatrix();m.w.setMatrixAt(i,dm.matrix);m.l.setMatrixAt(i,dm.matrix);
  m.l.setColorAt(i,tcol.set(autumn?['#eab322','#e2891c','#f0c534','#d96a1e'][(next()*4)|0]:S.c).offsetHSL((next()-.5)*.03,0,(next()-.5)*.07))});
 m.w.instanceMatrix.needsUpdate=m.l.instanceMatrix.needsUpdate=true;if(m.l.instanceColor)m.l.instanceColor.needsUpdate=true;m.l.visible=S.leaf})}

const setPlaceTrees=v=>(placeTrees=v);
export {mapleGeo,woodM,leafM,maples,placeTrees,dm,tcol,setPlaceTrees};
