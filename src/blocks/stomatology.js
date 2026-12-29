// Стоматологическая поликлиника, Ленина, 123
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {parse} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asfGrain} from '../roads/asphalt.js';
import {LAY,roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,nightHooks} from '../landmarks/common.js';

/* ================= стоматологическая поликлиника, ул. Ленина, 123 ================= */
 
{let sd=9127;const r2=()=>{sd=(sd*16807)%2147483647;return(sd-1)/2147483646};
 const P=parse(DB.trim().split('\n')[48].split('|')[1]);
 const near=(x,z)=>P.reduce((a,p)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(a[0]-x,a[1]-z)?p:a);
 const A=near(-178.4,-81.5),B=near(-213.4,-138.8),L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=-uz,nz=ux;
 const S0=17;/* вход: м от юго-восточного угла */const dx=A[0]+ux*S0,dz=A[1]+uz*S0;
 const ys=P.map(p=>H(p[0],p[1])),top=Math.max(...ys)+15.3+.85,low=Math.min(...ys)-.4;
 const gy=H(dx+nx*3,dz+nz*3);const x0=-S0,x1=L-S0,T=top-gy,B0=low-gy;
 const g=new THREE.Group();
 const add=(geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 const box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const inst=(m,list,geo=new THREE.BoxGeometry(1,1,1))=>{const im=new THREE.InstancedMesh(geo,m,list.length),o=new THREE.Object3D();list.forEach(([x,y,z,w,h,d,rz=0],i)=>{o.position.set(x,y,z);o.rotation.set(0,0,rz);o.scale.set(w,h,d);o.updateMatrix();im.setMatrixAt(i,o.matrix)});g.add(im);return im};
 // силикатный кирпич (плитка 2×1,2 м) и серый цоколь
 const brick=(base,tw,th,bw,bh)=>canvasTex((c,w,h)=>{c.fillStyle='#8f897d';c.fillRect(0,0,w,h);const rows=Math.round(th/bh),cols=Math.round(tw/bw);for(let j=0;j<rows;j++)for(let i=-1;i<cols;i++){const v=(r2()-.5)*26;c.fillStyle=`rgb(${base[0]+v},${base[1]+v},${base[2]+v})`;c.fillRect((i+(j%2)/2)*w/cols+1,j*h/rows+1,w/cols-2,h/rows-2)}});
 const skin=(y0,y1,z,tex,tw,th)=>{const geo=new THREE.PlaneGeometry(x1-x0,y1-y0),uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(x1-x0)/tw,uv.getY(i)*(y1-y0)/th);add(geo,new THREE.MeshStandardMaterial({map:tex,roughness:.92}),(x0+x1)/2,(y0+y1)/2,z)};
 skin(1.2,T,.1,brick([221,206,174],2,1.2,.25,.085),2,1.2);skin(B0,1.2,.14,brick([142,140,136],2.4,.8,.6,.4),2.4,.8);
 const white=M('#eceae4',{roughness:.6}),glass=M('#34404c',{roughness:.15,metalness:.5}),lit=GM('#44505a',0xffc57e,1.1),sill=M('#8c4f3c',{roughness:.8}),iron=M('#24272a',{metalness:.6,roughness:.5}),steel=M('#b9bec3',{metalness:.75,roughness:.3}),stone=M('#c9c4b8',{roughness:.85}),conc=M('#9d9a93',{roughness:.95}),yellow=M('#e3bb2e',{roughness:.7});
 box(x1-x0,.18,.3,conc,(x0+x1)/2,T-.02,.02);box(x1-x0,.09,.1,sill,(x0+x1)/2,1.22,.16);
 // окна: первый этаж с решётками, этажи 2–5; балконы голубые на 3–5 этажах
 const fr=[],gl=[],gll=[],sl=[],bars=[],ac=[],bal=[],balW=[],balS=[],base=[];
 const win=(x,y,w,h)=>{fr.push([x,y,.13,w,h,.08]);for(const s of[-1,1])(r2()<.16?gll:gl).push([x+s*(w/4-.015),y,.175,w/2-.11,h-.16,.02]);sl.push([x,y-h/2-.06,.17,w+.18,.1,.18],[x,y+h/2+.08,.12,w+.16,.12,.08])};
 const balX=[-10.8,11.2,23.6,36];
 for(let x=-1.4-3.1*5;x<x1-1;x+=3.1){if(x<x0+1)continue;const hasB=balX.some(b=>Math.abs(b-x)<1.6);
  for(let f=1;f<5;f++){const y=5+(f-1)*2.8+.75;win(x,y,1.45,1.5);
   if(hasB&&f>1){bal.push([x,y-.78,.55,2.7,1,.9]);balS.push([x,y-1.31,.55,2.85,.12,1]);balW.push([x,y+.3,.98,2.7,1.15,.05]);for(const k of[-1.34,-.45,.45,1.34])base.push([x+k,y+.3,1.02,.06,1.2,.05]);base.push([x,y+.9,.55,2.85,.1,1])}
   else if(r2()<.2)ac.push([x+1.15,y-.6,.3,.75,.5,.3])}}
 for(const s of[-1,1])for(let k=0;;k++){const x=s*(4.9+3.1*k);if(x<x0+1||x>x1-1)break;win(x,2.8,1.5,1.65);for(let b=-.6;b<=.61;b+=.24)bars.push([x+b,2.8,.23,.035,1.65,.035]);for(const y of[2.15,2.8,3.45])bars.push([x,y,.23,1.5,.035,.035]);if(k%3===1)ac.push([x+1.3,2.6,.3,.75,.5,.3]);
  if(s>0||x<-13.6){fr.push([x,.55,.17,.8,.42,.06]);gl.push([x,.55,.21,.66,.3,.02])}}
 inst(white,fr);inst(glass,gl);inst(lit,gll);inst(sill,sl);inst(iron,bars);inst(white,ac);inst(M('#9fbdd6',{roughness:.6}),bal);inst(conc,balS);inst(glass,balW);inst(white,base);
 // вход: белый портал, две деревянные двери, табличка, козырёк со светильником
 box(6.2,2.55,.1,GM('#e6e3da',0xffc98a,.09),0,2.47,.17);
 // ночью пятно света на крыльце и ступенях
 {const t=canvasTex((c,w,h)=>{const r=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,'rgba(255,205,140,1)');r.addColorStop(1,'rgba(255,180,100,0)');c.fillStyle=r;c.fillRect(0,0,w,h)},64,64,true,false);
  const m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false});nightHooks.push(n=>m.opacity=n*.22);
  const pl=add(new THREE.PlaneGeometry(9,5),m,0,1.235,1.4);pl.rotation.x=-Math.PI/2;pl.renderOrder=2}
 const woodD=M('#a9763f',{roughness:.55}),woodP=M('#8a5c2e',{roughness:.6});
 for(const s of[-1,1]){const x=s*1.6;box(1.66,2.38,.06,woodP,x,2.39,.24);for(const k of[-1,1]){box(.73,2.28,.07,woodD,x+k*.385,2.36,.27);box(.45,.85,.02,woodP,x+k*.385,2.9,.315);box(.45,.75,.02,woodP,x+k*.385,1.8,.315);box(.05,.3,.06,steel,x+k*.09,2.3,.34)}}
 {const t=canvasTex((c,w,h)=>{c.fillStyle='#d9dcd8';c.fillRect(0,0,w,h);c.strokeStyle='#59616a';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#27333f';c.textAlign='center';c.font='700 27px "Golos Text",Arial,sans-serif';['СТОМАТОЛОГИ-','ЧЕСКАЯ','ПОЛИКЛИНИКА'].forEach((s,i)=>c.fillText(s,w/2,80+i*42));c.font='500 22px Arial';c.fillText('ул. Ленина, 123',w/2,240)},256,320,true,false);
  add(new THREE.PlaneGeometry(.78,.98),new THREE.MeshStandardMaterial({map:t,roughness:.5}),0,2.6,.232)}
 box(6.8,.18,1.25,conc,0,3.79,.72);box(6.8,.05,1.25,white,0,3.69,.72);box(.5,.08,.3,GM('#fff4dc',0xffd9a0,3),0,3.63,.55);
 // надпись на фасаде объёмными буквами по серой полосе
 {const t=canvasTex((c,w,h)=>{c.fillStyle='#85827b';c.fillRect(0,0,w,h);c.font='800 92px "Golos Text",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';const s='СТОМАТОЛОГИЧЕСКАЯ ПОЛИКЛИНИКА';c.save();c.translate(w/2,h/2+4);const k=Math.min(1.25,(w-50)/c.measureText(s).width);c.scale(k,1);c.fillStyle='#35332f';c.fillText(s,4/k,5);c.fillStyle='#f3f4f4';c.fillText(s,0,0);c.restore()},2048,128,true,false);
  const m=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:0,roughness:.45,metalness:.2});nightHooks.push(n=>m.emissiveIntensity=n*.13);box(22.4,.98,.08,conc,0,4.45,.15);add(new THREE.PlaneGeometry(22.3,.92),m,0,4.45,.2)}
 // крыльцо и 7 ступеней, расширяющихся книзу; жёлтые кромки, зелёная дорожка у правой двери
 const PH=1.2,N=7,rise=PH/N,tread=.32,PD=1.7;
 for(let i=0;i<N;i++){const y=PH-i*rise,zf=PD+i*tread,l=4.8+i*.3,r=4.8+i*.42;box(l+r,y+.35,zf,stone,(r-l)/2,(y-.35)/2,zf/2);
  box(l+r,.012,i===0||i===N-1?.09:.025,i===0||i===N-1?yellow:conc,(r-l)/2,y+.008,zf-.05);
  box(1.35,.02,i?tread:.55,M('#2f6b3d',{roughness:1}),1.8,y+.014,zf-(i?tread:.55)/2);if(i)box(1.35,rise,.02,M('#285a34',{roughness:1}),1.8,y+rise/2,zf-tread+.012)}
 // пандус влево вдоль стены и перила
 const RL=8.6,xa=-4.8,xb=xa-RL,ang=Math.atan2(PH,RL),rz0=.2,rz1=1.65;
 {const sh=new THREE.Shape();sh.moveTo(xb,-.35);sh.lineTo(xa,-.35);sh.lineTo(xa,PH);sh.lineTo(xb,.03);sh.closePath();add(new THREE.ExtrudeGeometry(sh,{depth:rz1-rz0,bevelEnabled:false}),conc,0,0,rz0)}
 box(Math.hypot(RL,PH),.03,rz1-rz0,stone,(xa+xb)/2,PH/2+.035,(rz0+rz1)/2).rotation.z=ang;
 box(Math.hypot(RL,PH),.035,.09,yellow,(xa+xb)/2,PH/2+.055,rz1-.04).rotation.z=ang;
 const rails=[],posts=[];
 const rail=(a,b,n)=>{const ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2];for(let i=0;i<=n;i++){const k=i/n;posts.push([a[0]+ex*k,a[1]+ey*k+.5,a[2]+ez*k,.05,1,.05])}for(const h of[.55,1])rails.push([V(a[0],a[1]+h,a[2]),V(b[0],b[1]+h,b[2])])};
 const V=(x,y,z)=>new THREE.Vector3(x,y,z);
 rail([xb,0,rz1-.06],[xa,PH,rz1-.06],7);rail([xb,0,rz0+.1],[xa,PH,rz0+.1],7);
 for(const[x,xe]of[[-4.7,-6.5],[4.7,7.2]])if(x>0){rail([x,PH,PD-.1],[xe,0,PD+N*tread-.1],3);rail([x,PH,.3],[x,PH,PD-.1],1)}
 inst(steel,posts);
 {const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.035,1,8),steel,rails.length),o=new THREE.Object3D();rails.forEach(([a,b],i)=>{const d=b.clone().sub(a),len=d.length();o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.scale.set(1,len,1);o.updateMatrix();im.setMatrixAt(i,o.matrix)});g.add(im)}
 g.position.set(dx,gy,dz);g.rotation.y=Math.atan2(nx,nz);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});LM.add(g);
 // площадка перед входом до тротуара
 {const w=(s,d)=>[dx+ux*s+nx*d,dz+uz*s+nz*d];const Q=[w(-15.5,.15),w(14,.15),w(14,11.6),w(-15.5,11.6)];const b=mkB();drapedPoly(Q,.1,3,3,b);const me=new THREE.Mesh(geoFrom(b.p,b.u),LAY('a',roadMat('#8b8985',asfGrain,1,.93,.8)));me.receiveShadow=true;scene.add(me);foot.push(Q)}}
