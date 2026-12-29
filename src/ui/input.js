// Клавиатура, мышь и касания
import {toLL} from '../core/geo.js';
import {H,REF} from '../core/height.js';
import {camera,controls} from '../core/scene.js';
import {terrain} from '../ground/terrain.js';
import {$} from '../weather/weather.js';
import {coarse,toggleUi} from './panel.js';
import {MOVE,addZoom,clamp,cv,fling,fly,flyMove,flyStep,flyToPoint,hitAt,keys,lock,lookDir,mode,moveBy,moved,mp,nv,nv2,orbit,pend,ptr,ray,reduced,reseat,setWalk,stick,turnAbout,userAct,vel,walk,walkMove,zoomAbout} from './navigation.js';

const look=(dx,dy,k)=>{walk.yaw-=dx*k;walk.pitch=clamp(walk.pitch-dy*k,-1.35,1.35);if(fly&&fly.walkIn){const eye=fly.p1;fly.t1=eye.clone().addScaledVector(lookDir(),10);fly.b.setFromVector3(nv.copy(eye).sub(fly.t1));fly.dth=fly.b.theta-fly.a.theta;fly.dth-=Math.round(fly.dth/(2*Math.PI))*2*Math.PI}};

addEventListener('keydown',e=>{const t=e.target;if(e.key==='Meta')keys.clear();if(t&&t.closest&&t.closest('input,textarea,select,[contenteditable]'))return;if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(MOVE.includes(e.code)){keys.add(e.code);if(e.code.startsWith('Arrow'))e.preventDefault();if(!e.code.startsWith('Shift')){if(!fly||!fly.walkIn){if(mode==='fly'&&!e.repeat){const was=fly;userAct();if(!was&&!vel.x&&!vel.z&&!pend.zoom)reseat()}else userAct()}moved()}}
 if(e.code==='KeyH'&&!e.repeat)toggleUi();if(e.code==='KeyV'&&!e.repeat)setWalk(mode!=='walk');if(e.code==='Escape'&&mode==='walk')setWalk(false)});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
let drag=null,pinch=null,lastTap=null;
function beginDrag(e){const rot=e.button===2||e.button===1||e.ctrlKey||e.shiftKey;drag={id:e.pointerId,type:rot?'rot':'pan',sx:e.clientX,sy:e.clientY,x:e.clientX,y:e.clientY,g:null,live:false,log:[]}}
function panTo(cx,cy,t){const g=drag.g;let mx,mz;const far=g&&camera.position.distanceTo(g)>Math.max(500,(camera.position.y-g.y)*9);
 mp.set(cx/innerWidth*2-1,-(cy/innerHeight)*2+1);ray.setFromCamera(mp,camera);const o=ray.ray.origin,d=ray.ray.direction;
 if(g&&!far&&d.y<-.03&&o.y>g.y+.5){const k=(g.y-o.y)/d.y;mx=g.x-(o.x+d.x*k);mz=g.z-(o.z+d.z*k);const max=camera.position.distanceTo(controls.target)*.6+10,l=Math.hypot(mx,mz);if(l>max){mx*=max/l;mz*=max/l}}
 else{const s=camera.position.distanceTo(controls.target)*.85/innerHeight,f=camera.getWorldDirection(nv2);f.y=0;f.normalize();const dx=cx-drag.x,dy=cy-drag.y;mx=(f.z*dx+f.x*dy)*s;mz=(-f.x*dx+f.z*dy)*s}
 moveBy(mx,mz);camera.lookAt(controls.target);drag.log.push([t,mx,mz]);if(drag.log.length>12)drag.log.shift()}
const two=()=>{const[a,b]=[...ptr.values()];return{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(b.x-a.x,b.y-a.y)||1,a:Math.atan2(b.y-a.y,b.x-a.x)}};
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{e.preventDefault();if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
 try{cv.setPointerCapture(e.pointerId)}catch{}
 if(mode==='walk'){if(e.pointerType==='touch'&&stick.id===null&&e.clientX<innerWidth*.45){Object.assign(stick,{id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0});const s=$('stick');s.style.display='block';s.style.left=e.clientX+'px';s.style.top=e.clientY+'px';s.firstChild.style.transform='';moved();return}
  ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(e.pointerType==='mouse'&&document.pointerLockElement!==cv)lock();return}
 ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,button:e.button});userAct();fling.x=fling.z=pend.zoom=0;
 if(ptr.size===1){reseat();beginDrag(e)}
 else if(ptr.size===2){drag=null;const m=two();pinch={...m,g:hitAt(m.x,m.y)||controls.target.clone()};lastTap=null;moved()}});
