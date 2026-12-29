// Подписи мест в сцене
import {THREE} from '../core/loader.js';
import {ll} from '../core/geo.js';
import {H} from '../core/height.js';
import {NT,ntGround,scene} from '../core/scene.js';
import {label} from '../core/textures.js';
import {nightHooks} from '../landmarks/common.js';
import {labels} from './labels.js';
import {POI} from '../data/poi.js';

POI.forEach(([t,la,lo,y])=>{const[x,z]=ll(la,lo);const s=label(t,{size:8.5,fs:46,bg:'rgba(12,18,27,.8)'});s.position.set(x,H(x,z)+y,z);scene.add(s);labels.push(s)});
{const[x,z]=ll(44.764260,39.868290);const s=label('Магазин «Лицей»',{size:8.5,fs:46,bg:'rgba(12,18,27,.8)'});s.position.set(x,H(x,z)+10,z);scene.add(s);labels.push(s)}// lc
{const s=label('«Мода микс»',{size:6,fs:46,bg:'rgba(12,18,27,.8)'}),x=-382.8,z=-424.3;s.position.set(x,H(x,z)+6.6,z);scene.add(s);labels.push(s)}
labels.forEach(s=>s.userData.base=s.scale.clone());
/* nt: подписи ночью приглушены; прочие горизонтальные «пятна света» (крыльца, дворы) переводятся на тот же способ наложения */
let ntScanned=false;nightHooks.push(n=>{for(const s of labels){s.material.color.setScalar(1-(1-NT.label)*n);s.material.opacity=1-.12*n}
 if(ntScanned)return;ntScanned=true;const bx=new THREE.Box3();scene.updateMatrixWorld();scene.traverse(o=>{const m=o.material;if(!o.isMesh||!m||!m.isMeshBasicMaterial||m.blending!==THREE.AdditiveBlending||m.userData.ntGround)return;
  o.geometry.computeBoundingBox();bx.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);if(bx.max.y-bx.min.y<.2)ntGround(m,NT.extra)})});
