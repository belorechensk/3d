// Сквер и первый этаж дома Красная, 84 по фото 29.12.2026 (только образец). Всё в осях дома:
// s — вдоль фасада на запад, d — от стены к Красной. Места и размеры оценены на глаз.
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {bInfo} from '../buildings/common.js';
import {at} from '../data/krasnaya-84-grounds.js';

const P=[],N=[],C=[],col=new THREE.Color(),m4=new THREE.Matrix4(),nm=new THREE.Matrix3(),v=new THREE.Vector3(),n=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(),one=new THREE.Vector3(1,1,1);
const X=new THREE.Vector3(-.877,0,.481),Y=new THREE.Vector3(0,1,0),Z=new THREE.Vector3(-.481,0,-.877),axes=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));
const ground=(s,d)=>H(...at(s,d));
const G=Math.min(...[[0,0],[99,0],[99,-10],[0,-10]].map(p=>ground(...p)));// низ стен дома
const world=(s,y,d)=>{const p=at(s,d);return[p[0],y,p[1]]};
function add(geo,pos,color,rot=[0,0,0],sc=one){const g=geo.index?geo.toNonIndexed():geo,a=g.attributes.position,b=g.attributes.normal;
 q.copy(axes).multiply(new THREE.Quaternion().setFromEuler(e.set(...rot)));m4.compose(v.set(...pos).clone(),q,sc);nm.getNormalMatrix(m4);col.set(color);
 for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(m4);n.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(col.r,col.g,col.b)}}
const unit=new THREE.BoxGeometry(1,1,1),ball=new THREE.SphereGeometry(1,8,6),tube=new THREE.CylinderGeometry(1,1,1,8),V=a=>new THREE.Vector3(...a);
// брус: центр (s,d), низ на высоте h над землёй (или над y0)
const box=(s,d,h,ws,hh,wd,c,ry=0,y0)=>add(unit,world(s,(y0??ground(s,d))+h+hh/2,d),c,[0,ry,0],V([ws,hh,wd]));
// стержень между двумя точками [s,h,d], h над землёй
function rod(a,b,r,c){const A=V(world(a[0],ground(a[0],a[2])+a[1],a[2])),B=V(world(b[0],ground(b[0],b[2])+b[1],b[2])),D=B.clone().sub(A),L=D.length();
 const g=new THREE.BoxGeometry(r*2,L,r*2).toNonIndexed();g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(Y,D.normalize()));
 const p=g.attributes.position,no=g.attributes.normal,M=A.lerp(B,.5);col.set(c);for(let i=0;i<p.count;i++){P.push(p.getX(i)+M.x,p.getY(i)+M.y,p.getZ(i)+M.z);N.push(no.getX(i),no.getY(i),no.getZ(i));C.push(col.r,col.g,col.b)}}
// многоугольник на земле [[s,d],…] (выпуклый)
function flat(Q,h,c){col.set(c);for(let i=1;i<Q.length-1;i++){let T=[Q[0],Q[i],Q[i+1]];const[a,b,c]=T.map(p=>at(...p));// лицом вверх, иначе двусторонний материал темнит
  if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0)T.reverse();for(const[s,d]of T){P.push(...world(s,ground(s,d)+h,d));N.push(0,1,0);C.push(col.r,col.g,col.b)}}}
const strip=(s0,s1,d0,d1,h,c,step=.6)=>{const k=Math.max(1,Math.ceil(Math.abs(d1-d0)/step));for(let i=0;i<k;i++){const a=d0+(d1-d0)*i/k,b=d0+(d1-d0)*(i+1)/k;flat([[s0,a],[s1,a],[s1,b],[s0,b]],h,c)}};

/* ---- первый этаж: жёлтый низ, белые стойки витрин, жёлтый профлист; западный выступ ближе к улице ---- */
const FRONT=[[-6.9,25.2,5.2],[25.2,68,5.15],[68,110,9]];
for(const[s0,s1,d]of FRONT){const L=s1-s0,m=(s0+s1)/2;
 box(m,d+.09,.3,L,.85,.06,'#e9c81c',0,G);box(m,d+.1,-.3,L,.6,.08,'#b7aca0',0,G);box(m,d+.1,1.15,L,.09,.1,'#f2f3ef',0,G);box(m,d+.1,2.45,L,.07,.1,'#f2f3ef',0,G);
 const k=Math.round(L/1.45);for(let i=0;i<=k;i++)box(s0+L*i/k,d+.1,.3,.09,2.6,.09,'#f2f3ef',0,G);
 box(m,d+.14,2.85,L,.78,.12,'#eecb17',0,G);for(let s=s0+.3;s<s1;s+=.6)box(s,d+.21,2.88,.06,.72,.03,'#c9a80e',0,G)}
