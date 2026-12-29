// Подгонка по снимку wm-3547907 (10.09.2013): крытый рынок «Самсон» — фасад по юго-восточной грани DB 441, въездные ворота с вывеской и киоск напротив.
// Место входа со стороны Ленина уточнено местным жителем (проход между DB 441 и DB 483); размеры восстановлены по кадру (±0,5–1 м). См. docs/photo-fit/wm-3547907.md.
// Локальные оси фасада: x — вдоль стены от СЗ угла, z — наружу. Оси кадра: x — вправо, -z — вперёд от камеры.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {canvasTex} from '../../core/textures.js';
import {geoFrom} from '../../core/draping.js';
import {LM,M,blockFoot} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';
import {siding,plaster,stone as stoneTex,pavers,panes,brownSheet,brownTile,silverSheet,boxMetric,quadMetric} from '../market-photo-materials.js';

{const A=[-427,-739],f=[.767,-.641],n=[.641,.767],C=[-425.3,-724.5],v=[.344,-.939],r=[.939,.344];
 const y0=H(-421,-737),all=new THREE.Group();
 const frame=(p,ry)=>{const g=new THREE.Group();g.position.set(p[0],y0,p[1]);g.rotation.y=ry;all.add(g);return g};
 const F=frame(A,Math.atan2(n[0],n[1])),V=frame(C,Math.atan2(-v[0],-v[1]));
 const mm={};const col=(c,o)=>mm[c]??=M(c,{roughness:.82,side:THREE.DoubleSide,...o});
 const metric=(name,map,scale,roughness=.85,o={})=>{const m=M('#ffffff',{map,roughness,side:THREE.DoubleSide,...o});m.name=name;m.userData.metric=scale;return m};
 const cream=metric('samson-photo-siding',siding,[1,.44]),yellow=metric('samson-photo-plaster',plaster,[1,1]),white=col('#eeeeea'),grey=col('#c7c8c4'),dark=col('#3a3f44'),
  plinth=metric('samson-photo-stone',stoneTex,[1.1,.6]),brown=metric('samson-photo-sheet',brownSheet,[.88,1],.67,{metalness:.12}),
  roofTile=metric('samson-photo-tile-roof',brownTile,[.88,1.2],.67,{metalness:.1}),silverRoof=metric('samson-photo-silver-sheet',silverSheet,[.88,1],.67,{metalness:.12}),
  wood=col('#7a5535'),pipe=col('#d9b02c'),steel=col('#aeb4b8',{roughness:.35,metalness:.6}),
  iron=col('#8a9096',{roughness:.45,metalness:.55}),asph=col('#57585a'),stone=metric('samson-photo-concrete',plaster,[1.2,1.2],.95,{color:'#b8b9b3'}),
  pink=metric('samson-photo-pavers',pavers,[1.6,1.6]),glassM=panes.map((map,i)=>{const m=M('#fff',{map,roughness:.28,metalness:.14,side:THREE.DoubleSide});m.name='samson-photo-glass-'+i;return m}),glass=glassM[0];
 let paneIndex=0;
 const bx=(g,w,h,d,m,x,y,z)=>{const geo=new THREE.BoxGeometry(w,h,d);if(m===glass)m=glassM[paneIndex++%glassM.length];if(m.userData.metric)boxMetric(geo,...m.userData.metric);const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 const rod=(g,a,b,t,m)=>{const va=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(va),o=bx(g,t,d.length(),t,m,0,0,0);o.position.copy(va).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())};
 const quad=(g,a,b,c,d,m)=>g.add(new THREE.Mesh(geoFrom([a,b,c,a,c,d].flat(),m.userData.metric?quadMetric(a,b,c,d,...m.userData.metric):[0,0,1,0,1,1,0,0,1,1,0,1]),m));
 const sign=(g,w,h,x,y,z,draw,clear=false,ry=0)=>{const t=canvasTex(draw,Math.min(1024,Math.round(w*128)),Math.max(48,Math.round(h*128)),true,false),
  o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M('#ffffff',{map:t,roughness:.6,transparent:clear,alphaTest:clear?.4:0,side:clear?THREE.DoubleSide:THREE.FrontSide}));o.position.set(x,y,z);o.rotation.y=ry;g.add(o)};
 const word=(text,color,font,edge)=>(c,w,h)=>{c.textAlign='center';c.textBaseline='middle';c.font=font(h);if(edge){c.strokeStyle=edge;c.lineWidth=h*.09;c.strokeText(text,w/2,h*.54,w*.98)}c.fillStyle=color;c.fillText(text,w/2,h*.54,w*.98)};
 const sans=k=>h=>`800 ${h*k}px "Golos Text",Arial,sans-serif`;

 /* ---------- двухэтажная часть под сайдингом (x 0…9) ---------- */
 bx(F,9,8.6,.12,cream,4.5,4.1,.12);

 bx(F,9.05,.55,.16,plinth,4.5,.27,.15);bx(F,9.4,.2,.6,white,4.5,8.45,.3);
 // низ правее крыльца — гладкий жёлтый
 bx(F,6.6,3.2,.04,yellow,5.6,1.95,.2);
 // арочное окно и узкие окна дальше по стене
 for(const x of[3.2,7.3]){bx(F,.95,1.95,.06,white,x,6.35,.21);bx(F,.78,1.8,.06,glass,x,6.33,.24);
  const a=new THREE.Mesh(new THREE.CircleGeometry(.48,20,0,Math.PI),white);a.position.set(x,7.32,.25);F.add(a);const b=new THREE.Mesh(new THREE.CircleGeometry(.39,20,0,Math.PI),glass);b.position.set(x,7.32,.262);F.add(b);
  bx(F,.05,2.15,.02,white,x,6.45,.28);for(const h of[5.95,6.65,7.32])bx(F,.8,.05,.02,white,x,h,.28)}
 for(const[x,h]of[[1.9,7.85],[4.45,7.75],[.8,3.8],[3.05,3.7]]){bx(F,1,.78,.34,white,x,h,.36);const c=new THREE.Mesh(new THREE.TorusGeometry(.26,.03,6,20),grey);c.position.set(x-.15,h,.55);F.add(c);const d=new THREE.Mesh(new THREE.CircleGeometry(.24,20),col('#8d9496'));d.position.set(x-.15,h,.545);F.add(d);bx(F,1.02,.04,.36,grey,x,h-.42,.36);for(let k=-3;k<=3;k++)bx(F,.41,.013,.012,dark,x-.15,h+k*.062,.57)}
 for(const[a,b]of[[[0,5,.26],[1.45,4.75,.26]],[[1.45,4.75,.26],[1.45,3,.26]],[[1.45,3,.26],[3.6,2.95,.26]],[[3.3,2.95,.26],[3.3,1.6,.26]]])rod(F,a,b,.06,pipe);
 rod(F,[9,.3,.3],[9,8.4,.3],.1,white);
 /* пристроенный тамбур с коричневой вальмовой крышей (x 2,7…8,3) */
 bx(F,5.5,3.4,1.6,yellow,5.5,1.5,.95);bx(F,5.55,.45,1.66,plinth,5.5,.22,.95);
 {const a=2.45,b=8.55,z0=.2,z1=2.05,y=3.2,t=4.55;
  quad(F,[a,y,z1],[b,y,z1],[b-1,t,.45],[a+1,t,.45],brown);quad(F,[a,y,z0],[a,y,z1],[a+1,t,.45],[a+1,t,.2],brown);quad(F,[b,y,z1],[b,y,z0],[b-1,t,.2],[b-1,t,.45],brown);quad(F,[a+1,t,.45],[b-1,t,.45],[b-1,t,.2],[a+1,t,.2],brown);
  bx(F,6.15,.12,.1,white,5.5,y,z1)}
 bx(F,1.05,1.6,.06,wood,6.6,1.95,1.77);bx(F,.85,1.4,.06,glass,6.6,1.95,1.79);for(const x of[6.33,6.6,6.87])bx(F,.05,1.4,.02,wood,x,1.95,1.83);bx(F,.9,.05,.02,wood,6.6,2.15,1.83);
 /* ---------- длинный корпус со стеклянной галереей (x 9…22) ---------- */
 bx(F,13.1,8.6,.12,cream,15.55,4.1,.12);
 bx(F,12.8,1.95,.05,white,15.55,6.8,.2);for(let i=0;i<14;i++){const x=9.6+i*.91;bx(F,.8,1.75,.05,glass,x,6.8,.23);bx(F,.05,1.75,.02,white,x,6.8,.265)}bx(F,12.8,.06,.02,white,15.55,7.2,.268);
 bx(F,12.6,2.9,.05,white,15.6,2.35,.2);for(let i=0;i<9;i++){const x=10+i*1.4;bx(F,1.25,2.7,.05,glass,x,2.35,.23);bx(F,.05,2.7,.02,white,x,2.35,.265)}
 sign(F,4.4,1.3,11.8,2.7,.28,(c,w,h)=>{c.clearRect(0,0,w,h);for(let i=0;i<46;i++){c.fillStyle=['#d77fb0','#e9a2c4','#c94f7d','#f0d9e4','#6d9a58'][i%5];c.beginPath();c.arc((i*37)%w,h*.35+(i*53)%(h*.6),h*.09,0,7);c.fill()}},true);
 bx(F,13.1,.4,.16,stone,15.55,.2,.15);
 // крыльцо с деревянными ступенями и цветы
 for(let i=0;i<4;i++)bx(F,3.6-i*.3,.22,2-i*.45,wood,13.4,.11+i*.22,1.15-i*.22);
 for(let i=0;i<9;i++){const x=12+(i%5)*.6,z=1.5-Math.floor(i/5)*.7,y=.3+Math.floor(i/5)*.35;bx(F,.3,.22,.3,col('#8a4b32'),x,y,z);bx(F,.36,.3,.36,col(i%3?'#4d7a3a':'#b8456a'),x,y+.25,z)}
 // коричневый сводчатый козырёк
 {const c=new THREE.Mesh(new THREE.CylinderGeometry(1.25,1.25,4.4,18,1,true,0,Math.PI),col('#6a5a44',{roughness:.4,metalness:.3}));c.rotation.z=Math.PI/2;c.scale.z=1;c.position.set(19,2.75,.2);F.add(c)}
 /* маркиза-зонт у крыльца */
 {const u=new THREE.Mesh(new THREE.ConeGeometry(1.35,.55,12,1,true),col('#e8792a'));u.position.set(14.8,2.55,2.4);F.add(u);const s=new THREE.Mesh(new THREE.ConeGeometry(.7,.3,12),col('#f0c03a'));s.position.set(14.8,2.72,2.4);F.add(s);rod(F,[14.8,0,2.4],[14.8,2.7,2.4],.06,steel)}
 /* ---------- низкий дальний корпус (x 22…48) ---------- */
 bx(F,26,8.6,.1,cream,35.1,4.1,.1);
 for(let x=23.5;x<47;x+=1.55){bx(F,1.4,1.5,.05,white,x,4.9,.17);bx(F,1.25,1.35,.05,glass,x,4.9,.2);bx(F,.05,1.35,.02,white,x,4.9,.235)}
 for(let x=23.5;x<47;x+=2.6){bx(F,2,2.4,.05,white,x,1.4,.17);bx(F,1.8,2.2,.05,glass,x,1.4,.2)}
 quad(F,[22,6,.9],[48.1,6,.9],[48.1,7,.12],[22,7,.12],brown);
 // бордовая кровля над корпусом
 {const D=12;quad(F,[0,8.5,.55],[9.2,8.5,.55],[9.2,9.6,-D/2],[0,9.6,-D/2],silverRoof);quad(F,[0,9.6,-D/2],[9.2,9.6,-D/2],[9.2,8.5,-D],[0,8.5,-D],silverRoof);
  quad(F,[9.2,8.3,.7],[48.1,8.3,.7],[48.1,10.2,-D/2],[9.2,10.2,-D/2],brown);quad(F,[9.2,10.2,-D/2],[48.1,10.2,-D/2],[48.1,8.3,-D],[9.2,8.3,-D],brown);
  for(const x of[0,9.2,48.1])quad(F,[x,7.8,.1],[x,x?10.2:9.6,-D/2],[x,7.8,-D],[x,7.8,-D/2],cream)}

 /* ---------- ворота, вывеска (оси кадра) ---------- */
 const P=(x,d,h,w)=>{bx(V,w,h,w,stone,x,h/2,-d);bx(V,w+.12,.12,w+.12,grey,x,h+.04,-d);blockFoot(C[0]+v[0]*d+r[0]*x,C[1]+v[1]*d+r[1]*x,.4,3)};
 P(-2.6,13,2.95,.6);P(1.75,14,3.1,.65);P(-5.4,14.8,2.75,.55);
 // фермы над столбами и труба
 for(const[x,d]of[[-2.6,13],[1.75,14]]){for(const s of[-.3,.3])rod(V,[x+s,3,-d],[x+s*.15,5.5,-d],.06,iron);for(let k=0;k<5;k++){const h=3.1+k*.45,a=.3-k*.05;rod(V,[x-a,h,-d],[x+a,h+.45,-d],.03,iron);rod(V,[x-a,h,-d],[x+a,h,-d],.03,iron)}}
 rod(V,[-3.35,2.9,-13.0],[-3.4,7.9,-13.0],.18,steel);bx(V,.32,.1,.32,steel,-3.4,7.95,-13.0);
 for(const h of[4.25,5.12,5.62])rod(V,[-3.4,h,-13.45],[2.3,h,-13.45],.05,iron);
 sign(V,5.75,1.15,-.55,4.75,-13.52,word('САМСОН','#1d3c78',h=>`700 ${h*.98}px "Old English Text MT","UnifrakturCook",Georgia,serif`,'#e8edf4'),true);
 sign(V,4.85,.5,-.12,5.38,-13.50,word('ТОРГОВЫЙ  ДОМ','#c4241c',sans(.82),'#f2e8e0'),true);
 // решётчатые створки, открытые внутрь, и калитка слева
 const leaf=(a,b,h)=>{const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];for(const y of[.2,.75,h-.35])rod(V,[a[0],y,-a[1]],[b[0],y,-b[1]],.05,iron);
  for(let i=0;i<=8;i++){const p=at(i/8),t=h-.25+.3*Math.sin(Math.PI*i/16);rod(V,[p[0],.1,-p[1]],[p[0],t,-p[1]],.035,iron)}};
 leaf([-2.28,13.1],[-1.75,14.6],3);leaf([2.05,14.1],[2.55,15.6],2.5);leaf([-5.1,14.8],[-4.3,15],2.3);
 // таблички на правом столбе
 sign(V,.4,.5,1.72,2.35,-13.66,(c,W,h)=>{c.fillStyle='#1f4f94';c.fillRect(0,0,W,h);c.fillStyle='#fff';for(const y of[.18,.4,.82])c.fillRect(W*.14,h*y,W*.72,h*.07);word('07:00–16:00','#ffffff',k=>`700 ${k*.17}px Arial,sans-serif`)(c,W,h)});
 {const t=(c,w,h)=>{c.fillStyle='#f0efe9';c.fillRect(0,0,w,h);word('ПГ','#222',sans(.6))(c,w,h)};sign(V,.34,.28,1.72,1.85,-13.66,t)}
 sign(V,.4,.55,1.78,1.2,-13.66,word('9','#2b2b2b',sans(.8)),true);
 // велосипед у калитки
 for(const x of[-5.05,-4.35]){const t=new THREE.Mesh(new THREE.TorusGeometry(.32,.03,6,20),dark);t.position.set(x,.34,-13.9);V.add(t)}
 for(const[a,b]of[[[-5.05,.34],[-4.75,.8]],[[-4.75,.8],[-4.35,.34]],[[-4.75,.8],[-4.45,.75]],[[-4.45,.75],[-4.35,.34]],[[-5.05,.34],[-4.62,.36]],[[-4.62,.36],[-4.45,.95]]])rod(V,[a[0],a[1],-13.9],[b[0],b[1],-13.9],.04,dark);

 /* ---------- покрытие: проезд, тротуары, бордюры ---------- */
 bx(V,11,.06,22,asph,-.5,.05,-15);
 bx(V,3.2,.14,14,stone,-5.1,.09,-13);bx(V,.16,.18,14,white,-3.45,.09,-13);
 bx(V,6,.14,6.5,pink,5.3,.09,-14.2);bx(V,.18,.18,6.5,white,2.3,.09,-14.2);bx(V,6,.18,.18,white,5.3,.09,-10.95);

 /* ---------- киоск «Мария» справа (фасад к камере, d=14,6) ---------- */
 {const x0=3.7,x1=8.4,w=x1-x0,cx=(x0+x1)/2,d=14.6,D=4;
  bx(V,w,4.95,D,col('#ecebe4'),cx,2.47,-d-D/2);bx(V,w+.04,.5,D+.04,plinth,cx,.25,-d-D/2);
  quad(V,[x0-.45,4.95,-d+.4],[x1+.3,4.95,-d+.4],[x1+.3,5.95,-d-1.2],[x0-.1,5.95,-d-1.2],roofTile);quad(V,[x0-.1,5.95,-d-1.2],[x1+.3,5.95,-d-1.2],[x1+.3,4.95,-d-D-.3],[x0-.45,4.95,-d-D-.3],roofTile);
  quad(V,[x0,4.95,-d],[x0,5.95,-d-1.2],[x0,4.95,-d-D],[x0,4.95,-d-D/2],col('#ecebe4'));bx(V,w+.75,.12,.1,white,cx-.07,4.95,-d+.4);
  bx(V,2.75,2.65,.06,white,5.3,2.6,-d+.02);bx(V,2.55,2.45,.06,glass,5.3,2.6,-d+.05);bx(V,2.55,.08,.03,white,5.3,3.05,-d+.1);bx(V,.08,1.75,.03,white,5.35,2.22,-d+.1);
  sign(V,.55,.38,4.6,2.35,-d+.11,(c,W,h)=>{c.fillStyle='#e8eaee';c.fillRect(0,0,W,h);c.fillStyle='#b07848';for(const x of[.14,.56])c.fillRect(W*x,h*.3,W*.28,h*.55);c.fillStyle='#2a4f86';c.fillRect(W*.1,h*.1,W*.8,h*.1)});
  rod(V,[x0+.22,.3,-d+.12],[x0+.22,4.8,-d+.12],.09,white);
  sign(V,2.55,.7,5.95,5.35,-d+.1,(c,W,h)=>{c.fillStyle='#e8b92c';c.beginPath();c.ellipse(W/2,h/2,W*.49,h*.48,0,0,7);c.fill();word('Мария','#b3201c',k=>`italic 800 ${k*.82}px Georgia,serif`,'#fff3d0')(c,W,h)},true);
  sign(V,2.25,.24,5.2,4.45,-d+.06,word('БЕЛОРЕЧЕНСКОЕ','#a32a1c',sans(.9)),true);sign(V,.75,.24,6.6,4.17,-d+.06,word('ПИВО','#a32a1c',sans(.9)),true);
  sign(V,.35,.48,6.95,2.7,-d+.06,word('◍','#ffffff',sans(.7)),true);
  for(const x of[4.6,7.1])blockFoot(C[0]+v[0]*(d+2)+r[0]*x,C[1]+v[1]*(d+2)+r[1]*x,1.8,6)}
 // антенна на крыше киоска
 rod(V,[4.6,5.5,-16],[4.6,7.6,-16],.04,dark);for(const h of[6.8,7.15,7.45])rod(V,[4.4,h,-16],[4.8,h,-16],.03,dark);

 all.updateMatrixWorld(true);
 const model=bake(all);model.name='photo-fit-wm-3547907';
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});LM.add(model);
}
