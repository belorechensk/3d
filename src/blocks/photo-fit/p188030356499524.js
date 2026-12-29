// Мира у 40 лет ВЛКСМ, западная сторона: дом с пилястрами и дом с зелёной мансардой по снимку Mapillary 188030356499524
// (11.03.2018). Положение и размеры оценены по одному кадру, это не обмер.
import {THREE} from '../../core/loader.js';
import {brickwork,wallMat,mansard,pane,skinBatches} from '../mira-photo-materials.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {drapedPoly,geoFrom,mkB} from '../../core/draping.js';
import {tileTex} from '../../core/surfaces.js';
import {roadMat} from '../../roads/streets.js';
import {foot,tri} from '../../buildings/common.js';

// те же оси, что в mira-photo-1.js: s — вдоль Мира на юго-восток, o — от оси на запад
const W=(s,o)=>[355+.507*s-.862*o,360+.862*s+.507*o];
const Y=(s,o)=>H(...W(s,o));
const B={p:[],n:[],c:[]},col=new THREE.Color();
const pt=(s,y,o)=>{const[x,z]=W(s,o);return[x,y,z]};
const face=(k,a,b,c,d)=>{col.set(k);tri(B,a,b,c,col);if(d)tri(B,a,c,d,col)};
const box=(s0,s1,o0,o1,y0,y1,k)=>{const a=pt(s0,y0,o0),b=pt(s1,y0,o0),c=pt(s1,y0,o1),d=pt(s0,y0,o1),A=pt(s0,y1,o0),Bb=pt(s1,y1,o0),C=pt(s1,y1,o1),D=pt(s0,y1,o1);
 face(k,A,D,C,Bb);face(k,a,A,Bb,b);face(k,b,Bb,C,c);face(k,c,C,D,d);face(k,d,D,A,a)};
const block=(s0,s1,o0,o1,top)=>{const P=[W(s0,o0),W(s1,o0),W(s1,o1),W(s0,o1)];P.top=top;foot.push(P)};
const base=(s0,s1,o0,o1)=>{const h=[Y(s0,o0),Y(s1,o0),Y(s1,o1),Y(s0,o1)];return[Math.max(...h),Math.min(...h)-.4]};

