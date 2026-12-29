// Кадр Mapillary 925140554944624 (11.03.2018): фахверковые павильоны у края Горпарка за переходом.
// Места и размеры сняты с кадра на глаз (пеленг точнее, дальность ±10 м).
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {foot} from '../../buildings/common.js';
import {M} from '../../landmarks/common.js';

const root=new THREE.Group();root.name='photo-fit-925140554944624';scene.add(root);
const mat=c=>M(c,{roughness:.85});
const cream=mat('#d9d0b4'),brown=mat('#5a3b2e'),roof=M('#3f4a47',{roughness:.7,metalness:.15}),roofG=M('#2f4a40',{roughness:.65,metalness:.15}),white=mat('#e4e3dc');
const add=(g,o)=>{o.castShadow=o.receiveShadow=true;g.add(o);return o};
const box=(g,w,h,d,m,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);return add(g,o)};
// фасад: w×h в метрах, draw получает r(x,y,w,h,цвет) и line(x0,y0,x1,y1) в метрах от левого нижнего угла
const face=(g,w,h,z,draw)=>{const k=96,t=canvasTex((c,W,Hh)=>{const sx=W/w,sy=Hh/h;c.fillStyle='#d9d0b4';c.fillRect(0,0,W,Hh);
  const r=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(x*sx,Hh-(y+b)*sy,a*sx,b*sy)};
  const line=(x0,y0,x1,y1)=>{c.strokeStyle='#4a3026';c.lineWidth=.12*sx;c.beginPath();c.moveTo(x0*sx,Hh-y0*sy);c.lineTo(x1*sx,Hh-y1*sy);c.stroke()};draw(r,line)},Math.min(512,Math.round(w*k)),Math.min(256,Math.round(h*k)),true,false);
 const q=new THREE.Mesh(new THREE.PlaneGeometry(w,h),M('#ffffff',{map:t,roughness:.8}));q.position.set(0,h/2,z);q.receiveShadow=true;g.add(q)};
// двускатная крыша; along=true — конёк вдоль фасада, иначе фронтон смотрит на зрителя
const gable=(g,w,d,y,rise,along,m)=>{const span=(along?d:w)/2+.3,len=(along?w:d)+.5,s=new THREE.Shape();s.moveTo(-span,0);s.lineTo(span,0);s.lineTo(0,rise);s.closePath();
 const e=new THREE.ExtrudeGeometry(s,{depth:len,bevelEnabled:false});e.translate(0,0,-len/2);const o=new THREE.Mesh(e,m);o.position.set(0,y,-d/2);if(along)o.rotation.y=Math.PI/2;return add(g,o)};
// павильон в точке (x,z), фасадом к точке съёмки
const CAM=[163.3,3.2];
const house=(x,z,w,d,h)=>{const g=new THREE.Group(),ry=Math.atan2(CAM[0]-x,CAM[1]-z);g.position.set(x,H(x,z)+.1,z);g.rotation.y=ry;root.add(g);
 box(g,w,h,d,cream,0,h/2,-d/2);const c=Math.cos(ry),s=Math.sin(ry),P=[[-w/2,0],[w/2,0],[w/2,-d],[-w/2,-d]].map(([u,v])=>[x+u*c+v*s,z-u*s+v*c]);P.top=H(x,z)+h+1.4;foot.push(P);return g};
const frame=(r,w,h)=>{for(const x of[0,w-.14])r(x,0,.14,h,'#4a3026');r(0,h-.16,w,.16,'#4a3026');r(0,0,w,.14,'#4a3026')};

// 1. малый павильон фронтоном вперёд: прилавок и белое ограждение
{const w=3.3,h=2.3,g=house(177.9,63.5,w,3,h);
 face(g,w,h,.02,(r,l)=>{frame(r,w,h);r(.6,.9,2.1,1,'#2a2a2a');r(.5,.8,2.3,.14,'#7a4a34');for(let y=.15;y<.75;y+=.2)r(.14,y,w-.28,.07,'#8a5a40');l(.14,h-.1,.6,1.9);l(w-.14,h-.1,w-.6,1.9)});
 gable(g,w,3,h,1.3,false,roof);
 const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,1.14);s.closePath();const f=new THREE.Mesh(new THREE.ShapeGeometry(s),cream);f.position.set(0,h,.27);add(g,f);
 for(const k of[-1,1]){const b=box(g,2.15,.13,.06,brown,k*.86,h+.56,.3);b.rotation.z=-k*.66}box(g,.1,1,.05,brown,0,h+.5,.3);
 box(g,1.5,.07,.07,white,.5,.75,.45);for(let x=-.2;x<=1.25;x+=.29)box(g,.06,.75,.06,white,x,.38,.45)}
// 2. павильон с раскосами: дверь, окно, конёк вдоль фасада
{const w=4.4,h=2.3,g=house(172.8,64.5,w,3.4,h);
 face(g,w,h,.02,(r,l)=>{frame(r,w,h);r(.25,0,.95,1.95,'#2b2320');for(const x of[1.3,2.3,3.2])r(x,0,.12,h,'#4a3026');r(1.3,1,1.9,.11,'#4a3026');l(2.36,1.05,3.2,2.15);l(2.36,2.15,3.2,1.05);r(3.45,.95,.75,.9,'#2a3238')});
 gable(g,w,3.4,h,1.35,true,roof)}
// пристройка справа с фронтоном
{const w=2.3,h=2.2,g=house(169.55,65.0,w,3,h);
 face(g,w,h,.02,(r,l)=>{frame(r,w,h);r(.5,.9,1.1,.95,'#2a3238');l(.14,.14,.5,.9);l(w-.14,.14,w-.5,.9)});
 gable(g,w,3,h,1.1,false,roof);
 const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,.95);s.closePath();const f=new THREE.Mesh(new THREE.ShapeGeometry(s),cream);f.position.set(0,h,.27);add(g,f);
 for(const k of[-1,1]){const b=box(g,1.55,.12,.06,brown,k*.58,h+.47,.3);b.rotation.z=-k*.69}}
// 3. длинный павильон позади — это торговый павильон остановки из mira-photo-3.js: вблизи (192295156069705)
// на этом месте нет отдельного здания, поэтому дубль убран
