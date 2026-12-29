// Полёт камеры и прогулка
import {THREE} from '../core/loader.js';
import {ease,inPoly,lerp} from '../core/geo.js';
import {CENTER,inCenter} from '../core/center.js';
import {H} from '../core/height.js';
import {renderer} from '../core/renderer.js';
import {camera,controls} from '../core/scene.js';
import {bInfo,foot} from '../buildings/common.js';
import {distSeg,gk,grid,onBuilding} from '../core/occupancy.js';
import {$} from '../weather/weather.js';
import {coarse,toggleUi} from './panel.js';

/* ---------- мышь и касания ---------- */
const ptr=new Map();
/* ================= navigation: полёт и прогулка ================= */
let fly=null;
const cv=renderer.domElement,reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
controls.disconnect();cv.style.touchAction='none'; // OrbitControls только хранит цель и смотрит на неё, ввод свой
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),damp=(k,dt)=>1-Math.exp(-k*dt);
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();
const nv=new THREE.Vector3(),nv2=new THREE.Vector3(),sph=new THREE.Spherical();
let mode='fly',userMoved=false,saved=null,uiWasHidden=false;
const vel={x:0,z:0,y:0,turn:0},fling={x:0,z:0},pend={az:0,el:0,zoom:0,anchor:new THREE.Vector3()};
const walk={x:0,z:0,y:0,yaw:0,pitch:0,vx:0,vz:0};
foot.forEach((P,i)=>{if(i<bInfo.length)P.top=bInfo[i].top});

/* луч из точки экрана до земли или дома */
function hitAt(cx,cy){mp.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(mp,camera);const o=ray.ray.origin,d=ray.ray.direction;
 const solid=(x,y,z)=>{if(y<=H(x,z))return true;const L=grid.get(gk(x,z));if(L)for(const P of L)if(P.top!==undefined&&y<=P.top&&inPoly(x,z,P))return true;return false};
 let t=0,p=0;for(let i=0;i<1500&&t<4000;i++){const x=o.x+d.x*t,y=o.y+d.y*t,z=o.z+d.z*t;if(solid(x,y,z)){for(let k=0;k<12;k++){const m=(p+t)/2;if(solid(o.x+d.x*m,o.y+d.y*m,o.z+d.z*m))t=m;else p=m}return new THREE.Vector3(o.x+d.x*t,o.y+d.y*t,o.z+d.z*t)}
  p=t;const above=y-H(x,z);t+=above>60?(above-40)*.6:Math.max(.7,t*.004)}
 return null}
/* цель ставим на землю вдоль взгляда: картинка не меняется, а вращение идёт вокруг видимой точки */
function reseat(){camera.getWorldDirection(nv);if(nv.y>-.02)return;const o=camera.position,max=Math.min(1600,Math.max(80,(o.y-H(o.x,o.z))*5));
 let t=2;while(t<max&&o.y+nv.y*t>H(o.x+nv.x*t,o.z+nv.z*t))t+=Math.max(.5,t*.03);
 controls.target.copy(o).addScaledVector(nv,clamp(t,4,max))}
function stopMotion(){vel.x=vel.z=vel.y=vel.turn=fling.x=fling.z=pend.az=pend.el=pend.zoom=0}
function userAct(){userMoved=true;if(fly&&!fly.walkIn){fly=null;reseat()}}
function moveBy(x,z){camera.position.x+=x;camera.position.z+=z;controls.target.x+=x;controls.target.z+=z}
function orbit(dAz,dEl){sph.setFromVector3(nv.copy(camera.position).sub(controls.target));sph.theta+=dAz;sph.phi=clamp(sph.phi+dEl,.02,Math.PI*.497);camera.position.copy(controls.target).add(nv.setFromSpherical(sph));camera.lookAt(controls.target)}
function turnAbout(a,dAz){for(const v of[camera.position,controls.target]){const x=v.x-a.x,z=v.z-a.z,c=Math.cos(dAz),s=Math.sin(dAz);v.x=a.x+x*c+z*s;v.z=a.z-x*s+z*c}camera.lookAt(controls.target)}
/* приближение к точке: камера и цель масштабируются вокруг неё, точка остаётся под курсором */
function zoomAbout(a,s){const d=camera.position.distanceTo(controls.target);s=clamp(s,Math.min(1,4/d),Math.max(1,1600/d));
 camera.position.sub(a).multiplyScalar(s).add(a);controls.target.sub(a).multiplyScalar(s).add(a);camera.lookAt(controls.target)}
