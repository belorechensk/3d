// Кафе «Рио»
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {tileTex} from '../core/surfaces.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {snowRoof} from '../buildings/houses.js';
import {GM,LM,M,nightHooks} from '../landmarks/common.js';

 
{
const rioRy=Math.atan2(.615,.7885),rioO=[121.33,167.57];
const rioW=(t,d)=>[rioO[0]+.7885*t+.615*d,rioO[1]-.615*t+.7885*d];
const rioY=H(...rioW(0,1));
const rioH=(t,d)=>H(...rioW(t,d))-rioY;
const rioG=new THREE.Group();rioG.position.set(rioO[0],rioY,rioO[1]);rioG.rotation.y=rioRy;LM.add(rioG);
let rioSeed=213;const rioR=()=>(rioSeed=(rioSeed*16807)%2147483647)/2147483647;
/* --- сборка по материалам --- */
const rioParts=new Map();
const rioAdd=(m,g,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1)=>{g=g.index?g.toNonIndexed():g.clone();g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz)));g.computeBoundingBox();const bb=g.boundingBox.getSize(new THREE.Vector3());
 // мелкие детали (меньше ~1 м) — отдельными мешами: оптимизатор сцены сам склеит их и спрячет издалека
 if(Math.max(bb.x,bb.y,bb.z)<.95){const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;rioG.add(o);return}
 if(!rioParts.has(m))rioParts.set(m,[]);rioParts.get(m).push(g)};
const rioBoxG=new THREE.BoxGeometry(1,1,1),rioSphG=new THREE.SphereGeometry(1,12,9),rioCylG=new THREE.CylinderGeometry(1,1,1,10),rioConeG=new THREE.ConeGeometry(1,1,8);
const rioBox=(m,w,h,d,x,y,z,rx=0,ry=0,rz=0)=>rioAdd(m,rioBoxG,x,y,z,rx,ry,rz,w,h,d);
const rioBall=(m,x,y,z,sx,sy=sx,sz=sx,rx=0,ry=0,rz=0)=>rioAdd(m,rioSphG,x,y,z,rx,ry,rz,sx,sy,sz);
const rioRod=(m,a,b,r)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),D=B.clone().sub(A),L=D.length();const e=new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),D.normalize()));rioAdd(m,rioCylG,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,e.x,e.y,e.z,r,L,r)};
/* плоский многоугольник из точек [x,y,z] (выпуклый веер не нужен: триангуляция по плоскости), uv в метрах */
const rioPoly=(m,pts,color)=>{const V=pts.map(p=>new THREE.Vector3(...p)),n=new THREE.Vector3();for(let i=0;i<V.length;i++){const a=V[i],b=V[(i+1)%V.length];n.x+=(a.y-b.y)*(a.z+b.z);n.y+=(a.z-b.z)*(a.x+b.x);n.z+=(a.x-b.x)*(a.y+b.y)}n.normalize();
 const u=new THREE.Vector3(0,1,0).cross(n);if(u.lengthSq()<1e-4)u.set(1,0,0);u.normalize();const v=n.clone().cross(u);const P2=V.map(p=>new THREE.Vector2(p.dot(u),p.dot(v)));const T=THREE.ShapeUtils.triangulateShape(P2,[]);const pos=[],uvs=[];
 for(const t of T){let[a,b,c]=t;if(V[b].clone().sub(V[a]).cross(V[c].clone().sub(V[a])).dot(n)<0)[b,c]=[c,b];for(const i of[a,b,c]){pos.push(...pts[i]);uvs.push(P2[i].x,P2[i].y)}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));g.computeVertexNormals();if(color){const c=new THREE.Color(color),a=[];for(let i=0;i<pos.length/3;i++)a.push(c.r,c.g,c.b);g.setAttribute('color',new THREE.Float32BufferAttribute(a,3))}rioAdd(m,g)};
