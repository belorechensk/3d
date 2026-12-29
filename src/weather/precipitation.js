// Осадки и струи фонтанов
import {THREE} from '../core/loader.js';
import {mobile} from '../core/geo.js';
import {scene} from '../core/scene.js';
import {fountains} from '../ground/areas.js';
import '../ui/labels.js'; // сначала дождаться (там await)

/* ================= precipitation ================= */
const NP=mobile?2500:6000;const pp=new Float32Array(NP*6);const pv=new Float32Array(NP);
for(let i=0;i<NP;i++){pp[i*6]=(Math.random()-.5)*260;pp[i*6+1]=Math.random()*160;pp[i*6+2]=(Math.random()-.5)*260;pv[i]=.8+Math.random()*.4}
const pgeo=new THREE.BufferGeometry();pgeo.setAttribute('position',new THREE.BufferAttribute(pp,3));
const pMat=new THREE.LineBasicMaterial({color:0xb8c4d0,transparent:true,opacity:.45,fog:false});
const precip=new THREE.LineSegments(pgeo,pMat);precip.frustumCulled=false;precip.visible=false;scene.add(precip);
// fountain jets (summer only)
const jetN=600,jp=new Float32Array(jetN*3),jv=[];const jetG=new THREE.BufferGeometry();jetG.setAttribute('position',new THREE.BufferAttribute(jp,3));
const jetM=new THREE.PointsMaterial({color:0xdfeaf2,size:.35,transparent:true,opacity:.8});const jets=new THREE.Points(jetG,jetM);jets.frustumCulled=false;scene.add(jets);
for(let i=0;i<jetN;i++){jv.push({f:i%Math.max(1,fountains.length),t:Math.random()*2})}

export {pMat,precip,jets,NP,pp,pv,pgeo,jetN,jp,jv,jetG};