/* ---------- двухэтажный дом с пилястрами, в глубине за мощёной площадкой ---------- */
{const F=25,[g,low]=base(13,26.5,F,34),BR='#645943',LT='#8f7f57',CAP='#57482f',DARK='#2c2a24',GL='#1c2a30';
 const K=y=>y<g?y:g+(y-g)*.93,box1=(a,b,c,d,y0,y1,k)=>box(a-1,b-1,c,d,K(y0),K(y1),k),pt1=(a,y,o)=>pt(a-1,K(y),o);
 box1(14,27.5,F,34,low,g+8.9,BR);box1(14,27.5,F-.08,F,low,g+.55,'#544c40');
 box1(13.9,28.2,F-.55,34.1,g+8.75,g+8.95,'#2f2c27');// тонкая кромка кровли
 for(const[a,b]of[[14,18.5],[23,27.5]]){box1(a,b,F-.14,F,g+4.35,g+4.6,CAP);box1(a,b,F-.1,F,g+8.3,g+8.75,LT);box1(a,b,F,F+.35,g+8.95,g+9.35,BR)}
 // центральная часть выше, со щипцом-аркой
 box1(18.5,23,F-.25,F+1,g,g+10,BR);
 const arc=(s,y,r,ry,o,k,n=12)=>{for(let i=0;i<n;i++){const a=Math.PI*i/n,b=Math.PI*(i+1)/n;face(k,pt1(s,y,o),pt1(s+r*Math.cos(a),y+ry*Math.sin(a),o),pt1(s+r*Math.cos(b),y+ry*Math.sin(b),o))}};
 arc(20.75,g+10,2.25,1,F-.25,BR);arc(20.75,g+8.1,1.85,1.55,F-.29,LT);arc(20.75,g+8.1,1.55,1.3,F-.33,'#5c523e');
 for(let i=0;i<12;i++){const a=Math.PI*i/12,b=Math.PI*(i+1)/12,p=(t,o,d)=>pt1(20.75+(2.25+d)*Math.cos(t),g+10+(1+d)*Math.sin(t),o);face(CAP,p(a,F-.4,0),p(b,F-.4,0),p(b,F-.4,.2),p(a,F-.4,.2));face(CAP,p(a,F-.4,.2),p(b,F-.4,.2),p(b,F+.3,.2),p(a,F+.3,.2))}
 // пилястры с «шубой» из светлого кирпича и тумбами над парапетом
 for(const[s,top]of[[14.35,9.55],[16.5,9.55],[18.5,10.6],[23,10.6],[25,9.55],[27.15,9.55]]){box1(s-.33,s+.33,F-.45,F,g,g+top,LT);
  for(let y=.7;y<top-.5;y+=.62)box1(s-.39,s+.39,F-.5,F,g+y,g+y+.12,'#7d6e4b');
  box1(s-.44,s+.44,F-.56,F+.35,g+top,g+top+.22,CAP);box1(s-.34,s+.34,F-.48,F+.28,g+top+.22,g+top+.55,LT);box1(s-.46,s+.46,F-.58,F+.36,g+top+.55,g+top+.72,CAP)}
 const win=(s,o,w,y0,y1,nx=2,rows=[.68])=>{box1(s-w/2-.14,s+w/2+.14,o-.06,o,g+y0-.14,g+y1+.14,LT);box1(s-w/2,s+w/2,o-.09,o,g+y0,g+y1,GL);
  for(let i=1;i<nx;i++){const a=s-w/2+w*i/nx;box1(a-.035,a+.035,o-.12,o,g+y0,g+y1,'#6f6a58')}for(const r of rows){const y=g+y0+(y1-y0)*r;box1(s-w/2,s+w/2,o-.12,o,y-.035,y+.035,'#6f6a58')}};
 for(const s of[15.42,26.1]){win(s,F,1.05,5.1,7.7);win(s,F,1.05,.7,3.2);box1(s-.75,s+.75,F-.1,F,g+4.6,g+5,'#5d523d')}
 for(const s of[17.5,24]){win(s,F,.6,5.1,7.7,1);win(s,F,.6,.7,3.2,1)}
 win(20.75,F-.25,2.3,5,7.9,3,[.33,.7]);
 win(20.75,F-.25,2.2,.15,3.35,2,[.76]);
 // балкон
 box1(18.1,23.6,F-1.25,F,g+4.3,g+4.55,CAP);box1(18.1,23.6,F-1.25,F-1.16,g+4.55,g+5.5,'#37342b');box1(18.1,23.6,F-1.29,F-1.12,g+5.5,g+5.62,DARK);
 for(let s=18.2;s<=23.55;s+=.38)box1(s,s+.08,F-1.3,F-1.25,g+4.55,g+5.5,DARK);
 for(const s of[18.1,23.52])box1(s,s+.08,F-1.25,F,g+4.55,g+5.6,DARK);
 // две наружные лестницы вдоль фасада, поднимаются к югу; перила со светлыми балясинами
 for(const[s0,s1]of[[20.9,23.8],[15.6,18.5]]){const n=14,d=(s1-s0)/n;for(let i=0;i<n;i++){const y=4.4*(i+1)/n,a=s0+i*d;
   box1(a,a+d,F-1.25,F-.45,g+y-.3,g+y,'#4a4438');box1(a+d*.3,a+d*.7,F-1.3,F-1.22,g+y,g+y+.85,'#aaa795');box1(a,a+d,F-1.33,F-1.2,g+y+.85,g+y+.98,DARK)}}
 block(13,26.5,F-.5,34,g+10)}