/* --- текстуры --- */
const rioTex=(draw,w,h,rx,ry)=>{const t=canvasTex(draw,w,h);t.repeat.set(rx,ry);return t};
const rioTileT=canvasTex((g,w,h)=>{g.fillStyle='#e8e8e8';g.fillRect(0,0,w,h);for(let r=0;r<4;r++){const y=r*h/4;for(let c=0;c<8;c++){const x=c*w/8;const gr=g.createLinearGradient(x,0,x+w/8,0);gr.addColorStop(0,'#9a9a9a');gr.addColorStop(.45,'#ffffff');gr.addColorStop(1,'#a8a8a8');g.fillStyle=gr;g.fillRect(x,y,w/8,h/4)}g.fillStyle='#5c5c5c';g.fillRect(0,y,w,7);g.fillStyle='#fff';g.fillRect(0,y+7,w,3)}},256,256);
rioTileT.repeat.set(.62,.62);
const rioBricks=(base,cols,mortar,nx,ny)=>(g,w,h)=>{g.fillStyle=mortar;g.fillRect(0,0,w,h);for(let r=0;r<ny;r++)for(let c=-1;c<nx;c++){g.fillStyle=cols[(rioR()*cols.length)|0];g.fillRect((c+(r%2)*.5)*w/nx+2,r*h/ny+2,w/nx-3,h/ny-3)}};
const rioStoneT=canvasTex((g,w,h)=>{g.fillStyle='#6d5a42';g.fillRect(0,0,w,h);const C=['#cdb48a','#b99c6f','#dcc7a0','#a88a62','#c4a67c','#8f7656'];let y=0;while(y<h){const rh=14+rioR()*12;let x=-rioR()*30;while(x<w){const rw=26+rioR()*46;g.fillStyle=C[(rioR()*C.length)|0];g.fillRect(x+1,y+1,rw-2,rh-2);x+=rw}y+=rh}},256,256);
const rioM=(o)=>M('#ffffff',Object.assign({roughness:.85},o));
const rioRoofM=snowRoof(new THREE.MeshStandardNodeMaterial({side:THREE.DoubleSide,metalness:.12}),rioTileT,1);
const rioCream=M('#eadfc2',{roughness:.9,side:THREE.DoubleSide}),rioGran=rioM({map:rioTex(rioBricks(0,['#6e2c27','#7c352c','#63241f','#813d31'],'#3b1a17',6,8),256,256,1.6,1.6),roughness:.35}),
 rioStep=rioM({map:rioTex(rioBricks(0,['#8a3f30','#97493a','#7b362a'],'#c9b7a4',8,8),256,256,1,1),roughness:.55}),rioStone=rioM({map:rioStoneT,roughness:.95}),
 rioWhite=M('#f1f0ea',{roughness:.55}),rioBlue=M('#3f9bd6',{roughness:.5}),rioBlack=M('#16171a',{roughness:.38,metalness:.25}),rioGold=M('#c79a3a',{roughness:.35,metalness:.7}),
 rioDarkRed=M('#6e1a1c',{roughness:.45,metalness:.25}),rioWood=M('#5a241c',{roughness:.7}),rioDoor=M('#2e2422',{roughness:.5,metalness:.4}),rioIron=M('#23262a',{roughness:.5,metalness:.6}),
 rioGreenT=M('#1f7a4c',{roughness:.5}),rioGreenP=M('#2c6b46',{roughness:.8}),rioLeaf=M('#2f5a32',{roughness:.95}),rioThuja=M('#3b5c2e',{roughness:.95}),rioTurq=M('#18b3a2',{roughness:.45,metalness:.2}),rioTurq2=M('#4fd0bd',{roughness:.5,side:THREE.DoubleSide}),
 rioSoil=M('#4a382a',{roughness:1}),rioCurb=M('#b4ada0',{roughness:.9}),rioBranch=M('#e9e6dc',{roughness:.7}),rioAwn=M('#ece0c4',{roughness:.8,side:THREE.DoubleSide});
const rioWin=GM('#34414e','#ffb45e',.34),rioGlass=GM('#232e3a','#ffbf74',.13),rioLamp=GM('#e8eef0','#ffe0a8',1.5),rioRed=GM('#e0421d','#ff4218',.9),rioWave=GM('#1f9a46','#27d466',.7),rioBloom=GM('#f6f4ee','#dfe8ff',.35);
rioGlass.roughness=.08;rioGlass.metalness=.55;rioWin.roughness=.12;rioWin.metalness=.4;
const RC='#85231f',RC2='#741f1d';

