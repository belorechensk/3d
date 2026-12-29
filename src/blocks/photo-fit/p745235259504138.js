// Подгонка по снимку Mapillary 745235259504138 (11.03.2018): красно-белый магазин на перекрёстке Мира
// (контур DB 457, из houses.js исключён) и три дома на восточной стороне за забором.
// Азимут кадра ≈163°, фокус ≈925 px — оценка по гостинице и углу контура; размеры ±1 м у магазина, ±3 м у домов.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {DB} from '../../data/db.js';
import {parse} from '../../core/geo.js';
import {canvasTex} from '../../core/textures.js';
import {foot} from '../../buildings/common.js';
import {GM,M,blockFoot,glowM} from '../../landmarks/common.js';
import {facadePanel,wallMat,pane,boxGeo} from '../mira-photo-materials.js';

{const root=new THREE.Group();root.name='photo-fit-745235259504138';scene.add(root);
 const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
 const bx=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(boxGeo(w,h,d,m),m);o.position.set(x,y,z);return add(g,o)};
 const mm={};const C=c=>mm[c]??=M(c,{roughness:.85});
 const wall=wallMat('mira457-light-wall','#dfded7'),red=facadePanel('mira457-red-cladding','#8e2a28'),redDark=facadePanel('mira457-red-parapet','#6c2220'),roof=C('#6a6c6e'),frame=C('#3a3f44'),steel=C('#8d939a');
 const glass=pane('mira457-glass',0);

 /* ---------- магазин: один этаж ≈6,2 м, белые стены, красные цоколь и парапет ---------- */
 const P=parse(DB.trim().split('\n')[457].split('|')[1]);
 const y0=Math.min(...P.map(p=>H(...p))),A=[-209,-779],B=[-260,-796],yA=H(...A),top=yA+6.2;
 {const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],-p[1]))),g=new THREE.ExtrudeGeometry(s,{depth:top-y0-.1,bevelEnabled:false});
  g.rotateX(-Math.PI/2);const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/1.4,uv.getY(i)/1.4);const o=new THREE.Mesh(g,[roof,wall]);o.position.y=y0;add(root,o)}
 let area=0;P.forEach((a,i)=>{const b=P[(i+1)%P.length];area+=a[0]*b[1]-b[0]*a[1]});
 P.forEach((a,i)=>{const b=P[(i+1)%P.length],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),k=area>0?1:-1,g=new THREE.Group();
  g.position.set((a[0]+b[0])/2,0,(a[1]+b[1])/2);g.rotation.y=Math.atan2(dz*k,-dx*k);root.add(g);// местная +z — наружу
  bx(g,L+.2,yA+2.1-y0,.16,red,0,(y0+yA+2.1)/2,.02);bx(g,L+.3,1,.3,redDark,0,top-.5,.02)});

 // главный (северный) фасад: x — от северо-восточного угла на запад, z — наружу
 const L=Math.hypot(B[0]-A[0],B[1]-A[1]),f=new THREE.Group();f.position.set(A[0],yA,A[1]);
 f.rotation.y=Math.atan2(-(B[1]-A[1])/L,(B[0]-A[0])/L);root.add(f);
 // щит с деревом и картинкой с зеленью (надписи на кадре не читаются)
 {const draw=(c,w,h)=>{c.fillStyle='#e6e9e2';c.fillRect(0,0,w,h);c.strokeStyle='#9aa39a';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8);c.strokeRect(h*1.02,8,3,h-16);
    const crown=(x,y,r)=>{c.fillStyle='#3d6b35';for(const[u,v,q]of[[0,-.25,.6],[-.55,0,.5],[.55,0,.5],[-.25,.15,.55],[.3,.15,.55]]){c.beginPath();c.arc(x+u*r,y+v*r,q*r,0,7);c.fill()}c.fillStyle='#4a3b28';c.fillRect(x-r*.1,y+r*.2,r*.2,r*.8)};
    crown(h*.52,h*.44,h*.3);c.fillStyle='#2c3f66';c.fillRect(h*1.1,h*.12,h*.22,h*.09);
    c.fillStyle='#b9c4ae';c.beginPath();c.moveTo(w*.42,h*.42);c.lineTo(w*.56,h*.16);c.lineTo(w*.88,h*.16);c.lineTo(w*.95,h*.4);c.fill();
    c.fillStyle='#8a9a78';c.fillRect(w*.36,h*.6,w*.6,h*.14);for(let i=0;i<6;i++)crown(w*(.45+i*.095),h*(.42+(i%2)*.06),h*.15);
    c.fillStyle='#6f7a6a';c.fillRect(w*.48,h*.83,w*.42,h*.045)};
  const t=canvasTex(draw,752,204,true,false),m=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.6});m.userData.k=.3;glowM.push(m);
  bx(f,9.5,2.65,.08,steel,8.85,3.65,.06);const q=new THREE.Mesh(new THREE.PlaneGeometry(9.4,2.55),m);q.position.set(8.85,3.65,.11);q.receiveShadow=true;f.add(q)}
 // входной тамбур у угла: тёмное остекление, красный козырёк-короб, стойка
 bx(f,3.9,2.95,3.4,glass,-1.9,1.47,-1.1);
 for(const x of[-3.82,-2.6,-1.35,-.1])bx(f,.1,2.95,.08,frame,x,1.47,.63);bx(f,3.9,.1,.08,frame,-1.9,2.2,.63);
 for(const z of[-2.7,-1.2])bx(f,.08,2.95,.1,frame,-3.87,1.47,z);
 for(const x of[-3.2,-.75])bx(f,.55,.75,.03,C('#cfd4d2'),x,1.45,.66);
 bx(f,5,1.05,5.2,red,-2.3,3.48,-1);bx(f,5.08,.12,5.28,redDark,-2.3,4.03,-1);bx(f,.14,2.95,.14,steel,-4.6,1.47,1.4);
 // кондиционеры на кровле
 for(const x of[8,10.6]){bx(f,1.1,.75,.8,C('#b9bdbc'),x,6.57,-.8);bx(f,.55,.55,.04,frame,x,6.6,-.38)}
 // знак стоянки у стены
 bx(f,.07,1.8,.07,steel,3,.9,1.2);bx(f,.6,.6,.05,C('#1f5fb8'),3,2.05,1.2);
 {const t=canvasTex((c,w,h)=>{c.fillStyle='#1f5fb8';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font=`800 ${h*.8}px Arial,sans-serif`;c.fillText('P',w/2,h*.54)},64,64,true,false),
   q=new THREE.Mesh(new THREE.PlaneGeometry(.58,.58),M('#ffffff',{map:t,roughness:.6}));q.position.set(3,2.05,1.23);f.add(q)}
 blockFoot(-206.5,-778,2.4,6);

 /* ---------- дома за синим забором на восточной стороне (слева на кадре) ---------- */
 // w — по фасаду (щипец), d — вдоль конька, конёк направлен на точку съёмки
 const house=(x,z,w,d,h,rise,wc,rc,floors)=>{const g=new THREE.Group(),y=H(x,z);g.position.set(x,y,z);const ry=Math.atan2(-207-x,-843-z);g.rotation.y=ry;root.add(g);
  bx(g,w,h+.3,d,C(wc),0,h/2-.15,0);
  const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rise);s.closePath();
  const gg=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});gg.translate(0,h,-d/2);add(g,new THREE.Mesh(gg,C(wc)));
  const a=Math.atan2(rise,w/2),sl=Math.hypot(w/2,rise)+.35;
  for(const k of[-1,1]){const r=bx(g,sl,.14,d+.5,C(rc),k*(w/4+.175*Math.cos(a)+.08*Math.sin(a)),h+rise/2-.175*Math.sin(a)+.08*Math.cos(a),0);r.rotation.z=-k*a}
  for(let fl=0;fl<floors;fl++)for(const u of[-.25,.25]){bx(g,1.1,1.25,.06,C('#e4e4de'),u*w,1.6+fl*2.8,d/2+.02);bx(g,.9,1.05,.06,glass,u*w,1.6+fl*2.8,d/2+.05)}
  const c=Math.cos(ry),sn=Math.sin(ry);foot.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+c*u*w/2+sn*v*d/2,z-sn*u*w/2+c*v*d/2]))};
 house(-156,-788,5.4,8,2.3,1.2,'#c9c3b6','#9a5240',1);// красная черепичная крыша
 house(-154,-776,6.2,8,2.4,1.3,'#d3d3cd','#66696d',1);// белёные стены, серая крыша
 house(-128,-734,7.2,8,4.4,2.4,'#8d918f','#4a4e52',2);// двухэтажный с крутой тёмной крышей; отодвинут по 2958883181026990
}
