// Стоянки и газон у школы №9
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {RAD} from '../core/sun.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {grassTex,tileTex} from '../core/surfaces.js';
import {disc,ribbon} from '../roads/roads.js';
import {roadMat} from '../roads/streets.js';
import {GM,LM,M} from '../landmarks/common.js';

/* ================= sc2: стоянки и газон у школы №9 ================= */
{const W=(u,d)=>[-175.7+u*.8192+d*.5736,23.4-u*.5736+d*.8192],Q=a=>a.map(p=>W(...p));
 const flat=(P,off,mat,uvS)=>{const b=mkB();drapedPoly(P,off,3,uvS,b);const me=new THREE.Mesh(geoFrom(b.p,b.u),mat);me.receiveShadow=true;scene.add(me)};
 const lawnM=roadMat('#647a44',grassTex,1,1,.3),tileM=roadMat('#9b958a',tileTex,1,.9,.6);
 const path=(L,w)=>{const b=mkB(),P=Q(L);ribbon(P,w,.2,b,2);P.slice(1,-1).forEach(p=>disc(p,w/2,.2,b,2));const me=new THREE.Mesh(geoFrom(b.p,b.u),tileM);me.receiveShadow=true;scene.add(me)};
 flat(Q([[0,-14.4],[12,-11.5],[54,-11.5],[57,-17.5],[62.6,-18],[62.6,-3],[0,-3]]),.15,lawnM,5);
 flat(Q([[62.4,0],[64.1,2.5],[64.1,43],[62.4,44]]),.15,lawnM,5);
 path([[-41,-20.6],[-34,-15.6],[-14,-15],[-5,-13.6],[-4.5,-2.5]],1.8);        // и западный: вдоль синего дома к калитке
 path([[64.6,-4],[61.6,1],[61.6,43],[64.6,48]],1.7);                          // тротуар Ленина за газоном с клёнами
 const cs=globalThis.carSpots||(globalThis.carSpots=[]),car=(u,d,ry)=>{const[x,z]=W(u,d);cs.push([x,z,ry])};
 // Чапаева: носом к школе, поперёк улицы; разметки мест нет
 [[-31,-19.6],[-25.6,-19.5],[-17.5,-19.3],[-12,-18.9],[1,-17],[9.5,-14.3],[12.4,-14],[18,-14.1],[20.8,-14],[28.5,-14],[31.3,-14.1],[36.8,-14],[42.4,-14],[45.2,-14.1],[50.8,-14]].forEach(([u,d],i)=>car(u,d,(35+[0,2,-3,1,-2][i%5])*RAD));
 // Ленина: «ёлочкой», носом к тротуару по ходу одностороннего движения
 for(const d of[5.5,8.5,14.5,20.5,23.5,29.5,35.5,38.5])car(66.6,d,-25*RAD);
 // ели у восточного края газона — их сажает flora
 for(const[u,d,h]of[[48.5,-4.8,14],[52.5,-5.5,13]]){const[x,z]=W(u,d);(globalThis.floraSpots??=[]).push(['spruce',x,z,h])}
 // знаки «Парковка» (у одного табличка «инвалиды»), фонарь-«гусак» и круглый куст в газоне
 const steel=M('#c9ccd0',{roughness:.45,metalness:.6}),white=M('#e9e8e2',{roughness:.6});
 const add=(geo,mat,x,y,z,ry=35*RAD+Math.PI)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.y=ry;m.castShadow=true;LM.add(m);return m};
 const sign=(w,h,draw)=>M('#ffffff',{map:canvasTex(draw,128,Math.round(128*h/w),true,false),roughness:.5});
 const pM=sign(.7,.7,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.fillStyle='#1557b0';g.fillRect(5,5,118,118);g.fillStyle='#fff';g.font='700 96px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('P',64,70)});
 const iM=sign(.7,.35,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,64);g.strokeStyle='#111';g.lineWidth=4;g.strokeRect(3,3,122,58);g.lineWidth=6;g.beginPath();g.arc(58,40,15,.3,5);g.stroke();g.beginPath();g.moveTo(54,16);g.lineTo(58,36);g.lineTo(76,36);g.lineTo(84,52);g.stroke();g.fillStyle='#111';g.beginPath();g.arc(54,11,6,0,7);g.fill()});
 for(const[u,inv]of[[25.8,1],[39,0]]){const[x,z]=W(u,-11.1),y=H(x,z);add(new THREE.CylinderGeometry(.04,.04,3,8),steel,x,y+1.5,z);const[fx,fz]=W(u,-11.16);add(new THREE.PlaneGeometry(.7,.7),pM,fx,y+2.75,fz);if(inv)add(new THREE.PlaneGeometry(.7,.35),iM,fx,y+2.15,fz)}
 {const[x,z]=W(39.8,-10.8),y=H(x,z);add(new THREE.CylinderGeometry(.06,.09,3.9,8),white,x,y+1.95,z);add(new THREE.TorusGeometry(.6,.05,6,16,Math.PI),white,...(([a,b])=>[a,y+3.9,b])(W(39.2,-10.8)),35*RAD);const[lx,lz]=W(38.6,-10.8);add(new THREE.SphereGeometry(.16,10,8),GM('#fff3d6',0xffdca0,1),lx,y+3.82,lz)}
 {const[x,z]=W(35.4,-9.8);const b=add(new THREE.SphereGeometry(1.15,14,10),M('#3f6433',{roughness:1,flatShading:true}),x,H(x,z)+.75,z);b.scale.y=.8}
}
