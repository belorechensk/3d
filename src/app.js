// Запуск сцены и цикл кадров
import {THREE,lmsg,showErr} from './core/loader.js';
import {DB} from './data/db.js';
import {H} from './core/height.js';
import {RAD} from './core/sun.js';
import {renderer} from './core/renderer.js';
import {camera,controls,curW,scene} from './core/scene.js';
import {asfRoadMap} from './roads/asphalt.js';
import {fountains} from './ground/areas.js';
import {roadLines} from './roads/roads.js';
import {hooks} from './landmarks/common.js';
import {moveCars} from './traffic/traffic.js';
import {fitLabels} from './ui/fit-labels.js';
import {NP,jetG,jetN,jets,jp,jv,pgeo,pp,precip,pv} from './weather/precipitation.js';
import {QUAL,buildPipe,envDirty,envTimer,pipe,setAutoQ,setEnvDirty,setEnvTimer,setQuality,updateEnv} from './core/post.js';
import {WX,mskNow,state} from './weather/weather.js';
import {VIEWS} from './ui/panel.js';
import {applyAll} from './weather/daylight.js';
import {fling,fly,flyTo,hitAt,keys,mode,pend,ptr,setWalk,showHint,stick,vel,walk} from './ui/navigation.js';
import {navStep} from './ui/input.js';
import {autoQuality} from './core/quality.js';
import {pfFrame,pfOptimize} from './perf/pf.js';
import {tileScene} from './perf/tiles.js';
import {atlasSigns} from './perf/atlas.js';
import {lodFrame} from './perf/lod.js';

let labTick=0;
/* ================= loop ================= */
const hot=window.claude&&window.claude.hot;
window.__sz={THREE,camera,controls,scene,renderer,H,state,hooks,DB,roadLines,flyTo,hitAt,setWalk,walking:()=>mode==='walk'};dispatchEvent(new Event('sz-ready')); 
function start(d){const n=mskNow(),Q=new URLSearchParams(location.search);state.date=Q.get('d')||d&&d.date||n.date;state.min=Q.has('t')?+Q.get('t'):d&&typeof d.min==='number'?d.min:n.min;state.w=WX[Q.get('w')]?Q.get('w'):d&&d.w&&WX[d.w]?d.w:'fc';if(Q.get('q')&&QUAL[Q.get('q')]){setQuality(Q.get('q'));setAutoQ(false);buildPipe()}showHint();applyAll(true);updateEnv();setEnvDirty(false);
 const vi=Q.has('v')?+Q.get('v'):-1;if(VIEWS[vi]){const v=VIEWS[vi];camera.position.set(...v[1]);controls.target.set(...v[2]);if(v[1][1]<10){camera.position.y+=H(v[1][0],v[1][2]);controls.target.y+=H(v[2][0],v[2][2])}return}
 // стартовый вид — улица Ленина у универмага (высоты здесь абсолютные, как в ссылке ?at=)
 const P=new THREE.Vector3(-390.5,19.8,-461.3),T=new THREE.Vector3(-355.1,-1.9,-412);
 camera.position.set(P.x-18,P.y+28,P.z-26);controls.target.copy(T);flyTo(P,T,d&&d.date?0.01:2)}
