// Снимок 460539881901692 (11.03.2018), сверено с 3918553958222848: торговый дом «Бытовая техника».
// Фасад смотрит на север: на нём красные щиты; дорожный торец светлый, с окнами и уступом парапета. Не обмер.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {foot} from '../../buildings/common.js';
import {wallMat,facadePanel,cassette,pane,boxGeo} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='p460539881901692';scene.add(root);
 // группа: начало — северо-западный угол; +x — на запад (к дороге), +z — на север (фасад)
 const z0=-382,ax=(48+9)/(-266+392),x0=-9+(z0+392)*ax,L=Math.hypot(48+9,-266+392),u=[(48+9)/L,126/L],e=[u[1],-u[0]],D=26;
 const ox=x0+e[0]*D,oz=z0+e[1]*D,g=H(ox+e[0]*13,oz+e[1]*13);
 const B=new THREE.Group();B.position.set(ox,g,oz);B.rotation.y=Math.atan2(-u[0],-u[1]);root.add(B);
 const M=(c,r=.85)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
 const cream=wallMat('mira-appliance-wall','#d3d6c8'),white=wallMat('mira-appliance-light-end','#dcdfd4'),band=cassette('mira-appliance-fascia','#a2aca2',1.15,.9),dark=M('#5d7269',.6),plinth=wallMat('mira-appliance-base','#787a74'),frame=M('#eef0ea',.6),glass=pane('mira-appliance-glass',0,false),post=facadePanel('mira-appliance-post','#cfd3cc');
 // бокс по диапазонам: a0..a1 — метры на восток от угла, t0..t1 — метры вглубь (на юг)
 const bx=(a0,a1,t0,t1,y0,y1,m)=>{const q=new THREE.Mesh(boxGeo(a1-a0,y1-y0,t1-t0,m),m);q.position.set(-(a0+a1)/2,(y0+y1)/2,-(t0+t1)/2);q.castShadow=q.receiveShadow=true;B.add(q);return q};
 // основной объём; дорожный торец светлый, с уступом парапета в северной половине
 bx(0,26,0,12,-.6,7.3,cream);bx(-.15,.3,-.1,12.1,-.6,7.7,white);bx(-.18,.33,-.12,5,7.7,8.05,white);
 bx(-.2,26.04,-.14,12.04,-.6,.4,plinth);
 bx(.3,26.1,-.3,12.1,6.55,7.45,band);for(const y of[6.75,7.05])bx(.3,26.12,-.32,0,y,y+.07,dark);
 // дорожный торец: высокие окна второго этажа и витрины
 for(const t of[2,5.4,8.8]){bx(-.22,-.14,t-1.25,t+1.25,3.55,5.75,frame);bx(-.25,-.21,t-1.15,t+1.15,3.65,5.65,glass);
  bx(-.27,-.24,t-.025,t+.025,3.65,5.65,frame);bx(-.27,-.24,t-1.15,t+1.15,4.95,5,frame);bx(-.22,-.14,t-1.2,t+1.2,.5,2.6,glass)}
 // витрины и козырёк под щитами
 for(let a=.7;a<24;a+=2.55){bx(a-.05,a+1.95,-.06,0,.45,2.55,frame);bx(a+.03,a+1.87,-.09,0,.52,2.48,glass)}
 bx(.2,26,-1.3,0,2.7,2.92,dark);for(const a of[.4,6.5,13,19.5,25.8])bx(a-.07,a+.07,-1.22,-1.08,0,2.75,post);
 const sign=(w,h,a,y,t,draw)=>{const m=new THREE.MeshStandardMaterial({map:canvasTex(draw,Math.round(w*64),Math.round(h*64),true,false),roughness:.6});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(-a,y,-t);q.name='mira-detail-sign';B.add(q)};
 const red=(c,w,h)=>{c.fillStyle='#e9e4dc';c.fillRect(0,0,w,h);c.fillStyle='#a92834';c.fillRect(5,5,w-10,h-10);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=`800 ${Math.round(h*.34)}px "Golos Text",Arial,sans-serif`;c.fillText('БЫТОВАЯ',w/2,h*.3,w*.9);c.fillText('ТЕХНИКА',w/2,h*.71,w*.9)};
 sign(7.2,3.1,4.1,4.55,-.06,red);sign(7,2.6,17,4.6,-.06,red);
 // табличка над окнами торца (текст на снимке не читается)
 {const m=new THREE.MeshStandardMaterial({map:canvasTex((c,w,h)=>{c.fillStyle='#f2f0ea';c.fillRect(0,0,w,h);c.fillStyle='#a92834';c.fillRect(w*.08,h*.1,w*.84,h*.34);c.fillStyle='#333';c.fillRect(w*.12,h*.56,w*.76,h*.12);c.fillRect(w*.2,h*.76,w*.6,h*.1)},128,80,true,false),roughness:.6});
  const q=new THREE.Mesh(new THREE.PlaneGeometry(2,1.15),m);q.position.set(.24,6.4,-6.6);q.rotation.y=Math.PI/2;B.add(q)}
 const P=[[0,0],[26,0],[26,12],[0,12]].map(([a,t])=>[ox+e[0]*a+u[0]*t,oz+e[1]*a+u[1]*t]);P.top=g+8.05;foot.push(P)}
