// Автовокзал, Ленина 84: основной корпус (DB 423) и открытый посадочный навес (DB 440).
// OSM: ways 150372563, 158348836; см. docs/sources/bus-station.md.
// По открытым фото Wikimedia Commons CC BY 3.0 (09.09.2010, Victor Belousov):
// #53426076 (общий вид со стороны площади) и #53426165 (восточный павильон, вывеска и киоски).
// Только собственная геометрия и процедурные текстуры; пиксели фото не используются.
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {parse,inPoly} from '../core/geo.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {LM,M} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

const poly=i=>parse(DB.trim().split('\n')[i].split('|')[1]);
const mid=P=>P.reduce(([x,z],p)=>[x+p[0]/P.length,z+p[1]/P.length],[0,0]);
const canopy=poly(440), station=poly(423), c=mid(canopy), sMid=mid(station);
const g=new THREE.Group();

// ---------- Процедурные текстуры ----------
// Покрытия рисуются с нуля. Зелёная кровля имеет узкие рёбра вниз по
// скатам, как на открытом фото 53426076; UV разворачивается в плоскости ската.
const rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
const roofTex=canvasTex((ctx,w,h)=>{
 const r=rand(440);ctx.fillStyle='#f5f6f1';ctx.fillRect(0,0,w,h);
 const pitch=w/12;
 for(let i=0;i<12;i++){const x=i*pitch,gr=ctx.createLinearGradient(x,0,x+pitch,0);
  gr.addColorStop(0,'#b8c5bb');gr.addColorStop(.18,'#d6e0da');gr.addColorStop(.36,'#f7fbf8');
  gr.addColorStop(.52,'#eef4ef');gr.addColorStop(.70,'#cddad2');gr.addColorStop(1,'#d7e2d9');
  ctx.fillStyle=gr;ctx.fillRect(x,0,pitch+1,h)}
 for(let y=0;y<h;y+=h/3){ctx.fillStyle='rgba(73,99,82,.14)';ctx.fillRect(0,y,w,1.5)}
 for(let i=0;i<1500;i++){ctx.fillStyle='rgba(255,255,255,.045)';ctx.fillRect(r()*w,r()*h,1+r()*2,1+r()*3)}
},256,256);
const mineralTex=canvasTex((ctx,w,h)=>{
 const r=rand(423);ctx.fillStyle='#e2e1dc';ctx.fillRect(0,0,w,h);
 for(let i=0;i<3800;i++){ctx.fillStyle=i%2?'rgba(66,63,60,.075)':'rgba(255,255,248,.11)';
  ctx.fillRect(r()*w,r()*h,1+r()*2,1+r()*3)}
},256,256);
const glassTex=canvasTex((ctx,w,h)=>{
 const gr=ctx.createLinearGradient(0,0,w*.4,h);gr.addColorStop(0,'#577c8e');
 gr.addColorStop(.26,'#42616e');gr.addColorStop(.62,'#2a414a');gr.addColorStop(1,'#1c2d35');
 ctx.fillStyle=gr;ctx.fillRect(0,0,w,h);
 ctx.fillStyle='rgba(198,217,218,.08)';ctx.fillRect(w*.10,0,w*.065,h);
 ctx.fillStyle='rgba(188,207,211,.07)';ctx.fillRect(0,h*.11,w,h*.035);
},128,256,true,false);