/* --- основной объём --- */
const rioD=h=>.45-(h-3.15)*(4.45/3.25);// передний скат: d по высоте
rioBox(rioCream,16.4,3.5,8.2,-1,1.4,-4.1);
rioBox(rioGran,6.7-.001,1.25,.07,-5.85,.28,.02);rioBox(rioGran,4.85,1.25,.07,4.925,.28,.02);
for(const x of[-9.215,7.215])rioBox(rioGran,.05,1.25,8.2,x,.28,-4.1);
const rioS=(t,h)=>[t,h,rioD(h)];
rioPoly(rioRoofM,[rioS(-9.6,2.2),rioS(-6.8,2.2),rioS(-6.8,3.15),rioS(4.6,3.15),rioS(4.6,2),rioS(7.6,2),rioS(6.2,6.4),rioS(-8.3,6.4)],RC);
rioPoly(rioRoofM,[[-8.3,6.4,-4],[6.2,6.4,-4],[7.6,3.15,-8.5],[-9.6,3.15,-8.5]],RC);
rioPoly(rioRoofM,[[-9.6,2.2,rioD(2.2)],[-8.3,6.4,-4],[-9.6,3.15,-8.5]],RC2);
rioPoly(rioRoofM,[[7.6,2,rioD(2)],[7.6,3.15,-8.5],[6.2,6.4,-4]],RC2);
rioRod(rioDarkRed,[-8.35,6.43,-4],[6.25,6.43,-4],.1);
for(const[a,b]of[[[-9.6,2.2,rioD(2.2)],[-8.3,6.4,-4]],[[7.6,2,rioD(2)],[6.2,6.4,-4]],[[-8.3,6.4,-4],[-9.6,3.15,-8.5]],[[6.2,6.4,-4],[7.6,3.15,-8.5]]])rioRod(rioDarkRed,a,b,.09);
/* водостоки */
for(const[a,b,h]of[[-9.6,-6.8,2.2],[-6.8,-2.8,3.15],[2.8,4.6,3.15],[4.6,7.6,2]])rioRod(rioWhite,[a,h-.05,rioD(h)+.04],[b,h-.05,rioD(h)+.04],.075);
for(const[t,h]of[[-2.85,3.1],[7.35,1.95]])rioRod(rioWhite,[t,h,.2],[t,.1,.12],.05);
/* боковые стенки под спущенными краями */
for(const[t,h]of[[-9.15,2.2],[-6.85,2.2],[4.65,2],[7.15,2]]){rioBox(rioCream,.22,h+.3,.55,t,(h-.3)/2,.27);rioBox(rioGran,.27,1.2,.6,t,.28,.28)}
/* задний корпус */
rioBox(rioCream,17.5,3.3,6.6,.85,1.35,-11.55);
rioPoly(rioRoofM,[[-8.2,2.95,-8],[9.9,2.95,-8],[9.9,5.4,-11.55],[-8.2,5.4,-11.55]],RC2);
rioPoly(rioRoofM,[[-8.2,5.4,-11.55],[9.9,5.4,-11.55],[9.9,2.95,-15.2],[-8.2,2.95,-15.2]],RC2);
for(const t of[-7.9,9.6])rioPoly(rioCream,[[t,2.95,-8.3],[t,2.95,-14.85],[t,5.3,-11.55]]);
/* трубы */
for(const[t,d,h,w]of[[-7.6,-3.5,7.5,.72],[4.7,-3.5,7.25,.55],[5.3,-3.5,7.4,.55]]){rioBox(rioStone,w,h-4.6,.66,t,(h+4.6)/2,d);rioBox(rioDarkRed,w+.14,.12,.8,t,h+.06,d);rioBox(rioIron,w*.6,.14,.4,t,h+.19,d)}
rioBox(rioGran,.42,1.6,.42,-1.1,6.2,-4.3);rioBox(rioDarkRed,.54,.1,.54,-1.1,7.05,-4.3);

/* --- окна и двери --- */
for(const[t,w]of[[-4.5,1.9],[3.55,1.6]]){rioBox(rioWin,w,1.12,.04,t,1.91,.03);
 for(let i=0;i<=6;i++)rioBox(rioWhite,i%2?.03:.065,1.18,.05,t-w/2+i*w/6,1.91,.06);for(const y of[1.34,1.72,2.1,2.48])rioBox(rioWhite,w+.06,y===1.34||y===2.48?.08:.035,.05,t,y,.063);rioBox(rioWhite,w+.18,.07,.16,t,1.28,.08)}
for(const[t,w]of[[-7.75,1.35],[5.75,1.15]]){rioBox(rioDoor,w,2.15,.08,t,1.02,.05);for(let i=0;i<4;i++)for(let j=0;j<7;j++)rioBox(rioIron,w/4-.07,.2,.04,t-w/2+(i+.5)*w/4,.14+j*.29,.1);rioBox(rioGold,.05,.18,.08,t+w*.33,1.05,.13);rioBox(rioStep,w+.3,.14,.7,t,.03,.36)}

/* --- стеклянный фронтон --- */
const GW=2.2,GZ=.62,gTop=x=>5.85-Math.abs(x)*(2.55/GW);
rioPoly(rioGlass,[[-GW,.92,GZ],[GW,.92,GZ],[GW,3.3,GZ],[0,5.85,GZ],[-GW,3.3,GZ]]);
rioBox(rioGran,4.9,1.2,.66,0,.3,GZ-.33);
for(let i=-3;i<=3;i++){const x=i*GW/3;rioBox(rioWhite,Math.abs(i)===3?.1:.055,gTop(x)-.92,.07,x,(gTop(x)+.92)/2,GZ+.035)}
for(const y of[.95,2.72,3.3,4.15,5]){const hw=Math.min(GW,(5.85-y)*GW/2.55);rioBox(rioWhite,hw*2,y<1?.1:.055,.08,0,y,GZ+.04)}
for(const s of[-1,1]){rioRod(rioWhite,[s*GW,3.3,GZ+.04],[0,5.85,GZ+.04],.055);rioBox(rioCream,.3,3.55,.75,s*(GW+.17),1.55,GZ-.29);
 rioPoly(rioRoofM,[[0,6.3,1],[s*2.85,3.05,1],[s*2.85,3.05,rioD(3.05)-.05],[0,6.3,rioD(6.3)-.05]],RC);
 rioBox(rioDarkRed,4.34,.2,.12,s*1.425,4.675,1.02,0,0,-s*Math.atan2(3.25,2.85));rioRod(rioDarkRed,[0,6.33,1],[0,6.33,rioD(6.33)],.08)}
