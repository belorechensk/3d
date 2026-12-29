// Здания администраций
import {THREE} from '../core/loader.js';
import {inPolyL,ll} from '../core/geo.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom,polyTris} from '../core/draping.js';
import {snowRoof} from '../buildings/houses.js';
import {GM,LM,M,glowM} from '../landmarks/common.js';
import {flagTex} from '../landmarks/street-furniture.js';
import {AF} from './admin-square.js';

 
// Общие авторские карты для обоих зданий; пиксели фотографий не используются.
// Wikimapia 3701207/3701208 (osadvol, 12.09.2013, CC BY-SA 3.0).
let adminMaps;
function townhallMaps(){
 if(adminMaps)return adminMaps;
 const plaster=canvasTex((c,w,h)=>{c.fillStyle='#efefeb';c.fillRect(0,0,w,h);let seed=913;
  const r=()=>((seed=seed*48271%2147483647)/2147483647);
  for(let i=0;i<14000;i++){c.fillStyle=r()<.5?'rgba(49,45,39,.045)':'rgba(255,255,255,.12)';c.fillRect(r()*w,r()*h,.5+r()*2,.5+r()*2)}
 },256,256,true,true);
 const glass=canvasTex((c,w,h)=>{const g=c.createLinearGradient(0,0,w*.23,h);g.addColorStop(0,'#b4c4ca');g.addColorStop(.38,'#687a83');g.addColorStop(.72,'#37464a');g.addColorStop(1,'#526064');c.fillStyle=g;c.fillRect(0,0,w,h);
  c.fillStyle='rgba(240,242,235,.12)';c.fillRect(w*.06,0,w*.16,h);c.fillStyle='rgba(220,230,234,.09)';c.fillRect(w*.72,0,w*.09,h);
 },128,128,true,false);
 const roof=canvasTex((c,w,h)=>{c.fillStyle='#e8e8e8';c.fillRect(0,0,w,h);
  // Повтор 2 м по ширине; четыре продольных фальца, шаг около 0.5 м (оценка).
  for(let x=0;x<w;x+=w/4){c.fillStyle='#8f8f8f';c.fillRect(x,0,2,h);c.fillStyle='#fafafa';c.fillRect(x+2,0,2,h)}
 },256,256,true,true);
 return adminMaps={plaster,glass,roof};
}
function townhall({P,top,gx,gz}){
 const d2=ll(44.7618475,39.8714268);const district=Math.hypot(gx-d2[0],gz-d2[1])<20; // район (ул. Ленина, 66) — с гербом; город (Ленина, 64) — с портиком
 const ys=P.map(p=>H(p[0],p[1]));const g0=Math.min(...ys),g1=Math.max(...ys),h=top-g1;
 // рёбра контура OSM: s — вдоль стены, off — наружу
 const edges=P.map((a,i)=>{let b=P[(i+1)%P.length];const len=Math.hypot(b[0]-a[0],b[1]-a[1]);let dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
  if(inPolyL((a[0]+b[0])/2-dz*.3,(a[1]+b[1])/2+dx*.3,P)){a=b;dx=-dx;dz=-dz}return{a,len,dx,dz,nx:-dz,nz:dx,ang:Math.atan2(-dz,dx)}});
 const md=e=>Math.hypot(e.a[0]+e.dx*e.len/2-AF[0],e.a[1]+e.dz*e.len/2-AF[1]);
 const F=edges.filter(e=>e.len>25).sort((a,b)=>md(a)-md(b))[0];const L=F.len,C=L/2; // главный фасад — к фонтану
 const at=(E,s,off)=>[E.a[0]+E.dx*s+E.nx*off,E.a[1]+E.dz*s+E.nz*off];
 const G=new THREE.Group();G.name=district?'district-townhall':'city-townhall';LM.add(G);const maps=townhallMaps();const add=m=>{m.castShadow=m.receiveShadow=true;G.add(m);return m};
 // всё повторяющееся — инстансы, по одному мешу на пару «геометрия + материал»
 const bins=new Map(),o=new THREE.Object3D();o.rotation.order='YXZ';
 const put=(geo,mat,x,y,z,ry,sx,sy,sz,rz=0,rx=0)=>{let m=bins.get(geo);if(!m)bins.set(geo,m=new Map());let l=m.get(mat);if(!l)m.set(mat,l=[]);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(sx,sy,sz);o.updateMatrix();l.push(o.matrix.clone())};
 const boxG=new THREE.BoxGeometry(1,1,1),cylG=new THREE.CylinderGeometry(.5,.5,1,12),swagG=new THREE.TorusGeometry(1,.11,4,14,Math.PI);
 const B=(E,mat,s,y,off,w,hh,dp,rz=0)=>{const[x,z]=at(E,s,off);put(boxG,mat,x,g1+y,z,E.ang,w,hh,dp,rz)}; // y — от уровня земли у стен
 const Cy=(E,mat,s,y,off,r,hh,rz=0)=>{const[x,z]=at(E,s,off);put(cylG,mat,x,g1+y,z,E.ang,r*2,hh,r*2,rz)};
  
 const lit=(c,k)=>GM(c,c,k);
 const wallM=lit(district?'#e3d3a6':'#e6dab4',.022);wallM.side=THREE.DoubleSide;wallM.map=maps.plaster;wallM.roughness=.86;wallM.metalness=0;const stucM=lit('#cbc5b3',.02),trimM=lit('#ece9de',.03),plinM=M('#a79f90',{roughness:.9}),ironM=M('#1d1f22',{metalness:.5,roughness:.5}),
  frameM=M('#fbfaf6',{roughness:.5}),steelM=M('#c4c9cd',{metalness:.8,roughness:.3}),stepM=M('#8d877e',{roughness:.85}),carpetM=M('#2f7a45',{roughness:.95}),woodM=M('#6e4326',{roughness:.55}),
  greenM=M('#3d6a54',{roughness:.5,metalness:.25}),woodStepM=M('#96764c',{roughness:.8}),brassM=M('#c9a75a',{metalness:.8,roughness:.3}),bronzeM=M('#6f685c',{metalness:.55,roughness:.45}),acM=M('#dfe1e0',{roughness:.6});
 const glass=(k,e)=>{const m=GM('#3b4856',e,k);m.map=maps.glass;m.color.set('#83959e');m.metalness=.18;m.roughness=.23;return m};
 const darkG=glass(0,0x000000),warmG=glass(.55,0xffc97f),coolG=glass(.45,0xcfdfff);darkG.userData.k=.001;
 const lampM=GM('#fff3d6',0xffdfa8,1.6);
 let wn=district?3:11;const pickG=()=>{const r=Math.abs(Math.sin(++wn*12.9898)*43758.5453)%1;return r<.3?warmG:r<.42?coolG:darkG}; // свой «случай», чтобы не сдвигать общий rnd
 // окно: стекло, переплёт, наличник, подоконник, сандрик
 const win=(E,s,y0,w,hh,off=0,dress=true)=>{const y=y0+hh/2;B(E,pickG(),s,y,off+.03,w,hh,.04);
  for(const sd of[-1,1])B(E,frameM,s+sd*(w/2+.05),y,off+.06,.12,hh+.2,.12);
  B(E,frameM,s,y0+hh+.05,off+.06,w,.12,.12);B(E,frameM,s,y0-.02,off+.06,w,.1,.12);
  B(E,frameM,s,y,off+.055,.07,hh,.05);B(E,frameM,s,y0+hh*.7,off+.052,w,.06,.044);
  if(dress){B(E,trimM,s,y0-.13,off+.1,w+.34,.12,.2);B(E,trimM,s,y0+hh+.24,off+.09,w+.36,.14,.18)}};
 // коробка по контуру OSM
 {const pos=[],uvs=[];for(const e of edges){const a=e.a,b=at(e,e.len,0);const q=[[a[0],g0-.4,a[1]],[b[0],g0-.4,b[1]],[b[0],top,b[1]],[a[0],top,a[1]]];const uv=[[0,0],[e.len/2,0],[e.len/2,(top-g0+.4)/2],[0,(top-g0+.4)/2]];for(const i of[0,1,2,0,2,3]){pos.push(...q[i]);uvs.push(...uv[i])}}
  add(new THREE.Mesh(geoFrom(pos,uvs),wallM))}
 for(const e of edges){const l=e.len;
  B(e,plinM,l/2,(.75+g0-g1-.4)/2,.02,l+.16,.75-(g0-g1-.4),.14);B(e,trimM,l/2,.8,.04,l+.2,.1,.18); // цоколь
  B(e,trimM,l/2,h-.78,.05,l+.1,.12,.16);B(e,trimM,l/2,h-.28,.1,l+.4,.22,.34);B(e,trimM,l/2,h-.06,.16,l+.64,.2,.5); // карниз
  for(let s=.3;s<l-.2;s+=.42)B(e,trimM,s,h-.47,.09,.18,.16,.18); // сухарики
  // парапет: белые тумбы и чёрная кованая решётка между ними
  const n=Math.max(1,Math.round(l/2.75));for(let i=0;i<=n;i++){const s=Math.min(l-.3,Math.max(.3,i*l/n));
   if(e===F&&Math.abs(s-C)<(district?2.9:6))continue;B(e,trimM,s,h+.66,-.12,.82,1.24,.5);B(e,trimM,s,h+1.34,-.12,.98,.12,.66)}
  const gap=(s)=>e===F&&Math.abs(s-C)<(district?2.3:5.6);
  for(let s=.3;s<l-.3;s+=.2){if(gap(s))continue;B(e,ironM,s,h+.54,-.14,.035,.9,.035);if((s*5|0)%3===0)put(swagG,ironM,at(e,s,-.14)[0],g1+h+.5,at(e,s,-.14)[1],e.ang,.22,.22,.3)}
  for(const y of[h+.16,h+.98]){if(e===F){const w=C-(district?2.3:5.6);for(const s of[w/2,L-w/2])B(e,ironM,s,y,-.14,w,.07,.07)}else B(e,ironM,l/2,y,-.14,l,.07,.07)}
  if(e!==F){const k=Math.floor((l-.6)/3);for(let i=0;i<k;i++){const s=l/2+(i-(k-1)/2)*3;win(e,s,1.3,1.05,1.85);win(e,s,4.75,1.05,1.85);
     if((i*7+(l|0))%5===1){B(e,acM,s+.15,3.85,.18,.85,.55,.34);B(e,ironM,s,3.85,.36,.4,.4,.02)}}
   for(const s of[.25,l-.25])if(l>8){Cy(e,steelM,s,(h-.8)/2,.14,.07,h-.8);Cy(e,steelM,s,.25,.26,.07,.45,0)}}}
 // пилястры с базой и капителью
 const pil=(s,off=0,w=.7,round=false)=>{if(round){Cy(F,trimM,s,(h-.9+.9)/2,off+.04,w/2,h-1.8)}else{B(F,trimM,s,h/2,off+.08,w,h-1.7,.16)}
  B(F,trimM,s,1.0,off+.11,w+.22,.45,round?w+.1:.22);B(F,trimM,s,h-1.02,off+.14,w+.12,.3,round?w+.06:.28);B(F,trimM,s,h-.79,off+.18,w+.36,.16,round?w+.2:.36);
  for(const sd of[-1,1]){const[x,z]=at(F,s+sd*(w/2+.02),off+(round?.36:.26));put(swagG,stucM,x,g1+h-1,z,F.ang,.13,.13,1.4,Math.PI)}
  B(F,stucM,s,h-1.03,off+(round?w/2+.12:.29),.2,.24,.08);B(F,stucM,s,h-1.27,off+(round?w/2+.04:.18),w*.6,.08,.05)};
 const sconce=(s,y,off)=>{B(F,ironM,s,y,off+.08,.1,.3,.14);B(F,lampM,s,y+.2,off+.1,.14,.09,.14);B(F,lampM,s,y-.2,off+.1,.14,.09,.14)};
 const swag=(s,w,off)=>{const[x,z]=at(F,s,off+.09);put(swagG,stucM,x,g1+h-.86,z,F.ang,w/2,.32,1,Math.PI);B(F,stucM,s,h-.9,off+.08,.16,.22,.1);for(const sd of[-1,1])B(F,stucM,s+sd*w/2,h-1,off+.08,.1,.3,.09)};
 // вход: двери, ступени с зелёной дорожкой, козырёк, перила, пандус слева
 const FL=.72; // уровень крыльца
 const entrance=(off,signL,signR)=>{const[hx,hz]=at(F,C,off+2.2);const g=Math.min(0,H(hx,hz)-g1);
  B(F,stepM,C,(FL+g-.3)/2,off+.5,3.4,FL-g+.3,1.0);
  const n=4;for(let i=0;i<n;i++){const y=FL-(FL-g)*(i+1)/(n+1),z=off+1.0+i*.34+.17;B(F,district?woodStepM:stepM,C,(y+g-.3)/2,z,3.4,y-g+.3,.34);if(!district)B(F,carpetM,C,y+.015,z,2.6,.03,.34)}
  if(!district)B(F,carpetM,C,FL+.015,off+.5,2.6,.03,1.0);
  // двустворчатая дверь с фрамугой
  B(F,trimM,C,FL+1.55,off+.05,2.0,3.1,.1);B(F,woodM,C,FL+1.42,off+.12,1.56,2.84,.06);
  for(const sd of[-1,1]){B(F,warmG,C+sd*.38,FL+1.4,off+.16,.5,1.5,.03);B(F,woodM,C+sd*.38,FL+1.4,off+.18,.05,1.5,.02);B(F,woodM,C+sd*.38,FL+1.5,off+.18,.5,.05,.02);B(F,brassM,C+sd*.1,FL+1.1,off+.19,.05,.34,.06)}
  B(F,warmG,C,FL+2.5,off+.16,1.34,.48,.03);B(F,woodM,C,FL+2.5,off+.18,.06,.48,.02);B(F,woodM,C,FL+1.4,off+.16,.07,2.3,.04);
  // козырёк
  const cz=district?.27:.55,cd=district?.55:1.1;B(F,trimM,C,FL+3.25,off+cz,district?2.4:2.6,.2,cd);B(F,greenM,C,FL+3.39,off+cz+.02,district?2.54:2.74,.09,cd+.1);for(const sd of[-1,1])B(F,trimM,C+sd*1.1,FL+2.98,off+.18,.18,.36,.34);
  B(F,lampM,C,FL+3.13,off+(district?.36:.6),.45,.05,.3);
  // перила
  const rail=(s0,y0,z0,s1,y1,z1)=>{const a=at(F,s0,z0),b=at(F,s1,z1);const d=new THREE.Vector3(b[0]-a[0],y1-y0,b[1]-a[1]),len=d.length();o.position.set((a[0]+b[0])/2,g1+(y0+y1)/2,(a[1]+b[1])/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.scale.set(.06,len,.06);o.updateMatrix();
   let m=bins.get(cylG);if(!m)bins.set(cylG,m=new Map());let l=m.get(steelM);if(!l)m.set(steelM,l=[]);l.push(o.matrix.clone())};
  for(const sd of[-1,1]){const s=C+sd*1.6;rail(s,FL+.95,off+.95,s,g+1.0,off+2.35);for(const[z,y]of[[.95,FL],[1.65,(FL+g)/2],[2.35,g]])rail(s,y,off+z,s,y+(z<1?.95:z<2?.975:1),off+z)}
  // пандус вдоль стены
  const rl=4.8,s0=C-1.7,sm=s0-rl/2,ang=Math.atan2(FL-g,rl);
  B(F,stepM,sm,(FL+g)/2-.07,off+.72,Math.hypot(rl,FL-g),.14,1.15,ang);
  for(const z of[.2,1.25])for(const dy of[.5,.95]){rail(s0,FL+dy,off+z,s0-rl,g+dy,off+z);for(let k=0;k<=4;k++){const s=s0-rl*k/4,y=FL-(FL-g)*k/4;rail(s,y-.05,off+z,s,y+.95,off+z)}}
  // вывески у входа
  [[signL,-1,'#7d1f22'],[signR,1,'#7d1f22']].forEach(([txt,sd,bg])=>{if(!txt)return;const t=canvasTex((c,w,hh)=>{c.fillStyle=bg;c.fillRect(0,0,w,hh);c.strokeStyle='#d9bc72';c.lineWidth=8;c.strokeRect(10,10,w-20,hh-20);c.fillStyle='#f3dfa4';c.textAlign='center';c.textBaseline='middle';c.font='700 30px "Golos Text",sans-serif';txt.forEach((r,i)=>c.fillText(r,w/2,hh/2+(i-(txt.length-1)/2)*40,w-36))},320,384,true,false);
   const m=new THREE.MeshStandardMaterial({map:t,roughness:.4,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0});m.userData.k=.1;glowM.push(m);const p=add(new THREE.Mesh(new THREE.PlaneGeometry(.75,.9),m));const[x,z]=at(F,C+sd*1.55,off+.19);p.position.set(x,g1+2.6,z);p.rotation.y=F.ang;B(F,brassM,C+sd*1.55,2.6,off+.15,.83,.98,.05)});
 };
 const sideS=f=>[f*L,(1-f)*L];
 if(district){// 11 осей: 1 + 4 + вход + 4 + 1
  for(const f of[.072,.174,.240,.307,.374])for(const s of sideS(f)){win(F,s,1.3,1.08,1.95);win(F,s,4.85,1.08,1.85);swag(s,1.5,0)}
   
  {const t=canvasTex((g,w,hh)=>{g.fillStyle='#6f87a0';g.fillRect(0,0,w,hh);g.strokeStyle='#e8ebee';g.lineWidth=20;g.beginPath();g.moveTo(10,hh*.86);g.bezierCurveTo(w*.35,hh*.6,w*.6,hh*.8,w-10,hh*.5);g.stroke();
     g.fillStyle='#e8ebee';g.beginPath();g.moveTo(w*.3,hh*.66);g.quadraticCurveTo(w*.34,hh*.3,w*.6,hh*.17);g.lineTo(w*.64,hh*.09);g.lineTo(w*.7,hh*.2);g.lineTo(w*.84,hh*.4);g.lineTo(w*.74,hh*.47);g.lineTo(w*.62,hh*.37);g.quadraticCurveTo(w*.56,hh*.5,w*.62,hh*.66);g.closePath();g.fill()},128,192,true,false);
   B(F,frameM,C,5.77,.06,1.56,2.26,.08);const m=add(new THREE.Mesh(new THREE.PlaneGeometry(1.38,2.08),M('#ffffff',{map:t,roughness:.6})));const[x,z]=at(F,C,.115);m.position.set(x,g1+5.77,z);m.rotation.y=F.ang}
  for(const f of[.018,.114,.430])for(const s of sideS(f))pil(s,0,f===.430?.82:.7);
   
  {const or=M('#e2791d',{roughness:.7}),bk=M('#1c1a19',{roughness:.7});
   for(const f of[.018,.114,.430])for(const s of sideS(f)){const y=(3.55+h-1.4)/2,hh=h-1.4-3.55;B(F,bk,s,y,.175,.5,hh,.02);for(const d of[-.1,.1])B(F,or,s+d,y,.19,.1,hh,.02)}}
  for(const f of[.114,.207,.273,.340])for(const s of sideS(f))sconce(s,3.95,0);
  for(const s of sideS(.430))sconce(s,3.95,.17);
  for(const s of sideS(.405)){Cy(F,steelM,s,(h-.8)/2,.12,.065,h-.8)}
  entrance(0,['АДМИНИСТРАЦИЯ','МУНИЦИПАЛЬНОГО','ОБРАЗОВАНИЯ','БЕЛОРЕЧЕНСКИЙ','РАЙОН'],['ПРИЁМНАЯ','ГРАЖДАН']);
   
  {const off=3.2;for(const[a,b]of[[1,C-2],[C+2,L-1]]){const n=Math.max(1,Math.round((b-a)/1.6)),w=(b-a)/n;
    for(let i=0;i<=n;i++){const s=a+i*w,[x,z]=at(F,s,off),y=H(x,z)-g1+.21;B(F,frameM,s,y+.52,off,.07,1.04,.07);
     if(i===n)break;const sm=s+w/2,[mx,mz]=at(F,sm,off),my=H(mx,mz)-g1+.21,[ex,ez]=at(F,s+w,off),sl=Math.atan2(H(ex,ez)-H(x,z),w);
     for(const yy of[.18,.98])B(F,frameM,sm,my+yy,off,Math.hypot(w,H(ex,ez)-H(x,z)),.06,.05,sl);
     const d=Math.atan2(.8,w);for(const k of[-1,1])B(F,frameM,sm,my+.58,off,Math.hypot(w,.8),.04,.03,sl+k*d)}}}
  // аттик с гербом
  B(F,trimM,C,h+.85,-.1,4.3,1.7,.56);for(const sd of[-1,1]){B(F,trimM,C+sd*2.55,h+.7,-.1,.85,1.4,.6);B(F,greenM,C+sd*2.55,h+1.45,-.1,1.0,.1,.74)}
  B(F,trimM,C,h+1.78,-.06,4.7,.16,.72);B(F,greenM,C,h+1.91,-.06,4.84,.1,.82);B(F,trimM,C,h+2.11,-.1,2.6,.3,.5);B(F,greenM,C,h+2.31,-.1,2.8,.1,.62);
  {const E=(s,y,w,hh,a=0,m=bronzeM,off=.24)=>B(F,m,C+s,h+y,off,w,hh,.08,a);
   const[x,z]=at(F,C,.25);put(new THREE.TorusGeometry(.52,.15,6,18),bronzeM,x,g1+h+.95,z,F.ang,1,1,.8);put(cylG,bronzeM,x,g1+h+.98,z,F.ang,.72,.1,.72,0,Math.PI/2);
   for(const sd of[-1,1]){for(let i=0;i<4;i++)E(sd*(.95+i*.08),.62+i*.19,.85-i*.1,.11,sd*(.1+i*.14));E(sd*.55,.3,.8,.13,-sd*.3)}
   E(0,1.02,.4,.4,0,brassM,.3);E(0,.84,.28,.28,Math.PI/4,brassM,.3);E(0,.42,.9,.12,0,bronzeM,.3);E(0,1.56,.22,.22,Math.PI/4)}
 }else{// 9 осей: по 3 в крыльях и ризалит с портиком на 3 оси
  const RO=.45,rw=11.2;B(F,wallM,C,(h-.8)/2+.4,RO/2,rw,h-1.6,RO);B(F,plinM,C,.33,RO/2+.03,rw+.1,.86,RO+.08);
  B(F,trimM,C,h-.56,RO/2+.05,rw+.4,.72,RO+.16);B(F,trimM,C,h-.14,RO/2+.14,rw+.8,.24,RO+.44);
  const wg=C-rw/2;for(let i=0;i<3;i++){const s=.6+(wg-.9)*(i+.5)/3;for(const x of[s,L-s]){win(F,x,1.3,1.35,1.95);win(F,x,4.8,1.35,1.9);swag(x,1.8,0)}}
  for(const s of[.4,wg-.45,L-wg+.45,L-.4])pil(s,0,.62);
  for(const dx of[-3.5,3.5]){win(F,C+dx,1.3,1.3,1.95,RO);win(F,C+dx,4.8,1.3,1.9,RO)}
  win(F,C,4.8,1.45,1.95,RO);
  for(const dx of[-5.25,-1.75,1.75,5.25]){pil(C+dx,RO,.62,true);sconce(C+dx,3.9,RO+.62)}
  entrance(RO,['АДМИНИСТРАЦИЯ','БЕЛОРЕЧЕНСКОГО','ГОРОДСКОГО','ПОСЕЛЕНИЯ'],['ПРИЁМНАЯ','ГРАЖДАН']);
  // ступенчатый аттик над ризалитом
  B(F,trimM,C,h+.6,.02,rw,1.2,.6);B(F,greenM,C,h+1.25,.02,rw+.2,.1,.74);B(F,trimM,C,h+1.6,-.04,5.6,.6,.52);B(F,greenM,C,h+1.95,-.04,5.8,.1,.66);
  for(const dx of[-5.1,-2.6,2.6,5.1])B(F,trimM,C+dx,h+.66,.06,.7,1.36,.64);
  for(const s of[wg-.05,L-wg+.05])Cy(F,steelM,s,(h-.8)/2,.14,.065,h-.8)}
 // флаги на аттике: край, Россия (выше), район / город
 {const own=canvasTex((g,w,hh)=>{g.fillStyle=district?'#2f7fd0':'#f4f4f0';g.fillRect(0,0,w,hh);g.fillStyle=district?'#f4f4f0':'#2e6db3';g.beginPath();g.moveTo(0,hh);g.lineTo(w,hh*.25);g.lineTo(w,hh*.6);g.lineTo(w*.4,hh);g.closePath();g.fill();g.fillStyle='#e2b93c';g.beginPath();g.arc(w*.26,hh*.35,hh*.14,0,7);g.fill()},48,32,true,false);
  const base=h+(district?2.3:1.95),dx=district?1.9:2.2;
  const kub=canvasTex((g,w,hh)=>{g.fillStyle='#1d4f9e';g.fillRect(0,0,w,hh);g.fillStyle='#a5192e';g.fillRect(0,hh*.25,w,hh*.5);g.fillStyle='#2c7a3f';g.fillRect(0,hh*.75,w,hh*.25);g.fillStyle='#d9b043';g.beginPath();g.arc(w/2,hh/2,hh*.17,0,7);g.fill();g.fillRect(w*.38,hh*.56,w*.24,hh*.07)},48,32,true,false);
  [[kub,-dx,2.6],[flagTex[0],0,3.3],[own,dx,2.6]].forEach(([tx,d,ph],i)=>{const y=d?base-(district?.35:0):base;const off=-.1;
   Cy(F,steelM,C+d,y+ph/2,off,.045,ph);B(F,brassM,C+d,y+ph+.06,off,.13,.13,.13);
   const g=new THREE.PlaneGeometry(1.6,1,8,1);const q=g.attributes.position;for(let k=0;k<q.count;k++){const u=q.getX(k)+.8;q.setZ(k,Math.sin(u*4+i)*.11*u);q.setY(k,q.getY(k)-u*u*.07)}g.computeVertexNormals();
   const fl=add(new THREE.Mesh(g,M('#ffffff',{map:tx,side:THREE.DoubleSide})));const[x,z]=at(F,C+d+.84,off);fl.position.set(x,g1+y+ph-.55,z);fl.rotation.y=F.ang})}
 // зелёная вальмовая кровля за парапетом — одна на весь контур: у всех скатов общий уклон, высота берётся как
 // max по прямоугольникам контура от расстояния до края (для прямых углов это straight skeleton: конёк крыла врезается в скат, ендовы чистые)
 {const rp=[],ru=[],rc=[],cc=new THREE.Color('#365d56');const fr=p=>[(p[0]-F.a[0])*F.dx+(p[1]-F.a[1])*F.dz,(p[0]-F.a[0])*F.nx+(p[1]-F.a[1])*F.nz];
  const Q=P.map(fr);const depth=-Math.min(...Q.map(q=>q[1]));let md=depth;const inner=Q.filter(q=>q[1]<-16),rects=[];
  if(inner.length)md=Math.min(...Q.filter(q=>q[1]<-8&&q[1]>-16).map(q=>-q[1]));
  const m=.45;rects.push([m,L-m,-md+m,-m]);if(inner.length){const xs=inner.map(q=>q[0]);rects.push([Math.min(...xs)+m,Math.max(...xs)-m,-depth+m,-m])}
  const k=1.6/((md-2*m)/2),y0=g1+h+.04;
  const planes=rects.map(([x0,x1,z0,z1])=>[[1,0,-x0],[-1,0,x1],[0,1,-z0],[0,-1,z1]]); // расстояние до стороны: A*s+B*z+C
  const clip=(poly,A,B,C)=>{const out=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],u=A*p[0]+B*p[1]+C,v=A*q[0]+B*q[1]+C;if(u>=0)out.push(p);if(u*v<0){const t=u/(u-v);out.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t])}});return out};
  const face=(poly,f)=>{for(let i=1;i<poly.length-1;i++){let t=[poly[0],poly[i],poly[i+1]].map(([sx,z])=>{const[x,w]=at(F,sx,z);return[x,y0+k*(f[0]*sx+f[1]*z+f[2]),w]});
     const[a,b,c]=t,ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(Math.abs(ny)<1e-4)continue;if(ny<0)t=[a,c,b];
     for(const p of t){rp.push(...p);const [sx,z]=fr([p[0],p[2]]);ru.push((-f[1]*sx+f[0]*z)/2,(f[0]*sx+f[1]*z)*Math.hypot(1,k)/2);rc.push(cc.r,cc.g,cc.b)}}};
  planes.forEach((own,ri)=>own.forEach((f,i)=>{const[x0,x1,z0,z1]=rects[ri];let poly=[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
   own.forEach((g,j)=>{if(j!==i)poly=clip(poly,g[0]-f[0],g[1]-f[1],g[2]-f[2])});
   planes.forEach((other,oi)=>{if(oi===ri)return;let rest=poly;const keep=[]; // убираем часть, где соседняя крыша выше
    for(const g of other){const d=[g[0]-f[0],g[1]-f[1],g[2]-f[2]];const low=clip(rest,-d[0],-d[1],-d[2]-(oi<ri?1e-5:-1e-5));if(low.length>2)keep.push(low);rest=clip(rest,d[0],d[1],d[2]+(oi<ri?1e-5:-1e-5));if(rest.length<3)break}
    keep.forEach(q=>face(q,f));poly=null});
   if(poly)face(poly,f)}));
  const rg=geoFrom(rp,ru,rc);add(new THREE.Mesh(rg,snowRoof(new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide,metalness:.15}),maps.roof,1)));
  const fp=[],fc=[];const cc2=new THREE.Color('#3a6246'); // жёлоб между парапетом и скатом
  for(const p of polyTris(P,99)){fp.push(p[0],top+.01,p[1]);fc.push(cc2.r,cc2.g,cc2.b)}
  add(new THREE.Mesh(geoFrom(fp,null,fc),snowRoof(new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide}),null,1)))}
 for(const[geo,m]of bins)for(const[mat,l]of m){const im=new THREE.InstancedMesh(geo,mat,l.length);l.forEach((x,i)=>im.setMatrixAt(i,x));im.computeBoundingSphere();add(im)}
}

export {townhall};