// Единый атлас для вывесок и цветных деталей (экономит draw calls — всего 10 материалов).
// Верхняя половина (v: 0.5..1.0): белый рифлёный фриз «БЕЛОРЕЧЕНСК».
// Нижняя половина (v: 0.0..0.5):
//   u 0.00..0.38: табличка «АВИАБИЛЕТЫ»
//   u 0.38..0.68: синий фриз киоска «РОСПЕЧАТЬ»
//   u 0.68..0.76: бетон перрона (#aaa7a0)
//   u 0.76..0.84: жёлтый бордюр перрона (#d8b33c)
//   u 0.84..0.92: синий корпус киоска (#1d5da8)
//   u 0.92..1.00: белый плафон фонаря (#f5f4ec)
const atlasTex=canvasTex((ctx,w,h)=>{
  const hh=h/2;
  // Белый рифлёный фриз «БЕЛОРЕЧЕНСК» (y: 0..hh)
  const fascia=ctx.createLinearGradient(0,0,0,hh);fascia.addColorStop(0,'#f2f5f1');fascia.addColorStop(.85,'#e5e9e4');fascia.addColorStop(1,'#cbd2cb');
  ctx.fillStyle=fascia;ctx.fillRect(0,0,w,hh);
  for(let x=0;x<w;x+=12){
    ctx.fillStyle='#dde0da';ctx.fillRect(x,0,4,hh);
    ctx.fillStyle='#f4f5f1';ctx.fillRect(x+4,0,4,hh);
  }
  ctx.fillStyle='#287965';
  ctx.font='bold 64px Arial, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const text='БЕЛОРЕЧЕНСК', span=w*0.56;
  [...text].forEach((ch,i)=>ctx.fillText(ch,w*0.50+(i-(text.length-1)/2)*(span/text.length),hh*0.52));

  // «АВИАБИЛЕТЫ» (x: 0..w*0.38, y: hh..h)
  const aw=w*0.38;
  ctx.fillStyle='#f1f2ee';ctx.fillRect(0,hh,aw,hh);
  ctx.fillStyle='#1b589e';ctx.fillRect(0,hh,aw,hh*0.18);
  ctx.fillStyle='#c9342d';ctx.fillRect(0,hh+hh*0.84,aw,hh*0.16);
  ctx.fillStyle='#1b589e';
  ctx.font='bold 42px Arial, sans-serif';
  ctx.fillText('АВИАБИЛЕТЫ',aw*0.5,hh+hh*0.52);

  // «РОСПЕЧАТЬ» (x: w*0.38..w*0.68, y: hh..h)
  const rx=w*0.38,rw=w*0.30;
  ctx.fillStyle='#1b56a0';ctx.fillRect(rx,hh,rw,hh);
  ctx.fillStyle='#e8edf5';ctx.fillRect(rx,hh+hh*0.26,rw,hh*0.48);
  ctx.fillStyle='#1b56a0';
  ctx.font='bold 38px Arial, sans-serif';
  ctx.fillText('РОСПЕЧАТЬ',rx+rw*0.5,hh+hh*0.52);

  // Цветовые свотчи (x: w*0.68..w, y: hh..h)
  const sw=w*0.08;
  ctx.fillStyle='#aaa7a0';ctx.fillRect(w*0.68,hh,sw,hh);
  ctx.fillStyle='#d8b33c';ctx.fillRect(w*0.76,hh,sw,hh);
  ctx.fillStyle='#1d5da8';ctx.fillRect(w*0.84,hh,sw,hh);
  ctx.fillStyle='#f5f4ec';ctx.fillRect(w*0.92,hh,sw,hh);
},1024,256,true,false);

// Материалы (ровно 10 штук -> 10 draw calls после bake)
const white=M('#eceee8',{map:mineralTex,roughness:.76,side:THREE.DoubleSide}),
  teal=M('#6aa89b',{map:mineralTex,roughness:.76,side:THREE.DoubleSide}),
  green=M('#3f8a55',{map:roofTex,bumpMap:roofTex,bumpScale:.012,roughness:.66,metalness:.14,side:THREE.DoubleSide}),
  brown=M('#8c584a',{map:mineralTex,roughness:.80,side:THREE.DoubleSide}),
  stucco=M('#dfd9cc',{map:mineralTex,bumpMap:mineralTex,bumpScale:.009,roughness:.85,side:THREE.DoubleSide}),
  roof=M('#5c6566',{map:mineralTex,roughness:.80,metalness:.12,side:THREE.DoubleSide}),
  dark=M('#313836',{roughness:.90,side:THREE.DoubleSide}),
  post=M('#b2b6b0',{map:mineralTex,roughness:.78}),
  glass=M('#ffffff',{map:glassTex,roughness:.31,metalness:.12,side:THREE.DoubleSide}),
  atlas=M('#ffffff',{map:atlasTex,roughness:.72,side:THREE.DoubleSide});

