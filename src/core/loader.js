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
try{({ao:aoFn}=await import('three/addons/tsl/display/GTAONode.js'));({bloom:bloomFn}=await import('three/addons/tsl/display/BloomNode.js'))}catch(e){console.warn('post off',e)}

export {lmsg,fail,THREE,TSL,OrbitControls,SkyMesh,aoFn,bloomFn,showErr};
