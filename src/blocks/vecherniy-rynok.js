// Вечерний рынок на 40 лет ВЛКСМ (DB №472): фасады павильонов по фото Wikimapia 3701178/3701179
// (osadvol, CC BY-SA 3.0). Жёлтые павильоны, пивной, кремовый сайдинг и белые секции с синими пилонами,
// кирпичный цоколь, серый профлистовый парапет с белыми арками, вывески. Размеры и порядок на глаз.
import {THREE} from '../core/loader.js';
import {scene} from '../core/scene.js';
import {H} from '../core/height.js';

const g=Math.max(...[[110.2,635.3],[208.8,564.9],[212.1,567.1],[194.1,593.4],[118.4,646.8],[111.3,648.7],[105.9,641.2]].map(p=>H(...p)));
const P=[],C=[],col=new THREE.Color();
// три участка уличного фасада, s — от северо-восточного конца, d — наружу к улице
const seg=a=>(s,y,d)=>[a[0]-.816*s+.578*d,g+y,a[1]+.578*s+.816*d];
const A=seg([212.1,569.6]),B=seg([194.1,593.4]),D=seg([159.2,617.7]),LA=28.5,LB=28.6,LD=50.1;
const tri=(a,b,c,k)=>{col.set(k);for(const p of[a,b,c]){P.push(...p);C.push(col.r,col.g,col.b)}};
const quad=(a,b,c,d,k)=>{tri(a,b,c,k);tri(a,c,d,k)};
// прямоугольный брусок; s растёт влево для зрителя с улицы
function box(F,s0,s1,y0,y1,d0,d1,k){
 const v=(s,y,d)=>F(s,y,d);
 quad(v(s1,y0,d1),v(s0,y0,d1),v(s0,y1,d1),v(s1,y1,d1),k);
 quad(v(s0,y0,d1),v(s0,y0,d0),v(s0,y1,d0),v(s0,y1,d1),k);
 quad(v(s1,y0,d0),v(s1,y0,d1),v(s1,y1,d1),v(s1,y1,d0),k);
 quad(v(s1,y1,d1),v(s0,y1,d1),v(s0,y1,d0),v(s1,y1,d0),k);
 quad(v(s1,y0,d0),v(s0,y0,d0),v(s0,y0,d1),v(s1,y0,d1),k);
}
// профлист или сайдинг: полосы двух оттенков
const ribs=(F,s0,s1,y0,y1,d,a,b,step=.36)=>{const n=Math.max(1,Math.round((s1-s0)/step));for(let i=0;i<n;i++)box(F,s0+(s1-s0)*i/n,s0+(s1-s0)*(i+1)/n,y0,y1,0,d+(i%2?0:.02),i%2?a:b)};
const boards=(F,s0,s1,y0,y1,d,a,b,step=.24)=>{const n=Math.round((y1-y0)/step);for(let i=0;i<n;i++)box(F,s0,s1,y0+(y1-y0)*i/n,y0+(y1-y0)*(i+1)/n,0,d+(i%2?0:.02),i%2?a:b)};
const pilaster=(F,s)=>box(F,s-.14,s+.14,0,3,0,.24,'#24489c');
const door=(F,s,w,k='#e6e8e6',open=false)=>{box(F,s-w/2-.07,s+w/2+.07,0,2.27,0,.12,'#8d9396');box(F,s-w/2,s+w/2,.05,2.2,0,.15,open?'#1c2024':k);if(!open)box(F,s-.012,s+.012,.05,2.2,0,.165,'#8d9396')};
const win=(F,s,w,y0=.9,y1=2.25)=>{box(F,s-w/2-.08,s+w/2+.08,y0-.08,y1+.08,0,.12,'#e9ebe8');box(F,s-w/2,s+w/2,y0,y1,0,.14,'#34424c');box(F,s-.03,s+.03,y0,y1,0,.16,'#e9ebe8')};