function addZoom(cx,cy,v){const a=hitAt(cx,cy);if(a)pend.anchor.copy(a);else pend.anchor.copy(camera.position).addScaledVector(ray.ray.direction,camera.position.distanceTo(controls.target));pend.zoom=clamp(pend.zoom+v,-1.6,1.6)}

/* ---------- плавный перелёт по дуге ---------- */
function flyTo(pos,tgt,dur=2.2,opt){stopMotion();const a=new THREE.Spherical().setFromVector3(nv.copy(camera.position).sub(controls.target)),b=new THREE.Spherical().setFromVector3(nv.copy(pos).sub(tgt));
 let dth=b.theta-a.theta;dth-=Math.round(dth/(2*Math.PI))*2*Math.PI;const dist=Math.hypot(pos.x-camera.position.x,pos.z-camera.position.z);
 fly=Object.assign({t:0,dur:reduced?.01:dur,a,b,dth,t0:controls.target.clone(),t1:tgt,p1:pos,lift:dist>40?Math.min(140,(dist-40)*.22):0},opt)}
function flyStep(dt){const f=fly;f.t+=dt;const u=Math.min(1,f.t/f.dur),k=ease(u);
 controls.target.lerpVectors(f.t0,f.t1,k);sph.set(Math.exp(lerp(Math.log(f.a.radius||1),Math.log(f.b.radius||1),k)),lerp(f.a.phi,f.b.phi,k),f.a.theta+f.dth*k);
 camera.position.copy(controls.target).add(nv.setFromSpherical(sph));camera.position.y+=Math.sin(Math.PI*k)*f.lift;
 camera.position.y=Math.max(camera.position.y,H(camera.position.x,camera.position.z)+1.5);
 if(u>=1){camera.position.copy(f.p1);controls.target.copy(f.t1);fly=null}
 camera.lookAt(controls.target)}
function flyToPoint(p){const off=nv.copy(camera.position).sub(controls.target),s=new THREE.Spherical().setFromVector3(off);
 const d=clamp(camera.position.distanceTo(p)*.45,28,240);s.set(d,clamp(s.phi,.6,1.15),s.theta);
 const pos=new THREE.Vector3().setFromSpherical(s).add(p);for(let i=0;i<8&&onBuilding(pos.x,pos.z);i++)pos.y+=6;
 flyTo(pos,p.clone(),clamp(camera.position.distanceTo(pos)/250,.9,2.2))}

/* ---------- клавиши полёта ---------- */
const keys=new Set(),MOVE=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE','KeyR','KeyF','ShiftLeft','ShiftRight'];
const stick={id:null,x0:0,y0:0,x:0,y:0};
const axis=(a,b,c,d)=>(keys.has(a)||keys.has(c)?1:0)-(keys.has(b)||keys.has(d)?1:0);
const shift=()=>keys.has('ShiftLeft')||keys.has('ShiftRight');
/* точное интегрирование экспоненциального разгона: путь не зависит от частоты кадров */
function glide(o,key,goal,k,dt){const v=o[key],e=Math.exp(-k*dt);let n=goal+(v-goal)*e;const s=goal*dt+(v-goal)*(1-e)/k;if(!goal&&Math.abs(n)<.03)n=0;o[key]=n;return s}
/* мягкая граница центра */
function outside(x,z){if(inCenter(x,z)||(globalThis.walkIsles||[]).some(P=>inPoly(x,z,P)))return null;let best=null;for(const C of[CENTER,...(globalThis.walkIsles||[])])for(let i=0;i<C.length;i++){const a=C[i],b=C[(i+1)%C.length];const dx=b[0]-a[0],dz=b[1]-a[1];const t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);const px=a[0]+t*dx,pz=a[1]+t*dz,d=Math.hypot(x-px,z-pz);if(!best||d<best.d)best={d,x:px-x,z:pz-z}}return best}
function flyMove(dt){
 let f=axis('KeyW','KeyS','ArrowUp','ArrowDown'),r=axis('KeyD','KeyA','ArrowRight','ArrowLeft'),u=axis('KeyR','KeyF'),q=axis('KeyQ','KeyE');
 const fwd=camera.getWorldDirection(nv2);fwd.y=0;if(fwd.lengthSq()<1e-6)fwd.set(0,0,-1);fwd.normalize();
 const len=Math.hypot(f,r)||1,h=camera.position.y-H(camera.position.x,camera.position.z);
 const sp=clamp(h*.95,7,420)*(shift()?3:1),k=reduced?40:f||r||u?5:6;
 const gx=(fwd.x*f-fwd.z*r)/len*sp,gz=(fwd.z*f+fwd.x*r)/len*sp;
 const t=controls.target,h0=H(t.x,t.z);
 let mx=glide(vel,'x',gx,k,dt),mz=glide(vel,'z',gz,k,dt);
 if(mx||mz){const o=outside(t.x+mx,t.z+mz);if(o&&mx*o.x+mz*o.z<0){const s=1/(1+Math.max(0,o.d-40)/40);mx*=s;mz*=s}moveBy(mx,mz);const dh=H(t.x,t.z)-h0;camera.position.y+=dh;t.y+=dh}
 const my=glide(vel,'y',u*sp*.6,k,dt);if(my){const low=H(camera.position.x,camera.position.z)+1.5;const d=Math.max(my,Math.min(0,low-camera.position.y));camera.position.y+=d;t.y+=d}
 const a=glide(vel,'turn',q*1.3,reduced?40:8,dt);if(a)turnAbout(t,a);
 if(fling.x||fling.z){moveBy(glide(fling,'x',0,4.5,dt),glide(fling,'z',0,4.5,dt))}
 if(pend.az||pend.el){const s=reduced?1:damp(22,dt),az=pend.az*s,el=pend.el*s;orbit(az,el);pend.az-=az;pend.el-=el;if(Math.abs(pend.az)+Math.abs(pend.el)<1e-4)pend.az=pend.el=0}
 if(pend.zoom){const s=Math.abs(pend.zoom)<.002||reduced?pend.zoom:pend.zoom*damp(11,dt);pend.zoom-=s;zoomAbout(pend.anchor,Math.exp(s))}
 if(!userMoved)return;
 const o=outside(t.x,t.z);if(o&&o.d>40&&!ptr.size){const s=(o.d-40)/o.d*damp(1.6,dt);moveBy(o.x*s,o.z*s)}
 const c=camera.position;let floor=H(c.x,c.z)+1.5;const L=grid.get(gk(c.x,c.z));if(L)for(const P of L)if(P.top!==undefined&&c.y<P.top+1&&inPoly(c.x,c.z,P))floor=Math.max(floor,P.top+1.5);
 if(c.y<floor){c.y=c.y<H(c.x,c.z)+1.5?H(c.x,c.z)+1.5:lerp(c.y,floor,damp(8,dt))}}

