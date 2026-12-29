// «Олимпик», «Ультра», угол Мира и Щорса
import {THREE} from '../core/loader.js';
import {inPolyL,lerp} from '../core/geo.js';
import {H} from '../core/height.js';
import {RAD} from '../core/sun.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB,polyTris} from '../core/draping.js';
import {asfCurbGeo,asfCurbM,asfGrain,asfPaint} from '../roads/asphalt.js';
import {tileTex} from '../core/surfaces.js';
import {ribbon} from '../roads/roads.js';
import {LAY,roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,glowM,nightHooks} from '../landmarks/common.js';

/* ---------- «ОЛИМПИК», «УЛЬТРА», ПЛОЩАДЬ И ПАРКОВКА НА УГЛУ МИРА И ЩОРСА ---------- */
{let os=24024;const R=()=>(os=(os*16807)%2147483647)/2147483647;
 const mesh=(geo,m,x,y,z,ry=0,cast=true)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;o.castShadow=cast;o.receiveShadow=true;LM.add(o);return o};
 const bx=(w,h,d,m,x,y,z,ry)=>mesh(new THREE.BoxGeometry(w,h,d),m,x,y,z,ry);
 const rod=(a,b,r,m)=>{const d=new THREE.Vector3().subVectors(new THREE.Vector3(...b),new THREE.Vector3(...a)),L=d.length();const o=mesh(new THREE.CylinderGeometry(r,r,L,5),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return o};
 // ребро стены: середина, длина и наружная нормаль
 const edge=(a,b,P)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);let nx=(b[1]-a[1])/L,nz=-(b[0]-a[0])/L;const mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2;if(inPolyL(mx+nx*.3,mz+nz*.3,P)){nx=-nx;nz=-nz}const ry=Math.atan2(nx,nz);return{L,nx,nz,mx,mz,ry,ux:Math.cos(ry),uz:-Math.sin(ry)}};
 // точка на стене: s метров вправо от середины (глядя на фасад), o метров наружу
 const at=(e,s,o)=>[e.mx+e.ux*s+e.nx*o,e.mz+e.uz*s+e.nz*o];
 const wallMat=(L,Hh,draw)=>{const S=28,w=Math.min(2048,Math.round(L*S)),hh=Math.round(Hh*S);
  const tex=lit=>canvasTex(g=>{g.scale(w/L,hh/Hh);if(lit){g.fillStyle='#000';g.fillRect(0,0,L,Hh)}
   const rect=(c,x,y,ww,h2)=>{g.fillStyle=c;g.fillRect(x,Hh-y-h2,ww,h2)};draw(g,rect,lit,L,Hh)},w,hh,true,false);
  const m=M('#ffffff',{map:tex(false),emissive:0xffffff,emissiveMap:tex(true),emissiveIntensity:0,roughness:.75});m.userData.k=.4;glowM.push(m);return m};
 const roofCap=(P,y,m)=>{const B=mkB();for(const p of polyTris(P,50)){B.p.push(p[0],y,p[1]);B.u.push(p[0]/6,p[1]/6)}const o=new THREE.Mesh(geoFrom(B.p,B.u),m);o.receiveShadow=o.castShadow=true;m.side=THREE.DoubleSide;LM.add(o)};
 const signTex=(text,w,h,bg,fg,font)=>canvasTex(g=>{if(bg){g.fillStyle=bg;g.fillRect(0,0,w,h)}else g.clearRect(0,0,w,h);g.fillStyle=fg;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+h*.04,w*.94)},w,h,true,false);
 const sign=(text,W,Hs,bg,fg,x,y,z,ry,k=1.4)=>{const mk=()=>signTex(text,Math.round(W*96),Math.round(Hs*96),bg,fg,`800 ${Math.round(Hs*70)}px "Golos Text",Arial,sans-serif`);const t=mk();/* свечению — отдельная текстура: при map===emissiveMap WebGPU делит один шейдер со стенами и те светятся дневной картинкой */const m=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:mk(),emissiveIntensity:0,transparent:!bg,alphaTest:bg?0:.4,roughness:.5});m.userData.k=k;glowM.push(m);return mesh(new THREE.PlaneGeometry(W,Hs),m,x,y,z,ry,false)};
 const blue=M('#1f4fa6',{roughness:.45,metalness:.35}),white=M('#eceae4',{roughness:.7}),dark=M('#3a4048',{metalness:.5,roughness:.4});

  
 {const P=[[-64,-440],[-43,-451],[-18,-389],[-46,-396]];const ys=P.map(p=>H(p[0],p[1]));const g0=Math.min(...ys),y0=Math.max(...ys)+.1,F1=4.2,FL=3.4,HT=F1+FL*4+.9,LH=F1+FL*2+.9;
  let os2=7575;const olR=()=>(os2=(os2*16807)%2147483647)/2147483647;
  const boxes=new Map(),rods=new Map(),panes=[],lits=[];const Y=new THREE.Vector3(0,1,0),o3=new THREE.Object3D();
  const put=(map,m,mx)=>{let l=map.get(m);if(!l)map.set(m,l=[]);l.push(mx)};
  // фасад: локальные x вправо (глядя снаружи), y от пола, z наружу
  const face=i=>{const e=edge(P[i],P[(i+1)%4],P);const Mx=new THREE.Matrix4().makeRotationY(e.ry).setPosition(e.mx,y0,e.mz);
   const F={e,L:e.L,Mx,
    B:(m,x,y,z,w,h,d,rz=0,rx=0)=>{o3.position.set(x,y,z);o3.rotation.set(rx,0,rz);o3.scale.set(w,h,d);o3.updateMatrix();put(boxes,m,Mx.clone().multiply(o3.matrix))},
    R:(m,a,b,r)=>{const A=new THREE.Vector3(...a),d=new THREE.Vector3(...b).sub(A),L=d.length();o3.position.copy(A).addScaledVector(d,.5);o3.quaternion.setFromUnitVectors(Y,d.normalize());o3.scale.set(r,L,r);o3.updateMatrix();put(rods,m,Mx.clone().multiply(o3.matrix))},
    G:(x,y,z,w,h,c,lit)=>{o3.position.set(x,y,z);o3.rotation.set(0,0,0);o3.scale.set(w,h,1);o3.updateMatrix();const mx=Mx.clone().multiply(o3.matrix);if(lit)lits.push([mx,c]);else panes.push([mx,c])},
    W:(x,y)=>{const v=new THREE.Vector3(x,y,0).applyMatrix4(Mx);return v},
    sign:(text,x,y,z,W,Hs,bg,fg,k=.5)=>{const q=at(e,x,z);sign(text,W,Hs,bg,fg,q[0],y0+y,q[1],e.ry,k)}};return F};
  const frameW=M('#e9ebec',{roughness:.45}),frameD=M('#454b52',{roughness:.4,metalness:.6}),sill=M('#b9bdc1',{roughness:.5,metalness:.4}),
   white=M('#e6e8ea',{roughness:.5,metalness:.15}),silver=M('#b4bcc4',{roughness:.35,metalness:.55}),blueA=M('#2a5298',{roughness:.4,metalness:.3}),granite=M('#56585c',{roughness:.55,metalness:.15}),
   conc=M('#a7a39b',{roughness:.95}),stepM=M('#8f8b84',{roughness:.9}),revB=M('#a3937f',{roughness:.9}),revW=M('#c9cdd1',{roughness:.7}),
   acW=M('#d8dad8',{roughness:.5,metalness:.2}),acD=M('#2e3338',{roughness:.6}),red=M('#6e2a20',{roughness:.65,metalness:.45}),redD=M('#4c2019',{roughness:.7,metalness:.4}),
   solar=M('#1c2740',{roughness:.22,metalness:.55}),doorD=M('#3b3330',{roughness:.6,metalness:.3}),brick=M('#8c5444',{roughness:.9}),roofM=M('#6f7276',{roughness:.9}),eq=M('#c3c6c9',{roughness:.45,metalness:.35});
  const GL=['#35485c','#2c3d50','#40566c','#4f6a82','#263240','#5d7488'],CUR=['#d8d2c4','#e8e6e0','#b9a98c','#9fb0bc','#c7bfae'],LIT=['#ffd9a0','#ffc97e','#fff0d2','#d8e8ff'];
  const pick=a=>a[olR()*a.length|0];
  // окно в проёме: откосы, стекло в глубине, рама с импостами, подоконник, местами шторы и жалюзи
  const win=(F,x,y,w,h,{n=2,rev=revW,fr=frameW,sl=true,pLit=.25,trans=true,d=.26,gl=GL}={})=>{
   F.B(rev,x-w/2-.02,y,-d/2,.06,h+.08,d);F.B(rev,x+w/2+.02,y,-d/2,.06,h+.08,d);F.B(rev,x,y+h/2+.02,-d/2,w+.04,.06,d);F.B(rev,x,y-h/2-.02,-d/2,w+.04,.06,d);
   const pw=w/n;for(let i=0;i<n;i++){const px=x-w/2+pw*(i+.5),lit=olR()<pLit;F.G(px,y,-d+.02,pw,h,lit?pick(LIT):pick(gl),lit);
    const q=olR();if(q<.22)F.G(px-pw*.22*(olR()<.5?1:-1),y,-d+.035,pw*(.3+olR()*.25),h-.08,pick(CUR),false);else if(q<.38){const hh=h*(.2+olR()*.45);F.G(px,y+h/2-hh/2,-d+.035,pw-.06,hh,pick(CUR),false)}}
   for(let i=0;i<=n;i++)F.B(fr,x-w/2+pw*i,y,-d+.07,i===0||i===n?.09:.06,h,.07);
   F.B(fr,x,y+h/2-.035,-d+.07,w,.07,.07);F.B(fr,x,y-h/2+.035,-d+.07,w,.07,.07);
   if(trans&&h>1.5)F.B(fr,x,y+h/2-h*.28,-d+.07,w,.05,.06);
   if(sl)F.B(sill,x,y-h/2-.04,.05,w+.16,.06,.16)};
  // стена с настоящими проёмами
  const wall=(F,openings,paint,outline)=>{const L=F.L,S=new THREE.Shape();(outline||[[-L/2,0],[L/2,0],[L/2,HT],[-L/2,HT]]).forEach(([x,y],i)=>i?S.lineTo(x,y):S.moveTo(x,y));
   for(const[x,y,w,h]of openings){const p=new THREE.Path();p.moveTo(x-w/2,y-h/2);p.lineTo(x-w/2,y+h/2);p.lineTo(x+w/2,y+h/2);p.lineTo(x+w/2,y-h/2);p.closePath();S.holes.push(p)}
   const S2=24,cw=Math.min(2048,Math.round(L*S2)),ch=Math.round(HT*S2);
   const t=canvasTex(g=>{g.scale(cw/L,ch/HT);paint(g,(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x+L/2,HT-y-h,w,h)},L)},cw,ch,true,false);t.repeat.set(1/L,1/HT);t.offset.set(.5,0);
   const o=new THREE.Mesh(new THREE.ShapeGeometry(S),M('#ffffff',{map:t,roughness:.85}));o.applyMatrix4(F.Mx);o.castShadow=o.receiveShadow=true;LM.add(o);
   F.B(granite,0,(g0-y0-.4+.55)/2,.02,L+.14,.55-(g0-y0-.4),.14)};// цоколь
  const panelPaint=(g,rect,L)=>{rect('#d9dde1',-L/2,0,L,HT);for(let x=-L/2;x<L/2;x+=1.25)for(let y=F1;y<HT;y+=1.13){rect(`rgba(${olR()<.5?'255,255,255':'90,105,120'},${olR()*.07})`,x,y,1.25,1.13);rect('rgba(60,70,80,.28)',x,y,.025,1.13);rect('rgba(60,70,80,.28)',x,y,1.25,.025)}rect('#c3c7cb',-L/2,0,L,F1-.5)};
  const beigePaint=(acs)=>(g,rect,L)=>{rect('#a8947d',-L/2,0,L,HT);for(let k=0;k<L*26;k++)rect(`rgba(${olR()<.5?'80,62,45':'225,212,190'},${.03+olR()*.07})`,-L/2+olR()*L,olR()*HT,.3+olR()*1.6,.2+olR()*.9);
   rect('#aeaca8',-L/2,0,L,4.9);for(let k=0;k<L*8;k++)rect(`rgba(70,65,55,${.03+olR()*.07})`,-L/2+olR()*L,olR()*4.8,.2+olR(),.1+olR()*.5);
   for(const y of[7.45,14.3])rect('rgba(70,55,40,.22)',-L/2,y,L,.05);for(let x=-L/2+3.1;x<L/2;x+=3.3)rect('rgba(70,55,40,.16)',x,4.9,.04,HT);
   for(const[x,y]of acs)for(let k=0;k<7;k++)rect(`rgba(45,35,25,${.08+olR()*.12})`,x-.5+olR(),y-.6-1.8*olR(),.06+olR()*.22,.4+1.4*olR())};
  const ac=(F,x,y,dbl)=>{const h=dbl?1.35:.68;F.B(acW,x,y,.24,.92,h,.34);for(const k of dbl?[-.33,.33]:[0]){F.R(acD,[x-.14,y+k,.40],[x-.14,y+k,.425],.27);F.B(acW,x-.14,y+k,.432,.52,.025,.008);F.B(acW,x-.14,y+k,.432,.025,.52,.008)}
   for(const s of[-.34,.34]){F.B(acD,x+s,y-h/2-.04,.24,.05,.05,.42);F.R(acD,[x+s,y-h/2-.3,.02],[x+s,y-h/2-.05,.34],.012)}F.R(acW,[x+.5,y,.04],[x+.5,y-h/2-.45,.04],.014)};
  const bulbs=GM('#d9d2c0',0xffe0b0,.7);

   
  {const F=face(3),L=F.L,X=u=>u-L/2,uG=34.5,open=[];
   const W=(u0,u1,y,h,n)=>open.push([X((u0+u1)/2),y,u1-u0,h,n]);
   W(4.1,8.1,16.05,2.1,4);W(10,15.9,16.05,2.1,6);W(17.8,24.3,16.05,2.1,6);W(30.2,33.2,16.05,2.1,3);
   for(const[a,b]of[[1,3.3],[10.2,12.2],[13.5,15.6],[18,20.5],[23.1,24.6]])W(a,b,12.9,.95,3);
   for(const[a,b]of[[1.3,3.6],[6.5,8.6],[10.5,12.7],[13.8,16.4],[18.3,20.2],[22.2,24.4]])W(a,b,9.5,1.1,3);
   for(const[a,b]of[[1.6,3.8],[6.8,8.9],[10.6,13],[14.1,16.7],[18.6,21.2],[22.6,25.2]])W(a,b,5.9,1,3);
   for(const[a,b]of[[2,3.8],[7,8.8],[13,15.4],[18,19.8]])W(a,b,2.3,1.1,2);
   for(const[a,b]of[[37.7,41],[43,45.6]]){W(a,b,9.3,1.1,3);W(a,b,5.9,1.1,3);W(a,b,2.3,1.1,2)}
   const acs=[[8.4,12.3],[12.4,12.6],[16.2,13.4],[25.2,14.3],[24.8,17],[5.8,9.8],[3.6,7.9],[20.8,9,1],[11.5,5,1],[38.5,9.6,1],[36,7.4],[39.3,7.4],[39.3,2.6],[36.7,2.6],[20.3,1.9],[23.3,1.9]].map(([u,y,d])=>[X(u),y,d]);
   wall(F,open,beigePaint(acs),[[-L/2,0],[L/2,0],[L/2,12],[X(uG),12],[X(uG),HT],[-L/2,HT]]);
   for(const[x,y,w,h,n]of open)win(F,x,y,w,h,{n,rev:revB,trans:false,pLit:.2,d:.2});
   for(const[x,y,d]of acs)ac(F,x,y,d);
   // двери: на площадки пожарной лестницы и служебные внизу
   for(const y of[F1,F1+FL,F1+FL*2,F1+FL*3]){F.B(doorD,X(27),y+1.1,.04,1.15,2.2,.08);F.B(frameD,X(27),y+2.25,.06,1.35,.1,.1)}
   for(const u of[5,30.5]){F.B(doorD,X(u),1.15,.06,1.2,2.3,.08);F.B(conc,X(u),.06,.4,1.8,.18,.7);F.B(silver,X(u),2.55,.45,1.8,.08,.9,0,.18)}
   // наружная пожарная лестница: стойки, площадки на этажах и между ними, марши зигзагом
   const xa=X(26),xb=X(32.2),Z=1.75;for(const x of[xa-1.25,xa+.95,xb-.5,xb+1.2])for(const z of[.25,Z])F.R(red,[x,0,z],[x,HT+.9,z],.07);
   const rail=(a,b)=>{F.R(red,[a[0],a[1]+1.05,a[2]],[b[0],b[1]+1.05,b[2]],.03);F.R(red,[a[0],a[1]+.55,a[2]],[b[0],b[1]+.55,b[2]],.018);const n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.55));for(let i=0;i<=n;i++){const t=i/n,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),z=lerp(a[2],b[2],t);F.R(red,[x,y,z],[x,y+1.05,z],.018)}};
   const land=(x,y,w)=>{F.B(redD,x,y-.04,(.1+Z)/2,w,.08,Z-.1);rail([x-w/2,y,Z],[x+w/2,y,Z])};
   const flight=(x0,y0_,x1,y1,z)=>{for(const s of[-.42,.42])F.R(red,[x0,y0_-.08,z+s],[x1,y1-.08,z+s],.06);const n=Math.round((y1-y0_)/.2);for(let i=1;i<n;i++){const t=i/n;F.B(redD,lerp(x0,x1,t),lerp(y0_,y1,t),z,.3,.045,.84)}rail([x0,y0_,z+.44],[x1,y1,z+.44])};
   const lv=[0,F1,F1+FL,F1+FL*2,F1+FL*3];
   for(let i=0;i<4;i++){const a=lv[i],b=lv[i+1],m=(a+b)/2;flight(xa+.95,a,xb-.5,m,1.28);land(xb+.35,m,1.8);flight(xb-.5,m,xa+.95,b,.58);land(xa-.15,b,2.3)}
   flight(xa+.95,lv[4],xb-.5,HT-.4,1.28);
   // белый вентиляционный короб, растяжки и провода, кронштейны под кровлей
   F.B(eq,X(22.6),12.9,.3,.6,3.6,.5);F.B(eq,X(21.9),11.4,.3,1.6,.5,.5);
   for(const[a,ya,b,yb]of[[13,11.9,17,7.9],[17,7.9,21.5,11.9],[13,11.9,21.5,11.9],[5,8.7,12,10.6],[12,10.6,22,10.4],[2,14.5,20,14.35]])F.R(acD,[X(a),ya,.06],[X(b),yb,.06],.016);
   for(let u=1.6;u<34;u+=3.4){F.R(acD,[X(u),HT-.95,.03],[X(u),HT-.1,.75],.03);F.R(acD,[X(u),HT-.1,.03],[X(u),HT-.1,.75],.03)}
   F.B(silver,X(uG/2),HT+.02,.3,uG+.3,.12,.9);
   // низ стеклянной надстройки: кирпичный пояс и наклонный козырёк
   F.B(brick,X((uG+L)/2),12.05,.06,L-uG,.75,.16);F.B(silver,X((uG+L)/2),11.55,.45,L-uG+.1,.06,.95,0,.2);
   F.B(acD,X(uG)-.1,15,.2,.04,.04,.4);
   // солнечные панели над краем крыши
   for(let u=4.5;u<33;u+=1.62){F.B(solar,X(u),HT+.72,-.25,1.5,.06,1.35,0,.62);for(const k of[-.72,0,.72])F.B(silver,X(u)+k,HT+.73,-.245,.035,.075,1.36,0,.62);F.B(silver,X(u),HT+.73,-.245,1.53,.072,.04,0,.62);F.R(frameD,[X(u),HT-.7,-.7],[X(u),HT+1.05,-.72],.025);F.R(frameD,[X(u),HT-.7,.05],[X(u),HT+.34,.22],.025)}}

   
  const curtain=(F,x0,x1,z)=>{const w=x1-x0,n=Math.round(w/1.15),pw=w/n;F.B(eq,(x0+x1)/2,15.8,z-.75,w,7.6,1.4);
   [[12.1,.75,0],[12.85,1.9,1],[14.75,1.2,0],[15.95,.45,0],[16.4,2.3,1],[18.7,.9,0]].forEach(([y,h,gl])=>{for(let i=0;i<n;i++){const x=x0+pw*(i+.5);if(gl){const lit=olR()<.3;F.G(x,y+h/2,z-.03,pw,h,lit?pick(LIT):pick(['#8fa9bd','#a9bfce','#7d98ae','#b4c8d4']),lit)}else F.B(olR()<.5?silver:revW,x,y+h/2,z-.04,pw-.03,h-.03,.05)}F.B(frameW,(x0+x1)/2,y,z,w,.07,.09)});
   for(let i=0;i<=n;i++)F.B(frameW,x0+pw*i,15.85,z,.07,7.5,.09);F.B(frameW,(x0+x1)/2,19.62,z-.7,w+.15,.16,1.55)};
  {const F=face(3);curtain(F,-F.L/2+34.5,F.L/2+.02,.42)}

  /* юг: служебный бежевый торец */
  {const F=face(2),L=F.L,open=[];for(const y of[5.9,9.5])for(let x=-L/2+(y<11?3:12);x<L/2-2;x+=4.6)open.push([x,y,1.9,1.1,2]);
   for(const x of[-8,0,8])open.push([x,2.3,1.8,1.1,2]);
   const acs=[[-9,8.2],[-2,11.3,1],[6,7.7],[9.5,4.5]];wall(F,open,beigePaint(acs),[[-L/2,0],[L/2,0],[L/2,LH],[-L/2,LH]]);for(const[x,y,w,h,n]of open)win(F,x,y,w,h,{n,rev:revB,trans:false,pLit:.2,d:.2});for(const[x,y,d]of acs)ac(F,x,y,d);
   curtain(F,-L/2-.02,-L/2+9,.42);F.B(brick,-L/2+4.5,12.05,.06,9,.75,.16);F.B(silver,4.5,LH+.02,0,L-9,.12,.4);
   F.B(doorD,4,1.15,.06,1.2,2.3,.08);F.B(conc,4,.06,.4,1.8,.18,.7)}

  /* общая отделка «лицевых» фасадов: пояса, пилястры, парапет */
  const dress=(F,xs,skip)=>{const L=F.L,seg=(m,y,z,h,d)=>{if(skip&&y<HT-1){const a=-L/2,b=-skip,c=skip,e=L/2;F.B(m,(a+b)/2,y,z,b-a,h,d);F.B(m,(c+e)/2,y,z,e-c,h,d)}else F.B(m,0,y,z,L+.1,h,d)};
   seg(blueA,F1-.28,.09,.48,.18);seg(white,F1+.04,.14,.12,.28);for(let f=1;f<4;f++)seg(white,F1+f*FL+.12,.07,.2,.14);seg(white,HT-1,.1,.24,.2);
   F.B(white,0,HT-.1,-.05,L+.3,.2,.5);F.B(silver,0,HT+.03,-.05,L+.36,.07,.58);
   for(const x of xs)F.B(white,x,(F1+HT-1)/2,.11,.26,HT-1-F1,.22)};
  const shop=(F,x,w,door)=>{const y=.55,h=2.85;win(F,x,y+h/2,w,h,{n:Math.max(2,Math.round(w/1.1)),fr:frameD,sl:false,pLit:.5,d:.3,trans:true});
   if(door){F.B(frameD,x-.55,1.65,-.17,.08,2.3,.1);F.B(frameD,x+.55,1.65,-.17,.08,2.3,.1);F.B(frameD,x,1.65,-.18,.06,2.3,.09);F.B(frameD,x,2.82,-.17,1.18,.09,.1);for(const s of[-.14,.14])F.B(silver,x+s,1.55,-.1,.035,.5,.05)}};

  

  const p2GN=['#4a6f66','#43655f','#5a8078','#557a70','#668a82','#3d5c57'];
  const p2tex=(w,h,draw)=>canvasTex(draw,w,h,true,false);
  const p2mat=(w,h,draw,lit,k,o={})=>{const m=GM('#ffffff','#ffffff',k);m.map=p2tex(w,h,g=>draw(g,w,h,false));m.emissiveMap=p2tex(w,h,g=>{if(lit)draw(g,w,h,true);else{g.fillStyle='#000';g.fillRect(0,0,w,h)}});Object.assign(m,{roughness:.55},o);return m};
  /* север: стена с окнами за башней (раскладка окон условная) */
  {const F=face(0),L=F.L,open=[];for(let i=0;i<4;i++){const x=-L/2+10.2+i*3.6;for(let f=0;f<4;f++)open.push([x,F1+f*FL+1.75,1.7,1.7,2]);open.push([x,1.975,2.5,2.85,2])}
   wall(F,open,panelPaint);for(const[x,y,w,h]of open){if(y<F1)shop(F,x,w,false);else win(F,x,y,w,h,{gl:p2GN})}
   F.B(silver,0,F1-.28,.08,L+.1,.3,.16);F.B(silver,0,HT+.03,-.05,L+.36,.12,.58)}
  /* восток: вдоль Мира */
  {const F=face(1),L=F.L,open=[],tall=5.5;
   const up=(x0,x1,n,floors)=>{const st=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+st*(i+.5);for(let f=0;f<floors;f++)open.push([x,F1+f*FL+1.75,st-.14,2.45,2]);open.push([x,1.975,st-.3,2.85,2])}};
   up(tall+.2,25,6,4);up(-L/2+5.6,-6,6,2);
   for(const x of[-L/2+1.5,-L/2+4.1])for(let f=0;f<2;f++)open.push([x,F1+f*FL+1.75,2.45,2.45,2]);
   const pass=[-L/2+2.8,1.75,4.4,3.3];
   wall(F,[...open,pass],panelPaint,[[-L/2,0],[L/2,0],[L/2,HT],[tall,HT],[tall,LH],[-L/2,LH]]);
   for(const[x,y,w,h]of open){if(y<F1)shop(F,x,w,false);else win(F,x,y,w,h,{gl:p2GN,sl:false,rev:frameD,d:.14})}
   // проезд во двор у южного торца
   {const[x,y,w,h]=pass,dk=M('#23252a',{roughness:1});F.B(dk,x,y,-2.6,w,h,.1);for(const k of[-1,1])F.B(revB,x+k*(w/2+.03),y,-1.3,.08,h,2.6);F.B(revB,x,y+h/2+.03,-1.3,w,.08,2.6)}
   // пояса и карнизы
   for(const[x0,x1,top,fl]of[[tall,25.4,HT,4],[-L/2,-5.6,LH,2]]){const w=x1-x0,cx=(x0+x1)/2;for(let f=0;f<=fl;f++)F.B(silver,cx,F1+f*FL+.06,.07,w,.26,.14);F.B(white,cx,top-.1,-.05,w+.2,.24,.5);F.B(silver,cx,top+.05,-.05,w+.26,.08,.58)}
   for(const x of[tall+.12,-6.2,-L/2+.14])F.B(white,x,(x>0?HT:LH)/2+F1/2,.1,.28,(x>0?HT:LH)-F1,.2);
   const sg=(t,x,w,bg,fg,y=F1-.28,z=.26,h=.62)=>F.sign(t,x,y,z,w,h,bg,fg,.4);
   sg('МАГНИТ',21.6,5,'#c8102e','#ffffff');sg('БАНК ХОУМ КРЕДИТ',13.2,8,'#3b3438','#ffffff');sg('ЛОМБАРД',7.6,2.6,'#f4f4f4','#b3171f');
   sg('АЛКОТЕКА',-14,6.4,'#3a241c','#f3e4c4');sg('МАГНИТ',-23.5,4.6,'#c8102e','#ffffff');
   // выпуклый эркер между высоким блоком и южным крылом
   {const chord=11.4,sag=2.2,r=((chord/2)**2+sag*sag)/(2*sag),a=Math.asin(chord/2/r),o=new THREE.Vector3(-.2,0,sag-r).applyMatrix4(F.Mx),H_=LH+.35;
    const m=p2mat(512,512,(g,w,h,lit)=>{const Y=v=>h*(1-v/H_);g.fillStyle=lit?'#000':'#cfd3d6';g.fillRect(0,0,w,h);
      for(const[y0_,y1]of[[.5,3.3],[F1+.4,F1+FL-.2],[F1+FL+.25,F1+FL*2-.1]])for(let i=0;i<10;i++){const x=i*w/10;g.fillStyle=lit?((i*7+(y0_|0))%4?'#000':'#c99f62'):p2GN[(i*5+(y0_|0))%6];g.fillRect(x+4,Y(y1),w/10-8,Y(y0_)-Y(y1));if(!lit){g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x+4,Y(y1),w/10-8,(Y(y0_)-Y(y1))*.3)}}},true,.45,{metalness:.25,roughness:.3});
    const ry=F.e.ry;mesh(new THREE.CylinderGeometry(r,r,H_,24,1,true,ry-a,a*2),m,o.x,y0+H_/2,o.z);
    for(const[y,h,rr]of[[LH+.45,.3,.14],[F1-.05,.22,.35]])mesh(new THREE.CylinderGeometry(r+rr,r+rr,h,24,1,false,ry-a-.01,a*2+.02),silver,o.x,y0+y,o.z);
    for(const[t,u,bg,fg]of[['билайн',-2.3,'#ffcc00','#111111'],['СВЯЗНОЙ',2,'#f2f2f2','#e2231a']])F.sign(t,u,F1-.62,sag+.3,3.8,.55,bg,fg,.4)}
  }
  /* угловая башня на северо-восточном углу: вход «КРК Олимпик» */
  {const c0=P[0],c1=P[1],c2=P[2],un=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]);return[(b[0]-a[0])/l,(b[1]-a[1])/l]},u0=un(c1,c0),u2=un(c1,c2);
   const R_=6.2,cx=c1[0]+(u0[0]+u2[0])*3.5,cz=c1[1]+(u0[1]+u2[1])*3.5,th=Math.atan2(-(u0[0]+u2[0]),-(u0[1]+u2[1])),TH=HT+1.1,N=32;
   const body=p2mat(1024,512,(g,w,h,lit)=>{const Y=v=>h*(1-v/TH);g.fillStyle=lit?'#000':'#d5d9dc';g.fillRect(0,0,w,h);
     for(const[a,b]of[[.5,3.45],...[0,1,2,3].map(f=>[F1+f*FL+.45,F1+f*FL+FL-.25])])for(let i=0;i<N;i++){const x=i*w/N,v=(i*13+(a*3|0))%7;g.fillStyle=lit?(v<2?(a<1?'#e8c48a':'#b8905a'):'#000'):a<1?'#3d4b55':p2GN[v%6];g.fillRect(x+3,Y(b),w/N-6,Y(a)-Y(b));
       if(!lit){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+3,Y(b),w/N-6,(Y(a)-Y(b))*.28);g.fillStyle='#d5d9dc';g.fillRect(x,Y(a+(b-a)*.3)-2,w/N,3)}}},true,.5,{metalness:.25,roughness:.3});
   mesh(new THREE.CylinderGeometry(R_,R_,TH,48,1,true),body,cx,y0+TH/2,cz);
   for(const[y,h,rr,m]of[[TH+.1,.35,.18,silver],[TH-.35,.1,.1,white],[F1+.1,.22,.16,silver]])mesh(new THREE.CylinderGeometry(R_+rr,R_+rr,h,48),m,cx,y0+y,cz);
   mesh(new THREE.CylinderGeometry(R_+.02,R_+.02,y0-g0+.9,48,1,true),granite,cx,(y0+g0-.4+.5-.0)/2,cz);
   const arc=(y,h,len,draw,cw,ch,{off=0,r=.09,k=.45,cut=false,lit=true}={})=>{const m=p2mat(cw,ch,(g,w,hh,night)=>draw(g,w,hh),lit,k,cut?{transparent:true,alphaTest:.4,side:THREE.DoubleSide}:{});const a=len/(R_+r);mesh(new THREE.CylinderGeometry(R_+r,R_+r,h,24,1,true,th+off-a/2,a),m,cx,y0+y,cz,0,false)};
   const txt=(g,t,x,y,px,col,mw,wt=800)=>{g.font=`${wt} ${px}px "Golos Text",Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.fillText(t,x,y,mw)};
   arc(TH+1.05,1.55,10,(g,w,h)=>{g.clearRect(0,0,w,h);txt(g,'ЭЛЬДОРАДО',w/2,h/2+6,150,'#e01b24',w-20,900)},1024,176,{cut:true,k:.7});
   arc(F1+FL*2+.25+FL*.5,.7,6,(g,w,h)=>{g.clearRect(0,0,w,h);txt(g,'ФИТНЕС КЛУБ',w/2,h/2,70,'#ffffff',w-10)},640,80,{cut:true,k:.35});
   arc(F1+FL*1.5+.1,2.5,8,(g,w,h)=>{g.fillStyle='#e9e7e2';g.fillRect(0,0,w,h);txt(g,'КРАСНАЯ ЦЕНА',w/2,62,84,'#c4161c',w-30,900);txt(g,'ОДЕЖДА и ОБУВЬ',w/2,160,72,'#26211f',w-30);txt(g,'для всей семьи',w/2,246,54,'#26211f',w-60,600)},768,288,{k:.3});
   arc(F1+.55,1.7,8.6,(g,w,h)=>{g.fillStyle='#c4141c';g.fillRect(0,0,w,h);txt(g,'ОЛИМПИК',w/2-30,h/2+6,124,'#ffffff',w-200,900);txt(g,'КРК',w-66,40,40,'#ffffff',90)},1024,208,{r:.4,k:.6});
   // вход: двери по дуге, козырёк, крыльцо
   arc(1.95,3,5,(g,w,h)=>{g.fillStyle='#26303a';g.fillRect(0,0,w,h);for(let i=0;i<4;i++){g.fillStyle='#8fb0c4';g.fillRect(i*w/4+10,12,w/4-20,h-24);g.fillStyle='#c9ced2';g.fillRect(i*w/4+(i%2?18:w/4-30),h*.45,8,h*.22)}},512,320,{r:.06,k:.35});
   mesh(new THREE.CylinderGeometry(R_+1,R_+1,.14,32,1,false,th-.55,1.1),silver,cx,y0+3.55,cz);
   for(const[r,y]of[[R_+.9,.34],[R_+1.25,.18]])mesh(new THREE.CylinderGeometry(r,r,y+y0-g0+.3,32,1,false,th-.5,1),conc,cx,(y0+y+g0-.3)/2,cz);
   globalThis.p2tower=[cx,cz,th,R_];}

   

  /* крыша: кровля, парапет уже на стенах, оборудование, будка выхода, антенна */
  const p2T1=[-32.5,-425],p2T3=[-50.9,-408],p2Y=(x,z)=>y0+((x-p2T3[0])*(p2T1[1]-p2T3[1])-(z-p2T3[1])*(p2T1[0]-p2T3[0])<0?LH:HT)-.7;
  roofCap([P[0],P[1],p2T1,p2T3],y0+HT-.7,roofM);roofCap([p2T3,p2T1,P[2],P[3]],y0+LH-.7,roofM);
  {const dx=p2T1[0]-p2T3[0],dz=p2T1[1]-p2T3[1],L=Math.hypot(dx,dz),h=HT-LH+.7;bx(L,h,.2,M('#c9cdd1',{roughness:.8}),(p2T1[0]+p2T3[0])/2,y0+LH-.7+h/2,(p2T1[1]+p2T3[1])/2,Math.atan2(-dz,dx))}
  {const F=face(0),I=new THREE.Matrix4(),B=(m,x,z,w,h,d,ry=.39,dy=0)=>{o3.position.set(x,p2Y(x,z)+h/2+dy,z);o3.rotation.set(0,ry,0);o3.scale.set(w,h,d);o3.updateMatrix();put(boxes,m,o3.matrix.clone())};
   for(const[x,z]of[[-47,-433],[-41,-420],[-36,-408],[-31,-399]]){B(eq,x,z,2.6,1.15,1.6);for(const s of[-.65,.65]){const c=Math.cos(.39),sn=Math.sin(.39);B(acD,x+c*s,z-sn*s,.85,.05,.85,.39,1.16);B(acD,x+c*s,z-sn*s,.85,.05,.85,1.17,1.165)}B(conc,x,z,2.9,.15,1.9)}
   B(white,-48,-421,4.2,2.3,3.2);B(silver,-48,-421,4.5,.12,3.5,.39,2.3);B(doorD,-48+.6,-421+1.55,1,1.9,.08);
   for(const[x,z]of[[-52,-429],[-44,-412],[-39,-401],[-35,-418],[-46,-442]]){B(eq,x,z,.35,.9,.35);B(acD,x,z,.55,.1,.55,.39,.9)}
   B(eq,-44,-427,.5,.4,9,.39,.1);
   for(const[dx,h]of[[0,4.5],[.9,3]]){B(frameD,-33+dx,-404,.07,h,.07)}B(frameD,-33,-404,1,.06,.06,0,3.8);
   // парапет тыла и юга со стороны крыши
  }
  const uBox=new THREE.BoxGeometry(1,1,1),uCyl=new THREE.CylinderGeometry(1,1,1,6),uPl=new THREE.PlaneGeometry(1,1);
  const emit=(geo,m,list,cast=true)=>{const im=new THREE.InstancedMesh(geo,m,list.length);list.forEach((x,i)=>im.setMatrixAt(i,x));im.castShadow=cast;im.receiveShadow=true;im.computeBoundingSphere();LM.add(im);return im};
  boxes.forEach((l,m)=>emit(uBox,m,l));rods.forEach((l,m)=>emit(uCyl,m,l));
  const glass=M('#ffffff',{roughness:.12,metalness:.32}),litM=GM('#ffffff',0xffb060,.17);
  for(const[list,m]of[[panes,glass],[lits,litM]]){const im=emit(uPl,m,list.map(a=>a[0]),false);const c=new THREE.Color();list.forEach((a,i)=>im.setColorAt(i,m===litM?c.set(GL[i%GL.length]):c.set(a[1])))}
  // свет на крыльце вечером
  {const t=canvasTex((c,w,h)=>{const g_=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g_.addColorStop(0,'rgba(255,205,140,1)');g_.addColorStop(1,'rgba(255,180,100,0)');c.fillStyle=g_;c.fillRect(0,0,w,h)},64,64,true,false);
   const m=new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});nightHooks.push(n=>{m.opacity=n*.3;m.visible=n>.01});
   const[tx,tz,th,tr]=globalThis.p2tower,o=new THREE.Mesh(new THREE.PlaneGeometry(11,7),m),q=[tx+Math.sin(th)*(tr+2.6),tz+Math.cos(th)*(tr+2.6)];o.rotation.set(-Math.PI/2,0,th);o.position.set(q[0],y0+.48,q[1]);o.renderOrder=2;LM.add(o)}
  // отмостка: тёмный водосток по стыку плитки и цоколя
  {const Q=P.map(p=>[-41+(p[0]+41)*1.0,-420+(p[1]+420)*1.0]);const B=mkB();ribbon(Q.concat([Q[0]]),1.1,.092,B,1);const o=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#77746f',tileTex,1,.93,.6));o.receiveShadow=true;scene.add(o)}
 }

  
 {const A=[-70,-457],B=[-74,-467],C=[-58,-475],E=[-54,-465];const to=(p,q,d)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]);return[p[0]+(q[0]-p[0])*d/L,p[1]+(q[1]-p[1])*d/L]};
  const E1=to(E,A,3),E2=to(E,C,3),P=[A,B,C,E2,E1],full=[A,B,C,E];const ys=full.map(p=>H(p[0],p[1]));const g0=Math.min(...ys),y0=Math.max(...ys)+.1,HT=9;
  const arch=(g,c,x,y,w,h,Hh)=>{g.fillStyle=c;g.beginPath();const t=Hh-y-h;g.moveTo(x,Hh-y);g.lineTo(x,t+w/2);g.arc(x+w/2,t+w/2,w/2,Math.PI,0);g.lineTo(x+w,Hh-y);g.closePath();g.fill()};
  P.forEach((a,i)=>{const b=P[(i+1)%P.length],e=edge(a,b,P),door=i===3;
   const m=wallMat(e.L,HT,(g,rect,lit,L,Hh)=>{if(!lit){rect('#d3d6da',0,0,L,HT);for(let k=0;k<260;k++)rect(`rgba(0,0,0,${.02+R()*.04})`,R()*L,R()*HT,.3,.12);
      rect('#8d8274',0,0,L,1.7);for(let y=0;y<1.6;y+=.3)for(let x=0;x<L;){const w=.3+R()*.45;rect(['#a2937f','#776d62','#b3a48d','#857562','#6c655d'][R()*5|0],x+.03,y+.03,w-.05,.25);x+=w}
      rect('#eceef0',0,1.7,L,.14);rect('#eceef0',0,4.85,L,.25)}
     if(door){if(!lit){rect('#d8d8d4',L/2-1.3,1,2.6,3);rect('#c2261d',L/2-1.1,1,2.2,2.8);for(const x of[-.85,.15])rect('#3b4650',L/2+x,2.1,.7,1.4);rect('#c2261d',L/2-1.3,3.8,2.6,.9);rect('#4a5560',L/2-.9,5.6,1.8,2.3);rect('#eef0f2',L/2-.04,5.6,.08,2.3)}else{for(const x of[-.85,.15])rect('#ffd99a',L/2+x,2.1,.7,1.4);rect('#c8a878',L/2-.85,5.65,1.7,2.2)}return}
     const n=Math.max(1,Math.floor(L/3.9)),st=L/n;
     for(let c=0;c<n;c++){const x=c*st+st/2;
      if(!lit){rect('#c3c7cc',x-st/2+.12,1.85,.35,6.6);rect('#f3f4f5',x-.82,2.3,1.64,2.3);rect('#44505e',x-.7,2.4,1.4,2.1);rect('#f3f4f5',x-.05,2.4,.1,2.1);rect('#f3f4f5',x-.7,3.7,1.4,.08);for(let y=2.6;y<4.4;y+=.45)rect('rgba(230,232,235,.5)',x-.7,y,1.4,.04);
       arch(g,'#f3f4f5',x-.88,5.35,1.76,2.95,Hh);arch(g,'#4d5b6c',x-.73,5.47,1.46,2.68,Hh);rect('#f3f4f5',x-.05,5.47,.1,2.68);for(const y of[6.3,7.15])rect('#f3f4f5',x-.73,y,1.46,.08)}
      else{if(R()<.6)rect('#ffd596',x-.68,2.42,1.36,2.05);if(R()<.4)arch(g,'#ffd596',x-.71,5.49,1.42,2.64,Hh)}}});
   mesh(new THREE.PlaneGeometry(e.L,HT),m,e.mx,y0+HT/2,e.mz,e.ry);
   bx(e.L,y0-g0+.4,.1,M('#776d62'),e.mx-e.nx*.06,(y0+g0-.4)/2,e.mz-e.nz*.06,e.ry)});
  // широкий синий карниз и металлическая вальмовая крыша (накрывают и срезанный угол)
  const Q=full.map(p=>[-64+(p[0]+64)*1.1,-466+(p[1]+466)*1.17]);
  full.forEach((a,i)=>{const e=edge(Q[i],Q[(i+1)%4],Q);bx(e.L+.05,.75,.18,blue,e.mx-e.nx*.09,y0+HT+.3,e.mz-e.nz*.09,e.ry);for(let s=-e.L/2;s<=e.L/2;s+=.55){const q=at(e,s,.02);bx(.07,.75,.04,M('#3a6fc4'),q[0],y0+HT+.3,q[1],e.ry)}});
  roofCap(Q,y0+HT-.06,M('#dfe2e4'));
  {const roofM=M('#2259ae',{roughness:.4,metalness:.45,side:THREE.DoubleSide}),rib=M('#173f82',{roughness:.45,metalness:.4});
   const y=y0+HT+.66,m1=[(Q[0][0]+Q[1][0])/2,(Q[0][1]+Q[1][1])/2],m2=[(Q[2][0]+Q[3][0])/2,(Q[2][1]+Q[3][1])/2],r1=[m1[0]*.72+m2[0]*.28,y+2.6,m1[1]*.72+m2[1]*.28],r2=[m1[0]*.28+m2[0]*.72,y+2.6,m1[1]*.28+m2[1]*.72];
   const q=Q.map(p=>[p[0],y,p[1]]),pos=[];const tri3=(...v)=>v.forEach(p=>pos.push(...p));tri3(q[0],q[1],r1);tri3(q[1],q[2],r2);tri3(q[1],r2,r1);tri3(q[2],q[3],r2);tri3(q[3],q[0],r1);tri3(q[3],r1,r2);
   const o=new THREE.Mesh(geoFrom(pos),roofM);o.castShadow=o.receiveShadow=true;LM.add(o);[[0,r1],[1,r1],[2,r2],[3,r2]].forEach(([i,r])=>rod(q[i],r,.09,rib));rod(r1,r2,.11,rib)}
  // угловой вход: крыльцо, ступени, балкон с коваными перилами, колонна, вывеска
  const d=edge(E2,E1,P);const pt=(s,o,y)=>{const q=at(d,s,o);return[q[0],y0+y,q[1]]};
  const rail=(a,b,h=1)=>{const n=Math.max(2,Math.round(Math.hypot(b[0]-a[0],b[2]-a[2])/.22));rod([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.045,blue);rod([a[0],a[1]+.14,a[2]],[b[0],b[1]+.14,b[2]],.025,blue);for(let i=0;i<=n;i++){const t=i/n,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t),z=lerp(a[2],b[2],t);rod([x,y,z],[x,y+h,z],i%n?.016:.045,blue)}};
  const stone=M('#8f8a82',{roughness:.9});
  let c=pt(0,.9,0);bx(3.8,y0-g0+1.1,1.8,stone,c[0],y0+1-(y0-g0+1.1)/2,c[2],d.ry);
  for(let i=0;i<5;i++){c=pt(0,1.95+i*.3,0);const top=1-(i+1)*.167;bx(2.4,top+.3,.3,stone,c[0],y0+top/2-.15,c[2],d.ry)}
  for(const s of[-1.2,1.2])rail(pt(s,1.8,1),pt(s,3.3,.1),.95);
  rail(pt(-1.85,1.75,1),pt(-1.2,1.75,1));rail(pt(1.2,1.75,1),pt(1.85,1.75,1));rail(pt(-1.85,0,1),pt(-1.85,1.75,1));rail(pt(1.85,0,1),pt(1.85,1.75,1));
  c=pt(0,.55,0);bx(4,.24,1.1,white,c[0],y0+5,c[2],d.ry);rail(pt(-1.95,1.05,5.12),pt(1.95,1.05,5.12),1.05);rail(pt(-1.95,0,5.12),pt(-1.95,1.05,5.12),1.05);rail(pt(1.95,0,5.12),pt(1.95,1.05,5.12),1.05);
  c=pt(2.1,.75,0);bx(.45,HT-1,.45,M('#cfd2d6'),c[0],y0+1+(HT-1)/2,c[2],d.ry);
  // вывеска развёрнута к площади
  {const q=pt(.25,1.3,0),ry=Math.atan2(.6,.8);bx(3.5,1.4,.16,M('#b51f18'),q[0]-.06,y0+4.15,q[2]-.08,ry);sign('Ультра',3.4,1.3,'#d0261d','#ffffff',q[0],y0+4.15,q[2]+.02,ry,.45)}
   
  {const top=HT+.68,o=2.45;rail(pt(-1.4,o,top),pt(1.4,o,top),.55);const c=pt(0,o,top),k=M('#3f4650',{metalness:.6,roughness:.4}),ux=d.ux,uz=d.uz;rod([c[0],c[1],c[2]],[c[0],c[1]+1.2,c[2]],.04,k);
   const P3=(u,y)=>[c[0]+ux*u,c[1]+y,c[2]+uz*u];for(const[a_,b_,r]of[[[-.55,.95],[-.2,1.3],.07],[[-.2,1.3],[.3,1.35],.13],[[.3,1.35],[.65,1.15],.07],[[0,1.38],[-.05,1.62],.05],[[-.55,.95],[-.72,1.2],.04]])rod(P3(...a_),P3(...b_),r,k)}
  // белые решётки перед цоколем, как на снимке
  const f=edge(E1,A,P);for(const s of[-2,2.2,5.2]){const q=at(f,s,.25);for(let k=-.9;k<=.9;k+=.22)rod([q[0]+f.ux*k,y0+.15,q[1]+f.uz*k],[q[0]+f.ux*k,y0+1.15,q[1]+f.uz*k],.018,white);for(const y of[.2,.65,1.15])rod([q[0]-f.ux*.9,y0+y,q[1]-f.uz*.9],[q[0]+f.ux*.9,y0+y,q[1]+f.uz*.9],.025,white)}}

 /* --- площадь: плитка с полукруглым заходом за «Олимпик», бордюры, стоянка --- */
 const Ot=[-37,-460],u=[-.879,.478],v=[-.478,-.879];const Rd=(t,o)=>[Ot[0]+u[0]*t+v[0]*o,Ot[1]+u[1]*t+v[1]*o];
 const tile=canvasTex((g,w,h)=>{g.fillStyle='#8f8a82';g.fillRect(0,0,w,h);const q=w/16;for(let y=0;y<16;y++)for(let x=-1;x<8;x++){const c=R(),band=y%8===0;g.fillStyle=band?(c<.5?'#a8695a':'#9c5f52'):c<.33?'#d8d3c9':c<.66?'#cbc6bc':'#c2bcb1';g.fillRect(x*q*2+(y%2)*q+1,y*q+1,q*2-2,q-2)}},512,512);
 const tileM=roadMat('#d2ccc2',tile,1,.92,.6),curbM=asfCurbM(2),accM=roadMat('#a4685a',tileTex,1,.9,.5),asM=LAY('a',roadMat('#55575a',asfGrain,1,.92,1)),lineM=LAY('m',asfPaint());
 const lay=(B,m)=>{const o=new THREE.Mesh(geoFrom(B.p,B.u),m);o.receiveShadow=true;scene.add(o)};
 const NW=[-64,-440],arc=(r,a0,a1,n=18)=>{const P=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*RAD;P.push([NW[0]+Math.cos(a)*r,NW[1]+Math.sin(a)*r])}return P};
 const outer=[[-44,-456.5],[-47,-463],[-50,-470],[-55,-481],[-60,-487],[-68,-486.5],[-74.5,-483],[-79,-477],[-81.6,-469],[-83.5,-460],[-83.8,-451],[-78.3,-440.6],[-74,-440],[-73,-436],[-70.5,-431.5],[-67.5,-427.5],[-57,-406.5],[-54,-403.5],[-50.5,-404]];
 {const P=outer.concat([[-49.5,-408],[-64,-440],[-43,-451]]);const B=mkB();drapedPoly(P,.079,4,4,B,.5);lay(B,tileM);foot.push(P)}
 {const B=mkB();ribbon(outer.slice(1,12),.34,.19,B,2);ribbon(outer.slice(13),.34,.19,B,2);const o=new THREE.Mesh(asfCurbGeo(B),curbM);o.receiveShadow=true;scene.add(o)}
 // дуги рисунка на полукруглом заходе
 {const B=mkB();ribbon(arc(9,118,162),.55,.088,B,1);ribbon(arc(5,114,166),.45,.088,B,1);
  for(const s of[13,19,25,31]){const a=[-64+.378*s,-440+.926*s];ribbon([a,[a[0]-.926*6.6,a[1]+.378*6.6]],.45,.088,B,1)}lay(B,accM)}
 // асфальт с разметкой перед «Ультрой» и на западной части площади
 {const B=mkB();drapedPoly([Rd(9,2),Rd(34,2),Rd(34,7.6),Rd(9,7.6)],.082,4,8,B);drapedPoly([Rd(34,2),Rd(44.6,2),Rd(44.6,14),Rd(34,14)],.083,4,8,B);lay(B,asM);
  const C=mkB();ribbon([Rd(9,7.75),Rd(34,7.75)],.3,.2,C,2);lay(C,curbM);
  const Ln=mkB();for(let t=10;t<=33.4;t+=2.6)ribbon([Rd(t,2.4),Rd(t,7.3)],.12,.092,Ln,1);
  for(const[o0,o1]of[[2.4,7.3],[8.8,13.6]])for(let t=34;t<=44.5;t+=2.6)ribbon([Rd(t,o0),Rd(t,o1)],.12,.093,Ln,1);lay(Ln,lineM)}
 // места для стоящих машин (сами модели ставит отдельный блок машин по globalThis.carSpots): центр размеченного места, перёд в +z локально
 const rn=Math.atan2(v[0],v[1]),ra=Math.atan2(u[0],u[1]),spot=(t,o,a)=>(globalThis.carSpots??=[]).push([...Rd(t,o),a]);
 for(const t of[13.9,21.7,29.5])spot(t,4.85,rn);// вдоль «Ультры»
 for(const t of[37.9,43.1])spot(t,4.85,rn);for(const t of[35.3,37.9,43.1])spot(t,11.2,rn);// западная стоянка
 spot(12.2,-3.35,ra);spot(30,-3.35,ra);// вдоль стены «Олимпика»
 /* --- синие двухшаровые фонари и белые вазоны с туями --- */
 const globe=GM('#f4f1e6',0xffe2b0,.9);const pool=new THREE.MeshBasicMaterial({map:poolTex0(),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8});
 function poolTex0(){return canvasTex((g,w,h)=>{const r=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);r.addColorStop(0,'rgba(255,205,135,1)');r.addColorStop(.5,'rgba(255,180,100,.3)');r.addColorStop(1,'rgba(255,170,90,0)');g.fillStyle=r;g.fillRect(0,0,w,h)},128,128,true,false)}
 nightHooks.push(n=>{pool.opacity=.24*n;pool.visible=n>.01});
 const lamp=(x,z,ry)=>{const y=H(x,z),c=Math.cos(ry),s=-Math.sin(ry);rod([x,y,z],[x,y+4.6,z],.075,blue);mesh(new THREE.CylinderGeometry(.14,.2,.6,8),blue,x,y+.3,z);mesh(new THREE.ConeGeometry(.12,.55,6),blue,x,y+4.85,z);
  for(const k of[-1,1]){const gx=x+c*.52*k,gz=z+s*.52*k;rod([x,y+3.85,z],[gx,y+3.7,gz],.04,blue);rod([x,y+4.4,z],[x+c*.3*k,y+4.0,z+s*.3*k],.03,blue);mesh(new THREE.SphereGeometry(.27,14,10),globe,gx,y+3.98,gz,0,false)}
  const p=mesh(new THREE.PlaneGeometry(9,9),pool,x,y+.14,z,0,false);p.rotation.x=-Math.PI/2;p.receiveShadow=false};
 const pot=M('#eeebe4',{roughness:.8}),thuja=M('#3f6b35',{roughness:1,flatShading:true});
 const vase=(x,z)=>{const y=H(x,z);mesh(new THREE.CylinderGeometry(.16,.24,.18,10),pot,x,y+.18,z);mesh(new THREE.CylinderGeometry(.48,.3,.6,12),pot,x,y+.56,z);mesh(new THREE.ConeGeometry(.34,1.25,9),thuja,x,y+1.45,z)};
 const lr=Math.atan2(-u[1],u[0]);
 for(const t of[9.5,19,26,33.3])lamp(...Rd(t,8.5),lr);
 for(const[x,z]of[[-48.5,-463.5],[-54,-476],[-68,-485],[-80,-468],[-72.5,-437],[-61,-417]])lamp(x,z,x<-60?1.2:.4);
 for(const t of[17.3,23.5,30])vase(...Rd(t,10.2));
 for(const s of[10,42])vase(-64+.378*s-.926*1.1,-440+.926*s+.378*1.1);
}