// ---------- Геометрические помощники ----------
const mapUV=(geo,u0,v0,u1,v1)=>{
  const uv=geo.attributes.uv;
  if(!uv)return geo;
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,u0+uv.getX(i)*(u1-u0),v0+uv.getY(i)*(v1-v0));
  }
  return geo;
};
const setUV=(geo,u,v)=>{
  const uv=geo.attributes.uv;
  if(!uv)return geo;
  for(let i=0;i<uv.count;i++)uv.setXY(i,u,v);
  return geo;
};
const addMesh=(geo,mat,x=0,y=0,z=0,ry=0,rx=0,rz=0)=>{
  const m=new THREE.Mesh(geo,mat);
  m.position.set(x,y,z);m.rotation.order='YXZ';m.rotation.set(rx,ry,rz);
  g.add(m);return m;
};
const box=(w,h,d,mat,x,y,z,ry=0,uvBox=null,flatUV=null)=>{
  const geo=new THREE.BoxGeometry(w,h,d);
  if(flatUV)setUV(geo,...flatUV);
  else if(uvBox)mapUV(geo,...uvBox);
  else if(mat.map===mineralTex||mat===green){
    const tile=mat===green?2.4:2,uv=geo.attributes.uv,n=geo.attributes.normal;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(Math.abs(n.getX(i))>.5?d:w)/tile,uv.getY(i)*(Math.abs(n.getY(i))>.5?d:h)/tile);
  }
  return addMesh(geo,mat,x,y,z,ry);
};
const plane=(w,h,mat,x,y,z,ry=0,uvBox=null)=>{
  const geo=new THREE.PlaneGeometry(w,h);
  if(uvBox)mapUV(geo,...uvBox);
  return addMesh(geo,mat,x,y,z,ry);
};
const quad=(pts,mat,uvScale=3)=>{
  const ids=pts.length===3?[0,1,2]:[0,1,2,0,2,3];
  const p0=new THREE.Vector3(...pts[0]),p1=new THREE.Vector3(...pts[1]),p2=new THREE.Vector3(...pts[2]);
  const normal=p1.clone().sub(p0).cross(p2.clone().sub(p0)).normalize();
  // Горизонтальная линия в плоскости ската; рёбра текстуры идут перпендикулярно ей,
  // а не радиально от вершины треугольника. Для плоской грани — первая сторона.
  const U=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),normal);
  if(U.lengthSq()<1e-8)U.copy(p1).sub(p0);
  U.normalize();const V=new THREE.Vector3().crossVectors(normal,U).normalize();
  const uv=ids.flatMap(i=>{const d=new THREE.Vector3(...pts[i]).sub(p0);return [
    d.dot(U)/(mat===green?2.4:uvScale),d.dot(V)/(mat===green?3.0:uvScale)]});
  g.add(new THREE.Mesh(geoFrom(ids.flatMap(i=>pts[i]),uv),mat));
};
const edges=P=>P.map((a,i)=>{
  const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const u=[(b[0]-a[0])/L,(b[1]-a[1])/L],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  let n=[-u[1],u[0]];
  if(inPoly(m[0]+n[0]*.15,m[1]+n[1]*.15,P))n=n.map(v=>-v);
  return {a,b,L,u,m,n,ry:Math.atan2(n[0],n[1])};
});

// UV-прямоугольники в атласе (v=0 — низ, v=1 — верх)
const UV_SIGN=[0,0.5,1,1];
const UV_AVIA=[0,0,0.38,0.5];
const UV_ROSP=[0.38,0,0.68,0.5];
const SW_YELL=[0.80,0.25];
const SW_BLUE=[0.88,0.25];
const SW_GLB=[0.96,0.25];

// ---------- Локальная система координат корпуса DB 423 ----------
// station: v0..v7 (CCW). v1->v2 = длинный край к навесу (SE -> NW, 15.63 м).
const o=station[1];
const dx12=station[2][0]-o[0],dz12=station[2][1]-o[1],L12=Math.hypot(dx12,dz12);
const uS=[dx12/L12,dz12/L12];            // SE -> NW вдоль навеса
const nD=[-uS[1],uS[0]];                 // от навеса (SW) к тылу (NE)
const W=(s,d,y)=>[o[0]+uS[0]*s+nD[0]*d,y,o[1]+uS[1]*s+nD[1]*d];
const ryFront=Math.atan2(-nD[0],-nD[1]); // наружная нормаль к навесу (-nD)
const ryRear=Math.atan2(nD[0],nD[1]);
const rySE=Math.atan2(-uS[0],-uS[1]);    // наружная нормаль к площади (-uS)
const ryNW=Math.atan2(uS[0],uS[1]);

