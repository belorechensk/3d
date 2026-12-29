// Ночной отсвет у зданий
import {THREE,TSL} from '../core/loader.js';
import {H} from '../core/height.js';
import {ntC,scene} from '../core/scene.js';
import {nightHooks} from '../landmarks/common.js';
import {pg2,poolM} from './street-lamps.js';
import '../ui/labels.js'; // сначала дождаться (там await)

/* ---------- nt2: ночь у новых зданий — отсвет фонарей на стенах и земле (без новых источников света) и пятна перед входами ---------- */
{const nt2U=TSL.uniform(0);let nt2Done=false;
 // зоны: центр x,z, радиус, сила отсвета
 const nt2Z=[[-361,-388,44,.2],[231,423,40,.135],[-150,8,48,.17],[122,170,24,.17],[294,955,44,.13],[-350,-492,34,.12]].map(([x,z,R,k])=>({x,z,R,k,y:H(x,z)}));
 const{positionWorld:P,float,vec2,max,smoothstep,materialColor,vertexColor}=TSL;
 const fill=nt2Z.reduce((a,c)=>max(a,float(1).sub(smoothstep(c.R*.75,c.R,P.xz.sub(vec2(c.x,c.z)).length())).mul(float(1).sub(smoothstep(3,14,P.y.sub(c.y)).mul(.55))).mul(c.k)),float(0)).mul(nt2U);
 const scan=()=>{const bx=new THREE.Box3(),seen=new Set();scene.updateMatrixWorld();scene.traverse(o=>{const m=o.material;
  if(!o.isMesh||o.instanceColor||!m||Array.isArray(m)||seen.has(m)||!m.isMeshStandardMaterial||m.transparent||m.colorNode||m.emissiveNode||m.emissiveMap||m.emissive.getHex()||m.userData.ntGround)return;
  bx.setFromObject(o);if(!nt2Z.some(c=>bx.min.x<c.x+c.R&&bx.max.x>c.x-c.R&&bx.min.z<c.z+c.R&&bx.max.z>c.z-c.R))return;
  seen.add(m);const col=materialColor.rgb;m.emissiveNode=(m.vertexColors?col.mul(vertexColor().rgb):col).mul(fill);m.userData.pfNt2=1;m.userData.pfFill=fill;m.needsUpdate=true})};
 // пятна: фонари «Химика», свет из витрин Ленина, 50 и крылец дома с «Лицеем»; [x, z, диаметр, яркость]
 const spots=[...(globalThis.nt2Posts||[]).map(([x,z])=>[x,z,12,.62])];
 for(const t of[-7,0,7])spots.push([231.4-.822*4+.57*t,421.2+.57*4+.822*t,10,.2]);
 for(const s of[14,26,38,50])spots.push([-346.7-.497*s+.868*4,-363.8-.868*s-.497*4,11,.3]);
 const I=new THREE.InstancedMesh(pg2,poolM,spots.length),o=new THREE.Object3D();
 spots.forEach(([x,z,d,k],i)=>{o.position.set(x,H(x,z)+.24,z);o.scale.set(d,1,d);o.updateMatrix();I.setMatrixAt(i,o.matrix);I.setColorAt(i,ntC.setScalar(k))});I.renderOrder=2;scene.add(I);
 nightHooks.push(n=>{nt2U.value=n;I.visible=n>.01;if(n>.01&&!nt2Done){nt2Done=true;scan()}})}