/* дверь */
rioBox(rioWin,1.36,1.72,.03,0,1.82,GZ+.05);for(const x of[-.72,-.04,.04,.72])rioBox(rioWhite,.08,1.8,.08,x,1.8,GZ+.09);for(const y of[.96,2.68])rioBox(rioWhite,1.52,.09,.09,0,y,GZ+.09);
for(const x of[-.14,.14])rioBox(rioIron,.035,.45,.06,x,1.75,GZ+.15);

/* --- вывеска «РИО»: деревянные рейки, объёмные буквы, зелёная волна --- */
for(let i=0;i<13;i++)rioBox(rioWood,.055,1.9,.07,-.78+i*.13,3.68,GZ+.13);
for(const y of[2.95,4.3])rioBox(rioWood,1.68,.07,.05,0,y,GZ+.1);
{const ex=(sh,x)=>rioAdd(rioRed,new THREE.ExtrudeGeometry(sh,{depth:.13,bevelEnabled:false,curveSegments:10}),x,3.55,GZ+.19,0,0,-.0);
 const r=new THREE.Shape();r.moveTo(0,0);r.lineTo(.16,0);r.lineTo(.16,.26);r.lineTo(.3,.26);r.bezierCurveTo(.64,.26,.64,.72,.3,.72);r.lineTo(0,.72);r.closePath();const rh=new THREE.Path();rh.moveTo(.16,.39);rh.lineTo(.29,.39);rh.bezierCurveTo(.44,.39,.44,.59,.29,.59);rh.lineTo(.16,.59);rh.closePath();r.holes.push(rh);
 const I=new THREE.Shape([[0,0],[.14,0],[.39,.44],[.39,0],[.54,0],[.54,.72],[.4,.72],[.15,.28],[.15,.72],[0,.72]].map(p=>new THREE.Vector2(...p)));
 const o=new THREE.Shape();o.absellipse(.31,.36,.31,.37,0,Math.PI*2,false,0);const oh=new THREE.Path();oh.absellipse(.31,.36,.14,.22,0,Math.PI*2,true,0);o.holes.push(oh);
 ex(r,-.92);ex(I,-.34);ex(o,.3);
 for(const[y,x0,x1,th]of[[3.33,-.98,.86,.15],[3.15,-.7,.66,.09]]){const s=new THREE.Shape(),f=(x,k)=>y+Math.sin((x-x0)/(x1-x0)*Math.PI*2.1+.6)*.08+(x-x0)*.05+k*th*Math.sin((x-x0)/(x1-x0)*Math.PI);const N=18;for(let i=0;i<=N;i++){const x=x0+(x1-x0)*i/N;i?s.lineTo(x,f(x,.5)):s.moveTo(x,f(x,.5))}for(let i=N;i>=0;i--){const x=x0+(x1-x0)*i/N;s.lineTo(x,f(x,-.5))}rioAdd(rioWave,new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:false}),0,0,GZ+.2)}}

/* --- «КАФЕ» и «БИЛЬЯРД» на скатах --- */
const rioSign=(draw,w,h,t,y,roll,k)=>{const tex=canvasTex(draw,768,Math.round(768*h/w),true,false);const m=new THREE.MeshStandardMaterial({map:tex,transparent:false,alphaTest:.35,roughness:.5,emissive:0x2a6b48,emissiveIntensity:0,side:THREE.DoubleSide});nightHooks.push(n=>m.emissiveIntensity=n*k);
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(t,y+.11,rioD(y)+.15);o.rotation.set(-.94,0,roll);rioG.add(o)};
const rioWord=(g,s,x,y,fs)=>{g.font=`800 ${fs}px "Golos Text",Impact,sans-serif`;g.textBaseline='middle';g.textAlign='left';let cx=x;for(const ch of s){g.lineWidth=16;g.strokeStyle='#eef3e8';g.lineJoin='miter';g.strokeText(ch,cx,y);g.fillStyle='#14794a';g.fillText(ch,cx,y);cx+=g.measureText(ch).width+fs*.14}return cx-x};
rioSign((g,w,h)=>{rioWord(g,'КАФЕ',40,h*.66,190);g.strokeStyle='#f2f2ee';g.lineWidth=8;g.beginPath();g.moveTo(20,h*.92);g.lineTo(w-40,h*.9);g.stroke();
 g.beginPath();g.moveTo(215,30);g.lineTo(385,30);g.lineTo(300,120);g.closePath();g.moveTo(300,120);g.lineTo(300,h*.62);g.stroke();g.beginPath();g.arc(213,45,36,0,7);g.stroke();g.beginPath();g.arc(372,75,24,0,7);g.stroke()},3.5,1.75,-7.1,3.95,-.34,.8);