const stYs=station.map(p=>H(...p));
const yMin=Math.min(...stYs)-.6, yBase=Math.max(...stYs);
const eaveA=yBase+4.95, eaveB=yBase+5.15;

// ---------- 1. Основной корпус DB 423: два прямоугольных крыла ----------
// Крыло A (правое, обращено к площади, бирюзовый павильон с коричневыми пилястрами):
// s ∈ [0, 15.63], d ∈ [0, 8.03].
// Крыло B (левое, выступает к навесу и уходит вглубь):
// s ∈ [14.80, 28.50], d ∈ [-3.80, 12.84].
const wallBox=(s0,s1,d0,d1,y0,y1,mat)=>{
  const cs=(s0+s1)/2,cd=(d0+d1)/2,[x,,z]=W(cs,cd,0);
  box(s1-s0,y1-y0,d1-d0,mat,x,(y0+y1)/2,z,ryRear);
};
// Стены крыла A (бирюзовый фасад к площади/навесу, тёплая штукатурка с тыла)
wallBox(0,15.63,0,8.03,yMin,eaveA,teal);
// Стены крыла B (светлая штукатурка)
wallBox(14.80,28.50,-3.80,12.84,yMin,eaveB,stucco);
// Небольшая бирюзовая окантовка фасада крыла B к навесу
wallBox(15.60,28.52,-3.86,-3.65,yBase,eaveB,teal);

// Цоколь по периметру корпуса
wallBox(-.06,15.69,-.06,8.09,yMin,yBase+.55,post);
wallBox(14.74,28.56,-3.86,12.90,yMin,yBase+.55,post);

// Белый карниз-подшивка под свесами кровли
wallBox(-.18,15.81,-.18,8.21,eaveA-.22,eaveA+.04,white);
wallBox(14.62,28.68,-3.98,13.02,eaveB-.22,eaveB+.04,white);

// Окно/проём в локальной системе крыла (nFace: -1 SW, +1 NE, -2 SE, +2 NW)
const winOn=(s,d,y,w,h,face,arched=false)=>{
  let ry=ryFront,nx=-nD[0],nz=-nD[1];
  if(face===1){ry=ryRear;nx=nD[0];nz=nD[1]}
  else if(face===-2){ry=rySE;nx=-uS[0];nz=-uS[1]}
  else if(face===2){ry=ryNW;nx=uS[0];nz=uS[1]}
  const [x,,z]=W(s,d,0);
  box(w+.22,h+.18,.12,white,x+nx*.04,y,z+nz*.04,ry);
  box(w,h,.10,glass,x+nx*.09,y,z+nz*.09,ry);
  box(.07,h,.12,white,x+nx*.11,y,z+nz*.11,ry);
  box(w,.07,.12,white,x+nx*.11,y+h*.18,z+nz*.11,ry);
  if(arched){
    // Арочное завершение и коричневые боковые импосты, как на фото 53426165
    box(w+.14,.22,.16,brown,x+nx*.07,y+h/2+.08,z+nz*.07,ry);
  }
  box(w+.28,.09,.18,post,x+nx*.08,y-h/2-.06,z+nz*.08,ry);
};

// Декор восточного павильона (SE-фасад, s=0, d=0..8.03 — главный акцент на фото #53426165):
// 4 вертикальные коричневые пилястры делят фасад на 3 высоких пролёта с высокими тёмными окнами.
for(const d of [0.18,2.78,5.25,7.85]){
  const [x,,z]=W(-0.08,d,0);
  box(.42,eaveA-yBase-.10,.26,brown,x,(eaveA+yBase)/2-.05,z,rySE);
  box(.54,.18,.32,white,x,eaveA-.22,z,rySE);
}
// Верхний коричневый фризовый пояс на SE-павильоне
{const [x,,z]=W(-0.08,4.015,0);box(8.18,.28,.22,brown,x,eaveA-.42,z,rySE)}
for(const d of [1.48,4.015,6.55])winOn(-0.02,d,yBase+2.45,1.65,3.25,-2,true);