// вывески: один общий атлас
const SIGNS={
 repair:[0,0,256,256,c=>{c.fillStyle='#e8c21c';c.fillRect(0,0,256,256);text(c,['РЕМОНТ','ПОШИВ','ОДЕЖДЫ'],128,60,62,'#c32a1c',240)}],
 beer:[256,0,768,256,c=>{const q=c.createLinearGradient(256,0,1024,0);q.addColorStop(0,'#6b4a2a');q.addColorStop(.5,'#8a6126');q.addColorStop(1,'#221b14');c.fillStyle=q;c.fillRect(256,0,768,256);
   for(const[x,h]of[[370,150],[470,190]]){c.fillStyle='#d99a1f';c.fillRect(x,236-h,70,h);c.fillStyle='#f4efdc';c.fillRect(x-4,222-h,78,34)}
   text(c,['ВКУСНОЕ','ХОЛОДНОЕ'],800,88,74,'#f1e23a',430)}],
 todas:[0,256,512,256,c=>{c.fillStyle='#d8772e';c.fillRect(0,256,512,256);c.fillStyle='#f3e7c8';c.fillRect(14,270,484,228);text(c,['TODAS'],256,318,88,'#b92a22',450);
   for(let i=0;i<7;i++){c.fillStyle=['#8c3b24','#c98a2e','#5d7a2c','#b4442e'][i%4];c.beginPath();c.arc(60+i*65,430+(i%2)*18,38,0,7);c.fill()}}],
 todas2:[512,256,512,256,c=>{c.fillStyle='#7c9a3c';c.fillRect(512,256,512,256);text(c,['TODAS'],768,318,88,'#c8251d',450);
   c.fillStyle='#efe6c6';c.fillRect(540,378,456,110);for(let i=0;i<6;i++){c.fillStyle=i%2?'#c7532b':'#d9a12f';c.fillRect(556+i*74,392,58,82)}}],
 zhar:[0,512,256,128,c=>{c.fillStyle='#1d6f62';c.beginPath();c.ellipse(128,640,126,126,0,Math.PI,0);c.fill();c.strokeStyle='#e9e6d8';c.lineWidth=4;for(let i=1;i<8;i++){const a=Math.PI+i*Math.PI/8;c.beginPath();c.moveTo(128,640);c.lineTo(128+Math.cos(a)*120,640+Math.sin(a)*120);c.stroke()}
   c.fillStyle='#f4f1e4';c.fillRect(14,592,228,42);text(c,['Жар птица'],128,614,38,'#8a2418',215)}],
 live:[256,512,256,128,c=>{c.fillStyle='#8c2420';c.beginPath();c.ellipse(384,576,124,62,0,0,7);c.fill();c.fillStyle='#f0e6cc';c.fillRect(268,556,232,42);text(c,['Живое ПИВО'],384,578,36,'#7a1a16',220)}],
 sofia:[512,512,256,64,c=>{c.fillStyle='#a5251f';c.fillRect(512,512,256,64);text(c,['SOFIA'],640,546,50,'#f6ecd8',236)}],
 bistro:[768,512,256,64,c=>{c.fillStyle='#f0cf2a';c.fillRect(768,512,256,64);text(c,['БИСТРО'],896,546,48,'#20242a',236)}],
 grill:[512,576,512,64,c=>{c.fillStyle='#e9e4da';c.fillRect(512,576,512,64);text(c,['барбекю-гриль'],768,610,52,'#a8231c',490)}],
 meat:[0,640,256,64,c=>{c.fillStyle='#2b5ea8';c.fillRect(0,640,256,64);text(c,['МЯСО'],128,674,52,'#fff',236)}],
 melody:[256,640,256,64,c=>{c.fillStyle='#ece9e2';c.fillRect(256,640,256,64);text(c,['МЕЛОДИЯ'],384,674,46,'#9c2130',236)}],
 rial:[512,640,512,128,c=>{c.fillStyle='#6d2f1c';c.fillRect(512,640,512,128);text(c,['РИАЛЬ'],768,708,96,'#f2c25a',470)}],
 poster:[0,768,256,256,c=>{c.fillStyle='#e8eef0';c.fillRect(0,768,256,256);c.fillStyle='#b5332a';c.fillRect(16,784,224,44);for(let i=0;i<9;i++){c.fillStyle=['#2f6fb5','#c44a2c','#d9a12f'][i%3];c.fillRect(24+(i%3)*76,848+((i/3)|0)*56,60,42)}}],
 info:[256,768,128,256,c=>{c.fillStyle='#23262a';c.fillRect(256,768,128,256);text(c,['режим','работы','с 11.00','до 22.00'],320,800,26,'#e9e9e4',116)}]
};
function text(c,lines,x,y,size,color,max){c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px Arial';lines.forEach((t,i)=>c.fillText(t,x,y+i*size*1.05,max))}
const SP=[],SU=[];
function sign(F,name,s0,s1,y0,y1,d){
 const[x,y,w,h]=SIGNS[name],u0=x/1024,u1=(x+w)/1024,v0=1-(y+h)/1024,v1=1-y/1024;
 const a=F(s1,y0,d),b=F(s0,y0,d),c=F(s0,y1,d),e=F(s1,y1,d);
 SP.push(...a,...b,...c,...a,...c,...e);SU.push(u0,v0,u1,v0,u1,v1,u0,v0,u1,v1,u0,v1);
}

// 1. Жёлтые металлические павильоны под синим козырьком
box(A,0,13.4,0,3,0,.13,'#e9bd12');
for(let s=1.2;s<13;s+=1.55)box(A,s-.025,s+.025,.05,2.45,0,.16,'#b8900c');
box(A,0,13.4,2.45,2.52,0,.17,'#8c7012');
for(let s=.9;s<13;s+=2.1)box(A,s-.8,s+.8,2.58,2.95,0,.15,'#2b2a22');
sign(A,'repair',8.6,10.6,.55,2.3,.18);
// 2. Пивной павильон под белым козырьком
box(A,13.4,22.4,0,3,0,.13,'#7a5a34');
sign(A,'info',13.7,14.9,.35,2.6,.17);
sign(A,'beer',15.2,22,.35,2.6,.17);
// 3. Кремовый сайдинг с синими пилонами и вывесками
boards(A,22.4,LA,0,3,.12,'#e7d9ae','#d8c896');boards(B,0,LB,0,3,.12,'#e7d9ae','#d8c896');
pilaster(A,22.4);pilaster(A,LA-.15);for(const s of[.15,6,11.6,17.2,23,LB-.15])pilaster(B,s);
door(A,25.4,1.1);sign(A,'poster',23.1,24.4,.7,2.3,.17);
door(B,3,1.2,'#e6e8e6',true);sign(B,'poster',3.9,5.6,.6,2.4,.17);
win(B,8.8,3.4);sign(B,'poster',7.3,8.6,.5,1.9,.18);
door(B,14.4,1.3);sign(B,'poster',12.2,13.4,.6,2.5,.17);
win(B,20.2,2.4);door(B,18.4,.9,'#6d5a46');
door(B,25.6,1.1);win(B,27.4,1.2);
sign(B,'rial',1.2,6.4,2.45,3.55,.62);sign(B,'zhar',1.9,5.6,3.55,5.1,.64);
sign(B,'live',.2,2.9,4.15,5.45,.7);sign(B,'sofia',.5,3.2,5.5,6.15,.7);
box(B,1.5,1.6,2.9,6,.2,.32,'#4a4d50');
sign(B,'melody',19,22.6,2.6,3.45,.62);sign(B,'bistro',9.5,11.8,2.55,3.1,.62);
// боковая стенка уступа, видная с северо-востока
{const a=[188.8,586.1],b=[194.1,593.4],n=[.81,-.59],F=(t,y,d)=>[a[0]+(b[0]-a[0])*t+n[0]*d,g+y,a[1]+(b[1]-a[1])*t+n[1]*d];
 for(let i=0;i<12;i++)quad(F(0,i*.25,.06),F(1,i*.25,.06),F(1,i*.25+.25,.06),F(0,i*.25+.25,.06),i%2?'#fff3c9':'#f1e2b0')}
// 4. Второй ракурс Вечернего рынка 3701179. Белые секции: синие пилоны, тёмно-синие короба над дверями
ribs(D,0,26,0,3,.11,'#e8eae6','#dcdfdc');
for(let s=.15,i=0;s<26;s+=5.15,i++){pilaster(D,s);
 box(D,s+.9,s+4.2,2.4,2.88,0,.5,'#1c2f63');box(D,s+1.1,s+4,2.05,2.4,0,.14,'#6f7270');
 door(D,s+(i%2?3.2:1.8),i===2?1.8:.95,'#e6e8e6',i===2)}
pilaster(D,26);
// 5. Павильоны на кирпичном цоколе с рекламой
box(D,26,LD,0,3,0,.11,'#d7d2c6');
box(D,26,LD,0,.85,0,.2,'#a64a2c');for(let y=.2;y<.85;y+=.21)box(D,26,LD,y,y+.025,0,.21,'#c8b9a6');
sign(D,'todas',27,32.6,.9,2.75,.23);
door(D,34.6,1.3);win(D,36.4,1.2);
sign(D,'todas2',37.8,43.4,.9,2.75,.23);
win(D,45.2,2.2);door(D,47.8,1);
for(const s of[26.3,33.4,37.4,44,LD-.2])box(D,s-.1,s+.1,0,3,0,.24,'#7d3a26');
sign(D,'bistro',26.6,29,2.95,3.6,.62);sign(D,'grill',41,48,3.5,4.4,.6);sign(D,'meat',48,49.9,2.55,3.05,.3);

// 6. Карниз и серый профлистовый парапет
for(const[F,s0,s1]of[[A,22.4,LA],[B,0,LB],[D,0,LD]]){
 box(F,s0,s1,3,3.18,0,.55,'#c9c6ba');
 ribs(F,s0,s1,3.18,4.12,.36,'#7f8589','#6b7175',.3);
 box(F,s0,s1,4.12,4.18,0,.42,'#b4b8ba');
}
// белые арки с синими эмблемами над парапетом
function arch(F,s,y=4.18){
 const N=8,pt=(r,i,d=.46)=>F(s+Math.cos(i/N*Math.PI)*r,y+.38+Math.sin(i/N*Math.PI)*r,d);
 for(const q of[-1,1])box(F,s+q*.62-.17,s+q*.62+.17,y-.9,y+.38,.1,.46,'#e6e5df');
 for(let i=0;i<N;i++){quad(pt(.79,i),pt(.79,i+1),pt(.45,i+1),pt(.45,i),'#e6e5df');quad(pt(.79,i+1),pt(.79,i),pt(.79,i,.1),pt(.79,i+1,.1),'#cfcec8')}
 for(let i=0;i<N*2;i++)tri(F(s,y+.34,.47),pt(.34,i,.47),pt(.34,i+1,.47),'#2d5da6');
 box(F,s-.07,s+.07,y+.18,y+.52,.47,.49,'#e9ece9');
}
arch(A,24);for(const s of[9,16.5,25])arch(B,s);for(const s of[3,10.5,18,25.5,33,40.5,48])arch(D,s);
// синий знак «Остановка запрещена» и опора воздушной линии у юго-западного конца
{const F=seg([168.6,611]),r=.42,y=3.1,N=16,pt=(i,q)=>F(Math.cos(i/N*6.2832)*q,y+Math.sin(i/N*6.2832)*q,4.62);
 box(F,-.04,.04,0,y,4.5,4.58,'#8d9294');
 for(let i=0;i<N;i++){tri(F(0,y,4.62),pt(i,r),pt(i+1,r),'#2456b0');quad(pt(i,r),pt(i+1,r),pt(i+1,r-.08),pt(i,r-.08),'#c62b22')}
 for(const q of[-1,1])quad(F(-.27,y-.27*q,4.63),F(-.21,y-.33*q,4.63),F(.27,y+.27*q,4.63),F(.21,y+.33*q,4.63),'#c62b22');
 const M=seg([118.5,649.5]);
 box(M,-.2,.2,0,9,2.6,3,'#77797a');box(M,-.14,.14,9,17,2.66,2.94,'#77797a');
 for(const[h,w]of[[12.6,1.7],[14.6,2.3],[16.6,1.4]])box(M,-w,w,h,h+.12,2.74,2.86,'#6b6e70')}

const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.computeVertexNormals();
const me=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.86,side:THREE.DoubleSide}));me.name='vecherniy-rynok';me.castShadow=me.receiveShadow=true;scene.add(me);
if(typeof document!=='undefined'){
 const cv=document.createElement('canvas');cv.width=cv.height=1024;const c=cv.getContext('2d');for(const s of Object.values(SIGNS)){c.save();c.beginPath();c.rect(s[0],s[1],s[2],s[3]);c.clip();s[4](c);c.restore()}
 const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(SP,3));sg.setAttribute('uv',new THREE.Float32BufferAttribute(SU,2));sg.computeVertexNormals();
 const m=new THREE.Mesh(sg,new THREE.MeshStandardMaterial({map,roughness:.75,alphaTest:.5,side:THREE.DoubleSide,transparent:false}));m.name='vecherniy-rynok-signs';m.receiveShadow=true;scene.add(m);
}
