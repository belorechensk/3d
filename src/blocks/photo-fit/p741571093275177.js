// Подгонка по снимку Mapillary 741571093275177 (11.03.2018): остановка у торгового ряда на Мира
// (колонны, ступени, высокий короб козырька, «ОБОИ», щиты) и ограда с калиткой напротив.
// Козырёк и стекло — в mira-photo-5.js (участок 66–92), здесь только то, что видно на этом кадре.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {M,glowM} from '../../landmarks/common.js';
import {cassette,wallMat,brickwork,facadePanel,tiled,pane,boxGeo} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='photo-fit-741571093275177';scene.add(root);
 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const bx=(g,w,h,d,m,x,y,z,ry=0)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);o.rotation.y=ry;return add(g,o)};
 const mat=(w,h,draw,o={})=>{const mk=()=>canvasTex(draw,w,h,true,false);const m=M('#ffffff',Object.assign({map:mk(),emissive:0xffffff,emissiveMap:mk(),emissiveIntensity:0,roughness:.65},o));m.userData.k=.3;glowM.push(m);return m};
 const flat=(g,w,h,m,x,y,z,ry=0)=>{const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);q.position.set(x,y,z);q.rotation.y=ry;q.receiveShadow=true;g.add(q);return q};

 /* ---------- ряд павильонов: те же локальные оси, что в mira-photo-5 (x — на север, z — к улице) ---------- */
 const A=[35.7,-272.7],B=[-16,-383.2],LEN=Math.hypot(B[0]-A[0],B[1]-A[1]),u=[(B[0]-A[0])/LEN,(B[1]-A[1])/LEN],n=[-u[1],u[0]];
 const row=new THREE.Group();row.position.set(A[0],0,A[1]);row.rotation.y=Math.atan2(n[0],n[1]);root.add(row);
 const gy=x=>H(A[0]+u[0]*x,A[1]+u[1]*x)+.2;
 const fascia=cassette('mira-stop-canopy','#93a89c',1.5,1.1),seam=M('#5f6e68',{roughness:.6,metalness:.2}),dark=M('#1c2022',{roughness:.8}),
  cream=wallMat('mira-stop-column','#d8d2b8'),granite=tiled('mira-stop-dark-step','#68676a'),steel=M('#9aa0a4',{roughness:.4,metalness:.6}),white=M('#e8e8e4',{roughness:.6});

 // ступени от тротуара к площадке под козырьком: три тёмные проступи, по уклону — кусками
 for(let a=64;a<94-.1;a+=5){const x=a+2.5,y=gy(x);
  bx(row,5.02,.5,1.75,granite,x,y+.11,.875);
  [.26,.16,.07].forEach((t,i)=>{bx(row,5.02,t+.2,.34,granite,x,y+t-(t+.2)/2,1.92+i*.34);bx(row,5.02,.025,.04,steel,x,y+t,2.08+i*.34)})}

 // колонны — по местам на снимке: пара у северного края и редкий шаг дальше; низ кремовый, выше объявления
 const ads=mat(64,256,(c,w,h)=>{c.fillStyle='#d9d4bb';c.fillRect(0,0,w,h);
  [['#3c8a52',8,30],['#e6d44a',44,26],['#e9e9e4',76,46],['#2f6fb3',128,34],['#c9362c',170,16],['#e9e9e4',196,40]].forEach(([k,y,s],i)=>{c.fillStyle=k;c.fillRect(6+(i%2)*6,y,w-18,s);c.fillStyle='rgba(30,30,30,.55)';for(let j=5;j<s-3;j+=7)c.fillRect(12,y+j,w-28,2)})});
 for(const x of[68.8,73,79.5,87.1,88.9]){const y=gy(x);bx(row,.4,3.5,.4,cream,x,y+1.74,1.5);bx(row,.42,.05,.42,dark,x,y+1.45,1.5);flat(row,.34,1.55,ads,x,y+2.25,1.705)}

 // лавки и поручни между колоннами
 for(const[a,b]of[[69.5,72.6],[73.6,79],[80.2,86.5]]){const x=(a+b)/2,y=gy(x)+.36,L=b-a;
  bx(row,L,.07,.36,steel,x,y+.45,.85);bx(row,L,.05,.05,steel,x,y+.95,.66);
  for(let p=a+.1;p<=b;p+=(L-.2)/3){bx(row,.06,.45,.3,dark,p,y+.22,.85);bx(row,.05,.95,.05,steel,p,y+.48,.66)}}

 // высокий короб козырька дальше «ОБОЕВ»: выступает вперёд и выше общей полосы, снизу тёмный
 {const y=gy(74);bx(row,8,1.1,2.0,fascia,74,y+4.72,1.25);bx(row,7.96,.05,1.96,dark,74,y+4.15,1.25);bx(row,8.04,.07,2.04,seam,74,y+5.3,1.25);
  // Стыки короба — на карте кассет.
  // накладные буквы на дальнем конце короба — на снимке не читаются, поэтому без слов
  flat(row,3.0,.85,mat(384,108,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#14181a';c.lineWidth=11;c.lineJoin='miter';
    for(let i=0;i<6;i++){const x=10+i*62,t=16+(i%2)*6;c.beginPath();if(i%3===0){c.moveTo(x,h-14);c.lineTo(x+22,t);c.lineTo(x+44,h-14)}else if(i%3===1){c.rect(x,t,40,h-t-18)}else{c.moveTo(x+40,t);c.lineTo(x,t);c.lineTo(x,h-18);c.lineTo(x+40,h-18);c.moveTo(x,h/2);c.lineTo(x+32,h/2)}c.stroke()}
    c.fillStyle='#14181a';c.fillRect(6,h-8,w-12,6)},{alphaTest:.4}),71.6,y+4.72,2.275);
  // чёрная подвесная вывеска под коробом (мелкий текст не разобрать)
  const hang=mat(512,56,(c,w,h)=>{c.fillStyle='#121416';c.fillRect(0,0,w,h);c.fillStyle='#b9bfc0';for(let i=0,x=18;x<w-30;i++){const s=10+(i*7)%17;c.fillRect(x,h*.38,s,h*.26);x+=s+7}});
  bx(row,6,.5,.08,dark,74,y+3.2,1.68);flat(row,5.9,.44,hang,74,y+3.2,1.73)}

 // «ОБОИ» на торце козырька
 {const y=gy(88.4);flat(row,1.45,.56,mat(256,100,(c,w,h)=>{c.fillStyle='#a8d93c';c.fillRect(0,0,w,h);c.fillStyle='#14210c';c.textAlign='center';c.textBaseline='middle';c.font='800 58px "Golos Text",Arial,sans-serif';c.fillText('ОБОИ',w/2,h*.43,w*.86);c.fillRect(w*.24,h*.78,w*.52,h*.08)}),88.4,y+3.86,1.775)}
 // щит с расписанием между крайними колоннами
 {const y=gy(88);bx(row,1.6,.88,.06,white,88,y+2.98,1.66);
  flat(row,1.54,.82,mat(256,136,(c,w,h)=>{c.fillStyle='#e4ece2';c.fillRect(0,0,w,h);c.fillStyle='#b6dc5a';c.fillRect(0,0,w*.36,h);c.fillStyle='#3f5a48';for(let y=14;y<h-8;y+=11){c.fillRect(12,y,w*.28,3);c.fillRect(w*.42,y,w*.52,3)}}),88,y+2.98,1.695)}
 // жёлтый баннер с красными буквами на стекле у северного края (видна только часть букв)
 {const y=gy(88.4);flat(row,2.2,1.45,mat(256,168,(c,w,h)=>{c.fillStyle='#e3cf3a';c.fillRect(0,0,w,h);c.strokeStyle='#b8262a';c.lineWidth=22;c.beginPath();c.ellipse(w*.3,h*.5,w*.14,h*.3,0,0,7);c.moveTo(w*.6,h*.82);c.lineTo(w*.6,h*.2);c.lineTo(w*.78,h*.2);c.arc(w*.78,h*.36,h*.16,-Math.PI/2,Math.PI/2);c.lineTo(w*.6,h*.52);c.stroke()}),88.4,y+2.0,.41)}
 // белая водосточная труба с отливом
 {const y=gy(89.7);bx(row,.13,3.3,.13,white,89.75,y+1.95,1.72);bx(row,.13,.13,.4,white,89.75,y+.36,1.88)}

 /* ---------- напротив, за тротуаром: рыжая ограда с калиткой, красно-бурый забор и серый дом ---------- */
 const road=z=>{const a=[-9,-392],b=[48,-266],L=Math.hypot(b[0]-a[0],b[1]-a[1]),v=[(b[0]-a[0])/L,(b[1]-a[1])/L];
  return{x:a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),u:v,e:[v[1],-v[0]]}};
 // отрезок вдоль улицы: локальный x — на юг, +z — к улице
 const seg=(z0,z1,d)=>{const z=(z0+z1)/2,r=road(z),x=r.x+r.e[0]*d,q=z+r.e[1]*d,g=new THREE.Group();g.position.set(x,H(x,q),q);g.rotation.y=Math.atan2(-r.e[0],-r.e[1]);root.add(g);return[g,(z1-z0)/r.u[1]]};
 const salmon=wallMat('mira-stop-fence-plaster','#c2805a'),salmonD=wallMat('mira-stop-fence-trim','#9a5c42'),door=facadePanel('mira-stop-gate','#63352a'),fence=facadePanel('mira-stop-fence','#854a3e'),
  grey=wallMat('mira-stop-neighbor-plaster','#a9a8a2'),slate=wallMat('mira-stop-neighbor-muted-roof','#6a6d70'),glass=pane('mira-stop-neighbor-glass',1,false);
 {const[g,L]=seg(-337,-316,21);bx(g,L,2.3,.3,salmon,0,.95,0);bx(g,L+.1,.12,.4,salmonD,0,2.16,0);for(let x=-L/2;x<=L/2+.1;x+=L/6)bx(g,.45,2.55,.42,salmon,x,1.07,0)}
 {const[g]=seg(-322,-317,20.7);bx(g,3.8,2.9,.45,salmon,0,1.25,0);for(const s of[-1,1])bx(g,2.15,.16,.55,salmonD,s*.98,2.95,0,0).rotation.z=-s*.26;
  for(const x of[-.75,.75]){bx(g,1.15,2.15,.08,salmonD,x,1.02,.23);bx(g,.95,2.05,.1,door,x,.98,.25)}}
 {const[g,L]=seg(-316,-294,21);bx(g,L,1.9,.14,fence,0,.75,0);for(let x=-L/2;x<=L/2;x+=2.4)bx(g,.14,2.05,.2,salmonD,x,.82,0)}
 {const[g,L]=seg(-299,-284,27);bx(g,L,3.4,7,grey,0,1.2,-3.5);
  for(const s of[-1,1])bx(g,L+.5,.14,4.3,slate,0,3.55,-3.5+s*1.9).rotation.x=s*.38;
  for(let x=-L/2+1.8;x<L/2-1;x+=3){bx(g,1.15,1.25,.06,white,x,1.8,.02);bx(g,.95,1.05,.08,glass,x,1.8,.04)}}
}
