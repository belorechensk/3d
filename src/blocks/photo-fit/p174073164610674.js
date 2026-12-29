// Дома по снимку Mapillary 174073164610674 (11.03.2018): длинное низкое здание за западной остановкой
// и дом с серой крышей по восточной стороне. Видны издали и частично, размеры приближённые.
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {foot,tri} from '../../buildings/common.js';

// те же оси, что в mira-photo-1.js
const W=(s,o)=>[355+.507*s-.862*o,360+.862*s+.507*o];
const B={p:[],n:[],c:[]},col=new THREE.Color();
const pt=(s,y,o)=>{const[x,z]=W(s,o);return[x,y,z]};
const face=(k,a,b,c,d)=>{col.set(k);tri(B,a,b,c,col);if(d)tri(B,a,c,d,col)};
const box=(s0,s1,o0,o1,y0,y1,k)=>{const a=pt(s0,y0,o0),b=pt(s1,y0,o0),c=pt(s1,y0,o1),d=pt(s0,y0,o1),A=pt(s0,y1,o0),E=pt(s1,y1,o0),C=pt(s1,y1,o1),D=pt(s0,y1,o1);
 face(k,A,D,C,E);face(k,a,A,E,b);face(k,b,E,C,c);face(k,c,C,D,d);face(k,d,D,A,a)};
// дом с двускатной крышей, конёк вдоль улицы; окна на стене face (o0 или o1)
function house(s0,s1,o0,o1,h,rh,wall,roof,front,side,step){const hs=[H(...W(s0,o0)),H(...W(s1,o0)),H(...W(s1,o1)),H(...W(s0,o1))],g=Math.max(...hs),t=g+h,r=t+rh,m=(o0+o1)/2,e=.45;
 box(s0,s1,o0,o1,Math.min(...hs)-.4,t,wall);
 for(const o of[o0-e,o1+e])face(roof,pt(s0-e,t,o),pt(s1+e,t,o),pt(s1+e,r,m),pt(s0-e,r,m));
 for(const s of[s0,s1])face(wall,pt(s,t,o0),pt(s,t,o1),pt(s,r,m));
 for(let s=s0+step/2;s<s1;s+=step){box(s-.65,s+.65,front,front+side*.07,g+.95,g+2.65,'#d8d6cf');box(s-.52,s+.52,front,front+side*.1,g+1.08,g+2.52,'#1d2a33')}
 const P=[W(s0,o0),W(s1,o0),W(s1,o1),W(s0,o1)];P.top=r;foot.push(P)}

house(165,192,21,30,3.2,2.2,'#a8a493','#85835f',21,-1,2.6);
house(202,224,-36,-28,3,2.4,'#96604c','#66696b',-28,1,3.6);

const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(B.c,3));
const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.82,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;m.name='photo-fit-174073164610674';scene.add(m);
