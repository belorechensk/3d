// Крытый рынок «ТД Самсон»: двор между DB 443 и DB 436 (на месте контура DB 508, пропущенного в houses.js).
// Опора — три фото osadvol (Wikimapia 5383065, CC BY-SA 3.0):
//   wm-3547911 (красно-кирпичный павильон с синим фризом и жёлтой вывеской «ТД САМСОН», дверь, окно, кондиционер),
//   wm-3547916 (арочный навес из светлого поликарбоната, синий сводчатый козырёк «ТД САМСОН · ТОРГОВЫЙ ДОМ», ряды),
//   wm-3547918 (два ряда тёмно-зелёных двускатных навесов на открытых стальных фермах, белый кирпич с «АПТЕЧНЫЙ ПУНКТ»).
// Все элементы строго вписаны в свободный двор без пересечений с DB 443, DB 436, DB 483 и DB 496.
// Только собственная геометрия и процедурные текстуры; пиксели фото не используются. См. docs/photo-fit/wm-3547911.md.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

{
 // Локальная система вдоль южной стены DB 443:
 //   x — вдоль стены от СЗ угла (0..48.1 м), z — наружу в двор до DB 436 (0..19.6 м).
 // Границы соседей в этой системе:
 //   DB 443: x [0..48.1],   z [-11.7..0.0]
 //   DB 436: x [6.8..43.6], z [19.6..34.2]
 //   DB 483: x [1.3..5.7],  z [15.9..24.8]
 //   DB 496: x [46.0..53.8], z [13.9..24.7]
 //   DB 508 (заменён этим блоком): x [1.8..49.6], z [6.8..13.9]
 const A=[-391.4,-755],n=[-.806,.592],y0=H(-375,-732);
 const g=new THREE.Group();
 g.position.set(A[0],y0,A[1]);
 g.rotation.y=Math.atan2(n[0],n[1]);

 const mm={};
 const col=(c,o)=>mm[c]??=M(c,{roughness:.82,side:THREE.DoubleSide,...o});
 const white=col('#eeefe9'),dark=col('#2f3538'),
   steel=col('#7f878c',{roughness:.42,metalness:.55}),
   stallGreen=col('#215548',{roughness:.68,metalness:.14}),
   blue=col('#1b58b0',{roughness:.58,metalness:.12}),
   paving=col('#9b9992',{roughness:.95}),
   curb=col('#c9c7be'),
   glass=col('#324957',{roughness:.25,metalness:.3}),
   tableTop=col('#566c63',{roughness:.86}),
   crateWood=col('#8a6842'),
   crateRed=col('#c74332'),
   crateOrange=col('#d9842b'),
   crateGreen=col('#528c45'),
   cratePurple=col('#6f4978'),
   polycarb=M('#f3f5f0',{transparent:true,opacity:.64,roughness:.35,metalness:.05,side:THREE.DoubleSide});

 const brickTex=(mortar,shades)=>canvasTex((q,w,h)=>{
   q.fillStyle=mortar;q.fillRect(0,0,w,h);
   for(let r=0;r<16;r++)for(let c=-1;c<8;c++){
     q.fillStyle=shades[(r*5+c*3+32)%shades.length];
     q.fillRect((c+(r%2)*.5)*w/8+1,r*h/16+1,w/8-2,h/16-2);
   }
 },128,128,true,true);
 const redBrickM=M('#ffffff',{map:brickTex('#cbbca8',['#a85a3a','#b56442','#9d5336','#ad6040']),roughness:.9,side:THREE.DoubleSide});
 const whiteBrickM=M('#ffffff',{map:brickTex('#aba9a2',['#dcdad2','#d3d1c9','#e2e0d8','#cfcdc5']),roughness:.9,side:THREE.DoubleSide});

 // Единый атлас вывесок (v 0.55..1.00 — «ТД САМСОН» жёлтым на синем; v 0.15..0.55 — арка и аптека)
 const signAtlas=canvasTex((q,w,h)=>{
   const h1=Math.round(h*.45);
   q.fillStyle='#1954ad';q.fillRect(0,0,w,h1);
   for(let y=0;y<h1;y+=10){q.fillStyle='rgba(255,255,255,0.08)';q.fillRect(0,y,w,3);q.fillStyle='rgba(0,0,0,0.12)';q.fillRect(0,y+3,w,3)}
   q.textAlign='center';q.textBaseline='middle';
   q.fillStyle='#f4f6f8';q.beginPath();q.ellipse(w*.12,h1*.52,w*.065,h1*.34,0,0,Math.PI*2);q.fill();
   q.fillStyle='#1954ad';q.font=`800 ${Math.round(h1*.48)}px Arial,sans-serif`;q.fillText('ТД',w*.12,h1*.54);
   q.strokeStyle='#0e2f63';q.lineWidth=6;q.font=`900 ${Math.round(h1*.76)}px Arial,sans-serif`;
   q.strokeText('САМСОН',w*.56,h1*.54);q.fillStyle='#f5da36';q.fillText('САМСОН',w*.56,h1*.54);

   const y2=h1,h2=h-h1,w2=Math.round(w*.55);
   q.fillStyle='#1650b0';q.fillRect(0,y2,w2,h2);
   q.fillStyle='#ffffff';
   q.beginPath();q.ellipse(w2*.5,y2+h2*.22,w2*.12,h2*.13,0,0,Math.PI*2);q.fill();
   q.fillStyle='#1650b0';q.font=`800 ${Math.round(h2*.19)}px Arial,sans-serif`;q.fillText('ТД',w2*.5,y2+h2*.23);
   q.fillStyle='#ffffff';q.font=`900 ${Math.round(h2*.34)}px Arial,sans-serif`;q.fillText('САМСОН',w2*.5,y2+h2*.56,w2*.92);
   q.font=`700 ${Math.round(h2*.16)}px Arial,sans-serif`;q.fillText('ТОРГОВЫЙ ДОМ',w2*.5,y2+h2*.82,w2*.92);

   q.fillStyle='#1f6d4f';q.fillRect(w2,y2,w-w2,h2);
   q.strokeStyle='#e8f0ec';q.lineWidth=6;q.strokeRect(w2+8,y2+8,w-w2-16,h2-16);
   q.fillStyle='#ffffff';q.font=`800 ${Math.round(h2*.32)}px Arial,sans-serif`;
   q.fillText('АПТЕЧНЫЙ ПУНКТ',(w2+w)/2,y2+h2*.52,w-w2-28);
 },1024,256,true,false);
 const signMat=M('#ffffff',{map:signAtlas,roughness:.58,side:THREE.DoubleSide});

 const bx=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};
 const rod=(a,b,t,m)=>{
   const va=new THREE.Vector3(...a),vb=new THREE.Vector3(...b),d=vb.clone().sub(va);
   const o=new THREE.Mesh(new THREE.BoxGeometry(t,d.length(),t),m);
   o.position.copy(va).addScaledVector(d,.5);
   o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
   g.add(o);return o;
 };
 const uvPlane=(w,h,x,y,z,u0,v0,u1,v1,ry=0)=>{
   const geo=new THREE.PlaneGeometry(w,h),uv=geo.attributes.uv;
   for(let i=0;i<uv.count;i++)uv.setXY(i,u0+uv.getX(i)*(u1-u0),v0+uv.getY(i)*(v1-v0));
   const o=new THREE.Mesh(geo,signMat);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o;
 };

 // ---------- 1. Мощение строго в свободном дворе (не заходит под DB 483, DB 496, DB 436, DB 443) ----------
 // Основной проезд/проход вдоль DB 443 от проезда у DB 483 до DB 496
 bx(42.5,.28,15.3,paving,23.8,.05,7.85);   // x [2.55..45.05], z [0.2..15.5]
 bx(38.6,.28,4.2,paving,25.7,.05,17.4);    // x [6.4..45.0],   z [15.3..19.5]
 bx(.22,.22,19.1,curb,45.05,.12,9.75);
 bx(38.6,.22,.22,curb,25.7,.12,19.45);

 // ---------- 2. Красно-кирпичный павильон с синим фризом «ТД САМСОН» (wm-3547911) ----------
 // Вплотную к дворовой стене DB 443 (z=0.05), лицом к рыночному проходу (+z)
 {
   const x0=18.2,x1=28.4,w=x1-x0,cx=(x0+x1)/2;
   bx(w,3.55,.26,redBrickM,cx,1.80,.15);
   bx(w+.18,.95,.36,blue,cx,3.95,.22);
   uvPlane(w-.3,.88,cx,3.95,.42,0,.55,1,1,0);
   // Белая двустворчатая дверь
   bx(2.9,2.75,.12,white,cx-1.3,1.42,.28);
   bx(2.55,2.45,.10,glass,cx-1.3,1.40,.32);
   for(const dx of [-.65,0,.65])bx(.06,2.5,.12,white,cx-1.3+dx,1.42,.36);
   bx(2.7,.06,.12,white,cx-1.3,2.15,.36);
   // Окно с решёткой
   bx(1.85,1.45,.10,white,cx+3.3,2.05,.28);
   bx(1.65,1.25,.08,glass,cx+3.3,2.05,.32);
   for(let k=-2;k<=2;k++)bx(.035,1.28,.04,dark,cx+3.3+k*.32,2.05,.37);
   // Кондиционер
   bx(.95,.72,.38,white,cx+1.65,2.95,.44);
   const fan=new THREE.Mesh(new THREE.CircleGeometry(.26,12),dark);
   fan.position.set(cx+1.50,2.95,.64);g.add(fan);
 }

 // ---------- 3. Арочная галерея на месте DB 508 (x: 7.2..43.6, z: 5.8..15.4) ----------
 // Полный запас от DB 443 (5.8 м), DB 436 (4.2 м), DB 483 (1.5 м) и DB 496 (2.4 м).
 const gx0=7.2,gx1=43.6,gc=10.6,rad=4.8,springY=4.05,segs=12;
 {
   const archPt=(x,k)=>[x,springY+Math.sin(k*Math.PI)*2.45,gc-Math.cos(k*Math.PI)*rad];
   const pos=[],uv=[];
   for(let i=0;i<segs;i++){
     const k0=i/segs,k1=(i+1)/segs;
     const a=archPt(gx0,k0),b=archPt(gx1,k0),c=archPt(gx1,k1),d=archPt(gx0,k1);
     pos.push(...a,...b,...c,...a,...c,...d);
     uv.push(0,k0,1,k0,1,k1,0,k0,1,k1,0,k1);
   }
   const vGeo=new THREE.BufferGeometry();
   vGeo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
   vGeo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
   vGeo.computeVertexNormals();
   g.add(new THREE.Mesh(vGeo,polycarb));

   const bayCount=7,step=(gx1-gx0)/bayCount;
   for(let b=0;b<=bayCount;b++){
     const x=gx0+b*step;
     for(let i=0;i<segs;i++)rod(archPt(x,i/segs),archPt(x,(i+1)/segs),.09,steel);
     for(const sz of [gc-rad,gc+rad])rod([x,.16,sz],[x,springY,sz],.10,dark);
   }
   for(const k of [.0,.2,.4,.6,.8,1.0])rod(archPt(gx0,k),archPt(gx1,k),.07,steel);
 }

 // ---------- 4. Синий арочный козырёк «ТД САМСОН · ТОРГОВЫЙ ДОМ» (wm-3547916) ----------
 // Стоит на СЗ (входном) торце галереи (x=7.2), лицом к проходу от ворот на ул. Ленина (-x)
 {
   const ex=gx0,ez=gc,aSeg=12;
   const aPt=(x,k)=>[x,2.78+Math.sin(k*Math.PI)*1.52,ez-Math.cos(k*Math.PI)*1.95];
   const ap=[],au=[];
   for(let i=0;i<aSeg;i++){
     const k0=i/aSeg,k1=(i+1)/aSeg;
     ap.push(...aPt(ex-1.2,k0),...aPt(ex+.05,k0),...aPt(ex+.05,k1),...aPt(ex-1.2,k0),...aPt(ex+.05,k1),...aPt(ex-1.2,k1));
     au.push(0,k0,1,k0,1,k1,0,k0,1,k1,0,k1);
   }
   const aGeo=new THREE.BufferGeometry();
   aGeo.setAttribute('position',new THREE.Float32BufferAttribute(ap,3));
   aGeo.setAttribute('uv',new THREE.Float32BufferAttribute(au,2));
   aGeo.computeVertexNormals();
   g.add(new THREE.Mesh(aGeo,blue));

   // Стойки и стеклянный портал входа под аркой
   for(const s of [-1.92,1.92])rod([ex-1.15,.16,ez+s],[ex-1.15,2.78,ez+s],.09,white);
   bx(.12,2.62,3.7,glass,ex-.06,1.48,ez);
   for(const dz of [-1.2,-.4,.4,1.2])bx(.16,2.65,.07,white,ex-.08,1.48,ez+dz);
   bx(.18,.12,3.9,white,ex-.08,2.78,ez);

   // Полукруглые щиты и вывески с обеих сторон (снаружи к воротам -x и изнутри прохода +x)
   const capSh=new THREE.Shape();capSh.moveTo(-1.95,0);
   for(let i=0;i<=aSeg;i++){const k=i/aSeg;capSh.lineTo(-Math.cos(k*Math.PI)*1.95,Math.sin(k*Math.PI)*1.52)}
   capSh.lineTo(-1.95,0);
   const capGeo=new THREE.ShapeGeometry(capSh,16);
   const capOut=new THREE.Mesh(capGeo,blue);capOut.rotation.y=-Math.PI/2;capOut.position.set(ex-1.20,2.78,ez);g.add(capOut);
   const capIn=new THREE.Mesh(capGeo,blue);capIn.rotation.y=Math.PI/2;capIn.position.set(ex+.06,2.78,ez);g.add(capIn);
   uvPlane(2.75,1.22,ex-1.24,3.44,ez,0,.15,.55,.55,-Math.PI/2);
   uvPlane(2.75,1.22,ex+.10,3.44,ez,0,.15,.55,.55,Math.PI/2);
 }

 // ---------- 5. Два ряда крытых прилавков с зелёными двускатными навесами (wm-3547916, wm-3547918) ----------
 const produce=[crateRed,crateOrange,crateGreen,cratePurple];
 const buildStallRow=(zCenter,facingDir)=>{
   for(let x=10.2;x<=40.8;x+=4.35){
     const sw=4.0,sd=2.35,eaveY=2.55,ridgeY=3.42;
     for(const sx of [x-sw/2+.12,x+sw/2-.12])
       for(const sz of [zCenter-sd/2+.12,zCenter+sd/2-.12])
         rod([sx,.16,sz],[sx,eaveY,sz],.065,dark);
     // Открытые треугольные стальные фермы по торцам
     for(const sx of [x-sw/2+.12,x+sw/2-.12]){
       rod([sx,eaveY,zCenter-sd/2],[sx,eaveY,zCenter+sd/2],.05,dark);
       rod([sx,eaveY,zCenter-sd/2],[sx,ridgeY,zCenter],.05,dark);
       rod([sx,eaveY,zCenter+sd/2],[sx,ridgeY,zCenter],.05,dark);
       rod([sx,eaveY,zCenter],[sx,ridgeY,zCenter],.04,dark);
     }
     const slope=(z1,y1,z2,y2)=>{
       const pos=[x-sw/2,y1,z1, x+sw/2,y1,z1, x+sw/2,y2,z2, x-sw/2,y1,z1, x+sw/2,y2,z2, x-sw/2,y2,z2];
       const u=[0,0,1,0,1,1,0,0,1,1,0,1];
       const geo=new THREE.BufferGeometry();
       geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
       geo.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
       geo.computeVertexNormals();
       g.add(new THREE.Mesh(geo,stallGreen));
     };
     slope(zCenter-sd/2-.20,eaveY-.05,zCenter,ridgeY);
     slope(zCenter,ridgeY,zCenter+sd/2+.20,eaveY-.05);
     // Прилавок и ящики с товаром
     const tz=zCenter+facingDir*.50;
     bx(sw-.35,.82,1.10,tableTop,x,.57,tz);
     bx(sw-.35,.76,.12,dark,x,.50,tz+facingDir*.55);
     for(let j=0;j<4;j++){
       const cx=x-1.25+j*.82;
       const cMat=produce[(Math.round(x)+j)%produce.length];
       bx(.68,.24,.52,crateWood,cx,1.10,tz);
       bx(.60,.20,.44,cMat,cx,1.22,tz);
     }
   }
 };
 buildStallRow(7.35,1);   // ряд ближе к DB 443, лицом в центральный проход
 buildStallRow(13.85,-1); // ряд ближе к DB 436, лицом в центральный проход

 // ---------- 6. Облицовка белого кирпича и вывеска «АПТЕЧНЫЙ ПУНКТ» вплотную к DB 436 (z=19.45) ----------
 // DB 436: x [6.8..43.6], z [19.6..34.2] — без отдельного пересекающегося объёма!
 {
   const x0=10.0,x1=40.5,w=x1-x0,cx=(x0+x1)/2,wz=19.45;
   bx(w,3.35,.18,whiteBrickM,cx,1.72,wz);
   bx(w+.2,.18,.28,stallGreen,cx,3.44,wz);
   for(let x=x0+2.5;x<x1-1.5;x+=5.2){
     bx(1.3,1.5,.08,white,x,1.72,wz-.11);
     bx(1.1,1.3,.06,glass,x,1.72,wz-.14);
   }
   uvPlane(3.2,.68,31.2,2.72,wz-.16,.55,.15,1,.55,Math.PI);
   bx(1.05,2.2,.08,white,28.8,1.18,wz-.12);
   bx(.86,2.0,.06,dark,28.8,1.18,wz-.15);
 }

 g.updateMatrixWorld(true);
 const model=bake(g);model.name='photo-fit-wm-3547911-samson-gallery';
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 LM.add(model);
}
