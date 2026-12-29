// Рендерер WebGPU / WebGL 2
import {THREE,fail,lmsg} from './loader.js';
import {mobile} from './geo.js';

/* ================= renderer ================= */
lmsg.textContent='Запускаю рендер…';
const view=document.getElementById('view');
const renderer=new THREE.WebGPURenderer({antialias:true,forceWebGL:/[?&]gl/.test(location.search)||(mobile&&!/[?&]gpu/.test(location.search))});
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.25:1.75));
renderer.setSize(innerWidth,innerHeight);
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1;
// тени на телефоне выключены: каждый отбрасывающий тень объект иначе рисуется ещё раз (?shadows вернёт их)
renderer.shadowMap.enabled=!mobile||/[?&]shadows/.test(location.search);renderer.shadowMap.type=THREE.PCFShadowMap;
view.appendChild(renderer.domElement);
try{await renderer.init()}catch(e){fail(e);throw e}
const isGPU=renderer.backend&&renderer.backend.isWebGPUBackend===true;
document.getElementById('rend').textContent=isGPU?'Рендер: WebGPU':mobile&&!/[?&]gl/.test(location.search)?'Рендер: WebGL 2, облегчённый режим для телефона':'Рендер: WebGL 2 (запасной режим)';
renderer.onDeviceLost=()=>{document.getElementById('rend').hidden=false;document.getElementById('ui').classList.remove('hide');document.getElementById('rend').innerHTML='Видеокарта сбросила WebGPU. <a href="?gl">Открыть в режиме WebGL</a>'};

export {renderer};
