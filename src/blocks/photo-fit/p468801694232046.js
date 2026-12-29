// Подгонка по снимку Mapillary 468801694232046 (11.03.2018): дома за перекрёстком с 40 лет ВЛКСМ —
// кирпичный с серо-зелёной крышей слева, дом за зелёным забором и край двухэтажного фронтона справа.
// Удаления и размеры оценены по кадру (точность порядка 5–10 м); закрытые забором и деревьями части условны.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {foot,tri} from '../../buildings/common.js';

// те же оси, что в mira-photo-1: s — вдоль Мира на юго-восток, o — плюс к западу
const W=(s,o)=>[355+.507*s-.862*o,360+.862*s+.507*o];
const B={p:[],n:[],c:[]},col=new THREE.Color();
const pt=(s,y,o)=>{const[x,z]=W(s,o);return[x,y,z]};
const face=(a,b,c,k)=>{col.set(k);tri(B,a,b,c,col)};
const quad=(a,b,c,d,k)=>{face(a,b,c,k);face(a,c,d,k)};
const box=(s0,s1,o0,o1,y0,y1,k)=>{const a=pt(s0,y0,o0),b=pt(s1,y0,o0),c=pt(s1,y0,o1),d=pt(s0,y0,o1),A=pt(s0,y1,o0),E=pt(s1,y1,o0),C=pt(s1,y1,o1),D=pt(s0,y1,o1);
 quad(A,D,C,E,k);quad(a,A,E,b,k);quad(b,E,C,c,k);quad(c,C,D,d,k);quad(d,D,A,a,k)};
const block=(s0,s1,o0,o1,top)=>{const P=[W(s0,o0),W(s1,o0),W(s1,o1),W(s0,o1)];P.top=top;foot.push(P)};
const base=(s0,s1,o0,o1)=>{const h=[H(...W(s0,o0)),H(...W(s1,o0)),H(...W(s1,o1)),H(...W(s0,o1))];return[Math.max(...h),Math.min(...h)-.4]};
const WHITE='#d9dbd6',GLASS='#22303a';
// окно на стене s=const (смотрит на север, навстречу камере) и на стене o=const (смотрит на улицу)
const winN=(s,o,y)=>{box(s-.07,s,o-.6,o+.6,y-.75,y+.75,WHITE);box(s-.1,s,o-.47,o+.47,y-.62,y+.62,GLASS);box(s-.12,s,o-.03,o+.03,y-.62,y+.62,WHITE)};
const winO=(s,o,side,y)=>{box(s-.6,s+.6,o,o+side*.07,y-.75,y+.75,WHITE);box(s-.47,s+.47,o,o+side*.1,y-.62,y+.62,GLASS);box(s-.03,s+.03,o,o+side*.12,y-.62,y+.62,WHITE)};

/* красный кирпичный дом слева: длинный скат к перекрёстку, фронтон к Мира */
{const s0=176,s1=186,o0=-36,o1=-25,[g,low]=base(s0,s1,-40,o1),t=g+2.7,r=g+5.8,m=(s0+s1)/2,brick='#a45c46',roof='#5c776d';
 box(s0,s1,o0,o1,low,t,brick);
 for(const[a,b]of[[s0-.45,m],[s1+.45,m]])quad(pt(a,t-.1,o0),pt(a,t-.1,o1+.4),pt(b,r,o1+.4),pt(b,r,o0),roof);
 face(pt(s0,t,o1),pt(s1,t,o1),pt(m,r,o1),brick);
 box(s0-.2,s1+.2,o1,o1+.45,t-.06,t+.12,roof);// козырёк поперёк фронтона
 for(const s of[m-2,m+2])winO(s,o1,1,g+1.6);
 for(const o of[-28,-32])winN(s0,o,g+1.5);
 // дальнее крыло повыше, фронтоном к перекрёстку
 const q0=-40.5,q1=-35,n=(q0+q1)/2,t2=g+3.3,r2=g+6.7;box(s0-.4,s1,q0,q1,low,t2,brick);
 for(const[a,b]of[[q0-.3,n],[q1+.3,n]])quad(pt(s0-.8,t2,a),pt(s0-.8,r2,b),pt(s1+.4,r2,b),pt(s1+.4,t2,a),roof);
 for(const s of[s0-.4,s1])face(pt(s,t2,q0),pt(s,t2,q1),pt(s,r2,n),brick);
 block(s0-.4,s1,q0,o1,r)}

/* зелёный забор вдоль восточной стороны и бирюзовая калитка */
{for(let s=137;s<176;s+=3){const a=Math.min(176,s+3),y=H(...W((s+a)/2,-18));box(s,a,-18.04,-17.96,y-.3,y+1.1,'#2a5142');box(s-.06,s+.06,-18.07,-17.93,y-.3,y+1.2,'#23453a')}
 const y=H(...W(151,-18));box(150.3,151.8,-17.97,-17.9,y,y+1.5,'#5f9fa2');
 block(137,176,-18.1,-17.9,y+1.1)}

/* дом за забором справа: невысокий, с тёмной вальмовой крышей */
{const s0=136,s1=144,o0=21,o1=27.5,[g,low]=base(s0,s1,o0,o1),t=g+2.6,r=g+4.8,m=(o0+o1)/2,e=.4,roof='#46474a',k=2.2;
 box(s0,s1,o0,o1,low,t,'#857d70');
 const a=pt(s0-e,t,o0-e),b=pt(s1+e,t,o0-e),c=pt(s1+e,t,o1+e),d=pt(s0-e,t,o1+e),R=pt(s0+k,r,m),S=pt(s1-k,r,m);
 quad(a,b,S,R,roof);quad(c,d,R,S,roof);face(d,a,R,roof);face(b,c,S,roof);
 for(const s of[s0+2,s1-2])winO(s,o0,-1,g+1.5);
 block(s0,s1,o0,o1,r)}

/* высокий фронтон у правого края кадра */
{const s0=130,s1=136,o0=35,o1=42,[g,low]=base(s0,s1,o0,o1),t=g+6.4,r=g+9,m=(o0+o1)/2,wall='#8d8276',roof='#3f4043';
 box(s0,s1,o0,o1,low,t,wall);
 for(const[a,b]of[[o0-.5,m],[o1+.5,m]])quad(pt(s0-.5,t-.15,a),pt(s0-.5,r,b),pt(s1+.5,r,b),pt(s1+.5,t-.15,a),roof);
 for(const s of[s0,s1])face(pt(s,t,o0),pt(s,t,o1),pt(s,r,m),wall);
 for(const y of[1.7,4.7])for(const o of[m-1.6,m+1.6])winN(s0,o,g+y);
 block(s0,s1,o0,o1,r)}

/* забор с двумя белыми табличками — продолжение участка из mira-photo-1 в обе стороны */
for(const[s0,s1]of[[118.5,123],[130,137]]){const y=(H(...W(s0,20))+H(...W(s1,20)))/2;box(s0,s1,19.96,20.04,y-.3,y+1.7,'#27503e');block(s0,s1,19.9,20.1,y+1.7)}

{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));
 const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;m.name='photo-fit-468801694232046';scene.add(m)}