/* ---------- кирпичный дом с высокой зелёной мансардой ---------- */
{const S0=32,S1=43,F=25,R=33,[g,low]=base(S0,S1,F,R),WALL='#95604c',GR='#285c4a',GR2='#1f4a3b',UP='#265a47';
 box(S0,S1,F,R,low,g+3.9,WALL);box(S0-.05,S1+.05,F-.05,R+.05,low,g+.55,'#5d5049');
 // контур крыши на трёх уровнях: свес, перелом мансарды, конёк
 const ring=(e,y)=>[pt(S0-e,g+y,F-e),pt(S1+e,g+y,F-e),pt(S1+e,g+y,R+e),pt(S0-e,g+y,R+e)];
 const A=ring(.4,3.75),M=ring(-.75,6.9),m=(F+R)/2,T0=pt(S0+2.6,g+8.9,m),T1=pt(S1-2.6,g+8.9,m);
 for(let i=0;i<4;i++){const j=(i+1)%4;face(GR,A[i],A[j],M[j],M[i])}
 face(UP,M[0],M[1],T1,T0);face(UP,M[2],M[3],T0,T1);face(UP,M[3],M[0],T0);face(UP,M[1],M[2],T1);
 // Горизонтальные швы покрытия теперь в метрической карте, геометрия скатов прежняя.
 // два мансардных окна и три окна первого этажа
 for(const s of[36.2,38.6]){box(s-.5,s+.5,F-.2,F+.9,g+4.15,g+5.85,GR);face(GR2,pt(s-.62,g+5.8,F-.3),pt(s,g+6.3,F-.3),pt(s+.62,g+5.8,F-.3));box(s-.6,s+.6,F-.28,F+.9,g+5.75,g+5.9,GR2);box(s-.3,s+.3,F-.25,F,g+4.35,g+5.65,'#1d2b30')}
 for(const s of[33.6,35.9,38.2]){box(s-.52,s+.52,F-.07,F,g+1.25,g+2.85,'#e4e2da');box(s-.4,s+.4,F-.1,F,g+1.37,g+2.73,'#1e2c34');box(s-.04,s+.04,F-.13,F,g+1.37,g+2.73,'#e4e2da')}
 block(S0,S1,F,R,g+8.9)}

/* ---------- ограда с кирпичными столбами, тёмные ворота, туи, плитка ---------- */
{const o=22,s0=30,s1=56,n=9,d=(s1-s0)/n;
 for(let i=0;i<=n;i++){const s=s0+i*d,y=Y(s,o);box(s-.24,s+.24,o-.24,o+.24,y-.2,y+2.3,'#8e4f3c');box(s-.31,s+.31,o-.31,o+.31,y+2.3,y+2.42,'#a98a78');
  if(i<n){const m=(y+Y(s+d,o))/2;box(s,s+d,o-.04,o+.04,m-.2,m+1.95,'#2a5747');box(s,s+d,o-.1,o+.1,m-.2,m+.5,'#8e4f3c')}}
 block(s0,s1,o-.15,o+.15,Y(s0,o)+2.3);
 const y=Y(29.3,24.9);box(26.5,30,24.85,25,y-.2,y+2.35,'#24282a');block(26.5,30,24.8,25.05,y+2.35);
 box(29.8,30,22,25,y-.2,y+1.9,'#24282a');
 for(const[s,h]of[[24.6,1.3],[26.4,1.6],[28,1.45]]){const y=Y(s,23);for(const[r,a,b]of[[.34,0,.55],[.26,.55,.82],[.14,.82,1]])box(s-r,s+r,23-r,23+r,y+h*a,y+h*b,'#2c4a31')}}
{const Bg=mkB();drapedPoly([W(1,17.8),W(31,17.8),W(31,25),W(1,25)],.13,1.5,2,Bg);const m=new THREE.Mesh(geoFrom(Bg.p,Bg.u),roadMat('#9a6b58',tileTex,1,.95,.6));m.receiveShadow=true;scene.add(m)}

const root=new THREE.Group();root.name='p188030356499524';scene.add(root);
const brickColors=new Set(['#8f7f57','#95604c','#8e4f3c']);
const roofColors=new Set(['#285c4a','#1f4a3b','#265a47']);
const glassColors=new Set(['#1c2a30','#1d2b30','#1e2c34']);
const ms={plain:new THREE.MeshStandardMaterial({roughness:.8}),brick:brickwork('mira188-brickwork','#fff'),
 wall:wallMat('mira188-muted-wall-and-stairs','#fff'),roof:mansard('mira188-green-mansard','#fff'),glass:pane('mira188-window-glass',1,false)};
for(const m of skinBatches(B,k=>brickColors.has(k)?'brick':roofColors.has(k)?'roof':glassColors.has(k)?'glass':['#645943','#57482f','#4a4438','#544c40','#5d5049'].includes(k)?'wall':'plain',ms,'mira188'))root.add(m);
