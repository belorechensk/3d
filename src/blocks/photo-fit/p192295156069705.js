// Снимок Mapillary 192295156069705 (11.03.2018): торговый павильон остановки у Горпарка.
// Положение частей получено переносом пикселей кадра на плоскость фасада; это не обмер.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {foot} from '../../buildings/common.js';
import {GM,M} from '../../landmarks/common.js';

{const root=new THREE.Group();root.name='photo-fit-192295156069705';scene.add(root);
 // те же оси, что в mira-photo-3.js: s — метры вдоль Мира на юг от (200.7, 75.7), d — от оси на запад
 const P=(s,d)=>[200.7+.4303*s-.9027*d,75.7+.9027*s+.4303*d];
 const G=new THREE.Group();{const[x,z]=P(0,17);G.position.set(x,H(...P(2,17)),z);G.rotation.y=Math.atan2(.9027,-.4303);root.add(G)}// z — к дороге
 const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
 const add=(o,s,y,z)=>{o.position.set(-s,y,z);// локальный +x смотрит на север, поэтому минус
  o.castShadow=o.receiveShadow=true;G.add(o);return o};
 // брус по краям x0…x1, y0…y1, z0…z1
 const box=(x0,x1,y0,y1,z0,z1,m)=>add(new THREE.Mesh(new THREE.BoxGeometry(x1-x0,y1-y0,z1-z0),m),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
 const cyl=(r,h,m,x,y,z)=>add(new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,8),m),x,y,z);
 const panel=(w,h,draw,x,y,z,o={})=>{const t=canvasTex(draw,Math.min(512,Math.round(w*128)),Math.min(512,Math.round(h*128)),true,false);
  return add(new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat('#ffffff',Object.assign({map:t,roughness:.6},o))),x,y,z)};
 const text=(s,bg,fg)=>(g,W,Hh)=>{g.fillStyle=bg;g.fillRect(0,0,W,Hh);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let k=Hh*.72;g.font=`800 ${k}px "Golos Text",sans-serif`;k*=Math.min(1,W*.94/g.measureText(s).width);g.font=`800 ${k}px "Golos Text",sans-serif`;g.fillText(s,W/2,Hh/2)};
 // цветные плашки там, где надписи на кадре не читаются
 const blobs=(bg,cols,n=7,vert)=>(g,W,Hh)=>{g.fillStyle=bg;g.fillRect(0,0,W,Hh);for(let i=0;i<n;i++){g.fillStyle=cols[i%cols.length];if(vert)g.fillRect(W*.18,Hh*(.05+i*.9/n),W*.64,Hh*.6/n);else g.fillRect(W*(.05+i*.9/n),Hh*.22,W*.65/n,Hh*(.4+.18*(i%2)))}};
 const mint=mat('#b6dacd'),teal=mat('#5f9f97'),beige=mat('#cfbfa6'),green=mat('#0e382c',{roughness:.6}),white=mat('#e6e8e4'),dark=mat('#2b2f33'),shade=mat('#33403c'),
  red=mat('#b3232a',{roughness:.45}),wood=mat('#6d4a30'),frame=mat('#d9d3b0'),step=mat('#8b867c'),glass=GM('#2c3f52','#ffcf8a',.2);glass.roughness=.2;glass.metalness=.4;

 // козырёк: широкий тёмно-зелёный фриз на всю длину, под ним белая решётка
 box(-9,23,3.12,3.88,-5.6,1.6,green);box(-9.1,23.1,3.84,3.94,-5.7,1.7,mat('#1e4a3d'));
 panel(24.5,.42,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);g.strokeStyle='#e4e9e4';g.lineWidth=4;g.strokeRect(0,3,W,Hh-6);for(let x=2;x<W;x+=11)g.strokeRect(x,8,7,Hh-16)},10.6,2.91,1.45,{transparent:true,alphaTest:.3,side:THREE.DoubleSide});
 for(const x of[-8.8,-1.8,4,9,14,18.8,22.8])cyl(.06,3.1,dark,x,1.55,1.4);
 // площадка-ступень под козырьком
 box(-9,19,0,.14,-.1,1.5,step);

 /* северный край: тёмная ниша с двумя красными холодильниками и вывеской «Люля-кебаб» */
 box(-9,-6.2,0,3.15,-5,-1.4,shade);
 for(const x of[-7.95,-6.95]){box(x-.45,x+.45,0,2.05,-.4,.3,red);panel(.7,1.6,(g,W,Hh)=>{g.fillStyle='#b9262d';g.fillRect(0,0,W,Hh);g.fillStyle='#e9e4e0';g.beginPath();g.ellipse(W*.55,Hh*.55,W*.16,Hh*.34,.35,0,7);g.fill();g.fillStyle='#fff';g.fillRect(W*.12,Hh*.07,W*.76,Hh*.09)},x,1.1,.31)}
 panel(3,.42,text('Люля-кебаб','#12332c','#eef1ee'),-7.6,2.6,.34);box(-9.1,-6.1,2.37,2.83,.2,.33,dark);

 /* киоск: мятные стены с бежевым низом, окно выдачи, дверь, вывеска, круглый знак */
 box(-6.2,-1.8,0,3.15,-5,0,mint);box(-6.23,-1.77,0,1.15,-5.03,.02,beige);
 box(-4.75,-3.55,.62,2.9,0,.06,white);box(-4.62,-3.68,2.15,2.78,.05,.09,glass);box(-4.62,-3.68,.75,1.98,.05,.09,glass);
 box(-4.18,-4.1,.75,2.78,.08,.12,white);box(-4.62,-4.18,1.55,1.63,.08,.12,white);box(-4.85,-3.45,1.0,1.08,0,.18,white);
 panel(.3,.3,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);g.fillStyle='#d860c8';g.beginPath();g.arc(W/2,Hh/2,W*.42,0,7);g.fill()},-4.38,2.45,.1,{transparent:true,alphaTest:.3,emissive:'#5a1c52'});
 box(-3.35,-2.45,.14,2.45,0,.05,mat('#c9bfa8'));box(-3.42,-3.35,.14,2.52,0,.08,white);box(-2.45,-2.38,.14,2.52,0,.08,white);box(-3.42,-2.38,2.45,2.53,0,.08,white);
 panel(2.9,.55,blobs('#1d3350',['#e2c23c','#d9a12c','#7fb36a'],9),-3.8,3.02,1.62);
 panel(.62,.62,(g,W,Hh)=>{g.clearRect(0,0,W,Hh);g.fillStyle='#e8e4da';g.beginPath();g.arc(W/2,Hh/2,W*.48,0,7);g.fill();g.fillStyle='#b4302c';g.beginPath();g.arc(W/2,Hh*.42,W*.3,0,7);g.fill()},-5.55,2.55,.09,{transparent:true,alphaTest:.3});
 box(-5.75,-5.4,0,.7,0,.3,dark);
 // терминал оплаты
 box(-2.3,-1.55,.14,1.9,.1,.6,mat('#b9bdbb'));panel(.62,.95,blobs('#e6e9e0',['#3a7a52','#8a9a90'],6,true),-1.92,1.36,.61);

 /* ниша с бирюзовой стеной: синий баннер, решётка, скамейка, стойка */
 box(-1.8,3.6,0,3.15,-4.4,-1.7,teal);box(-1.82,3.62,0,.75,-4.42,-1.68,beige);
 panel(.85,1.85,blobs('#1c3d78',['#8fb4e0','#c9d6ea'],8,true),2.2,1.6,-1.68);
 panel(1.1,.6,(g,W,Hh)=>{g.fillStyle='#41625e';g.fillRect(0,0,W,Hh);g.strokeStyle='#8fb0aa';g.lineWidth=3;for(let x=4;x<W;x+=12){g.beginPath();g.moveTo(x,0);g.lineTo(x,Hh);g.stroke()}},.55,2.45,-1.68);
 box(-1.4,1,.45,.54,-1.35,-.95,wood);for(const x of[-1.25,.85])box(x-.04,x+.04,.14,.45,-1.3,-1,dark);
 cyl(.07,3.1,dark,.2,1.55,-.6);
 panel(.55,2,blobs('#c8501f',['#f2d23a','#f4f0e0','#e8a22a'],11,true),3.35,1.25,-.9);box(3.05,3.65,.14,2.28,-1.02,-.92,dark);

 /* южная часть: остеклённые торговые окна в светлых рамах с плакатами */
 box(3.6,18,0,3.15,-4.8,-.15,mint);box(3.58,18.02,0,.6,-4.82,-.13,beige);
 panel(1.6,.75,blobs('#e9e4d4',['#3c4a50','#8a5a30'],6),4.6,2.65,-.13);
 for(let i=0;i<6;i++){const x=5+i*2.2;box(x-.95,x+.95,.6,2.6,-.15,-.08,frame);
  panel(1.7,1.82,(g,W,Hh)=>{g.fillStyle='#3a4a50';g.fillRect(0,0,W,Hh);for(let r=0;r<3;r++)for(let c=0;c<2;c++){g.fillStyle=['#d8cf98','#c9d0b8','#e2dcb4','#b8a468'][(r*2+c+i)%4];g.fillRect(W*(.05+c*.49),Hh*(.05+r*.32),W*.41,Hh*.26)}g.fillStyle='#efe9c8';g.fillRect(W*.48,0,W*.04,Hh)},x,1.6,-.07)}

 foot.push([P(-9,16),P(19,16),P(19,22.6),P(-9,22.6)]);foot.at(-1).top=4}
