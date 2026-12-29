// Загрузка three.js и показ ошибок запуска

const lmsg=document.getElementById('lmsg');
function showErr(e){const ld=document.getElementById('load');if(!ld||ld.style.display==='none')return;const m=(e&&(e.message||e.reason&&e.reason.message||e.reason))||String(e);lmsg.innerHTML='Сцена не загрузилась: '+String(m).replace(/[<>&]/g,'').slice(0,160)+'.<br><a href="?lite&gl">Открыть облегчённый режим</a>'}
addEventListener('error',e=>showErr(e.error||e));addEventListener('unhandledrejection',e=>showErr(e.reason||e));
const fail=(e)=>{console.error(e);lmsg.innerHTML='';lmsg.textContent='Не удалось запустить 3D: '+(e&&e.message?e.message:e)+'. ';const a=document.createElement('a');a.href='?gl';a.textContent='Попробовать режим WebGL';lmsg.appendChild(a)};
let THREE,TSL,OrbitControls,SkyMesh,aoFn=null,bloomFn=null;
try{
 THREE=await import('three');TSL=await import('three/tsl');
 ({OrbitControls}=await import('three/addons/controls/OrbitControls.js'));
 ({SkyMesh}=await import('three/addons/objects/SkyMesh.js'));
}catch(e){fail(e);throw e}
/* телефон: круглые детали (шары, трубы, конусы, кольца, точёные формы) строятся с вдвое меньшим числом сегментов.
   На малом экране разница не видна, а треугольников у мелких деталей — в 2–4 раза меньше. ?fullgeo — как на ПК.
   Признак телефона — как в geo.js (тот модуль сам зависит от этого файла). */
if((matchMedia('(max-width:760px)').matches||/iPhone|iPad|iPod|Android/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||/[?&]lite/.test(location.search))&&!/[?&]fullgeo/.test(location.search))THREE=lowPoly(THREE);
function lowPoly(T){const half=(v,d,min)=>Math.max(min,Math.round((v??d)/2));
 class SphereGeometry extends T.SphereGeometry{constructor(r,w,h,...a){super(r,half(w,32,6),half(h,16,4),...a)}}
 class CylinderGeometry extends T.CylinderGeometry{constructor(a,b,h,rs,...x){super(a,b,h,half(rs,32,5),...x)}}
 class ConeGeometry extends T.ConeGeometry{constructor(r,h,rs,...x){super(r,h,half(rs,32,5),...x)}}
 class TorusGeometry extends T.TorusGeometry{constructor(r,t,rs,ts,...x){super(r,t,half(rs,12,4),half(ts,48,8),...x)}}
 class LatheGeometry extends T.LatheGeometry{constructor(p,s,...x){super(p,half(s,12,5),...x)}}
 class CapsuleGeometry extends T.CapsuleGeometry{constructor(r,l,c,rs,...x){super(r,l,half(c,4,2),half(rs,8,5),...x)}}
 return Object.assign(Object.create(null),T,{SphereGeometry,CylinderGeometry,ConeGeometry,TorusGeometry,LatheGeometry,CapsuleGeometry,base:T})}// base — исходные классы, по их параметрам pf.js строит дальний вариант
try{({ao:aoFn}=await import('three/addons/tsl/display/GTAONode.js'));({bloom:bloomFn}=await import('three/addons/tsl/display/BloomNode.js'))}catch(e){console.warn('post off',e)}

export {lmsg,fail,THREE,TSL,OrbitControls,SkyMesh,aoFn,bloomFn,showErr,lowPoly};
