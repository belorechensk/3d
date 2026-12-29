// Окружение, отражения, постобработка
import {SkyMesh,THREE,TSL,aoFn,bloomFn,lmsg} from './loader.js';
import {mobile} from './geo.js';
import {renderer} from './renderer.js';
import {camera,scene,uniform} from './scene.js';
import '../ui/labels.js'; // сначала дождаться (там await)

let ntBloom=null;
/* ================= pf: нагрузка отрисовки =================
   1) карта теней пересчитывается только когда меняется свет (applyAll), сдвигается/масштабируется вид или крутится колесо рядом;
   2) неподвижные детали склеены по материалам и кварталам (отсечение по камере);
   3) мелочь вдали не рисуется;
   4) вдали: клёны из меньшего числа более крупных листьев и без тонких веток, шары и торы с меньшим числом граней; мелкие кучки склеены по крупным кварталам.
   Отключить для сравнения: ?lod=0 (только п. 4), ?pf=0 (всё), ?pfs=1 (включить кеш теней) */
const pfSh={dirty:true,S:0,x:0,z:0,n:0,t:0,cd:0};
/* ================= environment & post ================= */
lmsg.textContent='Настраиваю свет и небо…';
const envScene=new THREE.Scene();const envSky=new SkyMesh();envSky.scale.setScalar(900);envScene.add(envSky);const envDome=new THREE.Mesh(new THREE.SphereGeometry(800,24,12),new THREE.MeshBasicMaterial({side:THREE.BackSide,color:0x9aa2a8}));envScene.add(envDome);
let pmrem=null,envRT=null,envDirty=true,envTimer=0;
try{pmrem=new THREE.PMREMGenerator(renderer)}catch(e){console.warn('pmrem',e)}
/* отражения неба: одна и та же цель рендера на все обновления. Новая текстура окружения пересобирала шейдеры всех материалов — рывок при каждом сдвиге времени суток */
function updateEnv(){if(!pmrem)return;try{envRT=envRT?pmrem.fromScene(envScene,0,1,2000,{renderTarget:envRT}):pmrem.fromScene(envScene,0,1,2000);if(scene.environment!==envRT.texture)scene.environment=envRT.texture}catch(e){console.warn('env',e);pmrem=null}}
let pipe=null;const QUAL={high:1,mid:1,low:1};let quality=mobile?'low':'high',autoQ=true;
/* ---- tx: сглаживание AO. Сырой GTAO (полразрешения, 3 направления, шум 5x5) давал крупное зерно «перец с солью» и ржаво-жёлтые пятна на бетоне и дереве ---- */
function txAoBlur(src,depth){const{Fn,rtt,uv,vec2,float,perspectiveDepthToViewZ,cameraNear,cameraFar}=TSL;
 const near=uniform(camera.near).onRenderUpdate(()=>camera.near),far=uniform(camera.far).onRenderUpdate(()=>camera.far);
 const z=p=>perspectiveDepthToViewZ(depth.sample(p).r,near,far);
 // два прохода по 5 отсчётов (период шума), соседи с другой глубины не берутся: края не расплываются
 const pass1=(tex,dir)=>rtt(Fn(()=>{const p=uv(),step=dir.div(src.res),zc=z(p).toVar();let sum=float(0),wsum=float(0);
  for(let i=-2;i<=2;i++){const q=p.add(step.mul(i)),w=z(q).sub(zc).abs().div(zc.abs().mul(.012).add(.05)).negate().exp();sum=sum.add(tex.sample(q).r.mul(w));wsum=wsum.add(w)}
  return sum.div(wsum.max(.0001))})(),null,null,{resolutionScale:.5,depthBuffer:false});
 return pass1(pass1(src.tex,vec2(1,0)),vec2(0,1))}
/* ---- AO из того же прохода, что и цвет (раньше город рисовался второй раз ради нормалей). ?ao=2 — старый способ для сравнения ----
   В доп. буфер пишутся нормаль (xy) и яркость рассеянного света (неба, отражений): AO гасит только её, как и раньше, а солнце и свечение окон не трогает */