// Угловые коричневые пилястры и окна на лицевых стенах к навесу (d=0 у крыла A, d=-3.80 у крыла B)
for(const s of [0.18,4.0,7.8,11.6,15.4]){
  const [x,,z]=W(s,-0.06,0);
  box(.36,eaveA-yBase-.12,.22,brown,x,(eaveA+yBase)/2-.06,z,ryFront);
}
for(const s of [2.1,5.9,9.7,13.5]){
  const isDoor=s===5.9||s===9.7;
  winOn(s,0,isDoor?yBase+1.65:yBase+2.30,isDoor?2.0:2.2,isDoor?3.1:2.55,-1,false);
  if(isDoor){
    const [x,,z]=W(s,-0.25,0);
    box(2.5,.16,.55,brown,x,yBase+3.28,z,ryFront);
  }
}
// Крыло B, сторона к навесу (d=-3.80, s=15.6..28.5)
for(const s of [15.85,19.1,22.2,25.3,28.3]){
  const [x,,z]=W(s,-3.84,0);
  box(.36,eaveB-yBase-.12,.22,brown,x,(eaveB+yBase)/2-.06,z,ryFront);
}
for(const s of [17.45,20.65,23.75,26.80])winOn(s,-3.80,yBase+2.35,2.0,2.5,-1,false);

// Тыльный (NE) и боковой (NW) фасады — сдержанные окна по контуру
for(const s of [2.2,5.8,9.4,13.0])winOn(s,8.03,yBase+2.55,1.6,1.8,1,false);
for(const s of [17.0,20.4,23.8,26.8])winOn(s,12.84,yBase+2.55,1.6,1.8,1,false);
for(const d of [-1.2,2.0,5.2,8.4,11.2])winOn(28.50,d,yBase+2.55,1.6,1.8,2,false);
// Короткая восточная стена выступа крыла B (видна с площади за крылом A)
for(const d of [9.6,11.6])winOn(14.80,d,yBase+2.55,1.3,1.8,-2,false);

// ---------- 2. Зелёная вальмовая кровля строго по обоим крыльям ----------
// Никаких висящих треугольников из obb()!
const addHipRoof=(s0,s1,d0,d1,yEave,ridgeH,alongS=true)=>{
  const over=.52,a0=s0-over,a1=s1+over,b0=d0-over,b1=d1+over;
  const Ls=a1-a0,Ld=b1-b0;
  const ridge=yEave+ridgeH;
  const rSet=alongS?Math.min(Ld/2,Ls/2-.5):Math.min(Ls/2,Ld/2-.5);
  const c00=W(a0,b0,yEave),c10=W(a1,b0,yEave),c11=W(a1,b1,yEave),c01=W(a0,b1,yEave);
  if(alongS){
    const dm=(b0+b1)/2,r0=W(a0+rSet,dm,ridge),r1=W(a1-rSet,dm,ridge);
    quad([c00,c10,r1,r0],green,2.6);
    quad([c11,c01,r0,r1],green,2.6);
    quad([c01,c00,r0],green,2.6);
    quad([c10,c11,r1],green,2.6);
    // Конёк
    const [cx,,cz]=W((a0+a1)/2,dm,0);
    box(Ls-2*rSet+.25,.16,.24,green,cx,ridge+.06,cz,ryRear);
  }else{
    const sm=(a0+a1)/2,r0=W(sm,b0+rSet,ridge),r1=W(sm,b1-rSet,ridge);
    quad([c00,c01,r1,r0],green,2.6);
    quad([c11,c10,r0,r1],green,2.6);
    quad([c01,c11,r1],green,2.6);
    quad([c10,c00,r0],green,2.6);
    const [cx,,cz]=W(sm,(b0+b1)/2,0);
    box(.24,.16,Ld-2*rSet+.25,green,cx,ridge+.06,cz,ryRear);
  }
  // Тонкая планка свеса кровли
  const [mx,,mz]=W((a0+a1)/2,(b0+b1)/2,0);
  box(Ls+.06,.12,.10,green,mx-(b1-b0)/2*nD[0],yEave,mz-(b1-b0)/2*nD[1],ryFront);
  box(Ls+.06,.12,.10,green,mx+(b1-b0)/2*nD[0],yEave,mz+(b1-b0)/2*nD[1],ryRear);
  box(.10,.12,Ld+.06,green,mx-(a1-a0)/2*uS[0],yEave,mz-(a1-a0)/2*uS[1],ryRear);
  box(.10,.12,Ld+.06,green,mx+(a1-a0)/2*uS[0],yEave,mz+(a1-a0)/2*uS[1],ryRear);
};
addHipRoof(0,15.63,0,8.03,eaveA,2.75,true);
addHipRoof(14.80,28.50,-3.80,12.84,eaveB,3.15,false);

