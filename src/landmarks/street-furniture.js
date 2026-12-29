// Ограды, фонарики-шары, скамейки, флаги
import {THREE} from '../core/loader.js';
import {inPolyL,rnd,setSeed} from '../core/geo.js';
import {canvasTex} from '../core/textures.js';
import {foot} from '../buildings/common.js';
import {M,glowM,place} from './common.js';

/* --- зелёная ограда-кольцо --- */
const fenceTex=canvasTex((g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#fff';g.fillRect(0,4,w,6);g.fillRect(0,h-12,w,6);for(let x=2;x<w;x+=16)g.fillRect(x,0,4,h)},128,64,true,true);
function fenceRing(x,z,r,h=1.1,col='#3c7a45'){const t=fenceTex.clone();t.needsUpdate=true;t.repeat.set(Math.round(r*6.2832/.5),1);const m=M(col,{alphaMap:t,transparent:false,alphaTest:.5,side:THREE.DoubleSide,metalness:.4,roughness:.5});
 const f=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,Math.max(24,Math.round(r*8)),1,true),m);f.position.y=h/2;const g=new THREE.Group();g.add(f);return place(g,x,z)}
/* --- шаровые фонари и скамейки (инстансы) --- */
const globes=[],benches=[];
const globeAt=(x,z,h=3.3)=>globes.push([x,z,h]);
const benchAt=(x,z,ang,red)=>benches.push([x,z,ang,red?1:0]);
function lampsAlong(P,step,off,prob=1){let acc=step/2,side=1;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.1)continue;const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;for(;acc<len;acc+=step){side=-side;if(rnd()>prob)continue;globeAt(a[0]+ux*acc-uz*off*side,a[1]+uz*acc+ux*off*side)}acc-=len}}
function benchesAlong(P,step,off,red,prob=.6){let acc=step*.7;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(len<.1)continue;const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;for(;acc<len;acc+=step){for(const sd of[-1,1]){if(rnd()>prob)continue;const x=a[0]+ux*acc-uz*off*sd,z=a[1]+uz*acc+ux*off*sd;if(!onBuildingSlow(x,z))benchAt(x,z,Math.atan2(ux,uz)+(sd>0?Math.PI/2:-Math.PI/2),red)}}acc-=len}}
function onBuildingSlow(x,z){for(const P of foot){if(Math.abs(P[0][0]-x)>60||Math.abs(P[0][1]-z)>60)continue;if(inPolyL(x,z,P))return true}return false}
const towerGlass=M('#6f93c8',{metalness:.6,roughness:.12,emissive:0x3a5a8a,emissiveIntensity:0});towerGlass.userData.k=.6;glowM.push(towerGlass);
const flagTex=[['#ffffff','#1c3fa8','#d52b1e'],['#1c62b0','#d52b1e','#2e8b3e'],['#2e6db3','#f3c93a','#2e8b3e']].map(cs=>canvasTex((g,w,h)=>{cs.forEach((c,i)=>{g.fillStyle=c;g.fillRect(0,i*h/3,w,h/3+1)})},48,32,true,false));
setSeed(5150);

export {fenceRing,globeAt,benchAt,lampsAlong,benchesAlong,flagTex,towerGlass,globes,onBuildingSlow,benches};