// двери со ступенями: главная против арки и аптечная с пандусом у восточного конца
for(const[s,d]of[[48.5,5.15],[4,5.2]]){box(s,d+.14,.15,2,2.45,.08,'#f4f5f2',0,G);for(const o of[-.45,.45])box(s+o,d+.19,.95,.72,1.5,.03,'#465660',0,G);
 for(let i=0;i<3;i++)box(s,d+.45+i*.32,-.4,3,.62-i*.15,.34,'#b4ada3',0,G);box(s,d+.77,.02,1.3,.21,.98,'#3f6b45',0,G)}
for(const d of[5.6,6.7]){for(let s=6;s<=13;s+=1.75)rod([s,0,d],[s,1.2-(s-6)*.05,d],.03,'#b9bfc2');rod([6,1.2,d],[13,.85,d],.035,'#b9bfc2')}
box(9.5,6.15,0,7,.12,1.1,'#a9a49b');
// ограждение по краю крыши пятиэтажки
{const b=bInfo.find(b=>Math.hypot(b.x-(-458),b.z-(-368))<8),top=b?b.top:G+15.5;for(let s=0;s<=99;s+=3)box(s,-.25,0,.07,.95,.07,'#dfe1e0',0,top);for(const h of[.5,.92])box(49.5,-.25,h,99,.05,.05,'#dfe1e0',0,top)}
// зелёный двухъярусный пристрой соседней пятиэтажки (торец на Красную)
{const g=Math.min(ground(-47,0),ground(-36,0));box(-41.7,-2.4,-.3,10.6,6,5.2,'#e4e6e0',0,g);for(const[h,hh]of[[.7,2],[3.5,1.7]]){box(-41.7,.22,h,10.6,hh,.06,'#5fa68c',0,g);for(let s=-47;s<=-36.3;s+=1.32)box(s,.27,h,.08,hh,.05,'#eef0ec',0,g)}
 box(-41.7,.24,2.75,10.7,.7,.1,'#2f8a68',0,g);box(-41.7,.28,0,1.5,2.4,.06,'#33424a',0,g)}

/* ---- мощение: дорожка к дверям с красными волнами, боковая к соседнему дому ---- */
strip(46.7,50.3,11.3,28.8,.262,'#8f7d68');
for(let d=11.5;d<28.4;d+=.45){const w=Math.sin(d*.85)*.55,a=46.85,b=47.7+w;flat([[a,d],[b,d],[47.7+Math.sin((d+.45)*.85)*.55,d+.45],[a,d+.45]],.268,'#8e4a40')}
for(let d=11.7,i=0;d<28.4;d+=.62,i++)for(let k=0;k<3;k++)box(48.55+((i*7+k*3)%5)*.32,d+k*.17,.262,.22,.012,.12,'#c3aa78');
for(const s of[46.7,50.3])box(s,20,.2,.12,.07,17.5,'#7d746a');
for(let s=8;s>-22;s-=2)flat([[s,11+(8-s)*.22],[s-2,11+(10-s)*.22],[s-2,13.4+(10-s)*.22],[s,13.4+(8-s)*.22]],.25,'#9a8a76');

/* ---- пергола из бурых дуг ---- */
{const c='#7a4a36',S=48.5,R=1.9,arc=t=>[S-R*Math.cos(t),2.05+.62*Math.sin(t)];
 for(let i=0;i<9;i++){const d=14+i*.75,end=i<3||i>5;if(end||i===4)for(const o of[-R,R])rod([S+o,0,d],[S+o,2.05,d],.035,c);
  for(let k=0;k<10;k++){const a=arc(k*Math.PI/10),b=arc((k+1)*Math.PI/10);rod([a[0],a[1],d],[b[0],b[1],d],.03,c)}}
 for(const t of[0,.8,Math.PI/2,Math.PI-.8,Math.PI]){const a=arc(t);rod([a[0],a[1],14],[a[0],a[1],20],.025,c)}}
