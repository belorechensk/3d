// Крытый рынок «ТД Самсон»: расширение двора за воротами DB 443 по трём фото osadvol (Wikimapia 5383065, CC BY-SA 3.0):
// wm-3547911 (красно-кирпичный павильон, синий профлист-фриз с жёлтой вывеской «ТД САМСОН», двустворчатая дверь, кондиционер),
// wm-3547916 (арочный навес из светлого поликарбоната, синий сводчатый козырёк «ТД САМСОН · ТОРГОВЫЙ ДОМ», торговые ряды),
// wm-3547918 (ряд тёмно-зелёных двускатных навесов на открытых стальных фермах, стена белого кирпича с вывеской «АПТЕЧНЫЙ ПУНКТ»).
// Только собственная геометрия и процедурные текстуры; пиксели фото не используются.
// См. docs/photo-fit/wm-3547911.md.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

{
 // Локальная система совпадает с фасадом DB 443 в pwm3547907.js:
 // x — вдоль стены от СЗ угла (0..48.1 м), z — наружу в свободный двор до DB 436 (0..19.5 м).
 const A=[-391.4,-755],f=[.592,.806],n=[-.806,.592],y0=H(-390,-750);
 const g=new THREE.Group();
 g.position.set(A[0],y0,A[1]);
 g.rotation.y=Math.atan2(n[0],n[1]);

 const mm={};
 const col=(c,o)=>mm[c]??=M(c,{roughness:.82,side:THREE.DoubleSide,...o});
 const white=col('#eeefe9'),cream=col('#e7e0c8'),dark=col('#2f3538'),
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
   polycarb=M('#f3f5f0',{transparent:true,opacity:.68,roughness:.35,metalness:.05,side:THREE.DoubleSide});

 // Кирпичные текстуры (красный и белый силикатный кирпич)
 const brickTex=(base,mortar,shades)=>canvasTex((q,w,h)=>{
   q.fillStyle=mortar;q.fillRect(0,0,w,h);
   for(let r=0;r<16;r++)for(let c=-1;c<8;c++){
     q.fillStyle=shades[(r*5+c*3+32)%shades.length];
     q.fillRect((c+(r%2)*.5)*w/8+1,r*h/16+1,w/8-2,h/16-2);
   }
 },128,128,true,true);
 const redBrickM=M('#ffffff',{map:brickTex('#a95c3c','#cbbca8',['#a85a3a','#b56442','#9d5336','#ad6040']),roughness:.9,side:THREE.DoubleSide});
 const whiteBrickM=M('#ffffff',{map:brickTex('#dcdad2','#aba9a2',['#dcdad2','#d3d1c9','#e2e0d8','#cfcdc5']),roughness:.9,side:THREE.DoubleSide});

 // Единый атлас вывесок рынка (чтобы не плодить draw calls)
 // v 0.55..1.00: синий профлист-фриз «ТД САМСОН» (жёлтые буквы, wm-3547911)
 // v 0.15..0.55, u 0.00..0.55: синяя арка «ТД САМСОН · ТОРГОВЫЙ ДОМ» (белые буквы, wm-3547916)
 // v 0.15..0.55, u 0.55..1.00: зелёная табличка «АПТЕЧНЫЙ ПУНКТ» (wm-3547918)
 const signAtlas=canvasTex((q,w,h)=>{
   // 1) «ТД САМСОН» жёлтым на синем профлисте
   const h1=Math.round(h*.45);
   q.fillStyle='#1954ad';q.fillRect(0,0,w,h1);
   for(let y=0;y<h1;y+=10){q.fillStyle='rgba(255,255,255,0.08)';q.fillRect(0,y,w,3);q.fillStyle='rgba(0,0,0,0.12)';q.fillRect(0,y+3,w,3)}
   q.textAlign='center';q.textBaseline='middle';
   // Белый овал «ТД» слева
   q.fillStyle='#f4f6f8';q.beginPath();q.ellipse(w*.12,h1*.52,w*.065,h1*.34,0,0,Math.PI*2);q.fill();
   q.fillStyle='#1954ad';q.font=`800 ${Math.round(h1*.48)}px Arial,sans-serif`;q.fillText('ТД',w*.12,h1*.54);
   q.strokeStyle='#0e2f63';q.lineWidth=6;q.font=`900 ${Math.round(h1*.76)}px Arial,sans-serif`;
   q.strokeText('САМСОН',w*.56,h1*.54);q.fillStyle='#f5da36';q.fillText('САМСОН',w*.56,h1*.54);

   // 2) Синяя арка «ТД САМСОН · ТОРГОВЫЙ ДОМ»
   const y2=h1,h2=h-h1,w2=Math.round(w*.55);
   q.fillStyle='#1650b0';q.fillRect(0,y2,w2,h2);
   q.fillStyle='#ffffff';
   q.beginPath();q.ellipse(w2*.5,y2+h2*.22,w2*.12,h2*.13,0,0,Math.PI*2);q.fill();
   q.fillStyle='#1650b0';q.font=`800 ${Math.round(h2*.19)}px Arial,sans-serif`;q.fillText('ТД',w2*.5,y2+h2*.23);
   q.fillStyle='#ffffff';q.font=`900 ${Math.round(h2*.34)}px Arial,sans-serif`;q.fillText('САМСОН',w2*.5,y2+h2*.56,w2*.92);
   q.font=`700 ${Math.round(h2*.16)}px Arial,sans-serif`;q.fillText('ТОРГОВЫЙ ДОМ',w2*.5,y2+h2*.82,w2*.92);

   // 3) Зелёная табличка «АПТЕЧНЫЙ ПУНКТ»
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

 // ---------- 1. Асфальтово-бетонное покрытие торгового прохода ----------
 // Простирается вдоль двора DB 443 от ворот (x=10) до дальнего конца (x=47), z ∈ [0.1, 18.8]
 bx(38,.28,18.7,paving,29.0,.05,9.45);
 bx(38,.22,.18,curb,29.0,.12,18.7);

 // ---------- 2. Красно-кирпичный павильон с синим фризом «ТД САМСОН» (wm-3547911) ----------
 // На фасаде DB 443, правее стеклянной галереи (x ∈ [22.2, 31.6])
 {
   const x0=22.2,x1=31.6,w=x1-x0,cx=(x0+x1)/2;
   // Кирпичная облицовка первого этажа
   bx(w,3.55,.22,redBrickM,cx,1.78,.28);
   // Синий профлист-фриз с вывеской «ТД САМСОН»
   bx(w+.18,.95,.34,blue,cx,3.92,.36);
   uvPlane(w-.3,.88,cx,3.92,.54,0,.55,1,1,0);
   // Белая двустворчатая дверь с боковыми фрамугами
   bx(2.9,2.75,.12,white,cx-1.2,1.40,.40);
   bx(2.55,2.45,.10,glass,cx-1.2,1.38,.44);
   for(const dx of [-.65,0,.65])bx(.06,2.5,.12,white,cx-1.2+dx,1.40,.48);
   bx(2.7,.06,.12,white,cx-1.2,2.15,.48);
   // Окно с решёткой справа
   bx(1.85,1.45,.10,white,cx+3.2,2.05,.40);
   bx(1.65,1.25,.08,glass,cx+3.2,2.05,.44);
   for(let k=-2;k<=2;k++)bx(.035,1.28,.04,dark,cx+3.2+k*.32,2.05,.49);
   // Наружный блок кондиционера под синим фризом
   bx(.95,.72,.38,white,cx+1.6,2.92,.58);
   const fan=new THREE.Mesh(new THREE.CircleGeometry(.26,12),dark);
   fan.position.set(cx+1.45,2.92,.78);g.add(fan);
 }

 // ---------- 3. Синий арочный козырёк «ТД САМСОН · ТОРГОВЫЙ ДОМ» (wm-3547916) ----------
 // Стоит у входа в крытый ряд лицом к арочному пассажу (x=15.0, z=8.0, ориентирован вдоль оси X)
 {
   const px=15.2,pz=8.4;
   // Небольшой белый застеклённый входной объём, к которому крепится арка
   bx(.25,4.15,4.4,white,px-.2,2.08,pz);
   bx(.12,2.5,3.8,glass,px-.04,1.35,pz);
   for(const dz of [-1.2,-.4,.4,1.2])bx(.14,2.6,.07,white,px+.02,1.35,pz+dz);
   // Арочный синий козырёк (точные сегменты вдоль оси X, без неоднозначных поворотов)
   const aSeg=12,aPt=(x,k)=>[x,2.72+Math.sin(k*Math.PI)*1.55,pz-Math.cos(k*Math.PI)*1.92];
   const ap=[],au=[];
   for(let i=0;i<aSeg;i++){
     const k0=i/aSeg,k1=(i+1)/aSeg;
     ap.push(...aPt(px-.12,k0),...aPt(px+1.34,k0),...aPt(px+1.34,k1),...aPt(px-.12,k0),...aPt(px+1.34,k1),...aPt(px-.12,k1));
     au.push(0,k0,1,k0,1,k1,0,k0,1,k1,0,k1);
   }
   const aGeo=new THREE.BufferGeometry();
   aGeo.setAttribute('position',new THREE.Float32BufferAttribute(ap,3));
   aGeo.setAttribute('uv',new THREE.Float32BufferAttribute(au,2));
   aGeo.computeVertexNormals();
   g.add(new THREE.Mesh(aGeo,blue));
   // Боковые стойки арки
   for(const s of [-1.88,1.88])rod([px+.6,0,pz+s],[px+.6,2.72,pz+s],.08,white);
   // Передний полукруглый щит с надписью «ТД САМСОН · ТОРГОВЫЙ ДОМ»
   const capSh=new THREE.Shape();capSh.moveTo(-1.92,0);
   for(let i=0;i<=aSeg;i++){const k=i/aSeg;capSh.lineTo(-Math.cos(k*Math.PI)*1.92,Math.sin(k*Math.PI)*1.55)}
   capSh.lineTo(-1.92,0);
   const cap=new THREE.Mesh(new THREE.ShapeGeometry(capSh,16),blue);
   cap.rotation.y=Math.PI/2;cap.position.set(px+1.33,2.72,pz);g.add(cap);
   uvPlane(2.75,1.25,px+1.38,3.40,pz,0,.15,.55,.55,Math.PI/2);
 }

 // ---------- 4. Арочная галерея из светлого поликарбоната на стальных дугах (wm-3547916, wm-3547918) ----------
 {
   const gx0=16.5,gx1=45.5,gLen=gx1-gx0,gcx=(gx0+gx1)/2,gz=8.4;
   const span=9.6,rad=span/2,springY=4.05,squash=.48;
   // Полуцилиндрическая кровля из полупрозрачного поликарбоната
   const vault=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,gLen,16,1,true,0,Math.PI),polycarb);
   vault.rotation.order='YXZ';
   vault.rotation.z=Math.PI/2;
   vault.scale.set(1,1,squash);
   vault.position.set(gcx,springY,gz);
   // CylinderGeometry после rotation.z=PI/2 лежит осью вдоль X, аркой вверх по +Y (если thetaStart=0..PI — ось Z)
   vault.rotation.set(0,0,Math.PI/2);
   vault.rotation.x=-Math.PI/2;
   // Сделаем арку точно из quad-полос — без неоднозначных поворотов!
   g.remove(vault);
   const segs=12;
   const archPt=(x,k)=>[x,springY+Math.sin(k*Math.PI)*2.55,gz-Math.cos(k*Math.PI)*rad];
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

   // Стальные арочные дуги + опорные стойки вдоль прохода
   for(let x=gx0;x<=gx1+.01;x+=4.83){
     for(let i=0;i<segs;i++){
       rod(archPt(x,i/segs),archPt(x,(i+1)/segs),.09,steel);
     }
     for(const sz of [gz-rad,gz+rad])rod([x,.08,sz],[x,springY,sz],.10,dark);
   }
   // Продольные прогоны под поликарбонатом
   for(const k of [.0,.2,.4,.6,.8,1.0]){
     rod(archPt(gx0,k),archPt(gx1,k),.07,steel);
   }
 }

 // ---------- 5. Два ряда торговых прилавков с зелёными двускатными навесами и фермами (wm-3547916, wm-3547918) ----------
 const produce=[crateRed,crateOrange,crateGreen,cratePurple];
 const buildStallRow=(zCenter,facingDir)=>{
   for(let x=17.5;x<=43.5;x+=4.3){
     const sw=4.0,sd=2.45,eaveY=2.55,ridgeY=3.45;
     // Стойки навеса
     for(const sx of [x-sw/2+.12,x+sw/2-.12])
       for(const sz of [zCenter-sd/2+.12,zCenter+sd/2-.12])
         rod([sx,.08,sz],[sx,eaveY,sz],.065,dark);
     // Открытые треугольные стальные фермы по торцам (характерная деталь wm-3547911/3547918)
     for(const sx of [x-sw/2+.12,x+sw/2-.12]){
       rod([sx,eaveY,zCenter-sd/2],[sx,eaveY,zCenter+sd/2],.05,dark);
       rod([sx,eaveY,zCenter-sd/2],[sx,ridgeY,zCenter],.05,dark);
       rod([sx,eaveY,zCenter+sd/2],[sx,ridgeY,zCenter],.05,dark);
       rod([sx,eaveY,zCenter],[sx,ridgeY,zCenter],.04,dark);
     }
     // Двускатный тёмно-зелёный навес из профлиста
     const slope=(z1,y1,z2,y2)=>{
       const pos=[x-sw/2,y1,z1, x+sw/2,y1,z1, x+sw/2,y2,z2, x-sw/2,y1,z1, x+sw/2,y2,z2, x-sw/2,y2,z2];
       const u=[0,0,1,0,1,1,0,0,1,1,0,1];
       const geo=new THREE.BufferGeometry();
       geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
       geo.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));
       geo.computeVertexNormals();
       g.add(new THREE.Mesh(geo,stallGreen));
     };
     slope(zCenter-sd/2-.22,eaveY-.06,zCenter,ridgeY);
     slope(zCenter,ridgeY,zCenter+sd/2+.22,eaveY-.06);
     // Торговый прилавок + ящики с овощами/фруктами
     const tz=zCenter+facingDir*.55;
     bx(sw-.35,.82,1.15,tableTop,x,.49,tz);
     bx(sw-.35,.76,.12,dark,x,.42,tz+facingDir*.58);
     for(let j=0;j<4;j++){
       const cx=x-1.25+j*.82;
       const cMat=produce[(Math.round(x)+j)%produce.length];
       bx(.68,.24,.52,crateWood,cx,1.02,tz);
       bx(.60,.20,.44,cMat,cx,1.14,tz);
     }
   }
 };
 buildStallRow(5.2,1);   // правый ряд лицом в проход
 buildStallRow(11.6,-1); // левый ряд лицом в проход

 // ---------- 6. Стена из белого силикатного кирпича с вывеской «АПТЕЧНЫЙ ПУНКТ» (wm-3547918) ----------
 // Проходит вдоль дальней стороны ряда (z=16.5..18.5), лицом к рынку
 {
   const wx0=19.0,wx1=44.5,wLen=wx1-wx0,wcx=(wx0+wx1)/2,wz=16.6;
   bx(wLen,3.4,2.8,whiteBrickM,wcx,1.72,wz);
   bx(wLen+.3,.22,3.1,stallGreen,wcx,3.52,wz);
   for(let x=wx0+2.4;x<wx1-1.5;x+=5.2){
     bx(1.3,1.55,.10,white,x,1.65,wz-1.42);
     bx(1.1,1.35,.08,glass,x,1.65,wz-1.45);
   }
   // Зелёная вывеска «АПТЕЧНЫЙ ПУНКТ» (видна справа в глубине на wm-3547918)
   uvPlane(3.2,.68,36.8,2.78,wz-1.46,.55,.15,1,.55,Math.PI);
   // Небольшая дверь рядом
   bx(1.05,2.2,.10,white,34.4,1.12,wz-1.43);
   bx(.86,2.0,.08,dark,34.4,1.12,wz-1.46);
 }

 g.updateMatrixWorld(true);
 const model=bake(g);model.name='photo-fit-wm-3547911-samson-gallery';
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 LM.add(model);
}