rioSign((g,w,h)=>{rioWord(g,'БИЛЬЯРД',26,h*.28,126);g.strokeStyle='#d9c08c';g.lineWidth=12;g.beginPath();g.moveTo(40,h*.46);g.lineTo(w*.74,h*.68);g.stroke();
 for(const[x,c]of[[.2,'#f4f4ee'],[.46,'#1f9a55'],[.82,'#2468c4']]){g.fillStyle=c;g.beginPath();g.arc(w*x,h*.79,44,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(w*x,h*.79,17,0,7);g.fill()}},3.3,1.45,5.3,3.3,-.42,.8);

/* --- крыльцо: ступени, перила с гирляндой, арки --- */
for(let i=0;i<6;i++){const top=.93-i*.155,d0=1.15+i*.3;rioBox(rioStep,3.1,top+.25,.32,0,(top-.25)/2,d0+.15)}
rioBox(rioStep,4.9,1.18,.56,0,.34,.9);
const rioGar=(a,b,n,r)=>{for(let i=0;i<=n;i++){const f=i/n;for(let j=0;j<3;j++)rioBall(rioLeaf,a[0]+(b[0]-a[0])*f+(rioR()-.5)*r,a[1]+(b[1]-a[1])*f+(rioR()-.5)*r,a[2]+(b[2]-a[2])*f+(rioR()-.5)*r,r*(.45+rioR()*.3),r*(.3+rioR()*.3),r*(.45+rioR()*.3),rioR()*3,rioR()*3,0)}};
for(const s of[-1,1]){const x=s*1.48;for(const[d,y]of[[1.2,.93],[2.05,.47],[2.9,0]])rioRod(rioIron,[x,y,d],[x,y+.95,d],.025);rioRod(rioIron,[x,1.88,1.2],[x,.95,2.9],.03);rioRod(rioIron,[x,1.43,1.2],[x,.5,2.9],.02);rioGar([x,1.9,1.2],[x,.98,2.9],14,.13);rioGar([x,1.9,1.17],[x,.95,1.17],6,.1);
 /* арка у начала лестницы */
 const cx=s*1.6;for(const e of[-.34,.34])rioRod(rioIron,[cx+e,-.05,3.35],[cx+e,1.15,3.35],.028);let p=[cx-.34,1.15,3.35];for(let i=1;i<=8;i++){const a=Math.PI-i*Math.PI/8,q=[cx+Math.cos(a)*.34,1.15+Math.sin(a)*.34,3.35];rioRod(rioIron,p,q,.028);rioGar(p,q,2,.15);p=q}
 for(let y=.3;y<1;y+=.3)rioRod(rioIron,[cx-.34,y,3.35],[cx+.34,y+.18,3.35],.012);rioGar([cx+s*.34,1.1,3.35],[cx+s*.3,.45,3.35],4,.14)}
/* урна */
rioRod(rioIron,[-1.95,.1,1.45],[-1.95,.75,1.45],.19);for(const x of[-2.2,-1.7])rioRod(rioIron,[x,0,1.45],[x,.95,1.45],.025);rioRod(rioIron,[-2.2,.95,1.45],[-1.7,.95,1.45],.025);

/* --- двор: мощение, клумбы, бордюры --- */
const rioFlat=(t0,t1,d0,d1,off,mat,uvS)=>{const Q=[rioW(t0,d0),rioW(t1,d0),rioW(t1,d1),rioW(t0,d1)];const B=mkB();drapedPoly(Q,off,2,uvS,B,rioRy);const me=new THREE.Mesh(geoFrom(B.p,B.u),mat);me.receiveShadow=true;LM.add(me)};
const rioGrey=roadMat('#a9a195',tileTex,1,.9,.6),rioPink=roadMat('#a9766a',tileTex,1,.9,.6),rioDirt=roadMat('#55432f',tileTex,1,1,.5);
rioFlat(-9.6,9,0,10.4,.092,rioGrey,2.2);rioFlat(-11,11,9.3,11.4,.097,rioGrey,2.2);rioFlat(-6.6,6.6,11.4,15.4,.094,rioGrey,2.2);
rioFlat(-.95,.95,2.75,21.6,.125,rioPink,1.6);
const rioBed=(t0,t1,d0,d1)=>{rioFlat(t0,t1,d0,d1,.135,rioDirt,1.3);const c=(x0,z0,x1,z1)=>{const n=Math.ceil(Math.hypot(x1-x0,z1-z0)/1.2);for(let i=0;i<n;i++){const ax=x0+(x1-x0)*i/n,az=z0+(z1-z0)*i/n,bx=x0+(x1-x0)*(i+1)/n,bz=z0+(z1-z0)*(i+1)/n,x=(ax+bx)/2,z=(az+bz)/2;rioBox(rioCurb,Math.abs(bx-ax)+.1,.12,Math.abs(bz-az)+.1,x,rioH(x,z)+.13,z)}};c(t0,d0,t1,d0);c(t0,d1,t1,d1);c(t0,d0,t0,d1);c(t1,d0,t1,d1)};
for(const s of[-1,1]){const sp=(a,b)=>s<0?[-b,-a]:[a,b];rioBed(...sp(2.45,6.4),.35,1.35);rioBed(...sp(1.35,3.2),4.3,6.1);rioBed(...sp(1.35,4.5),7.0,9.0);rioBed(...sp(5.3,7.6),7.7,9.0);rioBed(...sp(1.6,5.6),12,14.6)}
/* белая отсыпка у крыльца */
for(const s of[-1,1])for(let i=0;i<60;i++)rioBall(rioWhite,s*(1.75+rioR()*.65),rioH(s*2,1.6)+.13,1.3+rioR()*.55,.07,.05,.07);

/* --- сфинксы на постаментах из рваного камня --- */
for(const s of[-1,1]){const t=s*4.7,d=5.9,y=rioH(t,d);rioBox(rioStone,1.9,.48,2.6,t,y+.2,d);rioBox(rioCurb,1.98,.06,2.68,t,y+.47,d);rioBox(rioStone,1.3,.55,1.9,t,y+.76,d-.1);rioBox(rioCurb,1.38,.07,1.98,t,y+1.06,d-.1);
 const by=y+1.09,c=Math.cos(s*.28),sn=Math.sin(s*.28),P=(x,h,z)=>[t+x*c+z*sn,by+h,d-.1-x*sn+z*c];
 const B=(m,x,h,z,sx,sy,sz,rx=0)=>rioAdd(m,rioSphG,...P(x,h,z),rx,s*.28,0,sx,sy,sz),X=(m,w,h,l,x,yy,z,rx=0)=>rioAdd(m,rioBoxG,...P(x,yy,z),rx,s*.28,0,w,h,l);
 B(rioWhite,0,.3,-.25,.36,.3,.62);for(const e of[-.27,.27]){B(rioWhite,e,.24,-.55,.2,.26,.34);X(rioWhite,.19,.16,.8,e*.85,.08,.45);B(rioWhite,e*.85,.09,.88,.12,.09,.14)}
 B(rioWhite,0,.55,.15,.29,.45,.28,-.15);B(rioWhite,0,1.08,.24,.2,.23,.2);B(rioWhite,0,1.05,.42,.04,.06,.05);for(const e of[-.075,.075])B(rioBlue,e,1.13,.43,.04,.018,.018);
 /* платок-немес с голубыми полосами и высокий убор */
 for(let i=0;i<7;i++){const h=.62+i*.1,w=.74-i*.05;X(i%2?rioBlue:rioWhite,w,.1,.2,0,h,.11)}
 for(const e of[-.2,.2])for(let i=0;i<5;i++)X(i%2?rioBlue:rioWhite,.14,.09,.08,e,.56+i*.09,.34);
 B(rioWhite,0,1.3,.18,.22,.13,.22);rioAdd(rioWhite,new THREE.CylinderGeometry(.09,.16,.42,10),...P(0,1.55,.16));B(rioWhite,0,1.79,.16,.1,.09,.1)}

/* --- чёрные кошки на тумбах --- */
for(const s of[-1,1]){const t=s*2.4,d=8,y=rioH(t,d);rioBox(rioStone,.72,.98,.72,t,y+.47,d);rioBox(rioCurb,.82,.06,.82,t,y+.98,d);rioBox(rioGreenP,.7,.03,.7,t,y+1.025,d);
 const h=y+1.04,B=(x,yy,z,sx,sy,sz,rx=0)=>rioBall(rioBlack,t+x,h+yy,d+z,sx,sy,sz,rx);
 rioBox(rioBlack,.4,.07,.48,t,h+.035,d);B(0,.26,-.08,.17,.21,.2);B(0,.43,.03,.13,.27,.13,-.22);B(0,.63,.085,.1,.16,.095);
 for(const e of[-.075,.075]){rioRod(rioBlack,[t+e,h+.05,d+.17],[t+e*.8,h+.52,d+.09],.033);B(e,.09,.21,.045,.035,.075);B(e*1.9,.18,-.02,.08,.14,.15)}
 B(0,.82,.11,.105,.095,.095);B(0,.79,.2,.05,.04,.055);for(const e of[-.065,.065]){rioAdd(rioBlack,rioConeG,t+e,h+.95,d+.09,0,0,-e*1.6,.04,.15,.028);rioBall(rioGold,t+e*.65,h+.84,d+.195,.016)}
 rioAdd(rioGold,new THREE.TorusGeometry(.11,.022,6,16),t,h+.69,d+.09,Math.PI/2-.2);rioBall(rioGold,t,h+.63,d+.2,.03);rioRod(rioBlack,[t+s*.12,h+.1,d-.2],[t+s*.2,h+.09,d+.12],.035)}

/* --- белые деревца в вазонах из камня --- */
for(const s of[-1,1]){const t=s*3.55,d=2.5,y=rioH(t,d);rioBox(rioStone,.9,.62,.9,t,y+.28,d);rioBox(rioCurb,.98,.05,.98,t,y+.61,d);rioBox(rioGreenP,.82,.03,.82,t,y+.645,d);
 const br=(a,len,r,lv,dx,dy,dz)=>{const l=Math.hypot(dx,dy,dz),b=[a[0]+dx/l*len,a[1]+dy/l*len,a[2]+dz/l*len];rioRod(rioBranch,a,b,r);for(let i=0;i<(lv<2?9:2);i++){const f=.3+rioR()*.75;rioBall(rioBloom,a[0]+(b[0]-a[0])*f+(rioR()-.5)*.14,a[1]+(b[1]-a[1])*f+(rioR()-.5)*.14,a[2]+(b[2]-a[2])*f+(rioR()-.5)*.14,.028+rioR()*.022)}if(lv>0)for(let i=0;i<3;i++)br([a[0]+(b[0]-a[0])*(.45+i*.27),a[1]+(b[1]-a[1])*(.45+i*.27),a[2]+(b[2]-a[2])*(.45+i*.27)],len*.66,r*.6,lv-1,dx+(rioR()-.5)*1.8,dy*.7+rioR()*.5,dz+(rioR()-.5)*1.4)};
 br([t,y+.65,d],.75,.045,2,s*.05,1,0)}

/* --- туи --- */
const rioTh=new THREE.LatheGeometry([[0,0],[.26,.06],[.33,.3],[.27,.68],[.16,1.02],[0,1.32]].map(p=>new THREE.Vector2(...p)),9);
for(const[t,d,k]of[[-5.6,.85,1],[-3.15,.85,1.1],[2.9,.85,1],[4.1,.85,1.15]]){const y=rioH(t,d)+.1;rioAdd(rioThuja,rioTh,t,y,d,0,rioR()*3,0,k,k,k);for(let i=0;i<22;i++){const h=rioR()*.95+.1,a=rioR()*7,r=(h<.3?.3:.33*(1.25-h));rioBall(rioThuja,t+Math.cos(a)*r*k,y+h*k,d+Math.sin(a)*r*k,.07,.11,.07)}}

/* --- бирюзовая пальма --- */
{const t=7.3,d=6.4,y=rioH(t,d);rioBox(rioStone,.8,.5,.8,t,y+.22,d);
 rioRod(rioTurq,[t,y+.4,d],[t+.12,y+4.3,d],.13);
 for(let i=0;i<150;i++){const f=i/150,a=i*2.4,h=y+.6+f*3.6;rioAdd(rioTurq2,rioConeG,t+.12*f+Math.cos(a)*.16,h,d+Math.sin(a)*.16,Math.sin(a)*.55,0,-Math.cos(a)*.55,.06,.34,.03)}
 for(let k=0;k<9;k++){const a=k/9*6.283+.2;let p=[t+.12,y+4.3,d];for(let i=1;i<=7;i++){const r=i*.24,q=[t+.12+Math.cos(a)*r,y+4.3+Math.sin(i/7*2.5)*.55-(i>4?(i-4)*.12:0),d+Math.sin(a)*r];rioRod(rioTurq,p,q,.022);const nx=-Math.sin(a),nz=Math.cos(a),w=.36*(1-i/9);
   for(const e of[-1,1])rioPoly(rioTurq2,[p,q,[q[0]+nx*e*w+Math.cos(a)*.16,q[1]-.09,q[2]+nz*e*w+Math.sin(a)*.16]]);p=q}}}

/* --- фонарики и напольные прожекторы --- */
for(const[t,d]of[[-3.35,7.6],[3.35,7.6],[-6,10.1],[6,10.1]]){const y=rioH(t,d);rioRod(rioGreenT,[t,y+.05,d],[t,y+.95,d],.03);rioBall(rioLamp,t,y+1.08,d,.15);rioRod(rioGreenT,[t,y+.92,d],[t,y+.96,d],.07)}
for(const t of[-6,-2.6,2.6,5]){rioBox(rioIron,.22,.12,.14,t,rioH(t,1.7)+.16,1.7,-.5);rioBox(rioLamp,.16,.07,.02,t,rioH(t,1.7)+.18,1.625,-.5)}
/* мягкое пятно света перед входом */
{const tx=canvasTex((g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,'rgba(255,190,120,1)');r.addColorStop(1,'rgba(255,190,120,0)');g.fillStyle=r;g.fillRect(0,0,w,h)},128,128,true,false);
 const m=new THREE.MeshBasicMaterial({map:tx,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});nightHooks.push(n=>{m.opacity=n*.2;m.visible=n>.01});
 const g=new THREE.PlaneGeometry(14,9,8,6);g.rotateX(-Math.PI/2);g.translate(0,0,5);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,rioH(p.getX(i),p.getZ(i))+.16);rioG.add(new THREE.Mesh(g,m))}