// изогнутые белые скамейки: дуга сиденья, две рейки спинки, белые опоры-дуги
function bench(s,d,turn,back=true,c='#f1f1ec'){const c0=Math.cos(turn),s0=Math.sin(turn),p=(x,z)=>[s+x*c0+z*s0,d-x*s0+z*c0],bend=x=>.11*x*x;
 for(let i=0;i<6;i++){const x=-1+(i+.5)/3,a=Math.atan(.22*x),[S,D]=p(x,bend(x));box(S,D,.43,.36,.09,.5,c,turn-a);
  if(back)for(const h of[.66,.9]){const[u,w]=p(x,bend(x)-.3);box(u,w,h,.36,.11,.05,c,turn-a)}}
 for(const x of[-.72,.72]){for(const z of[-.17,.17]){const[S,D]=p(x+z*.5,bend(x)+z);box(S,D,0,.2,.2,.14,c,turn)}const[S,D]=p(x,bend(x));box(S,D,.2,.3,.23,.46,c,turn);
  if(back){const[u,w]=p(x,bend(x)-.34);box(u,w,.4,.06,.62,.06,'#26282a',turn)}}}
// урна из белых реек и фонарные урны в чёрной раме
const urn=(s,d)=>{const y=ground(s,d);add(tube,world(s,y+.08,d),'#e8e8e2',[0,0,0],V([.31,.16,.31]));add(tube,world(s,y+.43,d),'#2b2d2f',[0,0,0],V([.21,.56,.21]));
 for(let i=0;i<10;i++){const a=i*.628;box(s+Math.cos(a)*.245,d+Math.sin(a)*.245,.16,.09,.58,.04,'#f1f1ec',-a+1.571)}add(tube,world(s,y+.76,d),'#f1f1ec',[0,0,0],V([.29,.05,.29]))};
const bin=(s,d)=>{box(s,d,0,.46,.72,.46,'#dcded8');for(const i of[-.23,.23])for(const k of[-.23,.23])box(s+i,d+k,0,.06,.82,.06,'#1f2123');box(s,d,.72,.54,.14,.54,'#1f2123')};
bench(50.05,22.6,-Math.PI/2);bench(46.95,16.8,Math.PI/2);urn(50.45,25.4);
bench(41,7.6,0);bin(43.2,7.6);bin(38.8,7.5);bench(55.5,9.6,0);bin(53.4,9.5);
bench(2,14.6,.22);bench(-9,17,.22);urn(-.4,15.2);bench(18,7.4,0,false,'#9a3b34');bin(20,7.4);bench(-18,22,1.6,false,'#9a3b34');

/* ---- зелёная фигура взрослого, поднимающего ребёнка ---- */
{const s=41.5,d=15.2,y=ground(s,d),g='#4d7f27',B=(x,h,z,a,b,c)=>add(ball,world(s+x,y+h,d+z),g,[0,0,0],V([a,b,c])),
 L=(a,b,r)=>{for(let i=0;i<=7;i++){const t=i/7;B(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,r,r*1.25,r)}};
 for(const k of[-1,1]){L([k*.27,.08,0],[k*.13,.95,0],.12);L([k*.25,1.62,0],[.22+k*.14,1.78,.12],.085);L([.22+k*.14,1.78,.12],[.26+k*.12,2.1,.08],.075)}
 B(0,1.12,0,.25,.34,.19);B(.02,1.48,0,.23,.36,.18);B(-.07,1.98,.05,.21,.2,.21);
 B(.27,2.26,.04,.16,.25,.13);B(.27,2.62,.05,.145,.145,.145);for(const k of[-1,1]){L([.27+k*.07,1.82,.03],[.27+k*.13,2.06,.03],.07);L([.27+k*.12,2.38,.04],[.27+k*.25,2.2,.12],.055)}}

/* ---- клумбы с обрезанными кустами, низкая изгородь за тротуаром ---- */
for(const[s0,s1,d0,d1]of[[11,27,15.5,23],[55,62,16,21]]){strip(s0,s1,d0,d1,.13,'#2e2823');for(const d of[d0,d1])for(let s=s0;s<s1;s+=1)box(s+.5,d,0,1,.19,.14,'#8d8a83');for(const s of[s0,s1])for(let d=d0;d<d1;d+=1)box(s,d+.5,0,.14,.19,1,'#8d8a83');
 for(let s=s0+1;s<s1;s+=1.9)for(let d=d0+1.2;d<d1;d+=2.6){const x=s+Math.sin(s*3+d)*.3;for(let k=0;k<6;k++)rod([x,.1,d],[x+Math.cos(k*1.05+s)*.32,.55+(k%3)*.13,d+Math.sin(k*1.05+s)*.32],.014,'#6a4c3a')}}
