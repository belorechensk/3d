// Подгонка по снимку Commons 53426006 (09.09.2010), виден и на 3548070 (10.09.2013):
// дом DB 431 за площадью — арочный первый этаж, низкое крыло слева и двухэтажная часть справа
// под красными вальмовыми крышами. Новый фронтальный кадр Igor_S 1042633 уточняет башню, витражи и карнизы.
// Размеры и современное состояние не подтверждены. См. docs/photo-fit/53426006.md.
import {THREE} from '../../core/loader.js';
import {DB} from '../../data/db.js';
import {parse} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {geoFrom} from '../../core/draping.js';
import {LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';
import {yuMaterials} from './yurial-materials.js';

{const P=parse(DB.trim().split('\n')[431].split('|')[1]);
 const c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);
 const E=P.map((a,i)=>{const b=P[(i+1)%P.length],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];return{a,b,m,L:Math.hypot(b[0]-a[0],b[1]-a[1])}});
 const F=E.filter(e=>e.L>18).sort((p,q)=>q.m[1]-p.m[1])[0],L=F.L;
 let n=[-(F.b[1]-F.a[1])/L,(F.b[0]-F.a[0])/L];if(n[0]*(F.m[0]-c[0])+n[1]*(F.m[1]-c[1])<0)n=[-n[0],-n[1]];
 const ry=Math.atan2(n[0],n[1]),u=[Math.cos(ry),-Math.sin(ry)],D=2*Math.abs((F.m[0]-c[0])*n[0]+(F.m[1]-c[1])*n[1]);
 const A=[F.m[0]-u[0]*L/2,F.m[1]-u[1]*L/2],W=(x,o)=>[A[0]+u[0]*x+n[0]*o,A[1]+u[1]*x+n[1]*o];
 const ys=P.map(p=>H(...p)),y0=Math.max(...ys),low=Math.min(...ys)-.4;
 const g=new THREE.Group(),{brick,stone,roof,fascia,seam,frame,sill,recess,pane,sign,metal}=yuMaterials;
 // UV в метрах. На стене кирпич 250×75 мм, а не растянутая на фасад картинка.
 const tileBox=(w,h,d,m,x,y,o,rot=0)=>{const ge=new THREE.BoxGeometry(w,h,d),uv=ge.attributes.uv;
  if(m===brick||m===stone){const tw=m===brick?2:1.7,th=m===brick?1.2:1.7,dim=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];for(let face=0;face<6;face++)for(let k=0;k<4;k++){const i=face*4+k;uv.setXY(i,uv.getX(i)*dim[face][0]/tw,uv.getY(i)*dim[face][1]/th)}uv.needsUpdate=true}
  const p=W(x,o),q=new THREE.Mesh(ge,m);q.position.set(p[0],y0+y,p[1]);q.rotation.y=ry+rot;g.add(q);return q};
 const B=tileBox;
 const v=(x,o,y)=>{const p=W(x,o);return[p[0],y0+y,p[1]]};
 const quad=(points,mat)=>{const a=new THREE.Vector3(...points[0]),b=new THREE.Vector3(...points[1]),U=b.clone().sub(a).normalize(),
  N=b.clone().sub(a).cross(new THREE.Vector3(...points[2]).sub(a)).normalize(),V=N.clone().cross(U);
  const p=[],uv=[];for(let i=1;i<points.length-1;i++)for(const k of[0,i,i+1]){const x=points[k],d=new THREE.Vector3(...x).sub(a);p.push(...x);uv.push(d.dot(U)/2,d.dot(V)/1.5)}
  g.add(new THREE.Mesh(geoFrom(p,uv),mat))};
 // Вальмовые кровли с настоящей текстурой рядов и узкими металлическими коньками.
 const ridge=(a,b,r=.065)=>{const av=new THREE.Vector3(...a),bv=new THREE.Vector3(...b),vec=bv.clone().sub(av);
  const q=new THREE.Mesh(new THREE.CylinderGeometry(r,r,vec.length(),6),seam);q.position.copy(av.addScaledVector(vec,.5));q.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),vec.normalize());g.add(q)};
 const hip=(x0,x1,o0,o1,h,rise,e=.34)=>{const w=x1-x0,d=o1-o0,xc=(x0+x1)/2,oc=(o0+o1)/2,xl=x0-e,xr=x1+e,ob=o0-e,of=o1+e;
  const corners=[v(xl,of,h),v(xr,of,h),v(xr,ob,h),v(xl,ob,h)];
  let a,b;if(w>=d){a=v(xc-Math.max(0,(w-d)/2),oc,h+rise);b=v(xc+Math.max(0,(w-d)/2),oc,h+rise);
   quad([corners[0],corners[1],b,a],roof);quad([corners[2],corners[3],a,b],roof);quad([corners[1],corners[2],b],roof);quad([corners[3],corners[0],a],roof);ridge(corners[0],a);ridge(corners[3],a);ridge(corners[1],b);ridge(corners[2],b)}
  else{a=v(xc,oc+Math.max(0,(d-w)/2),h+rise);b=v(xc,oc-Math.max(0,(d-w)/2),h+rise);
   quad([corners[0],corners[1],a],roof);quad([corners[2],corners[3],b],roof);quad([corners[1],corners[2],b,a],roof);quad([corners[3],corners[0],a,b],roof);ridge(corners[0],a);ridge(corners[1],a);ridge(corners[2],b);ridge(corners[3],b)}
  if(new THREE.Vector3(...a).distanceTo(new THREE.Vector3(...b))>.01)ridge(a,b);
 };
 const mass=(x0,x1,o0,o1,h,top=1.65,base=low-y0)=>{const w=x1-x0,d=o1-o0,x=(x0+x1)/2,o=(o0+o1)/2;
  B(w,h-base,d,brick,x,(h+base)/2,o);
  if(base<0)B(w+.08,.42,d+.08,sill,x,.12,o);
  // Широкая белая фасция под каждой вальмой и двойная тёмная кромка.
  B(w+.54,.36,d+.54,fascia,x,h-.22,o);B(w+.61,.065,d+.61,frame,x,h-.43,o);B(w+.66,.075,d+.66,seam,x,h-.015,o);
  hip(x0,x1,o0,o1,h+.025,top)};
 const archShape=(w,h)=>{const r=w/2,q=new THREE.Shape();q.moveTo(-r,0);q.lineTo(r,0);q.lineTo(r,h-r);q.absarc(0,h-r,r,0,Math.PI,false);q.closePath();return q};
 const face=(geometry,m,x,y,o,rot=0)=>{const p=W(x,o),q=new THREE.Mesh(geometry,m);q.position.set(p[0],y0+y,p[1]);q.rotation.y=ry+rot;g.add(q);return q};
 const facePlane=(w,h,m,x,y,o,rot=0)=>face(new THREE.PlaneGeometry(w,h),m,x,y,o,rot);
 const along=(x,o,rot,s,d)=>[x+Math.cos(rot)*s+Math.sin(rot)*d,o-Math.sin(rot)*s+Math.cos(rot)*d];
 const partFace=(geometry,m,x,y,o,rot,d=0)=>{const [xx,oo]=along(x,o,rot,0,d);return face(geometry,m,xx,y,oo,rot)};
 const partBox=(w,h,d,m,x,y,o,rot,s=0,depth=0)=>{const [xx,oo]=along(x,o,rot,s,depth);return B(w,h,d,m,xx,y,oo,rot)};
 const arch=(x,w,h,y=.35,o=.02,rot=0,columns=2,rows=3)=>{
  const r=w/2,ring=archShape(w+.34,h+.18),hole=new THREE.Path(archShape(w,h).getPoints(12).map(p=>new THREE.Vector2(p.x,p.y+.03)));ring.holes.push(hole);
  partFace(new THREE.ShapeGeometry(archShape(w+.12,h+.04),12),recess,x,y-.02,o,rot,.015);
  const glassGeo=new THREE.ShapeGeometry(archShape(w,h),12),uv=glassGeo.attributes.uv,p=glassGeo.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,p.getX(i)/w+.5,p.getY(i)/h);
  partFace(glassGeo,pane,x,y,o,rot,.05);
  partFace(new THREE.ExtrudeGeometry(ring,{depth:.065,bevelEnabled:true,bevelSize:.023,bevelThickness:.022,bevelSegments:1,curveSegments:9}),stone,x,y-.02,o,rot,.065);
  const bar=(s,yy,ww,hh)=>partBox(ww,hh,.075,frame,x,y+yy,o,rot,s,.095);
  for(let i=1;i<columns;i++){const s=-r+i*w/columns,top=h-r+Math.sqrt(r*r-s*s);bar(s,(top-.07)/2,.055,top-.07)}
  for(let j=1;j<=rows;j++){const yy=(h-r)*j/(rows+1);bar(0,yy,w-.06,.055)}
  bar(0,h-r,w-.045,.075);partBox(w+.25,.10,.18,sill,x,y-.04,o,rot,0,.08);
 };
 const window=(x,w,h,y,o=.024,rot=0,cols=4)=>{
  partFace(new THREE.PlaneGeometry(w+.12,h+.13),recess,x,y,o,rot,.012);partFace(new THREE.PlaneGeometry(w,h),pane,x,y,o,rot,.035);
  for(let i=0;i<=cols;i++)partBox(.065,h+.06,.065,frame,x,y,o,rot,-w/2+i*w/cols,.065);
  for(const yy of[y-h/2,y+h/2,y+h*.22])partBox(w+.07,.065,.065,frame,x,yy,o,rot,0,.075);
  partBox(w+.22,.10,.15,sill,x,y-h/2-.065,o,rot,0,.08)};
 const pilaster=(x,w,h,o=.06,rot=0)=>{partBox(w,h,.16,stone,x,h/2,o,rot,0,.02);partBox(w+.15,.15,.24,sill,x,.15,o,rot,0,.045);partBox(w+.1,.13,.20,fascia,x,h-.08,o,rot,0,.055)};
 const X=10.2;// стык крыльев: задняя высокая часть видна над низкой галереей.
 mass(0,X,-D,0,4.45,1.65);
 // Высокое западное крыло отступает от низкого фасада. Все объёмы остаются в DB431.
 mass(6.8,X,-D,-5.15,7.5,1.3,4.45);
 mass(X,L,-D,0,7.5,1.85);
 // Каменная штукатурка вокруг аркады: не только обрамления, но и светлые поля стены.
 B(7.0,3.79,.055,stone,6.7,2.12,.014);B(6.5,3.67,.055,stone,13.45,2.07,.014);
 // На выступающем верхнем крыле окно и узкая белая окантовка.
 window(8.45,1.64,1.36,6.10,-5.14,0,3);window(6.79,1.5,1.33,6.10,-7.72,-Math.PI/2,3);
 // Каменные арки нижней галереи, цоколь, переплёты и неглубокие простенки.
 for(const x of[1.85,5.1,8.35]){arch(x,2.25,3.0,.35,.024,0,2,2);pilaster(x+1.47,.34,3.95)}
 for(const x of[.18,10.0])pilaster(x,.38,4.18);
 for(const x of[12.05,15.2]){arch(x,2.15,3.0,.35,.024,0,2,2);window(x,2.35,1.72,5.63,.025,0,5)}
 for(const x of[10.4,13.65,16.55])pilaster(x,.35,7.08);
 B(6.1,.18,.14,stone,13.45,3.89,.055);B(6.1,.12,.13,fascia,13.45,4.08,.06);
 // Входная группа выступает на несколько сантиметров, три высоких арочных витража.
 const entry=19.7,bay0=16.76,bay1=22.62,bayW=bay1-bay0;
 B(bayW,7.08,.30,stone,entry,3.54,.10);B(bayW+.12,.18,.42,sill,entry,.12,.14);
 arch(entry-1.96,1.36,5.62,.37,.27,0,3,4);
 arch(entry,2.02,5.95,.37,.27,0,4,4);
 arch(entry+1.96,1.36,5.62,.37,.27,0,3,4);
 for(const x of[bay0+.12,bay1-.12])pilaster(x,.30,6.95,.31);
 // центральная дверь и ступень, стекло/фрамуга внутри витража
 B(1.95,.09,.11,frame,entry,2.52,.39);B(.075,2.13,.09,frame,entry,1.42,.4);
 for(const x of[entry-.18,entry+.18])B(.055,.27,.075,metal,x,1.28,.48);
 B(2.75,.14,.75,sill,entry,.12,.48);B(2.56,.13,.45,sill,entry,.25,.34);
 B(bayW+.38,.36,1.65,fascia,entry,7.18,-.16);B(bayW+.42,.07,1.73,seam,entry,7.37,-.16);
 hip(bay0-.08,bay1+.08,-1.10,.63,7.43,1.08,.08);
 // Правое крыло: вдоль фасада жёлто-бежевые каменные полосы, белые многосекционные окна.
 for(const [x,w] of[[24.2,2.55],[27.05,1.65]]){window(x,w,1.78,5.62,.027,0,x<25?5:3);arch(x,Math.min(1.7,w),2.8,.34,.024,0,2,2)}
 for(const x of[22.86,25.85,L-.13])pilaster(x,.36,7.08);
 B(L-22.65,.16,.15,stone,(L+22.65)/2,3.88,.06);
 // Торцы: сдержанное продолжение той же кладки и оконного ритма, точный облик неизвестен.
 for(const x of[0,L]){const k=x<1?-1:1,rot=k*Math.PI/2,Hh=k<0?4.15:7.08;
  for(const o of[-.8,-5.2,-D+.58])pilaster(x,.31,Hh,o,rot);
  for(const o of[-2.8,-7.7]){if(k>0){window(x,1.78,1.68,5.63,o,rot,3);arch(x,1.68,2.73,.37,o,rot,2,2)}else if(o>-5)arch(x,1.78,2.85,.37,o,rot,2,3);else window(x,1.56,1.52,2.55,o,rot,3)}
 }
 // Центральная башенка с шатром. Низ бордовой пирамиды и отдельная белая фасция видны в фото.
 {const x=entry-.68,w=6.1,d=5.0,o=-D*.48,h=10.78;
  B(w,2.4,d,brick,x,h-1.23,o);B(w+.48,.53,d+.48,fascia,x,h-.22,o);B(w+.59,.07,d+.59,seam,x,h+.06,o);
  for(const dx of[-1.75,1.70])window(x+dx,.67,.66,h-1.15,o+d/2+.012,0,1);
  for(const z of[o-1.5,o+.95])window(x+w/2+.012,.67,.66,h-1.15,z,Math.PI/2,1);
  const e=.29,Q=[v(x-w/2-e,o+d/2+e,h+.09),v(x+w/2+e,o+d/2+e,h+.09),v(x+w/2+e,o-d/2-e,h+.09),v(x-w/2-e,o-d/2-e,h+.09)],tip=v(x,o,h+4.31);
  for(let i=0;i<4;i++){quad([Q[i],Q[(i+1)%4],tip],roof);ridge(Q[i],tip,.052)}
  // Историческая отдельная вывеска «ЮРИАЛ» над карнизом, не современная реклама.
  facePlane(5.60,.79,sign,x,h+.62,o+d/2+.35);
  facePlane(4.60,.79,sign,x+w/2+.35,h+.62,o,Math.PI/2);
  for(const dx of[-2.4,-.8,.8,2.4])B(.045,.61,.045,metal,x+dx,h+.28,o+d/2+.26);
 }
 // Два наружных блока кондиционеров на верхней части слева (видны в 1042633).
 for(const x of[11.8,15.6]){B(.58,.44,.25,fascia,x,5.02,.19);B(.42,.29,.035,metal,x,5.02,.33);for(let i=0;i<5;i++)B(.38,.025,.025,sill,x,4.91+i*.052,.36)}
 const model=bake(g);model.name='dom-arki-po-snimku';
 model.traverse(o=>{if(o.isMesh){o.castShadow=!o.material.alphaTest;o.receiveShadow=true}});LM.add(model)}

