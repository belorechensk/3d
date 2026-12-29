// Подгонка по снимку Mapillary 460265498404296 (11.03.2018): гостиница «Афродита» на углу Мира и Гоголя.
// Сам дом строится в lenina-mira.js (там он поднят на 2 м); здесь высокий цоколь, крыльцо, мансардное окно,
// угловые пилястры, труба, эмблема и нижний вход со стороны Гоголя. Цвета — как у дома в сцене.
import {THREE} from '../../core/loader.js';
import {wallMat,mansard,tiled,pane,boxGeo} from '../mira-photo-materials.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {canvasTex} from '../../core/textures.js';
import {GM,M} from '../../landmarks/common.js';

{const root=new THREE.Group();root.name='p460265498404296';scene.add(root);
 const mat=(c,o)=>M(c,Object.assign({roughness:.85},o));
 const white=mat('#e9e7e0'),maroon=wallMat('afrodita-burgundy-plinth','#6e2c30'),roofM=mansard('afrodita-dormer-roof','#7a2e2c'),stone=tiled('afrodita-steps','#a29a8b'),dark=mat('#2a2d31',{roughness:.5,metalness:.4}),
  glass=pane('afrodita-entry-glass',1);
 // те же локальные оси, что в lenina-mira: x — вправо для смотрящего на фасад, z — от стены к улице, y — от земли
 const frameAt=(x,z,nx,nz)=>{const g=new THREE.Group();g.position.set(x,H(x,z)+.18,z);g.rotation.y=Math.atan2(nx,nz);root.add(g);return g};
 const box=(G,w,h,d,m,x,y,z)=>{const b=new THREE.Mesh(boxGeo(w,h,d,m),m);b.position.set(x,y,z);b.castShadow=b.receiveShadow=true;G.add(b);return b};
 const O=[101.3,230.7],U=[.8373,-.5469],N=[-.5469,-.8373];
 const at=s=>[O[0]+U[0]*s,O[1]+U[1]*s];
 const h=12.05,PH=2;// половина фасада по Гоголя и высота цоколя
 const gog=frameAt(...at(126.75),...N);// Mira-угол здесь при x=−h
 const A=at(138.8),mira=frameAt(A[0]-N[0]*7.85,A[1]-N[1]*7.85,...U);// угол с Гоголя при x=+7.85

 /* цоколь */
 box(gog,h*2+.12,PH+1,15.82,maroon,0,(PH-1)/2,-7.85);
 box(gog,h*2+.3,.14,16,white,0,PH,-7.85);

 /* крыльцо к Мира: площадка, балюстрада, лестница */
 box(mira,15.7,PH+.2,1.5,maroon,0,(PH+.2)/2-.1,.75);
 for(const[x0,x1]of[[-7.7,-2.1],[2.1,7.7]]){box(mira,x1-x0,.075,.1,dark,(x0+x1)/2,PH+.95,1.44);box(mira,x1-x0,.06,.08,dark,(x0+x1)/2,PH+.22,1.44);for(let x=x0+.15;x<x1;x+=.34)box(mira,.055,.85,.055,dark,x,PH+.5,1.44)}
 for(let i=0;i<11;i++)box(mira,4,PH-i*PH/11,.28,stone,0,(PH-i*PH/11)/2,1.64+i*.28);

 /* пилястры на углу, мансардное окно ближе к углу */
 box(mira,.5,7.6,.16,maroon,7.6,PH+3.8,.08);
 box(gog,.5,7.6,.16,maroon,-h+.25,PH+3.8,.08);
 box(mira,1.3,1.5,1.2,roofM,4.8,PH+8.7,-.55);
 box(mira,1.1,1.3,.08,white,4.8,PH+8.7,.08);box(mira,.9,1.1,.06,glass,4.8,PH+8.7,.12);box(mira,.06,1.1,.05,white,4.8,PH+8.7,.16);
 for(const s of[-1,1])box(mira,.95,.12,1.3,roofM,4.8+s*.38,PH+9.68,-.5).rotation.z=-s*.6;

 /* труба */
 box(gog,.6,1.2,.6,dark,-h+3.2,PH+10.9,-3);

 /* эмблема на стене у угла: звёзды, название, женская голова, «кафе» */
 {const t=canvasTex((g,W,Hh)=>{g.clearRect(0,0,W,Hh);const ink='#20343a';g.textAlign='center';g.textBaseline='middle';
   g.fillStyle='#2f5d4c';g.font=`800 ${Hh*.11}px sans-serif`;g.fillText('★ ★ ★',W/2,Hh*.07);
   g.fillStyle=ink;g.font=`800 ${Hh*.11}px "Golos Text",sans-serif`;g.fillText('АФРОДИТА',W/2,Hh*.2,W*.96);
   const el=(x,y,rx,ry,c,a=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(W*x,Hh*y,W*rx,Hh*ry,a,0,7);g.fill()};
   el(.45,.45,.24,.14,'#7fb9cf');el(.34,.53,.12,.13,'#7fb9cf',.4);el(.55,.47,.14,.11,'#dbe9ec');el(.63,.58,.2,.045,'#7fb9cf',.25);el(.42,.62,.1,.07,'#dbe9ec');
   g.fillStyle=ink;g.fillRect(W*.18,Hh*.74,W*.7,Hh*.2);g.fillStyle='#e8e2d2';g.font=`italic 700 ${Hh*.13}px serif`;g.fillText('кафе',W*.53,Hh*.84)},256,416,true,false);
  const p=new THREE.Mesh(new THREE.PlaneGeometry(2.5,4),mat('#ffffff',{map:t,transparent:true,alphaTest:.2,roughness:.6}));p.position.set(-h+2.1,PH+3.9,.14);gog.add(p)}

 /* нижний вход со стороны Гоголя: двери и тёмный козырёк */
 box(gog,2.6,3.1,.1,white,-h+2.4,1.55,.11);box(gog,2.4,2.9,.08,glass,-h+2.4,1.45,.15);
 for(const x of[-.6,0,.6])box(gog,.06,2.9,.06,dark,-h+2.4+x,1.45,.2);
 box(gog,4,.55,.6,dark,-h+2.6,3.5,.3);
}
