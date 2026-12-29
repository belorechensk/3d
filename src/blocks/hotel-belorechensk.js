// Гостиница «Белореченск», Ленина 80 (DB424, OSM 151913968, 9 этажей).
// Новый фронтальный кадр osadvol, Wikimapia 3551335 (11.09.2013, CC BY-SA 3.0)
// Повторная сверка с Mapillary 520539055626674/469336637622458 (26.01.2021):
// три ряда лоджий на восточной длинной стене, южный торец с одним вертикальным рядом окон.
// С площади (Commons 53426063/80, 2010) видны два ряда лоджий северного торца и обычные окна запада.
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {ll,parse,inPoly} from '../core/geo.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom} from '../core/draping.js';
import {LM,M} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

export function hotelBelorechensk(P){
 const g=new THREE.Group(),ground=Math.max(...P.map(p=>H(...p))),low=Math.min(...P.map(p=>H(...p)))-.4,
  floorH=3.2,top=ground+9*floorH+3.4,plaza=ll(44.766526,39.867979);
 // На открытом кадре 2013 хорошо различимы светлый силикатный кирпич,
 // потемневший бетон лоджий и неодинаковые окна. Карты полностью рисуются
 // процедурно; никакие фрагменты фотографии не используются.
 const rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
 const brickMap=canvasTex((c,w,h)=>{const r=rand(424);c.fillStyle='#9b9b90';c.fillRect(0,0,w,h);
  // 2×2 м, кладка 250×65 мм с раствором, швы вразбежку.
  const bw=w/8,bh=h/26;
  for(let j=0;j<26;j++)for(let i=-1;i<9;i++){
   const x=(i+(j%2)*.5)*bw,y=j*bh,v=Math.floor(r()*16)-8;
   c.fillStyle='rgb('+[197+v,196+v,183+v].join(',')+')';c.fillRect(x+1.1,y+1.1,bw-2.0,bh-2.0);
   c.fillStyle='rgba(255,255,245,.14)';c.fillRect(x+2,y+1.1,bw-4,1);
   c.fillStyle='rgba(69,69,61,.10)';c.fillRect(x+2,y+bh-2.2,bw-4,1);
  }
  for(let i=0;i<2800;i++){c.fillStyle=i%2?'rgba(65,64,55,.035)':'rgba(255,255,247,.05)';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}
 },512,512);
 const weatheredMap=canvasTex((c,w,h)=>{const r=rand(3551335);c.fillStyle='#85867d';c.fillRect(0,0,w,h);
  for(let i=0;i<3000;i++){c.fillStyle=i%2?'rgba(52,56,54,.05)':'rgba(241,239,226,.065)';c.fillRect(r()*w,r()*h,1+r()*3,1+r()*2)}
  for(let i=0;i<50;i++){const x=r()*w,dy=h*(.2+r()*.74),gr=c.createLinearGradient(0,0,0,dy);
   gr.addColorStop(0,'rgba(39,46,41,.34)');gr.addColorStop(1,'rgba(47,53,49,0)');
   c.fillStyle=gr;c.fillRect(x,0,1+r()*5,dy)}
  c.fillStyle='rgba(240,240,224,.18)';c.fillRect(0,0,w,2);
 },256,256);
 // Атлас из восьми нейтральных вариантов стекла/шторы. Никаких людей
 // и содержимого помещений; разный тон виден на фото и важен с улицы.
 const glassMap=canvasTex((c,w,h)=>{const cw=w/4,ch=h/2,r=rand(812);
  for(let j=0;j<2;j++)for(let i=0;i<4;i++){const x=i*cw,y=j*ch;
   const gr=c.createLinearGradient(x,y,x+cw,y+ch);gr.addColorStop(0,'#869ca9');gr.addColorStop(.34,'#536a7c');
   gr.addColorStop(.72,'#3c4d58');gr.addColorStop(1,'#303a41');
   c.fillStyle=gr;c.fillRect(x,y,cw,ch);
   if((i+j)%3!==0){const sx=x+(i%2?.50:.08)*cw,sw=cw*(.28+r()*.20);
    c.fillStyle='rgba(213,211,198,.52)';c.fillRect(sx,y+ch*.04,sw,ch*.91);
    for(let k=0;k<7;k++){c.fillStyle=k%2?'rgba(66,68,60,.13)':'rgba(245,244,232,.14)';c.fillRect(sx+k*sw/7,y+ch*.04,sw/14,ch*.91)}
   }
   c.fillStyle='rgba(211,229,236,.10)';c.fillRect(x+cw*.08,y+ch*.08,cw*.12,ch*.85);
  }
 },512,256,true,false);
 const concrete=M('#fff',{map:brickMap,bumpMap:brickMap,bumpScale:.008,roughness:.92,side:THREE.DoubleSide}),light=M('#e1dbcd',{roughness:.83}),
  frame=M('#cdd0c9',{roughness:.72}),glass=M('#fff',{map:glassMap,roughness:.35,metalness:.12}),
  balcony=M('#fff',{map:weatheredMap,bumpMap:weatheredMap,bumpScale:.008,roughness:.92}),recess=M('#5e625c',{roughness:.91}),plinth=M('#777267',{roughness:.92}),
  roof=M('#686664',{roughness:.9,side:THREE.DoubleSide}),metal=M('#6e726f',{metalness:.4,roughness:.7});
 const centroid=P.reduce(([x,z],p)=>[x+p[0]/P.length,z+p[1]/P.length],[0,0]);
 const edges=P.map((a,i)=>{
  const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
  let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(inPoly(m[0]+n[0]*.1,m[1]+n[1]*.1,P))n=n.map(x=>-x);
  const u=[n[1],-n[0]],at=(x,z)=>[m[0]+u[0]*x+n[0]*z,m[1]+u[1]*x+n[1]*z];
  return {a,b,L,n,m,u,at,ry:Math.atan2(n[0],n[1])};
 });
 const visible=es=>es.sort((a,b)=>Math.hypot(a.m[0]-plaza[0],a.m[1]-plaza[1])-Math.hypot(b.m[0]-plaza[0],b.m[1]-plaza[1]))[0];
 const front=visible(edges.filter(e=>e.L>30)),end=visible(edges.filter(e=>e.L<20));
 const east=edges.find(e=>e.L>30&&e!==front),south=edges.find(e=>e.L<20&&e!==end);
 const box=(w,h,d,mat,x,y,z,ry=0)=>{
  const geom=new THREE.BoxGeometry(w,h,d),uv=geom.attributes.uv,n=geom.attributes.normal;
  if(mat===concrete||mat===balcony){
   const tile=mat===concrete?2:1.6;
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(Math.abs(n.getX(i))>.5?d:w)/tile,uv.getY(i)*(Math.abs(n.getY(i))>.5?d:h)/tile);
  }else if(mat===glass){
   const cell=Math.abs(Math.floor(x*13+y*17+z*5))%8,ix=cell%4,iy=Math.floor(cell/4);
   for(let i=0;i<uv.count;i++)uv.setXY(i,(ix+.02+.96*uv.getX(i))/4,1-(iy+.98-.96*uv.getY(i))/2);
  }
  const o=new THREE.Mesh(geom,mat);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o;
 };
 const on=(e,w,h,d,m,x,y,z)=>{const p=e.at(x,z);return box(w,h,d,m,p[0],y,p[1],e.ry)};
 const cap=(P,y,m)=>{const tris=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]);g.add(new THREE.Mesh(geoFrom(tris.flatMap(t=>t.flatMap(i=>[P[i][0],y,P[i][1]])),tris.flatMap(t=>t.flatMap(i=>[P[i][0]/5,P[i][1]/5]))),m))};
 for(const e of edges){
  on(e,e.L+.025,top-low,.28,concrete,0,(top+low)/2,-.14);
  on(e,e.L,.62,.26,plinth,0,ground+.22,-.045);
  // На торце кадра 2013 непрерывная кладка, без искусственных поэтажных полос.
  on(e,e.L,.45,.31,light,0,top+.23,-.06);
  // Низ здания на исторических снимках перекрыт торговыми павильонами.
  for(let x=-e.L/2+2.2;x<e.L/2-1.4;x+=4.4){
   on(e,2.5,2.15,.12,frame,x,ground+1.55,.025);on(e,2.32,1.98,.12,glass,x,ground+1.55,.08);
  }
  if(e===east){
   // Фронтальный снимок 2013 и повторный ракурс 2021 с Мира: слева обычные окна (~27% фасада), три широких
   // лоджии (~51%), справа узкие окна и широкая глухая кирпичная часть.
   const a=-e.L/2+e.L*.265,b=-e.L/2+e.L*.79,gap=(b-a)/3,w=gap-.46;
   for(let f=1;f<9;f++){
    const y=ground+f*floorH+.18;
    for(let i=0;i<3;i++){
     const x=a+(i+.5)*gap;
     on(e,w,2.20,.12,recess,x,y+1.12,.025);
     on(e,w-.24,1.66,.11,glass,x,y+1.35,.065);
     for(const u of [-w*.24,0,w*.24])on(e,.07,1.66,.13,frame,x+u,y+1.35,.12);
     on(e,w+.18,.19,.76,light,x,y+.085,.34);
     // На фото серые сплошные балконные панели, не открытая решётка.
     on(e,w,.78,.16,balcony,x,y+.54,.68);
     for(const k of [-.23,0,.23])on(e,.025,.60,.028,plinth,x+k*w,y+.52,.77);
     on(e,w,.075,.22,light,x,y+.96,.65);
     on(e,w-.28,.052,.13,frame,x,y+1.78,.121);
    }
    for(const x of [-e.L*.44,-e.L*.29]){
     on(e,e.L*.112,1.48,.08,frame,x,y+1.28,.033);
     on(e,e.L*.103,1.31,.10,glass,x,y+1.28,.075);
     on(e,.07,1.32,.11,frame,x,y+1.28,.12);
     on(e,e.L*.103,.05,.11,frame,x,y+1.63,.12);
    }
    on(e,.86,1.44,.07,frame,b+.8,y+1.28,.045);
    on(e,.70,1.27,.09,glass,b+.8,y+1.28,.085);
   }
   // Вертикальные простенки между широкими лоджиями и обычными окнами.
   for(const x of [a,a+gap,a+2*gap,b])on(e,.40,8*floorH,.28,light,x,ground+5*floorH,.11);
   // Тонкие верхние вентиляционные проёмы под парапетом.
   for(let x=-e.L/2+1.7;x<e.L/2-1;x+=3.6)on(e,.22,.66,.065,recess,x,top-1.45,.048);
  }else if(e===south){
   // Южный торец виден слева на кадрах 2013/2021: одна узкая вертикальная ось.
   for(let f=1;f<9;f++){
    const y=ground+f*floorH+1.45,x=e.L*.10;
    on(e,.78,1.30,.09,frame,x,y,.03);on(e,.64,1.15,.10,glass,x,y,.075);
   }
  }else if(e===end){
   // Северный торец на кадрах от площади 53426063/80: два тёмных ряда лоджий.
   const gap=e.L*.45,w=gap-.50;
   for(let f=1;f<9;f++){
    const y=ground+f*floorH+.18;
    for(const x of[-gap/2,gap/2]){
     on(e,w,2.20,.12,recess,x,y+1.12,.025);on(e,w-.24,1.66,.11,glass,x,y+1.35,.065);
     for(const u of[-w*.24,0,w*.24])on(e,.06,1.66,.12,frame,x+u,y+1.35,.12);
     on(e,w+.15,.19,.68,light,x,y+.085,.32);on(e,w,.80,.16,balcony,x,y+.54,.59);
     on(e,w,.075,.22,light,x,y+.97,.59);
    }
   }
   on(e,.40,8*floorH,.28,light,0,ground+5*floorH,.12);
   for(const x of[-e.L*.28,0,e.L*.28])on(e,.22,.66,.065,recess,x,top-1.45,.048);
  }else{
   // Западный длинный фасад по кадрам 53426063/80: светлая кирпичная
   // глухая зона у северного угла, затем обычные оконные группы без балконов.
   const start=-e.L/2+e.L*.27,end=e.L/2-1.1,n=7,span=(end-start)/n;
   for(let f=1;f<9;f++){
    const y=ground+f*floorH+1.45;
    on(e,.78,1.30,.08,frame,start-.9,y,.03);on(e,.64,1.15,.10,glass,start-.9,y,.075);
    for(let i=0;i<n;i++){
     const x=start+(i+.5)*span,w=span-.45;
     on(e,w,1.48,.075,frame,x,y,.035);on(e,w-.16,1.31,.09,glass,x,y,.075);
     on(e,.07,1.31,.11,frame,x,y,.12);on(e,w-.16,.05,.11,frame,x,y+.28,.12);
    }
   }
   for(let x=start+.9;x<end;x+=3.8)on(e,.23,.63,.06,recess,x,top-1.45,.048);
  }
 }
 cap(P,top+.04,roof);
 // Плоская крыша и условные технические надстройки/мачты, видимые в 2010/2023.
 const long=front.u,short=front.n,atRoof=(x,z)=>[centroid[0]+long[0]*x+short[0]*z,centroid[1]+long[1]*x+short[1]*z];
 const roofBox=(w,h,d,m,x,y,z)=>{const p=atRoof(x,z);box(w,h,d,m,p[0],y,p[1],front.ry)};
 // Крупный технический объём у южного края виден слева на восточных кадрах 2013/2021.
 roofBox(7.2,2.0,5.6,concrete,16.4,top+1.0,-.3);roofBox(2.5,.85,2.6,light,-12,top+.43,1.4);
 // Только несколько мачт западного края по виду с площади. Восточный ряд — pwm3551335.
 for(const [i,x] of [-15,-7,2,11].entries()){
  const z=4.1,h=2.1+(i%3)*.55;
  roofBox(.07,h,.07,metal,x,top+.12+h/2,z);
  roofBox(.72,.055,.055,metal,x,top+h,z);
 }
 const model=bake(g);model.name='hotel-belorechensk-80';model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 LM.add(model);return model;
}
hotelBelorechensk(parse(DB.trim().split('\n')[424].split('|')[1]));
