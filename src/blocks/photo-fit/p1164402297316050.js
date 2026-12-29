// Дома по снимку Mapillary 1164402297316050 (11.03.2018): двухэтажный дом с зелёной вальмовой крышей
// перед 40 лет ВЛКСМ и два дома за перекрёстком по восточной стороне. Размеры оценены по кадру, не обмер.
import {THREE} from '../../core/loader.js';
import {wallMat,brickwork,pane,skinBatches} from '../mira-photo-materials.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {foot,tri} from '../../buildings/common.js';

// те же оси, что в mira-photo-1.js: s — вдоль Мира на юго-восток, o — плюс к западу
const W=(s,o)=>[355+.507*s-.862*o,360+.862*s+.507*o];
const B={p:[],n:[],c:[]},col=new THREE.Color();
const pt=(s,y,o)=>{const[x,z]=W(s,o);return[x,y,z]};
const face=(k,a,b,c,d)=>{col.set(k);tri(B,a,b,c,col);if(d)tri(B,a,c,d,col)};
const box=(s0,s1,o0,o1,y0,y1,k)=>{const a=pt(s0,y0,o0),b=pt(s1,y0,o0),c=pt(s1,y0,o1),d=pt(s0,y0,o1),A=pt(s0,y1,o0),E=pt(s1,y1,o0),C=pt(s1,y1,o1),D=pt(s0,y1,o1);
 face(k,A,D,C,E);face(k,a,A,E,b);face(k,b,E,C,c);face(k,c,C,D,d);face(k,d,D,A,a)};
// дом с вальмовой крышей, конёк вдоль улицы
function house(s0,s1,o0,o1,h,rh,wall,roof){const hs=[H(...W(s0,o0)),H(...W(s1,o0)),H(...W(s1,o1)),H(...W(s0,o1))],g=Math.max(...hs),t=g+h,r=t+rh,m=(o0+o1)/2,e=.45,k=Math.min((o1-o0)/2,(s1-s0)/2-.8);
 box(s0,s1,o0,o1,Math.min(...hs)-.4,t,wall);box(s0-.06,s1+.06,o0-.06,o1+.06,Math.min(...hs)-.4,g+.5,'#6b625a');
 const a=pt(s0-e,t,o0-e),b=pt(s1+e,t,o0-e),c=pt(s1+e,t,o1+e),d=pt(s0-e,t,o1+e),R=pt(s0+k,r,m),S=pt(s1-k,r,m);
 face(roof,a,b,S,R);face(roof,c,d,R,S);face(roof,d,a,R);face(roof,b,c,S);
 const P=[W(s0,o0),W(s1,o0),W(s1,o1),W(s0,o1)];P.top=r;foot.push(P);return g}
// окна: winN — на северной торцевой стене s, winO — на стене o (side — наружу)
const WHITE='#d8d6cf',GLASS='#1d2a33';
const winN=(s,o,y)=>{box(s-.07,s,o-.6,o+.6,y-.75,y+.75,WHITE);box(s-.1,s,o-.47,o+.47,y-.62,y+.62,GLASS);box(s-.12,s,o-.035,o+.035,y-.62,y+.62,WHITE)};
const winO=(s,o,side,y)=>{box(s-.6,s+.6,o,o+side*.07,y-.75,y+.75,WHITE);box(s-.47,s+.47,o,o+side*.1,y-.62,y+.62,GLASS);box(s-.035,s+.035,o,o+side*.12,y-.62,y+.62,WHITE)};

/* дом с зелёной крышей за деревьями углового сквера */
{const g=house(85,94,25.6,33,6,4,'#a9a294','#2e6a52');
 for(const y of[1.8,4.5]){for(const s of[86.7,89.5,92.3])winO(s,25.6,-1,g+y);for(const o of[27.7,30.9])winN(85,o,g+y)}
 box(91.5,92.2,30,30.7,g+7,g+10.6,'#8a5040')}

/* восточная сторона за перекрёстком: низкий дом с тёмной крышей и двухэтажный светлый с трубами */
{const g=house(136,146,-34,-27,2.4,2,'#8f6656','#4a4b4d');for(const s of[138.5,141,143.5])winO(s,-27,1,g+1.4)}
{const g=house(152,162,-44,-36,6,2.6,'#c4c2b8','#5f7568');for(const y of[1.7,4.4])for(const s of[154.5,157,159.5])winO(s,-36,1,g+y);
 for(const s of[155,159])box(s-.3,s+.3,-40.4,-39.8,g+7,g+9.4,'#8a5040')}

const root=new THREE.Group();root.name='photo-fit-1164402297316050';scene.add(root);
const ms={plain:new THREE.MeshStandardMaterial({roughness:.82}),wall:wallMat('mira116-light-wall','#fff'),roof:wallMat('mira116-muted-green-roof','#fff'),brick:brickwork('mira116-chimney','#fff'),glass:pane('mira116-previous-windows',2,false)};
const near=ps=>((ps[0]-355)*.507+(ps[2]-360)*.862)<120;
for(const m of skinBatches(B,(k,ps)=>!near(ps)?'plain':k==='#a9a294'?'wall':k==='#2e6a52'?'roof':k==='#8a5040'?'brick':k==='#1d2a33'?'glass':'plain',ms,'mira116'))root.add(m);