const aoOld=new URLSearchParams(location.search).get('ao')==='2';let aoInd=null;
function aoIndirect(){if(aoInd)return aoInd;const ind=TSL.property('float','ntInd'),P=THREE.PhysicalLightingModel.prototype,orig=P.ambientOcclusion;
 P.ambientOcclusion=function(builder){orig.call(this,builder);const r=builder.context.reflectedLight;ind.assign(TSL.luminance(r.indirectDiffuse.add(r.indirectSpecular)))};return aoInd=ind}
function buildPipe(){pipe=null;if(quality==='low'||!bloomFn)return;try{const{pass,mrt,output,emissive,normalView,screenUV,builtinAOContext}=TSL;const rp=new THREE.RenderPipeline(renderer);
 const scenePass=pass(scene,camera),aoNew=quality==='high'&&aoFn&&!aoOld;
 if(aoNew){const{vec3,vec4,float,uniform:u}=TSL;
  // стёкла и пятна без записи глубины (alpha=0) не трогают буфер под собой; прозрачное само не затеняется, как и раньше
  const wr=u(1).onObjectUpdate(({material})=>material.depthWrite?1:0),solid=u(1).onObjectUpdate(({material})=>material.transparent?0:1);
  const m=mrt({output,emissive,aoData:vec4(normalView.xy,aoIndirect().mul(solid),wr)});m.setBlendMode('aoData',new THREE.BlendMode(THREE.NormalBlending));scenePass.setMRT(m)}
 else scenePass.setMRT(mrt({output,emissive}));
 let aoMix=null;
 if(aoNew){const{vec2,vec3,vec4,float,sample,luminance,perspectiveDepthToViewZ,uniform:u}=TSL;
  const depth=scenePass.getTextureNode('depth'),data=scenePass.getTextureNode('aoData');
  const nrm=sample(p=>{const t=data.sample(p).xy;return vec3(t,float(1).sub(t.dot(t)).max(0).sqrt())});
  const aoP=aoFn(depth,nrm,camera);aoP.resolutionScale=.5;aoP.radius.value=2.5;aoP.thickness.value=.6;aoP.samples.value=32;
  const ao=txAoBlur({tex:aoP.getTextureNode(),res:aoP._resolution},depth).sample(screenUV).r;
  const near=u(camera.near).onRenderUpdate(()=>camera.near),far=u(camera.far).onRenderUpdate(()=>camera.far),fogD=u(0).onRenderUpdate(()=>scene.fog.density);
  aoMix=col=>{const d=perspectiveDepthToViewZ(depth.sample(screenUV).r,near,far).mul(fogD),clear=d.mul(d).negate().exp();// туман поверх затенения не темним
   const share=data.sample(screenUV).b.mul(clear).div(luminance(col.rgb).max(.0001)).clamp(0,1);return vec4(col.rgb.mul(share.mul(ao.oneMinus()).oneMinus()),col.a)}}
 if(quality==='high'&&aoFn&&aoOld){const pre=pass(scene,camera);pre.setMRT(mrt({output:normalView}));const aoP=aoFn(pre.getTextureNode('depth'),pre.getTextureNode(),camera);aoP.resolutionScale=.5;aoP.radius.value=2.5;aoP.thickness.value=.6;aoP.samples.value=32;/* tx: тонкие перила не затеняют как стены, 5 направлений вместо 3 */scenePass.contextNode=builtinAOContext(txAoBlur({tex:aoP.getTextureNode(),res:aoP._resolution},pre.getTextureNode('depth')).sample(screenUV).r)}
 const colr=scenePass.getTextureNode('output'),em=scenePass.getTextureNode('emissive');const b=bloomFn(em,1.1,.45,0);ntBloom=b;rp.outputNode=(aoMix?aoMix(colr):colr).add(b);pipe=rp}catch(e){console.warn('pipeline off',e);pipe=null}}

const setEnvDirty=v=>(envDirty=v);
const setEnvTimer=v=>(envTimer=v);
const setQuality=v=>(quality=v);
const setAutoQ=v=>(autoQ=v);
export {buildPipe,ntBloom,envSky,envDome,quality,pfSh,pipe,autoQ,envDirty,envTimer,updateEnv,QUAL,setEnvDirty,setEnvTimer,setQuality,setAutoQ};