cv.addEventListener('pointermove',e=>{
 if(mode==='walk'){if(e.pointerId===stick.id){let x=(e.clientX-stick.x0)/50,y=(e.clientY-stick.y0)/50;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}stick.x=x;stick.y=y;$('stick').firstChild.style.transform=`translate(${x*34}px,${y*34}px)`;return}
  if(document.pointerLockElement===cv){look(clamp(e.movementX,-300,300),clamp(e.movementY,-300,300),.0022);if(e.movementX||e.movementY)moved();return}
  const p=ptr.get(e.pointerId);if(!p)return;look(e.clientX-p.x,e.clientY-p.y,e.pointerType==='touch'?.005:.004);p.x=e.clientX;p.y=e.clientY;moved();return}
 const p=ptr.get(e.pointerId);if(!p)return;p.x=e.clientX;p.y=e.clientY;
 if(ptr.size>=2&&pinch){const m=two();let da=m.a-pinch.a;da-=Math.round(da/(2*Math.PI))*2*Math.PI;
  zoomAbout(pinch.g,clamp(pinch.d/m.d,.6,1.7));turnAbout(pinch.g,-da-(m.x-pinch.x)*.005);orbit(0,-(m.y-pinch.y)*.005);Object.assign(pinch,m);return}
 if(!drag||drag.id!==e.pointerId)return;
 if(!drag.live){if(Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<=(e.pointerType==='touch'?10:5))return;drag.live=true;moved();if(drag.type==='pan'){drag.g=hitAt(drag.sx,drag.sy);cv.style.cursor='grabbing'}}
 if(drag.type==='pan')panTo(e.clientX,e.clientY,e.timeStamp);else{pend.az-=(e.clientX-drag.x)*.0052;pend.el-=(e.clientY-drag.y)*.0045}
 drag.x=e.clientX;drag.y=e.clientY});
function release(e){
 if(e.pointerId===stick.id){stick.id=null;stick.x=stick.y=0;$('stick').style.display='none';return}
 if(!ptr.delete(e.pointerId))return;cv.style.cursor='';if(mode==='walk')return;
 if(pinch){if(ptr.size<2){pinch=null;const[id,p]=[...ptr.entries()][0]||[];if(p){reseat();beginDrag({pointerId:id,clientX:p.x,clientY:p.y,button:0});drag.live=true;drag.g=hitAt(p.x,p.y)}}return}
 const d=drag;if(!d||d.id!==e.pointerId)return;drag=null;
 if(d.live){if(d.type==='pan'&&!reduced&&e.type==='pointerup'){const L=d.log.filter(s=>e.timeStamp-s[0]<90);if(L.length>1){const span=Math.max(16,e.timeStamp-L[0][0])/1000;let x=0,z=0;L.forEach(s=>{x+=s[1];z+=s[2]});const max=camera.position.distanceTo(controls.target)*2,l=Math.hypot(x,z)/span;const s=l>max?max/l:1;fling.x=x/span*s;fling.z=z/span*s}}return}
 if(e.type==='pointerup'&&d.type==='pan')tap(e)}
cv.addEventListener('pointerup',release);cv.addEventListener('pointercancel',release);
function tap(e){const now=e.timeStamp;
 if(lastTap&&now-lastTap.t<380&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<(e.pointerType==='touch'?32:8)){lastTap=null;const p=hitAt(e.clientX,e.clientY);if(p){moved();flyToPoint(p)}return}
 lastTap={t:now,x:e.clientX,y:e.clientY};
 mp.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(mp,camera);
 const t=ray.intersectObject(terrain,false)[0];if(t){const[la,lo]=toLL(t.point.x,t.point.z);const pk=$('pick');pk.textContent=`${la.toFixed(5)}° с. ш., ${lo.toFixed(5)}° в. д. · ${Math.round(H(t.point.x,t.point.z)+REF)} м над морем`;pk.style.display='block'}}
cv.addEventListener('wheel',e=>{e.preventDefault();if(mode==='walk'||gesture)return;
 let d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);d=clamp(d,-240,240);if(!d)return;
 userAct();if(!pend.zoom)reseat();fling.x=fling.z=0;addZoom(e.clientX,e.clientY,d*(e.ctrlKey?.01:.0016));moved()},{passive:false});
/* щипок трекпада в Safari приходит отдельными событиями */
let gesture=null;
addEventListener('gesturestart',e=>{e.preventDefault();if(!coarse&&mode==='fly'){userAct();reseat();gesture={s:1}}},{passive:false});
addEventListener('gesturechange',e=>{e.preventDefault();if(!gesture)return;addZoom(e.clientX??innerWidth/2,e.clientY??innerHeight/2,-Math.log(e.scale/gesture.s));gesture.s=e.scale;moved()},{passive:false});
addEventListener('gestureend',e=>{e.preventDefault();gesture=null},{passive:false});

function navStep(dt){if(fly){flyStep(dt);if(fly&&fly.walkIn||mode==='walk')return}
 if(mode==='walk'){walkMove(dt);return}
 flyMove(dt);controls.update()}

export {navStep};
