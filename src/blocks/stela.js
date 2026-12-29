// Стела и обелиск у автовокзала
import {THREE} from '../core/loader.js';
import {inPolyL} from '../core/geo.js';
import {H} from '../core/height.js';
import {RAD} from '../core/sun.js';
import {canvasTex} from '../core/textures.js';
import {areaPolys} from '../ground/areas.js';
import {VZ} from '../roads/street-plan.js';
import {foot} from '../buildings/common.js';
import {LM,M,glowM} from '../landmarks/common.js';
import {globeAt,globes,onBuildingSlow} from '../landmarks/street-furniture.js';
import {STELA} from './special-buildings.js';

/* ---------- СТЕЛА НА ПЛОЩАДИ У АВТОВОКЗАЛА ---------- */
{const[sx,sz]=STELA;// розу ветров убрали: после реконструкции 2022–2023 гг. её на площади нет
 const TH=10.7*RAD;
 const pl=areaPolys.plaza[0];// жёлтые полосы и плитку площади рисует блок ТЦ «Смолевичи»
 const ux=Math.cos(TH),uz=Math.sin(TH);
 // высокие фонари по площади
 if(pl){let mx=1e9,Mx=-1e9,mz=1e9,Mz=-1e9;pl.forEach(p=>{mx=Math.min(mx,p[0]);Mx=Math.max(Mx,p[0]);mz=Math.min(mz,p[1]);Mz=Math.max(Mz,p[1])});for(let x=mx+8;x<Mx;x+=26)for(let z=mz+8;z<Mz;z+=26)if(inPolyL(x,z,pl)&&!inPolyL(x,z,VZ.poly)&&z<-664&&!onBuildingSlow(x,z))globeAt(x,z,6)}// южнее — новая площадь 2022–2023 гг., фонари ставит её блок
}



{const stP=[-366.9,-617.8],stTh=36*RAD;
 const stG=new THREE.Group();
 const stPoly=[[-378.9,-626.7],[-371.1,-631.4],[-365.3,-627.8],[-358.5,-615.5],[-366.4,-609.3],[-373.2,-613.9],[-373.5,-620]];
 const stHs=[...stPoly,stP].map(p=>H(...p)),stLo=Math.min(...stHs)-.4,stY=Math.max(...stHs)+.09;
 let stSeed=1862;const stR=()=>(stSeed=(stSeed*48271)%2147483647)/2147483647;
 const stSpeck=(base,grid)=>canvasTex((c,w,h)=>{c.fillStyle=base;c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=stR()<.5?`rgba(255,255,255,${stR()*.18})`:`rgba(60,45,30,${stR()*.14})`;c.fillRect(stR()*w,stR()*h,2,2)}
   if(grid){c.fillStyle='rgba(90,75,60,.35)';for(let x=0;x<w;x+=w/grid){c.fillRect(x,0,2,h);c.fillRect(0,x,w,2)}}},256,256);
 const stStep=M('#ffffff',{map:stSpeck('#c9bda6',4),roughness:.75});stStep.map.wrapS=stStep.map.wrapT=THREE.RepeatWrapping;
 // четыре ступени: контур сжимается к середине площадки
 const C=[-368,-619.6];
 for(let k=0;k<4;k++){const f=1-k*.09,top=stY+(k+1)*.16,bot=k?stY+k*.16-.02:stLo;
  const geo=new THREE.ExtrudeGeometry(new THREE.Shape(stPoly.map(([x,z])=>new THREE.Vector2(C[0]+(x-C[0])*f,-(C[1]+(z-C[1])*f)))),{depth:top-bot,bevelEnabled:false});geo.rotateX(-Math.PI/2);
  {const u=geo.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)/2.4,u.getY(i)/2.4)}
  const o=new THREE.Mesh(geo,stStep);o.position.y=bot;o.castShadow=o.receiveShadow=true;stG.add(o)}
 const stF=stY+.64,stHt=12,stB=.72,stT=.3;
 const white=M('#f3f1ea',{roughness:.8,emissive:'#cfd6e8',emissiveIntensity:0,flatShading:true});white.userData.k=.35;glowM.push(white);
 const add=(geo,m,y,ry=stTh)=>{const o=new THREE.Mesh(geo,m);o.position.set(stP[0],y,stP[1]);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;stG.add(o);return o};
 add(new THREE.CylinderGeometry(stT,stB,stHt,5,1,true),white,stF+stHt/2);
 add(new THREE.ConeGeometry(stT,.55,5),white,stF+stHt+.275);
 add(new THREE.CylinderGeometry(stB+.12,stB+.16,.3,5),white,stF+.15);
  
 {const t=canvasTex((c,w,h)=>{c.fillStyle='#8a6a3a';c.fillRect(0,0,w,h);c.fillStyle='#1d2226';c.fillRect(12,12,w-24,h-24);c.strokeStyle='#b39355';c.lineWidth=4;c.strokeRect(26,26,w-52,h-52);
    c.fillStyle='#e8cf8c';c.textAlign='center';c.textBaseline='middle';c.font='700 44px "Golos Text",Arial,sans-serif';['ГРАД СЕЙ','БЕЛОРЕЧЕНСК','БЫЛ ОСНОВАН','КАЗАКАМИ','В 1862 ГОДУ'].forEach((s,i)=>c.fillText(s,w/2,118+i*84,w-76))},384,768,true,false);
  const m=M('#ffffff',{map:t,emissive:'#3a342a',emissiveIntensity:0,roughness:.35,metalness:.35});m.userData.k=.5;glowM.push(m);
  // апофема пятигранника на высоте доски
  const hc=2.6,ap=(stB-(stB-stT)*hc/stHt)*Math.cos(Math.PI/5),face=Math.PI/5,a=stTh+face;
  const p=new THREE.Mesh(new THREE.PlaneGeometry(.55,1.1),m);p.position.set(stP[0]+Math.sin(a)*(ap+.03),stF+hc,stP[1]+Math.cos(a)*(ap+.03));p.rotation.order='YXZ';p.rotation.set(-Math.atan((stB-stT)*Math.cos(Math.PI/5)/stHt),a,0);stG.add(p)}
 LM.add(stG);
 foot.push(stPoly);
 for(let i=globes.length-1;i>=0;i--){const[x,z]=globes[i];if(Math.hypot(x-C[0],z-C[1])<13)globes.splice(i,1)}
}