// ---------- 3. Белые треугольные фронтоны с полукруглыми продухами ----------
const addGable=(sCenter,dCenter,yBaseG,halfW,heightG,depthBack,ry)=>{
  // Используем точные локальные оси для rotation.y = ry:
  // forward = (sin(ry), cos(ry)), right = (cos(ry), -sin(ry))
  const dirVec=[Math.sin(ry),Math.cos(ry)];
  const sideVec=[Math.cos(ry),-Math.sin(ry)];
  const p=(x,d,y)=>[
    o[0]+uS[0]*sCenter+nD[0]*dCenter+sideVec[0]*x+dirVec[0]*d,
    y,
    o[1]+uS[1]*sCenter+nD[1]*dCenter+sideVec[1]*x+dirVec[1]*d
  ];
  // Плоские скаты фронтона: задние карнизы на той же высоте,
  // долина образуется пересечением с основной вальмой, без скрученного четырёхугольника.
  const peak=yBaseG+heightG, backY=yBaseG;
  const L=p(-halfW,0,yBaseG),R=p(halfW,0,yBaseG),T=p(0,0,peak);
  quad([L,R,T],white,2);
  // Скаты фронтона, уходящие назад в основную кровлю
  quad([p(-halfW-.22,.16,yBaseG),p(0,.16,peak+.16),p(0,-depthBack,peak+.16),p(-halfW-.22,-depthBack,backY)],green,2.2);
  quad([p(0,.16,peak+.16),p(halfW+.22,.16,yBaseG),p(halfW+.22,-depthBack,backY),p(0,-depthBack,peak+.16)],green,2.2);
  // Белые карнизные планки строго по двум скатам (форма «^»)
  const bLen=Math.hypot(halfW+.22,heightG+.12);
  const tilt=Math.atan2(heightG+.12,halfW+.22);
  for(const k of [-1,1]){
    const bp=p(k*(halfW+.11)/2,.14,(yBaseG+peak)/2+.04);
    addMesh(new THREE.BoxGeometry(bLen,.16,.14),white,bp[0],bp[1],bp[2],ry,0,-k*tilt);
  }
  // Белое обрамление и тёмный полукруглый продух с жалюзи
  const shW=new THREE.Shape();
  shW.moveTo(-.82,0);shW.absarc(0,0,.82,Math.PI,0,true);shW.lineTo(-.82,0);
  const vpW=p(0,.05,yBaseG+.16);
  addMesh(new THREE.ShapeGeometry(shW,16),white,vpW[0],vpW[1],vpW[2],ry);
  const sh=new THREE.Shape();
  sh.moveTo(-.68,0);sh.absarc(0,0,.68,Math.PI,0,true);sh.lineTo(-.68,0);
  const vp=p(0,.09,yBaseG+.18);
  addMesh(new THREE.ShapeGeometry(sh,16),dark,vp[0],vp[1],vp[2],ry);
  // Полоски жалюзи внутри продуха
  for(const ly of [.18,.36,.52]){
    const lw=Math.sqrt(Math.max(0,.68*.68-ly*ly))*1.9;
    if(lw>.2){const lp=p(0,.11,yBaseG+.18+ly);addMesh(new THREE.BoxGeometry(lw,.04,.04),post,lp[0],lp[1],lp[2],ry)}
  }
};

// Два фронтона над навесом (как на фото #53426076): на крыле A и на крыле B
addGable(7.8,-.15,eaveA+.15,2.25,2.45,4.2,ryFront);
addGable(22.1,-3.95,eaveB+.15,2.35,2.60,4.8,ryFront);

// Восточный (SE) фронтон прямо над бирюзовым павильоном (как на фото #53426165!)
addGable(-.18,4.02,eaveA+.12,2.45,2.50,4.4,rySE);

