// Подгонка по снимку wm-3548078 (10.09.2013, osadvol, Wikimapia 5401062, CC BY-SA 3.0):
// главный входной портал гостиницы «Белореченск» на западной (к площади) стене DB 425 перед 9-этажным корпусом DB 424.
// Белый оштукатуренный фасад, синяя планка верха, крупная объёмная вывеска «ГОСТИНИЦА БЕЛОРЕЧЕНСК»,
// четыре широких белых остеклённых проёма (две пары дверей и витрина), ступени и две синие урны.
// Только собственная геометрия и процедурная текстура; пиксели фото не используются.
// См. docs/photo-fit/wm-3548078.md.
import {THREE} from '../../core/loader.js';
import {DB} from '../../data/db.js';
import {inPoly,parse} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

{
 const P=parse(DB.trim().split('\n')[425].split('|')[1]);
 const edges=P.map((a,i)=>{
   const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];
   if(inPoly(m[0]+n[0]*.2,m[1]+n[1]*.2,P))n=n.map(v=>-v);
   return {a,b,L,m,n,ry:Math.atan2(n[0],n[1])};
 });
 // Самая длинная западная грань DB 425, смотрящая к площади (outN ≈ [-0.87, 0.50])
 const face=edges.filter(e=>e.L>30).sort((a,b)=>a.n[0]-b.n[0])[0];
 const y0=Math.max(...P.map(p=>H(...p)));

 const g=new THREE.Group();
 g.position.set(face.m[0],y0,face.m[1]);
 g.rotation.y=face.ry;

 const white=M('#e8e7e1',{roughness:.78,side:THREE.DoubleSide}),
   blue=M('#1d5ca8',{roughness:.60,metalness:.14}),
   binBlue=M('#2d6da8',{roughness:.55,metalness:.25}),
   frame=M('#eff0ec',{roughness:.68}),
   glass=M('#2c3d49',{roughness:.22,metalness:.34}),
   concrete=M('#9c9990',{roughness:.92}),
   plinth=M('#76736a',{roughness:.92});

 // Вывеска «ГОСТИНИЦА БЕЛОРЕЧЕНСК» (белая окантовка, тёмно-синяя заливка, как на wm-3548078)
 const signTex=canvasTex((q,w,h)=>{
   q.clearRect(0,0,w,h);
   q.textAlign='center';q.textBaseline='middle';
   // Верхний ряд «ГОСТИНИЦА» — белые буквы на синих плитках
   const topW='ГОСТИНИЦА',bw=w*.064,gap=w*.006,xStart=w*.5-((topW.length-1)*(bw+gap))/2;
   for(let i=0;i<topW.length;i++){
     const cx=xStart+i*(bw+gap);
     q.fillStyle='#f6f7f9';q.fillRect(cx-bw/2-3,h*.06,bw+6,h*.36);
     q.fillStyle='#1d559e';q.fillRect(cx-bw/2,h*.09,bw,h*.30);
     q.fillStyle='#f6f7f9';q.font=`800 ${Math.round(h*.23)}px Arial,sans-serif`;
     q.fillText(topW[i],cx,h*.255);
   }
   // Нижний ряд «БЕЛОРЕЧЕНСК» — крупные синие буквы в белой обводке
   q.font=`900 ${Math.round(h*.44)}px Arial,sans-serif`;
   q.lineJoin='round';q.lineWidth=14;q.strokeStyle='#ffffff';
   q.strokeText('БЕЛОРЕЧЕНСК',w*.5,h*.72,w*.96);
   q.fillStyle='#1b4f96';
   q.fillText('БЕЛОРЕЧЕНСК',w*.5,h*.72,w*.96);
 },1024,256,true,false);
 const signMat=M('#ffffff',{map:signTex,transparent:true,alphaTest:.25,roughness:.52});

 const bx=(w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o};

 // Портал смещён к южному/центральному участку фасада под тремя широкими лоджиями гостиницы
 const cx=2.2,pw=13.8,ph=4.65;
 // Белая плоскость портала, перекрывает коробку DB 425 и прежний синий козырёк по фронту
 bx(pw,ph,.36,white,cx,ph/2,.18);
 // Синий капельник-планка по верху парапета
 bx(pw+.14,.22,.44,blue,cx,ph+.05,.22);
 // Цокольный уступ
 bx(pw+.08,.28,.40,plinth,cx,.14,.20);

 // Вывеска «ГОСТИНИЦА БЕЛОРЕЧЕНСК»
 {const pl=new THREE.Mesh(new THREE.PlaneGeometry(11.6,2.1),signMat);pl.position.set(cx,3.62,.40);g.add(pl)}

 // 4 широких белых проёма: дверь, главный вход, витрина, правая дверь
 const bay=(x,w,h,isDoor,bars=2)=>{
   const yc=h/2+.08;
   bx(w+.22,h+.14,.10,frame,x,yc,.37);
   bx(w,h,.08,glass,x,yc,.41);
   for(let i=1;i<=bars;i++)bx(.07,h,.11,frame,x-w/2+i*w/(bars+1),yc,.43);
   bx(w,.08,.11,frame,x,yc+h*.22,.43);
   if(isDoor){
     bx(w*.04,.38,.12,frame,x-.16,1.15,.45);
     bx(w*.04,.38,.12,frame,x+.16,1.15,.45);
     // Бетонные ступени перед дверью
     bx(w+.45,.16,.85,concrete,x,.08,.72);
     bx(w+.18,.16,.48,concrete,x,.22,.52);
   }else{
     bx(w+.24,.10,.20,frame,x,.16,.44);
   }
 };
 bay(cx-5.05,2.45,2.55,true,1);
 bay(cx-1.95,2.55,2.55,true,2);
 bay(cx+1.65,3.15,2.25,false,2);
 bay(cx+5.05,2.45,2.55,true,1);

 // Две синие урны под центральной витриной (характерная деталь wm-3548078)
 for(const ux of [cx+1.15,cx+1.72]){
   bx(.44,.68,.38,binBlue,ux,.44,.68);
   bx(.48,.06,.42,darkBin(),ux,.79,.68);
 }
 function darkBin(){return frame}

 // Небольшая синяя табличка режима работы между главным входом и витриной
 bx(.46,.58,.06,blue,cx-.28,1.88,.39);
 bx(.38,.18,.07,frame,cx-.28,1.98,.40);

 g.updateMatrixWorld(true);
 const model=bake(g);model.name='photo-fit-wm-3548078-hotel-entry';
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 LM.add(model);
}
