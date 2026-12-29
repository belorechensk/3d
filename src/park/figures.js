// Фигуры горпарка: лошади, карета
import {THREE} from '../core/loader.js';
import {lerp} from '../core/geo.js';
import {GM,M} from '../landmarks/common.js';

 
// склейка мелких деталей модели в один меш на материал (меньше вызовов отрисовки)
function bake(g){g.updateMatrixWorld(true);const by=new Map();g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;const ge=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();ge.applyMatrix4(o.matrixWorld);let B=by.get(o.material);if(!B)by.set(o.material,B={p:[],n:[],u:[]});for(const[k,a]of[['p','position'],['n','normal'],['u','uv']]){const src=ge.attributes[a].array;for(let i=0;i<src.length;i++)B[k].push(src[i])}});
 const out=new THREE.Group();by.forEach((B,m)=>{const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(B.p,3));ge.setAttribute('normal',new THREE.Float32BufferAttribute(B.n,3));ge.setAttribute('uv',new THREE.Float32BufferAttribute(B.u,2));out.add(new THREE.Mesh(ge,m))});return out}
// сужающийся «сустав» между двумя точками (кони, статуя)
function limb(g,a,b,r1,r2,mat,seg=8){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),L=d.length();const m=new THREE.Mesh(new THREE.CylinderGeometry(r2,r1,L,seg),mat);m.position.copy(A).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());g.add(m);
 for(const[p,r]of[[a,r1],[b,r2]]){const j=new THREE.Mesh(new THREE.SphereGeometry(r,seg,6),mat);j.position.set(...p);g.add(j)}return m}
function blob(g,p,r,sc,mat,rx=0){const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),mat);m.position.set(...p);m.scale.set(...sc);m.rotation.x=rx;g.add(m);return m}
// конь-скульптура: смотрит в +z, холка ≈1,5 м; topi — один материал (топиарий), graze — голова у земли
function horse(topi,graze){const g=new THREE.Group();const red=topi||M('#b41a1c',{roughness:.22,metalness:.25}),wh=topi||M('#efebe4',{roughness:.4}),bk=topi||M('#1c1515',{roughness:.5});
 blob(g,[0,1.22,.02],.36,[.9,1,1.85],red);blob(g,[0,1.27,.47],.36,[.92,1.08,1],red);blob(g,[0,1.3,-.48],.38,[.95,1.05,1.05],red);
 const h=new THREE.Group();h.position.set(0,1.33,.58);if(graze)h.rotation.x=1.5;g.add(h);const Q=(y,z,x=0)=>[x,y-1.33,z-.58];
 limb(h,Q(1.33,.58),Q(1.93,.93),.24,.12,red,10);limb(h,Q(1.96,.93),Q(1.72,1.27),.13,.065,red,10);blob(h,Q(1.93,.95),.135,[1,1,1.15],red);blob(h,Q(1.72,1.27),.07,[1,1,1.2],red);blob(h,Q(1.71,1.3),.045,[1,.8,1],wh);
 limb(h,Q(2.075,1.02),Q(1.83,1.245),.028,.028,wh,6);
 for(const x of[-.08,.08]){const e=new THREE.Mesh(new THREE.ConeGeometry(.04,.16,6),red);e.position.set(...Q(2.11,.89,x));e.rotation.z=-x*1.5;h.add(e);blob(h,Q(1.97,1.02,x*1.45),.022,[1,1,1],bk)}
 for(let i=0;i<9;i++){const t=i/8;blob(h,Q(lerp(2.05,1.56,t),lerp(.82,.36,t),.035),.085,[.55,1.25,.9],bk,.7)}
 g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0,1.45,-.8],[0,1.45,-1.02],[0,1.05,-1.12],[0,.62,-1.06]].map(v=>new THREE.Vector3(...v))),16,.085,8),bk));blob(g,[0,.66,-1.06],.1,[1,2,1],bk);
 for(const x of[-.2,.2]){const f=x>0?.07:0;// передние ноги
  limb(g,[x,1.15,.52],[x,.68,.55+f],.13,.065,red);limb(g,[x,.68,.55+f],[x,.34,.54+f],.06,.048,red);limb(g,[x,.34,.54+f],[x,.11,.56+f],.052,.05,wh);limb(g,[x,.11,.56+f],[x,0,.58+f],.06,.078,bk);
  // задние ноги с скакательным суставом
  limb(g,[x,1.2,-.52],[x,.75,-.42-f],.17,.085,red);limb(g,[x,.75,-.42-f],[x,.48,-.68-f],.08,.055,red);limb(g,[x,.48,-.68-f],[x,.3,-.65-f],.052,.048,red);limb(g,[x,.3,-.65-f],[x,.1,-.62-f],.05,.048,wh);limb(g,[x,.1,-.62-f],[x,0,-.6-f],.06,.078,bk)}
 return bake(g)}
 