/* ---------- прогулка ---------- */
const BODY=.6,solidFoot=new Map();
const isSolid=P=>{if(P.walkable)return false;let s=solidFoot.get(P);if(s===undefined){let a=0;for(let i=0;i<P.length;i++){const p=P[i],q=P[(i+1)%P.length];a+=p[0]*q[1]-q[0]*p[1]}solidFoot.set(P,s=Math.abs(a)/2>8)}return s}; // кусты и звенья изгороди не в счёт
function blocker(x,z){const L=grid.get(gk(x,z));if(!L)return null;for(const P of L){if(!isSolid(P))continue;const inside=inPoly(x,z,P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(distSeg(x,z,a,b)<BODY)return{a,b,P}}if(inside)return{a:P[0],b:P[1],P}}return null}
function step(x,z){const b=blocker(walk.x+x,walk.z+z);if(!b){walk.x+=x;walk.z+=z;return}
 if(blocker(walk.x,walk.z)){walk.x+=x;walk.z+=z;return} // уже внутри: даём выйти
 let ux=b.b[0]-b.a[0],uz=b.b[1]-b.a[1];const l=Math.hypot(ux,uz)||1;ux/=l;uz/=l;const s=x*ux+z*uz;
 for(const[dx,dz]of[[ux*s,uz*s],[x,0],[0,z]])if((dx||dz)&&!blocker(walk.x+dx,walk.z+dz)){walk.x+=dx;walk.z+=dz;return}}
function lookDir(){const c=Math.cos(walk.pitch);return new THREE.Vector3(-Math.sin(walk.yaw)*c,Math.sin(walk.pitch),-Math.cos(walk.yaw)*c)}
function walkCam(){camera.position.set(walk.x,walk.y,walk.z);controls.target.copy(camera.position).addScaledVector(lookDir(),10);camera.lookAt(controls.target)}
function walkMove(dt){
 let f=axis('KeyW','KeyS','ArrowUp','ArrowDown')-stick.y,r=axis('KeyD','KeyA','ArrowRight','ArrowLeft')+stick.x;
 const len=Math.max(1,Math.hypot(f,r)),sp=shift()||Math.hypot(stick.x,stick.y)>.97?7.5:2.8,k=reduced?40:f||r?8:10;
 const s=Math.sin(walk.yaw),c=Math.cos(walk.yaw);walk.yaw+=axis('KeyQ','KeyE')*dt*1.8;
 let mx=glide(walk,'vx',(-s*f+c*r)/len*sp,k,dt),mz=glide(walk,'vz',(-c*f-s*r)/len*sp,k,dt);
 const o=outside(walk.x+mx,walk.z+mz);if(o&&mx*o.x+mz*o.z<0){const q=Math.max(0,1-Math.max(0,o.d-30)/30);mx*=q;mz*=q}
 const n=Math.ceil(Math.hypot(mx,mz)/.2);for(let i=0;i<n;i++)step(mx/n,mz/n);
 walk.y=lerp(walk.y,H(walk.x,walk.z)+1.7,damp(12,dt));walkCam()}
