// Подгонка по снимку Mapillary 2293602020774757 (11.03.2018): три дома на западной стороне Мира и вазоны перед ними
// (прежние объёмы убраны из mira-photo-2.js). Размеры сняты с кадра при азимуте ≈159°, точность ±2 м.
import {THREE} from '../../core/loader.js';
import {brickwork,wallMat,sheetMat,facadePanel,pane,shopGlass,boxGeo,polygonGeo} from '../mira-photo-materials.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {foot} from '../../buildings/common.js';
import {GM,M} from '../../landmarks/common.js';

{const root=new THREE.Group();root.name='photo-fit-2293602020774757';scene.add(root);
 const AX=[[229.2,133],[275.8,218.9],[315.7,288.6],[355.4,360]];// ось Мира
 const frame=s=>{let i=0,a,b,L;for(;;i++){a=AX[i];b=AX[i+1];L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(s<=L||i===AX.length-2)break;s-=L}
  const dx=(b[0]-a[0])/L,dz=(b[1]-a[1])/L;return{x:a[0]+dx*s,z:a[1]+dz*s,dx,dz}};
 const W=(s,u)=>{const f=frame(s);return[f.x-f.dz*u,f.z+f.dx*u]};
 const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
 const white=mat('#dcdcd6'),black=mat('#1d1e20'),brick=brickwork('mira229-dark-brick','#724b42'),redBase=brickwork('mira229-brick-plinth','#74302a'),roof=sheetMat('mira229-charcoal-mansard','#34393b'),
  greyWall=wallMat('mira229-grey-plaster','#8f9692'),band=mat('#c3c8c5'),greyRoof=sheetMat('mira229-grey-green-roof','#59625f'),redBrick=brickwork('mira229-lower-red-brick','#8b5140'),dark=mat('#23282b',{roughness:.4,metalness:.4}),
  light=facadePanel('mira229-light-panel-top','#c4cac8'),steel=mat('#7b8085',{metalness:.5,roughness:.5}),green=mat('#35482f'),
  glass=pane('mira229-window-glass',1),tint=shopGlass('mira229-dark-shop-glass',.85,2.9);tint.color.set('#858f91');
 let G=root;
 const add=m=>{m.castShadow=m.receiveShadow=true;G.add(m);return m};
 const box=(w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(boxGeo(w,h,d,m),m);b.position.set(x,y,z);return add(b)};
 // лицом к дороге: местная +x — к перекрёстку с Гоголя (на кадре вправо), +z — к дороге
 const facing=(s,u,off=.15)=>{const f=frame(s),[x,z]=W(s,u);G=new THREE.Group();G.position.set(x,H(x,z)+off,z);G.rotation.y=Math.atan2(f.dz,-f.dx);root.add(G);return G};
 const house=(s,u,w,d,h,wall)=>{facing(s,u);box(w,h+1.4,d,wall,0,(h-1.4)/2,-d/2);
  const P=[W(s-w/2,u),W(s+w/2,u),W(s+w/2,u+d),W(s-w/2,u+d)];P.top=G.position.y+h;foot.push(P)};
 const two=m=>{const c=m.clone();c.side=THREE.DoubleSide;return c};
 const quad=(p,m)=>add(new THREE.Mesh(polygonGeo(p,m),m));
 const win=(x,y,w,h,z=0)=>{box(w+.16,h+.16,.08,white,x,y,z+.04);box(w,h,.06,glass,x,y,z+.07);for(const k of[-w/6,w/6])box(.05,h,.05,white,x+k,y,z+.1)};
 const hip=(w,d,h,rise,in_,m)=>{const x=w/2+.35,a=[-x,h,.35],b=[x,h,.35],c=[x,h,-d-.35],e=[-x,h,-d-.35],r0=[-x+in_,h+rise,-d/2],r1=[x-in_,h+rise,-d/2],k=two(m);
  quad([a,b,r1,r0],k);quad([b,c,r1],k);quad([c,e,r0,r1],k);quad([e,a,r0],k)};
 const arch=(x,y,r,z)=>{const a=new THREE.Mesh(new THREE.TorusGeometry(r,.09,8,16,Math.PI),white);a.position.set(x,y,z);add(a);
  const c=new THREE.Mesh(new THREE.CircleGeometry(r,16,0,Math.PI),glass);c.position.set(x,y,z-.02);add(c)};

 /* тёмно-кирпичный дом: два этажа и мансарда, фронтон у левого края, арочное слуховое окно, балкон */
 house(151.5,26.2,11,10,8.6,brick);G.name='mira229-brick-mansard';
 box(11.1,1.2,.12,redBase,0,.5,.04);
 for(const x of[-3.5,2.8]){win(x,2.8,1.35,2);win(x,6.2,1.35,2.3)}
 box(.95,2.7,.1,black,-.5,1.35,.05);box(1.2,2,.08,dark,-.5,6,.05);
 box(9.2,.2,1.1,white,-.1,4.6,.55);box(9.2,.08,.08,black,-.1,5.65,1.08);for(let x=-4.6;x<=4.4;x+=.45)box(.04,1,.04,black,x,5.2,1.08);
 box(11.5,.18,.5,roof,0,8.6,.15);
 hip(11,10,8.6,3.1,2.4,roof);
 // фронтон
 quad([[-5.4,8.6,.3],[.4,8.6,.3],[-2.5,11.8,.3]],two(brick));
 quad([[-5.8,8.5,.55],[-2.5,12.1,.55],[-2.5,12.1,-4],[-5.8,8.5,-4]],two(roof));quad([[-2.5,12.1,.55],[.8,8.5,.55],[.8,8.5,-4],[-2.5,12.1,-4]],two(roof));
 win(-2.5,9.6,.9,1.1,.3);
 // слуховое окно с аркой
 box(1.7,1.4,1,roof,2,9.7,-.2);win(2,9.6,1.1,1.1,.32);arch(2,10.2,.62,.44);
 {const c=new THREE.Mesh(new THREE.CylinderGeometry(.82,.82,1,16,1,false,Math.PI/2,Math.PI),roof);c.rotation.x=Math.PI/2;c.position.set(2,10.3,-.25);add(c)}
 box(.14,8.6,.14,white,5.4,4.3,.14);// водосточная труба

 /* серое многоэтажное здание: кирпичный низ с белой дверью, светлые горизонтальные пояса, серо-зелёная крыша */
 house(172,28,24,11,12.6,greyWall);G.name='mira229-banded-house';
 box(24.05,3.2,.1,redBrick,0,1.6,.04);box(1.4,2.4,.1,white,-6,1.2,.1);
 for(let y=4.6;y<12;y+=2.8){for(let x=-10;x<=10;x+=2.5)win(x,y,1.3,1.5);box(24.1,.3,.14,band,0,y+1.3,.05)}
 for(let y=3.6;y<12.4;y+=.55)box(5,.14,.12,band,-9.5,y,.12);
 for(const x of[-2,4,9])win(x,1.8,1.3,1.5,.08);
 hip(24,11,12.6,2.6,3,greyRoof);
 // дальняя (левая на кадре) часть выше, в горизонтальных поясах
 box(6,15.2,3,greyWall,-9,7.6,-1.45);box(6.2,.4,3.2,greyRoof,-9,15.3,-1.45);for(let y=3.6;y<15;y+=.55)box(6.04,.14,.1,band,-9,y,.08);

 /* торговое здание: тёмное сплошное остекление, светлый верх с решётками, ступенчатый белый щит */
 house(137.5,26,17,11,9.8,dark);G.name='mira229-glazed-shop';
 for(let x=-7;x<8;x+=2.8)for(const y of[2.2,5.6,8.4]){const h=y>8?2.3:3.1;box(2.55,h,.08,tint,x,y,.05);box(.05,h,.05,steel,x,y,.11)}
 box(17.1,.4,.16,light,0,.15,.06);
 box(14,3.8,.6,light,1.6,11.7,-.15);box(3.2,2.4,.6,light,-7,11,-.15);for(let y=10.5;y<13.4;y+=.42)box(13,.12,.1,steel,1.5,y,.2);
 box(14.1,.15,.7,white,1.6,13.65,-.15);
 box(2.3,1.7,.25,white,-3.8,5,.2);box(2.6,2,.26,white,-5.6,5.9,.21);// щит без надписи: на кадре она не читается
 // фонарь на фасаде
 box(.06,.06,.7,black,-4.5,7.9,.4);box(.4,.55,.4,black,-4.5,7.6,.75);

 /* белые вазоны с высокими кустами перед фасадами */
 for(const s of[139.5,144.5,149.5,155]){facing(s,22,.1);box(1.25,1.15,1.25,white,0,.57,0);for(const x of[-.6,.6])box(.09,1.17,.05,black,x,.57,.63);
  const b=new THREE.Mesh(new THREE.SphereGeometry(.68,10,8),green);b.scale.y=1.5;b.position.set(0,2.05,0);add(b)}}
