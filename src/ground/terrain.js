// Рельеф, текстура земли, вода
import {THREE,TSL,lmsg} from '../core/loader.js';
import {mobile,rnd,setSeed} from '../core/geo.js';
import {inCenter} from '../core/center.js';
import {H} from '../core/height.js';
import {float,mix,positionWorld,scene,texture,uSnow,uWet,uv,vec3} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {grassTex} from '../core/surfaces.js';

/* ================= terrain mesh & ground texture ================= */
lmsg.textContent='Строю рельеф…';
const TX=7600,TCX=-1100,TCZ=600,TSEG=mobile?150:300;
const terrG=new THREE.PlaneGeometry(TX,TX,TSEG,TSEG);terrG.rotateX(-Math.PI/2);terrG.translate(TCX,0,TCZ);
{const p=terrG.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,H(p.getX(i),p.getZ(i))-0.05);terrG.computeVertexNormals()}
const extraTreesG=[];
const inDetail=(x,z)=>inCenter(x,z);
const groundTex=canvasTex((g,w,h)=>{const s=w/TX;const X=x=>(x-TCX+TX/2)*s,Z=z=>(z-TCZ+TX/2)*s;
 g.fillStyle='#7d8160';g.fillRect(0,0,w,h);setSeed(99);for(let i=0;i<900;i++){const x=rnd()*w,y=rnd()*h;g.fillStyle=rnd()<.5?'rgba(125,118,82,.22)':'rgba(70,92,50,.22)';g.fillRect(x,y,20+rnd()*90,20+rnd()*90)}
},mobile?1024:2048,mobile?1024:2048,true,false);
const terrMat=new THREE.MeshStandardNodeMaterial({roughness:1,metalness:0});
{const big=texture(groundTex,uv()),det=texture(grassTex,positionWorld.xz.div(9)),det2=texture(grassTex,positionWorld.xz.div(61));
 const base=big.rgb.mul(det.rgb.mul(0.55).add(0.55)).mul(det2.rgb.mul(0.4).add(0.7));
 terrMat.colorNode=mix(base,vec3(0.93,0.95,0.97),uSnow.mul(0.92));terrMat.roughnessNode=float(1).sub(uWet.mul(0.25))}
const terrain=new THREE.Mesh(terrG,terrMat);terrain.receiveShadow=true;scene.add(terrain);
const far=new THREE.Mesh(new THREE.RingGeometry(TX*0.5,40000,64,1),new THREE.MeshStandardMaterial({color:0x6f7458,roughness:1}));far.rotation.x=-Math.PI/2;far.position.set(TCX,-6,TCZ);scene.add(far);

/* water (фонтаны) */
const waterMat=new THREE.MeshStandardNodeMaterial({roughness:.06,metalness:0,transparent:true,opacity:.92});
{const n=TSL.positionWorld,w1=TSL.sin(n.x.mul(.07).add(TSL.time.mul(.8))).mul(TSL.sin(n.z.mul(.05).sub(TSL.time.mul(.6))));waterMat.colorNode=mix(vec3(.16,.27,.3),vec3(.28,.38,.38),w1.mul(.5).add(.5));waterMat.roughnessNode=float(.05).add(w1.abs().mul(.08))}

export {waterMat,extraTreesG,inDetail,terrain,far};