for(let s=52;s<68;s+=.55)for(const d of[27,27.6])add(ball,world(s,ground(s,d)+.26,d+Math.sin(s*7+d)*.12),Math.sin(s*5+d*3)>0?'#4a5d33':'#586a3b',[0,s,0],V([.38,.3+Math.sin(s*9)*.06,.36]));

/* ---- ограждения вдоль бордюра идут в roads/railings.js; знаки перехода и рекламные стелы ---- */
function panel(tex,w,h,s,y,d,ry=0){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.6,side:THREE.FrontSide}));
 m.position.set(...world(s,y,d));m.quaternion.copy(axes).multiply(new THREE.Quaternion().setFromAxisAngle(Y,ry));scene.add(m)}
const walk=canvasTex((g,w,h)=>{g.fillStyle='#c8ee2a';g.fillRect(0,0,w,h);g.fillStyle='#1546a8';g.fillRect(w*.12,h*.12,w*.76,h*.76);g.fillStyle='#fff';g.beginPath();g.moveTo(w*.5,h*.19);g.lineTo(w*.83,h*.79);g.lineTo(w*.17,h*.79);g.fill();
 g.strokeStyle=g.fillStyle='#111';g.lineWidth=w*.045;g.beginPath();g.arc(w*.53,h*.37,w*.033,0,7);g.fill();g.beginPath();for(const[a,b,c,d]of[[.52,.44,.48,.57],[.48,.57,.4,.71],[.48,.57,.57,.62],[.57,.62,.58,.71],[.51,.47,.42,.55],[.51,.47,.6,.54]]){g.moveTo(w*a,h*b);g.lineTo(w*c,h*d)}g.stroke();
 for(let i=0;i<4;i++)g.fillRect(w*(.29+i*.12),h*.73,w*.07,h*.035)},128,128,true,false);
for(const[s,d]of[[53.6,31.6],[47.4,44]]){box(s,d,0,.09,3,.09,'#8d9296');for(const k of[0,Math.PI])panel(walk,.9,.9,s,ground(s,d)+2.75,d+(k?-.055:.055),k)}
const ad=(bg,head,sub)=>canvasTex((g,w,h)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.textAlign='center';g.fillStyle='#fff';g.font=`800 ${w*.34}px "Golos Text",sans-serif`;g.fillText(head,w/2,h*.3);g.font=`700 ${w*.11}px "Golos Text",sans-serif`;g.fillText(sub,w/2,h*.4);g.fillRect(w*.14,h*.5,w*.72,h*.36);g.fillStyle=bg;for(let i=0;i<4;i++)g.fillRect(w*.22,h*(.56+i*.075),w*(.56-i%2*.16),h*.025)},256,640,true,false);
for(const[s,d,w,h,t]of[[51.5,24.8,1.35,3.4,ad('#1f8a45','МРТ','открытого типа')],[31,25,1.2,2.6,ad('#b9283a','КАФЕ','вкусно')],[108,26,1.25,2.8,ad('#2d7f72','МЕД','центр')]]){
 box(s,d,0,w+.16,h+.3,.2,'#272b30');for(const k of[0,Math.PI])panel(t,w,h,s,ground(s,d)+h/2+.16,d+(k?-.11:.11),k)}
{const t=canvasTex((g,w,h)=>{g.fillStyle='#f4f5f1';g.fillRect(0,0,w,h);g.fillStyle='#12703c';g.font=`800 ${h*.7}px "Golos Text",sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText('АПТЕКА',w/2,h*.54)},512,96,true,false);panel(t,4,.75,4,G+3.3,5.45)}

// голубые ели и берёза перед аптечным крылом и за фигурой
for(const[k,s,d,h]of[['spruce',12,9,13],['spruce',21,9.6,12],['spruce',33.5,9,13.5],['birch',16,11.6,11]]){const p=at(s,d);(globalThis.floraSpots??=[]).push([k,p[0],p[1],h])}

{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75,side:THREE.DoubleSide}));m.name='krasnaya-84-square';m.castShadow=m.receiveShadow=true;scene.add(m)}