if(hot&&hot.snapshot)hot.snapshot(()=>({date:state.date,min:state.min,w:state.w}));
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
const timer=new THREE.Timer();
const needle=document.getElementById('needle');
/* ---- покой: когда никто ничего не трогает и камера стоит, хватает ~30 к/с. ?idle=0 — без предела ---- */
const idleCap=new URLSearchParams(location.search).get('idle')!=='0';
let inputAt=performance.now(),nextAt=0,awayAt=0,skipped=false,camMoved=false;const camP=new THREE.Vector3(),camQ=new THREE.Quaternion();
const touched=()=>{inputAt=performance.now()};
for(const n of['pointerdown','pointerup','pointercancel','wheel','keydown','keyup','input','change','click','touchstart','touchmove','touchend','gesturestart','gesturechange','gestureend','resize','fullscreenchange'])addEventListener(n,touched,{capture:true,passive:true});
addEventListener('pointermove',e=>{if(e.buttons||document.pointerLockElement)touched()},{capture:true,passive:true});
const busy=()=>performance.now()-inputAt<700||camMoved||fly||keys.size||ptr.size||stick.id!==null||fling.x||fling.z||pend.az||pend.el||pend.zoom||vel.x||vel.z||vel.y||vel.turn||walk.vx||walk.vz;
function frame(ts){
 // окно видно, но неактивно и никто ничего не трогает — хватает 5 к/с
 const away=idleCap&&!document.hasFocus()&&!busy();
 if(away?ts<awayAt-4:idleCap&&!busy()&&ts<nextAt-4){skipped=true;return}
 awayAt=ts+200;
 nextAt=ts<nextAt-4||ts-nextAt>33?ts+1000/30:nextAt+1000/30;// кадр раньше срока бывает только в движении: тогда срок считаем от него
 timer.update(ts);const raw=timer.getDelta(),dt=Math.min(raw,away?.25:.1);
 // автокачество судит только по кадрам без пропусков: намеренные 30 к/с не считаются, а машина, не тянущая и их, пропусков не имеет и ловится
 if(!skipped)autoQuality(raw);skipped=false;
 navStep(dt);camMoved=camP.distanceToSquared(camera.position)>1e-6||1-Math.abs(camQ.dot(camera.quaternion))>1e-10;camP.copy(camera.position);camQ.copy(camera.quaternion);if((labTick++&7)===0)fitLabels();
 setEnvTimer(envTimer+(dt));if(envDirty&&envTimer>.4){setEnvTimer(0);setEnvDirty(false);updateEnv()}
 moveCars(dt);hooks.forEach(f=>f(dt));
 const dir=camera.getWorldDirection(new THREE.Vector3());needle.setAttribute('transform',`rotate(${(-Math.atan2(dir.x,-dir.z)/RAD).toFixed(1)} 15 15)`);
 if(precip.visible){const W=curW;const sn=W.snow>0;const spd=sn?1.3:22,ln=sn?.12:1.1;const ox=camera.position.x,oz=camera.position.z,oy=camera.position.y-70;
  for(let i=0;i<NP;i++){const j=i*6;let y=pp[j+1]-spd*pv[i]*dt;let x=pp[j],z=pp[j+2];if(sn){x+=Math.sin(y*.15+i)*.02;z+=Math.cos(y*.13+i)*.02}
   if(y<oy-10||Math.abs(x-ox)>130||Math.abs(z-oz)>130){x=ox+(Math.random()-.5)*260;z=oz+(Math.random()-.5)*260;y=oy+60+Math.random()*100}
   pp[j]=x;pp[j+1]=y;pp[j+2]=z;pp[j+3]=x+(sn?.03:.15);pp[j+4]=y+ln;pp[j+5]=z}
  pgeo.attributes.position.needsUpdate=true}
 if(jets.visible&&fountains.length){for(let i=0;i<jetN;i++){const v=jv[i];v.t+=dt;if(v.t>1.6){v.t=0;v.a=Math.random()*6.28;v.s=.4+Math.random()*.8}const f=fountains[v.f];const t=v.t;if(f[3]){/* струи из форсунок вровень с плиткой */const k=(i/fountains.length|0)%13,a=k*.5236,d=k<12?4.4:0,h=(k<12?7:9)*t-4.9*t*t,x=f[0]+Math.cos(a)*d+Math.cos(v.a||0)*t*.15,z=f[1]+Math.sin(a)*d+Math.sin(v.a||0)*t*.15;jp[i*3]=x;jp[i*3+1]=H(x,z)+.17+Math.max(0,h);jp[i*3+2]=z}else{const r=(v.s||.6)*t*1.6;jp[i*3]=f[0]+Math.cos(v.a||0)*r;jp[i*3+1]=H(f[0],f[1])+.4+7*t-4.9*t*t;jp[i*3+2]=f[1]+Math.sin(v.a||0)*r}}jetG.attributes.position.needsUpdate=true}
 pfFrame(dt);lodFrame();
 if(pipe)pipe.render();else renderer.render(scene,camera)}
asfRoadMap();
/* прогрев: один кадр под заставкой со всеми объектами без отсечения по камере — шейдеры собираются здесь, а не рывками
   при первом повороте камеры (на телефоне сборка шейдера — заметная остановка картинки). ?warm=0 — без прогрева */
function warmUp(){if(/[?&]warm=0/.test(location.search))return;const fl=[],hid=[],cnt=[];
 try{pfFrame(0);lodFrame();
  // и спрятанное до поры (дальние детали, ночные огни, снег): его шейдеры тоже нужны позже
  scene.traverse(o=>{if(!o.visible){o.visible=true;hid.push(o)}if(o.isInstancedMesh&&o.count===0&&o.instanceMatrix.count>0){o.count=1;cnt.push(o)}if(o.frustumCulled&&(o.isMesh||o.isPoints||o.isLine||o.isSprite)){o.frustumCulled=false;fl.push(o)}});
  if(pipe)pipe.render();else renderer.render(scene,camera)}
 finally{fl.forEach(o=>o.frustumCulled=true);hid.forEach(o=>o.visible=false);cnt.forEach(o=>o.count=0)}
 // вблизи часть деталей и деревьев меняет вид (ближний набор): по кадру из каждого ракурса меню, потом камера назад
 const P0=camera.position.clone(),T0=controls.target.clone();
 for(const v of VIEWS){camera.position.set(...v[1]);controls.target.set(...v[2]);if(v[1][1]<10){camera.position.y+=H(v[1][0],v[1][2]);controls.target.y+=H(v[2][0],v[2][2])}camera.lookAt(controls.target);camera.updateMatrixWorld();
  try{pfFrame(1);lodFrame();if(pipe)pipe.render();else renderer.render(scene,camera)}catch(e){console.warn('warm view',e);break}}
 camera.position.copy(P0);controls.target.copy(T0);camera.lookAt(T0);camera.updateMatrixWorld();pfFrame(1);lodFrame()}
const go=d=>{start(d);try{atlasSigns()}catch(e){console.error('atlas',e.stack||e)}try{pfOptimize()}catch(e){console.error('pf',e.stack||e)}try{tileScene()}catch(e){console.error('tiles',e.stack||e)}lmsg.textContent='Собираю шейдеры…';
 requestAnimationFrame(()=>{try{updateEnv();setEnvDirty(false)}catch(e){console.warn('env',e)}try{warmUp()}catch(e){console.warn('warm',e)}renderer.setAnimationLoop(frame);document.getElementById('load').style.display='none'})};
lmsg.textContent='Запускаю сцену…';let went=false;const go1=d=>{if(went)return;went=true;try{go(d)}catch(e){showErr(e)}};
if(hot&&hot.ready){hot.ready(go1);setTimeout(()=>go1(null),3000)}else go1(hot&&hot.data);