/* --- справа: каменные столбы с оградой и красный навес --- */
for(const t of[7.9,9.4,10.9]){rioBox(rioStone,.46,1.95,.46,t,.8,-.6);rioBox(rioCurb,.56,.1,.56,t,1.82,-.6)}
for(let x=8.2;x<10.7;x+=.18)if(Math.abs(x-9.4)>.3)rioBox(rioWood,.11,1.45,.05,x,.75,-.6);
for(const t of[8.2,11])for(const d of[-2,-4.6])rioRod(rioWood,[t,-.2,d],[t,2.4,d],.08);
{const a=[[7.8,2.35,-1.5],[11.5,2.35,-1.5],[11.5,2.35,-5],[7.8,2.35,-5]],top=[9.65,3.6,-3.25];for(let i=0;i<4;i++)rioPoly(rioRoofM,[a[i],a[(i+1)%4],top],RC)}
 
for(const d of[-17,-13,-9.5])for(const t of[16.4,19.4])rioRod(rioIron,[t,rioH(t,d),d],[t,2.5,d],.05);
rioPoly(rioAwn,[[16.1,2.45,-9],[17.9,3.05,-9],[17.9,3.05,-17.4],[16.1,2.45,-17.4]]);rioPoly(rioAwn,[[17.9,3.05,-9],[19.7,2.45,-9],[19.7,2.45,-17.4],[17.9,3.05,-17.4]]);
rioRod(rioIron,[17.7,rioH(17.7,-4.7),-4.7],[17.7,2.7,-4.7],.05);rioAdd(rioAwn,new THREE.ConeGeometry(2,.7,14,1,true),17.7,2.8,-4.7);
 
