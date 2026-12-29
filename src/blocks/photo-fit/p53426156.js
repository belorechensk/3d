// Снимки Wikimedia Commons 09.09.2010 (Victor Belousov, CC BY 3.0), только как референс: 53426156 — два двухэтажных
// дома с фронтонами к площади (DB 447 и 444); 53426063 и 53426080 — низкая застройка перед гостиницей (DB 425).
// Вывески и рекламу не переносим. Размеры оценены по кадру. См. docs/photo-fit/53426156.md.
import {THREE} from '../../core/loader.js';
import {DB} from '../../data/db.js';
import {inPoly,parse} from '../../core/geo.js';
import {H} from '../../core/height.js';
import {geoFrom} from '../../core/draping.js';
import {GM,LM,M} from '../../landmarks/common.js';
import {bake} from '../../park/figures.js';

const lines=DB.trim().split('\n'),g=new THREE.Group();
const poly=i=>parse(lines[i].split('|')[1]);
const sides=P=>P.map((a,i)=>{const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];if(inPoly(m[0]+n[0]*.3,m[1]+n[1]*.3,P))n=[-n[0],-n[1]];
  const ry=Math.atan2(n[0],n[1]),u=[Math.cos(ry),-Math.sin(ry)];return{L,m,n,ry,at:(s,o)=>[m[0]+u[0]*s+n[0]*o,m[1]+u[1]*s+n[1]*o]}});
const box=(e,w,h,d,mat,s,y,o)=>{const p=e.at(s,o),b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);b.position.set(p[0],y,p[1]);b.rotation.y=e.ry;g.add(b)};
const face=(pts,mat)=>{const ids=pts.length===3?[0,1,2]:[0,1,2,0,2,3];g.add(new THREE.Mesh(geoFrom(ids.flatMap(i=>pts[i]),ids.flatMap(i=>[(pts[i][0]+pts[i][2])/3,pts[i][1]/3])),mat))};
const v=(e,s,y,o=0)=>{const p=e.at(s,o);return[p[0],y,p[1]]};
const pane=GM('#3f4f5e','#ffcf8a',.28);pane.roughness=.25;pane.metalness=.25;
const white=M('#eeede6',{roughness:.75});
const win=(e,s,y,w,h)=>{box(e,w+.18,h+.18,.08,white,s,y,.04);box(e,w,h,.06,pane,s,y,.08);box(e,.07,h,.05,white,s,y,.11);box(e,w,.07,.05,white,s,y+h*.2,.11)};

// двухэтажный дом под двускатной крышей, фронтон к площади (на восток)
function house(i,{wall,roof,trim,arch}){
 const P=poly(i),E=sides(P),ys=P.map(p=>H(...p)),low=Math.min(...ys)-.4,y0=Math.max(...ys),eave=y0+6.1,ridge=eave+2.9;
 const ends=E.filter(e=>e.L<12.5).sort((a,b)=>b.n[0]-a.n[0]),front=ends[0],rear=ends[1];
 for(const e of E){
  box(e,e.L+.02,eave-low,.22,wall,0,(eave+low)/2,-.1);
  box(e,e.L+.1,.5,.1,trim,0,y0+.2,.04);
  for(const s of[-e.L/2+.1,e.L/2-.1])box(e,.22,eave-y0,.1,trim,s,(eave+y0)/2,.05);
  if(e===front)continue;
  const n=Math.floor((e.L-1)/3.2);for(const y of[1.75,4.6])for(let k=0;k<n;k++)win(e,(k-(n-1)/2)*3.2,y0+y,1.1,1.45);
 }
 const half=front.L/2,flip=(front.at(1,0)[0]-front.m[0])*(rear.at(1,0)[0]-rear.m[0])+(front.at(1,0)[1]-front.m[1])*(rear.at(1,0)[1]-rear.m[1])>0?1:-1;
 for(const e of[front,rear])face([v(e,-half,eave,.02),v(e,half,eave,.02),v(e,0,ridge,.02)],wall);
 for(const k of[-1,1]){
  face([v(front,k*(half+.45),eave-.2,.4),v(front,0,ridge+.08,.4),v(rear,0,ridge+.08,.4),v(rear,k*flip*(half+.45),eave-.2,.4)],roof);
  const L=Math.hypot(half+.45,ridge-eave+.28),p=front.at(k*(half+.45)/2,.42),o=new THREE.Mesh(new THREE.BoxGeometry(L,.16,.1),white);
  o.position.set(p[0],(eave-.2+ridge+.08)/2,p[1]);o.rotation.order='YXZ';o.rotation.set(0,front.ry,-k*Math.atan2(ridge-eave+.28,half+.45));g.add(o);
 }
 // второй этаж и вход
 for(const k of[-1,0,1])win(front,k*front.L*.29,y0+4.55,1.35,1.7);
 box(front,1.3,2.35,.12,M('#4a4038',{roughness:.8}),-front.L*.1,y0+1.18,.05);
 for(const s of[-.33,.2,.37])win(front,front.L*s,y0+1.7,1.05,1.55);
 box(front,front.L+.1,.55,.14,trim,0,y0+3.15,.06);
 if(arch){ // арочное окно во фронтоне
  const sh=new THREE.Shape();sh.moveTo(-.6,0);sh.lineTo(.6,0);sh.lineTo(.6,.7);sh.absarc(0,.7,.6,0,Math.PI,false);sh.lineTo(-.6,0);
  const p=front.at(0,.06),o=new THREE.Mesh(new THREE.ShapeGeometry(sh,16),pane);o.position.set(p[0],eave+.3,p[1]);o.rotation.y=front.ry;g.add(o);
  box(front,1.36,.1,.14,white,0,eave+.28,.08);box(front,.06,1.3,.06,white,0,eave+.95,.1);
 }else face([v(front,-.8,eave+.55,.06),v(front,.8,eave+.55,.06),v(front,0,eave+1.55,.06)],pane);
}
const two=c=>M(c,{roughness:.8,side:THREE.DoubleSide});
// DB 447: светлый сайдинг, зелёные крыша и пояса
house(447,{wall:two('#e3ddb4'),roof:two('#4d7a5e'),trim:M('#4f8466',{roughness:.7}),arch:true});
// DB 444: красные стены, серо-зелёная крыша
house(444,{wall:two('#8e3f34'),roof:two('#6d7f74'),trim:white,arch:false});

// DB 425: синий козырёк-пояс над одноэтажными магазинами перед гостиницей
{const P=poly(425),y=Math.max(...P.map(p=>H(...p)))+3.45,blue=M('#2f66b3',{roughness:.6,metalness:.2});
 for(const e of sides(P))box(e,e.L+.5,.7,.3,blue,0,y,.14)}

const model=bake(g);model.name='doma-u-ploshchadi-2010';
model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
LM.add(model);