// Ленина, 135 (DB 463), кадр 53426000: две белые водосточные трубы на фасаде, воронки под карнизом.
{const P=parse(DB.trim().split('\n')[463].split('|')[1]);
 const c=P.reduce((s,p)=>[s[0]+p[0]/P.length,s[1]+p[1]/P.length],[0,0]);
 const E=P.map((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(n[0]*(m[0]-c[0])+n[1]*(m[1]-c[1])<0)n=[-n[0],-n[1]];return{L,m,n}});
 const F=E.filter(e=>e.L>20).sort((a,b)=>b.n[0]-a.n[0])[0],ry=Math.atan2(F.n[0],F.n[1]),u=[Math.cos(ry),-Math.sin(ry)];
 const y0=Math.max(...P.map(p=>H(...p))),g=new THREE.Group(),pipe=M('#e4e5de',{roughness:.5,metalness:.25});
 const k=Math.floor((F.L-1.2)/3.3);
 for(const s of[-F.L/2+.55,(2.5-(k-1)/2)*3.3]){const x=F.m[0]+u[0]*s+F.n[0]*.3,z=F.m[1]+u[1]*s+F.n[1]*.3;
   const t=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,6.4,8),pipe);t.position.set(x,y0+3.4,z);g.add(t);
   const f=new THREE.Mesh(new THREE.CylinderGeometry(.16,.07,.3,8),pipe);f.position.set(x,y0+6.7,z);g.add(f)}
 const model=bake(g);model.name='vodostoki-lenina-135';LM.add(model)}