rioBox(rioWood,2.6,2.4,13.4,-12.4,1,-8.3);
rioPoly(rioRoofM,[[-13.9,2.15,-1.4],[-12.4,3.05,-1.4],[-12.4,3.05,-15.2],[-13.9,2.15,-15.2]],'#6b3b36');rioPoly(rioRoofM,[[-12.4,3.05,-1.4],[-10.9,2.15,-1.4],[-10.9,2.15,-15.2],[-12.4,3.05,-15.2]],'#6b3b36');
for(const d of[-1.6,-15])rioPoly(rioWood,[[-13.7,2.2,d],[-11.1,2.2,d],[-12.4,2.98,d]]);

/* --- склейка --- */
for(const[m,L]of rioParts){const attr=n=>{const size=L[0].attributes[n].itemSize,a=new Float32Array(L.reduce((s,g)=>s+g.attributes.position.count*size,0));let o=0;for(const g of L){if(g.attributes[n])a.set(g.attributes[n].array,o);o+=g.attributes.position.count*size}return new THREE.BufferAttribute(a,size)};
 const g=new THREE.BufferGeometry();for(const n of['position','normal','uv'])g.setAttribute(n,attr(n));if(L[0].attributes.color)g.setAttribute('color',attr('color'));L.forEach(x=>x.dispose());
 const me=new THREE.Mesh(g,m);me.castShadow=me.receiveShadow=true;rioG.add(me)}
foot.push([[-9.8,0],[7.8,0],[7.8,-8.4],[10.2,-8.4],[10.2,-15.4],[-14.1,-15.4],[-14.1,-1],[-9.8,-1]].map(p=>rioW(...p)),[[-11,0],[11.8,0],[11.8,11.6],[-11,11.6]].map(p=>rioW(...p)),[[-6.6,11.6],[6.6,11.6],[6.6,15.6],[1,15.6],[1,21],[-1,21],[-1,15.6],[-6.6,15.6]].map(p=>rioW(...p)),[[7.8,0],[20,-3],[20,-18],[15.8,-18],[7.8,-6]].map(p=>rioW(...p)));
}