// Тонкая вертикальная телеантенна на крыше левее правого фронтона (видна на #53426076)
{const [ax,,az]=W(19.5,2.5,0);
 box(.09,5.4,.09,dark,ax,eaveB+2.8+2.2,az,ryFront);
 box(.85,.05,.05,dark,ax,eaveB+6.8,az,ryFront);
 box(.55,.05,.05,dark,ax,eaveB+7.2,az,ryFront);
}

// ---------- 4. Открытый посадочный навес DB 440 ----------
const cEdges=edges(canopy);
const faceSide=cEdges.filter(e=>e.L>20).sort((a,b)=>
  (a.n[0]*(sMid[0]-c[0])+a.n[1]*(sMid[1]-c[1]))-
  (b.n[0]*(sMid[0]-c[0])+b.n[1]*(sMid[1]-c[1])))[0];
const seCanopyEnd=cEdges.filter(e=>e.L<12).sort((a,b)=>
  (b.n[0]*(-uS[0])+b.n[1]*(-uS[1]))-(a.n[0]*(-uS[0])+a.n[1]*(-uS[1])))[0];

const top=Math.max(...canopy.map(p=>H(...p)))+4.22, fasciaH=1.02, bottom=top-fasciaH;
const triangulate=(P,y)=>{
  const tris=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]);
  return geoFrom(tris.flatMap(t=>t.flatMap(i=>[P[i][0],y,P[i][1]])),tris.flatMap(t=>t.flatMap(i=>[P[i][0]/5,P[i][1]/5])));
};
g.add(new THREE.Mesh(triangulate(canopy,top),roof));
g.add(new THREE.Mesh(triangulate(canopy,bottom),dark));

// Белый рифлёный фриз по всем 4 сторонам + верхний металлический капельник
for(const e of cEdges){
  box(e.L+.08,fasciaH,.14,white,e.m[0],top-fasciaH/2,e.m[1],e.ry);
  box(e.L+.16,.09,.18,roof,e.m[0],top-.04,e.m[1],e.ry);
  box(e.L+.14,.05,.18,roof,e.m[0],bottom+.02,e.m[1],e.ry);
}

// Бетонная платформа под навесом (повторяет рельеф) + жёлтый бордюр безопасности со стороны автобусов
const pad=mkB();drapedPoly(canopy,.13,4,2,pad);
const padGeo=geoFrom(pad.p,pad.u);
g.add(new THREE.Mesh(padGeo,post));

// Жёлтая кромка бордюра вдоль посадочного края (видна на фото #53426076)
{const gy=H(faceSide.m[0],faceSide.m[1]);
 box(faceSide.L,.15,.22,atlas,
   faceSide.m[0]+faceSide.n[0]*.08,gy+.10,faceSide.m[1]+faceSide.n[1]*.08,faceSide.ry,null,SW_YELL);
}

// Колонны на двух линиях с цокольными основаниями + поперечные балки под перекрытием
for(const e of cEdges.filter(e=>e.L>20)){
  const count=Math.round(e.L/5.2);
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,x=e.a[0]+(e.b[0]-e.a[0])*t-e.n[0]*.48,
      z=e.a[1]+(e.b[1]-e.a[1])*t-e.n[1]*.48,y=H(x,z)+.13;
    box(.28,bottom-y,.28,post,x,(bottom+y)/2,z,e.ry);
    box(.44,.22,.44,white,x,y+.11,z,e.ry);
  }
}
// Поперечные рёбра под тёмной подшивкой навеса
{const e=faceSide,count=Math.round(e.L/5.2);
 for(let i=0;i<count;i++){
   const t=(i+.5)/count,x=e.a[0]+(e.b[0]-e.a[0])*t-e.n[0]*2.65,
     z=e.a[1]+(e.b[1]-e.a[1])*t-e.n[1]*2.65;
   box(.22,.12,4.8,dark,x,bottom-.06,z,e.ry);
 }
}

// Главная надпись «БЕЛОРЕЧЕНСК» на белом рифлёном фризе (крупная и читаемая издалека)
plane(faceSide.L-.2,fasciaH-.12,atlas,
  faceSide.m[0]+faceSide.n[0]*.095,top-fasciaH/2,faceSide.m[1]+faceSide.n[1]*.095,
  faceSide.ry,UV_SIGN);