function coach(){const g=new THREE.Group();const bk=M('#17151a',{roughness:.35,metalness:.35}),red=M('#b01c20',{roughness:.35,metalness:.25}),gl=M('#28323c',{roughness:.1,metalness:.6}),seatM=M('#5a1416',{roughness:.8}),silver=M('#d8d0c0',{metalness:.8,roughness:.25}),lamp=GM('#f3e3b0',0xffd27a,3);
 const box=(w,h,d,x,y,z,mat,rx=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.rotation.x=rx;g.add(m);return m};
 // борта кузова: (z, y)
 const body=[[-1.2,2.22],[-1.27,1.6],[-1.02,1.06],[-.55,.72],[.05,.7],[.42,.98],[.52,1.5],[.5,2.22]];
 const win=[[-1.12,-.74],[-.62,-.1],[.02,.4]].map(([a,b])=>[[a,1.64],[b,1.64],[b,2.1],[a,2.1]]);
 const v2=P=>P.map(p=>new THREE.Vector2(p[0],p[1]));
 for(const x of[-.66,.66]){const sh=new THREE.Shape(v2(body));win.forEach(w=>sh.holes.push(new THREE.Path(v2(w))));const ge=new THREE.ExtrudeGeometry(sh,{depth:.09,bevelEnabled:false});ge.rotateY(-Math.PI/2);const m=new THREE.Mesh(ge,red);m.position.x=x+.045;g.add(m);
  for(let row=0;row<3;row++)for(let i=0;i<7;i++){const z=-1.03+i*.24+(row%2)*.1,y=1+row*.21;if(y<1.25&&(z<-.9||z>.25))continue;const r=new THREE.Mesh(new THREE.TorusGeometry(.085,.016,5,12),bk);r.rotation.y=Math.PI/2;r.position.set(x*1.08,y,z);g.add(r)}
  box(.04,.06,1.78,x*1.07,1.56,-.38,red);box(.04,.06,1.74,x*1.07,2.19,-.36,red);for(const z of[-.68,-.04])box(.04,.62,.04,x*1.075,1.87,z,red);
  blob(g,[x*1.11,1.34,-.37],.085,[.25,1,1],silver);blob(g,[x*1.11,1.4,-.43],.052,[.3,1,1],silver);blob(g,[x*1.11,1.4,-.31],.052,[.3,1,1],silver);
  box(.13,.2,.13,x*1.18,2,.55,lamp);const cap=new THREE.Mesh(new THREE.ConeGeometry(.12,.11,4),bk);cap.position.set(x*1.18,2.16,.55);g.add(cap)}
 box(1.3,.06,1,0,.72,-.25,bk);box(1.3,1.1,.06,0,1.65,-1.24,red,.02);box(1.3,.62,.06,0,1.35,.46,bk);box(1.2,.5,.04,0,1.9,.44,gl);
 box(1.4,.08,1.82,0,2.27,-.38,red);box(1.3,.05,1.6,0,2.33,-.38,bk);box(1.2,.14,.45,0,1.3,-.9,seatM);
 // чёрный откинутый верх перед кузовом
 {const sh=new THREE.Shape([[.49,1],[1.08,1.02],[1.12,1.4],[1.0,1.75],[.78,2.0],[.49,2.16]].map(p=>new THREE.Vector2(...p)));const ge=new THREE.ExtrudeGeometry(sh,{depth:1.26,bevelEnabled:false});ge.rotateY(-Math.PI/2);const m=new THREE.Mesh(ge,bk);m.position.x=.63;g.add(m);
  for(const x of[-.65,.65])for(const[z,y]of[[1.1,1.42],[1.0,1.77],[.77,2.02]])limb(g,[x,1.05,.55],[x,y,z],.015,.015,silver,5)}
 // козлы и подножки
 box(1.2,.34,.6,0,1.02,1.4,bk);box(1.1,.1,.4,0,1.34,1.32,bk);box(1.1,.34,.05,0,1.52,1.12,bk,-.18);box(1,.05,.32,0,.98,1.82,bk,.45);for(const x of[-.84,.84])box(.22,.04,.42,x,.52,-.2,bk);
 // колёса со спицами, оси, рессоры
 const wheel=(x,z,R)=>{const w=new THREE.Group();w.add(new THREE.Mesh(new THREE.TorusGeometry(R,.038,6,36),bk));w.add(new THREE.Mesh(new THREE.TorusGeometry(R-.07,.022,5,36),bk));
  for(let i=0;i<12;i++){const a=i/12*6.2832;limb(w,[0,0,0],[Math.cos(a)*(R-.03),Math.sin(a)*(R-.03),0],.024,.016,bk,5)}
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.18,10),red);hub.rotation.x=Math.PI/2;w.add(hub);w.rotation.y=Math.PI/2;w.position.set(x,R+.04,z);g.add(w)};
 for(const x of[-.86,.86]){wheel(x,-1.02,.68);wheel(x,1.4,.46)}
 limb(g,[-.86,.72,-1.02],[.86,.72,-1.02],.04,.04,bk);limb(g,[-.86,.5,1.4],[.86,.5,1.4],.04,.04,bk);
 for(const x of[-.5,.5]){limb(g,[x,.5,1.4],[x,.85,1],.035,.035,bk);limb(g,[x,.72,-1.02],[x,.7,-.5],.035,.035,bk);limb(g,[x,.85,1],[x,.66,.1],.045,.045,bk);limb(g,[x,.66,.1],[x,.7,-.5],.045,.045,bk)}
 limb(g,[0,.5,1.4],[0,.38,2.5],.055,.045,bk);limb(g,[0,.38,2.5],[0,.46,3.2],.045,.035,bk);limb(g,[-.5,.41,2.5],[.5,.41,2.5],.03,.03,bk);
 return bake(g)}

export {horse,coach,bake,limb,blob};