function freeSpot(x,z){for(let r=0;r<90;r+=1.5)for(let a=0;a<(r?16:1);a++){const px=x+Math.cos(a/16*6.2832)*r,pz=z+Math.sin(a/16*6.2832)*r;if(!blocker(px,pz))return[px,pz]}return[x,z]}
function lock(){try{const p=cv.requestPointerLock&&cv.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch{}}
function setWalk(on){if(on===(mode==='walk'))return;stopMotion();keys.clear();stick.id=null;stick.x=stick.y=0;$('stick').style.display='none';
 if(on){const back=fly;fly=null;saved=back?{p:back.p1.clone(),t:back.t1.clone()}:{p:camera.position.clone(),t:controls.target.clone()};
  const dir=camera.getWorldDirection(new THREE.Vector3()),h=hitAt(innerWidth/2,innerHeight/2),g=h&&h.distanceTo(camera.position)<600?h:controls.target;
  const[x,z]=freeSpot(g.x,g.z);Object.assign(walk,{x,z,y:H(x,z)+1.7,yaw:Math.atan2(-dir.x,-dir.z),pitch:0,vx:0,vz:0});
  mode='walk';camera.near=.3;const eye=new THREE.Vector3(x,walk.y,z);flyTo(eye,eye.clone().addScaledVector(lookDir(),10),1.6,{walkIn:true});
  uiWasHidden=$('ui').classList.contains('hide');if(!uiWasHidden)toggleUi();if(!coarse)lock()}
 else{mode='fly';camera.near=.5;if(document.pointerLockElement===cv)document.exitPointerLock();flyTo(saved.p,saved.t,1.6);if(!uiWasHidden&&$('ui').classList.contains('hide'))toggleUi()}
 camera.updateProjectionMatrix();userMoved=true;document.activeElement&&document.activeElement.blur&&document.activeElement.blur();
 $('pick').style.display='none';showHint();dispatchEvent(new Event('walk-mode-change'))}
let hadLock=false;document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement===cv){hadLock=true;if(mode!=='walk')document.exitPointerLock();return}
 // Esc при захваченной мыши браузер забирает себе, поэтому выход из захвата и есть выход из прогулки
 if(hadLock&&mode==='walk'&&document.hasFocus())setWalk(false);hadLock=false});
$('comp').addEventListener('click',()=>{if(mode==='walk'){walk.yaw=0;return}userMoved=true;const t=controls.target.clone(),d=camera.position.distanceTo(t),el=Math.asin((camera.position.y-t.y)/d);flyTo(new THREE.Vector3(t.x,t.y+Math.sin(el)*d,t.z+Math.cos(el)*d),t,1.2)});
/* ---------- подсказка ---------- */

function hintText(){return mode==='walk'?(coarse?'<b>Слева</b> — джойстик, до упора бегом · <b>справа</b> — смотреть':'<b>Мышь</b> — смотреть · <b>WASD</b> — идти · <b>Shift</b> — бегом · <b>Esc</b> или <b>V</b> — взлететь')
 :coarse?'<b>Один палец</b> — двигать · <b>два</b> — вращать и приближать · <b>двойное касание</b> — подлететь'
 :'<b>Тащите</b> — двигать · <b>правой</b> — вращать · <b>колесо</b> — ближе · <b>двойной щелчок</b> — подлететь<br><b>WASD</b> — лететь · <b>Q/E</b> — повернуть · <b>R/F</b> — высота · <b>Shift</b> — быстрее · <b>V</b> — пройтись · <b>H</b> — панель'}
function showHint(){const k=$('keys');k.innerHTML=hintText();k.classList.remove('off')}
function moved(){} // легенда управления всегда доступна

export {fly,cv,reduced,clamp,ray,mp,nv,nv2,mode,vel,fling,pend,walk,hitAt,reseat,userAct,moveBy,orbit,turnAbout,zoomAbout,addZoom,flyStep,flyToPoint,keys,MOVE,stick,flyMove,lookDir,walkMove,lock,setWalk,ptr,moved,flyTo,showHint};