// Угловая вывеска «АВИАБИЛЕТЫ» на SE-краю навеса (отчётливо видна на #53426076 и #53426165)
{const fx=seCanopyEnd.m[0]+seCanopyEnd.n[0]*.10,fz=seCanopyEnd.m[1]+seCanopyEnd.n[1]*.10;
 box(4.6,fasciaH-.08,.12,atlas,fx,top-fasciaH/2,fz,seCanopyEnd.ry,UV_AVIA);
 // Дубль с лицевой (SW) стороны на самом правом (SE) конце фриза
 const t=.08,sx=faceSide.a[0]+(faceSide.b[0]-faceSide.a[0])*t+faceSide.n[0]*.12,
   sz=faceSide.a[1]+(faceSide.b[1]-faceSide.a[1])*t+faceSide.n[1]*.12;
 plane(5.6,fasciaH-.12,atlas,sx,top-fasciaH/2,sz,faceSide.ry,UV_AVIA);
}

// ---------- 5. Киоски и фонари-шары (по фото #53426076 и #53426165) ----------
// Синий киоск «РОСПЕЧАТЬ» под правым (SE) передним краем навеса (ровно между опорами i=0 и i=1)
{const x=faceSide.a[0]+(faceSide.b[0]-faceSide.a[0])*.091-faceSide.n[0]*1.35,
   z=faceSide.a[1]+(faceSide.b[1]-faceSide.a[1])*.091-faceSide.n[1]*1.35,
   y=H(x,z)+.13;
 box(3.4,2.35,2.2,atlas,x,y+1.175,z,faceSide.ry,null,SW_BLUE);
 box(3.65,.52,2.45,atlas,x,y+2.60,z,faceSide.ry,UV_ROSP);
 // Окно выдачи
 box(2.1,1.0,.08,white,x+faceSide.n[0]*1.11,y+1.45,z+faceSide.n[1]*1.11,faceSide.ry);
 box(1.9,.84,.09,glass,x+faceSide.n[0]*1.13,y+1.45,z+faceSide.n[1]*1.13,faceSide.ry);
}

// Зелёный киоск/будка касс справа от торца навеса (ближе к корпусу, как на #53426165)
{const x=seCanopyEnd.m[0]+seCanopyEnd.n[0]*1.35-faceSide.n[0]*1.85,
   z=seCanopyEnd.m[1]+seCanopyEnd.n[1]*1.35-faceSide.n[1]*1.85,
   y=H(x,z);
 box(1.6,2.35,1.5,teal,x,y+1.175,z,seCanopyEnd.ry);
 box(1.66,.35,1.56,post,x,y+.175,z,seCanopyEnd.ry);
 box(1.78,.18,1.68,green,x,y+2.42,z,seCanopyEnd.ry);
 box(.95,.95,.09,glass,x+seCanopyEnd.n[0]*.77,y+1.45,z+seCanopyEnd.n[1]*.77,seCanopyEnd.ry);
 box(1.1,.12,.22,white,x+seCanopyEnd.n[0]*.84,y+.96,z+seCanopyEnd.n[1]*.84,seCanopyEnd.ry);
}

// Стройные фонари с белыми круглыми плафонами перед навесом (видны на #53426076)
for(const t of [.19,.84]){
  const x=faceSide.a[0]+(faceSide.b[0]-faceSide.a[0])*t+faceSide.n[0]*2.4,
    z=faceSide.a[1]+(faceSide.b[1]-faceSide.a[1])*t+faceSide.n[1]*2.4,
    y=H(x,z);
  addMesh(new THREE.CylinderGeometry(.065,.095,5.3,8),post,x,y+2.65,z);
  addMesh(new THREE.CylinderGeometry(.18,.22,.28,8),dark,x,y+.14,z);
  const glb=new THREE.SphereGeometry(.28,10,8);
  setUV(glb,...SW_GLB);
  addMesh(glb,atlas,x,y+5.48,z);
}

// Склеиваем по материалам: ровно 10 мешей -> минимальные draw calls на телефоне.
const model=bake(g);model.name='avtovokzal-canopy';
model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
LM.add(model);
