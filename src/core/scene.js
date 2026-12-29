// Сцена, камера, небо, свет, ночь, общие uniform
import {OrbitControls,SkyMesh,THREE,TSL} from './loader.js';
import {mobile,smooth} from './geo.js';
import {renderer} from './renderer.js';

const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(46,innerWidth/innerHeight,0.5,60000);
camera.position.set(-235,74,-33);
const controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.08;
controls.maxPolarAngle=Math.PI*0.497;controls.minDistance=2;controls.maxDistance=2000;controls.screenSpacePanning=false;

const sky=new SkyMesh();sky.scale.setScalar(25000);scene.add(sky);
const domeMat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false});
const domeG=new THREE.SphereGeometry(24000,32,16);{const c=[],p=domeG.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/24000;const k=smooth(-0.05,0.6,y);c.push(1-.28*k,1-.25*k,1-.2*k)}domeG.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
const dome=new THREE.Mesh(domeG,domeMat);dome.visible=false;scene.add(dome);
const hemi=new THREE.HemisphereLight(0xbcd2ea,0x4a4436,1);scene.add(hemi);
/* ---------- nt: ночь (общие коэффициенты в одном месте) ---------- */
const NT={sunset:2.2,twilight:.8,hemi:1.7,moon:.55,glow:.55,win:1.3,exposure:1.1,street:8,globe:.34,extra:6,label:.42,
 sky:'#2a3c66',skyTop:'#101a36',hemiSky:'#93a9da',hemiGround:'#5a5048',moonColor:'#a9c0f0',pool:'#ffcf9a'};
const ntDomeG=new THREE.SphereGeometry(23000,32,24);{const c=[],p=ntDomeG.attributes.position,a=new THREE.Color(NT.sky),b=new THREE.Color(NT.skyTop),t=new THREE.Color();for(let i=0;i<p.count;i++){t.copy(a).lerp(b,smooth(0,.35,p.getY(i)/23000));c.push(t.r,t.g,t.b)}ntDomeG.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}
const ntDomeM=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.BackSide,fog:false,depthWrite:false,transparent:true,opacity:0});
const ntDome=new THREE.Mesh(ntDomeG,ntDomeM);ntDome.renderOrder=-10;ntDome.visible=false;ntDome.frustumCulled=false;scene.add(ntDome);
const ntLightDir=new THREE.Vector3(0,1,0),ntMoonDir=new THREE.Vector3(.5,.66,.56).normalize(),ntC=new THREE.Color();
/* пятно света на земле: не прибавляет плоский цвет, а усиливает то, что под ним (dst*(1+свет)) */
const ntK=k=>Math.max(k*NT.glow,Math.min(k*1.6,.32)); /* слабые окна и вывески не гаснут от общего приглушения */
function ntGround(m,gain){m.blending=THREE.CustomBlending;m.blendEquation=THREE.AddEquation;m.blendSrc=THREE.DstColorFactor;m.blendDst=THREE.OneFactor;m.blendSrcAlpha=THREE.ZeroFactor;m.blendDstAlpha=THREE.OneFactor;m.premultipliedAlpha=true;m.fog=false;m.color.multiplyScalar(gain);m.userData.ntGround=true;m.needsUpdate=true}
const sun=new THREE.DirectionalLight(0xffffff,3);
sun.castShadow=true;const SM=mobile?1024:4096;sun.shadow.mapSize.set(SM,SM);sun.shadow.radius=2;
const sc=sun.shadow.camera;sc.near=10;sc.far=5000;sun.shadow.bias=-0.0003;sun.shadow.normalBias=0.4;
scene.add(sun);scene.add(sun.target);
scene.fog=new THREE.FogExp2(0x9aa2a8,0.0005);

/* shared uniforms for snow / wet / night */
const {uniform,vec3,float,mix,texture,uv,attribute,normalWorld,positionWorld,smoothstep:tsmooth,vertexColor}=TSL;
const uSnow=uniform(0),uWet=uniform(0),uNight=uniform(0);
let night=0,curW=null;

const setNight=v=>(night=v);
const setCurW=v=>(curW=v);
export {vec3,float,mix,texture,uv,positionWorld,tsmooth,uSnow,uWet,scene,normalWorld,vertexColor,curW,NT,ntC,ntK,ntGround,camera,uniform,sky,domeMat,dome,hemi,ntDomeM,ntDome,ntLightDir,ntMoonDir,sun,uNight,night,controls,SM,sc,setNight,setCurW};
