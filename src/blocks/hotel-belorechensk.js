// Гостиница «Белореченск», Ленина 80 (DB424, OSM 151913968, 9 этажей).
// Новый фронтальный кадр osadvol, Wikimapia 3551335 (11.09.2013, CC BY-SA 3.0)
// уточняет: лоджии тремя широкими рядами на длинной западной стене; северный
// узкий торец в основном глухой с одним рядом малых окон. Дальние стороны оценочные.
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {ll,parse,inPoly} from '../core/geo.js';
import {H} from '../core/height.js';
import {geoFrom} from '../core/draping.js';
import {LM,M} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

export function hotelBelorechensk(P){
 const g=new THREE.Group(),ground=Math.max(...P.map(p=>H(...p))),low=Math.min(...P.map(p=>H(...p)))-.4,
  floorH=3.2,top=ground+9*floorH+3.4,plaza=ll(44.766526,39.867979);
 const concrete=M('#bab5a7',{roughness:.92,side:THREE.DoubleSide}),light=M('#e1dbcd',{roughness:.83}),
  seam=M('#aaa598',{roughness:.94}),frame=M('#cdd0c9',{roughness:.72}),glass=M('#57646e',{roughness:.35,metalness:.12}),
  glassLight=M('#9b9b91',{roughness:.44}),recess=M('#69675f',{roughness:.91}),plinth=M('#777267',{roughness:.92}),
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
 const box=(w,h,d,mat,x,y,z,ry=0)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o};
 const on=(e,w,h,d,m,x,y,z)=>{const p=e.at(x,z);return box(w,h,d,m,p[0],y,p[1],e.ry)};
 const cap=(P,y,m)=>{const tris=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(...p)),[]);g.add(new THREE.Mesh(geoFrom(tris.flatMap(t=>t.flatMap(i=>[P[i][0],y,P[i][1]])),tris.flatMap(t=>t.flatMap(i=>[P[i][0]/5,P[i][1]/5]))),m))};
 for(const e of edges){
  on(e,e.L+.025,top-low,.28,concrete,0,(top+low)/2,-.14);
  on(e,e.L,.62,.26,plinth,0,ground+.22,-.045);
  // Светлая кирпичная стена: пояса этажей и умеренные вертикальные швы.
  for(let f=1;f<9;f++)on(e,e.L,.045,.025,seam,0,ground+f*floorH,.018);
  on(e,e.L,.45,.31,light,0,top+.23,-.06);
  // Низ здания на исторических снимках перекрыт торговыми павильонами.
  for(let x=-e.L/2+2.2;x<e.L/2-1.4;x+=4.4){
   on(e,2.5,2.15,.12,frame,x,ground+1.55,.025);on(e,2.32,1.98,.12,glass,x,ground+1.55,.08);
  }
  if(e===front){
   // Фронтальный снимок 2013: слева обычные окна (~27% фасада), три широких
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
     on(e,w,.78,.16,seam,x,y+.54,.68);
     for(const k of [-.23,0,.23])on(e,.04,.60,.05,plinth,x+k*w,y+.52,.782);
     on(e,w,.075,.22,light,x,y+.96,.65);
    }
    for(const x of [-e.L*.44,-e.L*.29]){
     on(e,e.L*.112,1.48,.08,frame,x,y+1.28,.033);
     on(e,e.L*.103,1.31,.10,glass,x,y+1.28,.075);
     on(e,.07,1.32,.11,frame,x,y+1.28,.12);
    }
    on(e,.86,1.44,.07,frame,b+.8,y+1.28,.045);
    on(e,.70,1.27,.09,glass,b+.8,y+1.28,.085);
   }
   // Вертикальные простенки между широкими лоджиями и обычными окнами.
   for(const x of [a,a+gap,a+2*gap,b])on(e,.40,8*floorH,.28,light,x,ground+5*floorH,.11);
   // Тонкие верхние вентиляционные проёмы под парапетом.
   for(let x=-e.L/2+1.7;x<e.L/2-1;x+=3.6)on(e,.22,.66,.065,recess,x,top-1.45,.048);
  }else if(e===end){
   // Северный торец на новом снимке практически глухой, один ряд окон.
   for(let f=1;f<9;f++){
    const y=ground+f*floorH+1.45,x=e.L*.10;
    on(e,.78,1.30,.09,frame,x,y,.03);on(e,.64,1.15,.10,glass,x,y,.075);
   }
  }else{
   // Невидимые задний фасад и южный торец: нейтральный приблизительный ритм.
   const n=Math.max(2,Math.round(e.L/4.6)),span=e.L/n;
   for(let f=1;f<9;f++)for(let i=0;i<n;i++){
    const x=-e.L/2+(i+.5)*span,y=ground+f*floorH+1.48,w=Math.min(1.9,span-.40);
    on(e,w,1.43,.075,frame,x,y,.026);on(e,w-.16,1.26,.09,glass,x,y,.065);
   }
  }
 }
 cap(P,top+.04,roof);
 // Плоская крыша и условные технические надстройки/мачты, видимые в 2010/2023.
 const long=front.u,short=front.n,atRoof=(x,z)=>[centroid[0]+long[0]*x+short[0]*z,centroid[1]+long[1]*x+short[1]*z];
 const roofBox=(w,h,d,m,x,y,z)=>{const p=atRoof(x,z);box(w,h,d,m,p[0],y,p[1],front.ry)};
 roofBox(7.2,2.0,5.6,concrete,-15.5,top+1.0,1.1);roofBox(2.5,.85,2.6,light,7,top+.43,-1.4);
 for(const [i,x] of [-17,-13,-8,-2,5,10,15,18].entries()){
  const z=i%2===0?4.1:-3.6,h=1.2+(i%3)*.4;
  roofBox(.07,h,.07,metal,x,top+.12+h/2,z);
  roofBox(.72,.055,.055,metal,x,top+h,z);
 }
 const model=bake(g);model.name='hotel-belorechensk-80';model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 LM.add(model);return model;
}
hotelBelorechensk(parse(DB.trim().split('\n')[424].split('|')[1]));
