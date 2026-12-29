// Стадион «Химик»
import {THREE,TSL} from '../core/loader.js';
import {lerp,mobile} from '../core/geo.js';
import {H} from '../core/height.js';
import {float,mix,scene,texture,uSnow,uWet,uv,vec3} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom,mkB,subTri} from '../core/draping.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,glowM,nightHooks} from '../landmarks/common.js';

 
{let s0=4099;const R=()=>{s0=(s0*16807)%2147483647;return(s0-1)/2147483646};
 /* местная система: a — вдоль поля (на юг-юго-запад), b — поперёк (b>0 — на восток) */
 const C=[-47.5,-304.5],U=[.425,.905],N=[.905,-.425],S=43,RO=39.2,RI=31.9,LANE=(RO-RI)/6;
 const W=(a,b)=>[C[0]+U[0]*a+N[0]*b,C[1]+U[1]*a+N[1]*b];
 const RYa=Math.atan2(-U[1],U[0]),RYb=Math.atan2(-N[1],N[0]); // поворот коробки: локальная ось X вдоль a или вдоль b
 const bat=new Map(),o=new THREE.Object3D(),boxG=new THREE.BoxGeometry(1,1,1),cylG=new THREE.CylinderGeometry(.5,.5,1,6);
 const inst=(g,m,x,y,z,ry,sx,sy,sz,rx=0,rz=0)=>{let k=bat.get(m);if(!k)bat.set(m,k=new Map());let l=k.get(g);if(!l)k.set(g,l=[]);o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(sx,sy,sz);o.updateMatrix();l.push(o.matrix.clone())};
 const box=(m,x,y,z,ry,sx,sy,sz,rx=0,rz=0)=>inst(boxG,m,x,y,z,ry,sx,sy,sz,rx,rz);
 const vA=new THREE.Vector3(),vB=new THREE.Vector3(),vY=new THREE.Vector3(0,1,0),qq=new THREE.Quaternion();
 const rod=(m,p,q,r)=>{vA.set(...p);vB.set(...q).sub(vA);const L=vB.length();if(L<.01)return;qq.setFromUnitVectors(vY,vB.normalize());let k=bat.get(m);if(!k)bat.set(m,k=new Map());let l=k.get(cylG);if(!l)k.set(cylG,l=[]);l.push(new THREE.Matrix4().compose(new THREE.Vector3((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2),qq,new THREE.Vector3(r*2,L,r*2)))};
 const add=(g,m,x,y,z,ry=0)=>{const me=new THREE.Mesh(g,m);me.position.set(x,y,z);me.rotation.y=ry;me.castShadow=me.receiveShadow=true;LM.add(me);return me};
 const white=M('#eceae4',{roughness:.6}),conc=M('#b7b4ad',{roughness:.9}),concD=M('#77787a',{roughness:.9}),wall=M('#cfd2d3',{roughness:.85}),
  seatM=M('#2856af',{roughness:.55}),green=M('#1f6a4c',{roughness:.5,metalness:.4}),gray=M('#8b9196',{roughness:.45,metalness:.55}),dark=M('#2c3138',{roughness:.55,metalness:.3}),
  blueR=M('#1f58c4',{roughness:.45,metalness:.3});
 seatM.emissive.set('#14338f');seatM.emissiveIntensity=0;seatM.userData.k=.14;glowM.push(seatM);

 /* ---- покрытия: одна поверхность на каждое место, разметка нарисована в текстуре (ничего не рябит) ---- */
 const uFlood=TSL.uniform(0);nightHooks.push(n=>{uFlood.value=n*.11}); // мягкий свет прожекторов на покрытиях
 const surfM=t=>{const m=new THREE.MeshStandardNodeMaterial({roughness:.93,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});m.colorNode=mix(texture(t,uv()).rgb,vec3(.93,.95,.97),uSnow.mul(.82));m.roughnessNode=float(.93).sub(uWet.mul(.3));m.emissiveNode=texture(t,uv()).rgb.mul(uFlood);return m};
 const Y=.085;
 const sheet=(bf,m)=>{const me=new THREE.Mesh(geoFrom(bf.p,bf.u),m);me.receiveShadow=true;scene.add(me)};
 const speck=(g,x,y,w,h,n,sz,al)=>{for(let i=0;i<n;i++){g.fillStyle=R()<.5?`rgba(255,255,255,${al*R()})`:`rgba(0,0,0,${al*R()})`;g.fillRect(x+R()*w,y+R()*h,sz,sz)}};

 /* поле, дорожка и сектора: холст в метрах местной системы */
 {const A=S+RO,Bm=RO,TW=mobile?2048:4096;
  const tex=canvasTex((g,w,h)=>{g.setTransform(w/(2*A),0,0,h/(2*Bm),w/2,h/2);
   const cap=(r,ccw)=>{g.moveTo(-S,-r);if(!ccw){g.lineTo(S,-r);g.arc(S,0,r,-Math.PI/2,Math.PI/2);g.lineTo(-S,r);g.arc(-S,0,r,Math.PI/2,Math.PI*1.5)}else{g.arc(-S,0,r,-Math.PI/2,Math.PI/2,true);g.lineTo(S,r);g.arc(S,0,r,Math.PI/2,-Math.PI/2,true);g.lineTo(-S,-r)}g.closePath()};
   const line=(pts,lw=.13,col='#eef0ea')=>{g.strokeStyle=col;g.lineWidth=lw;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
   const rect=(a,b,da,db,col)=>{g.fillStyle=col;g.fillRect(a,b,da,db)};
   const circ=(a,b,r,a0=0,a1=6.2832,lw=.13)=>{g.strokeStyle='#eef0ea';g.lineWidth=lw;g.beginPath();g.arc(a,b,r,a0,a1);g.stroke()};
   rect(-A,-Bm,2*A,2*Bm,'#99453a');speck(g,-A,-Bm,2*A,2*Bm,16000,.22,.14);
   g.save();g.beginPath();cap(RI);g.clip();
    rect(-A,-Bm,2*A,2*Bm,'#2f8a6c');
    for(let i=0,a=-53;a<53;a+=5.3,i++)rect(a,-Bm,5.32,2*Bm,i%2?'#4f8a36':'#55923a');
    speck(g,-A,-Bm,2*A,2*Bm,30000,.25,.13);
    /* футбольная разметка 100×60 м */
    g.strokeStyle='#eef0ea';g.lineWidth=.14;g.strokeRect(-50,-30,100,60);line([[0,-30],[0,30]]);circ(0,0,9.15);
    g.fillStyle='#eef0ea';for(const a of[0,-39,39]){g.beginPath();g.arc(a,0,.25,0,7);g.fill()}
    for(const e of[-1,1]){const rr=(d,hw)=>g.strokeRect(e<0?-50:50-d,-hw,d,2*hw);rr(16.5,20.16);rr(5.5,9.16);const t=Math.acos(5.5/9.15);circ(e*39,0,9.15,e<0?-t:Math.PI-t,e<0?t:Math.PI+t)}
    for(const[a,b,t]of[[-50,-30,0],[50,-30,1.5708],[50,30,3.1416],[-50,30,4.7124]])circ(a,b,1,t,t+1.5708);
    /* северный полукруг: разбег, резиновый сектор толкания ядра и круг */
    rect(-77,7.3,23.6,1.4,'#9a5446');
    g.save();g.beginPath();g.moveTo(-59,-22);g.lineTo(-69.5,-3);g.lineTo(-54.5,1.5);g.closePath();g.clip();
     rect(-72,-24,20,27,'#262729');g.strokeStyle='#55585c';g.lineWidth=.07;for(let a=-72;a<-52;a+=1){g.beginPath();g.moveTo(a,-24);g.lineTo(a,3);g.stroke()}for(let b=-24;b<3;b+=1){g.beginPath();g.moveTo(-72,b);g.lineTo(-52,b);g.stroke()}g.restore();
    g.fillStyle='#9d9a92';g.beginPath();g.arc(-59,-22,1.5,0,7);g.fill();circ(-59,-22,1.07,0,7,.1);
    /* южный полукруг: яма — разбег — яма, сектор прыжков в высоту */
    rect(56.3,-19,1.4,38,'#9a5446');line([[56.3,-10],[57.7,-10]],.2);line([[56.3,10],[57.7,10]],.2);
    for(const b of[-27.5,19]){rect(55.4,b-.25,3.2,9,'#e6e3da');rect(55.65,b,2.7,8.5,'#d3bb86');speck(g,55.65,b,2.7,8.5,500,.12,.25)}
    rect(58,1.5,17,3.4,'#9a5446');
   g.restore();
   g.fillStyle='rgba(0,0,0,0)';
   /* шесть дорожек */
   for(let k=0;k<=6;k++){g.strokeStyle='#eef0ea';g.lineWidth=k===0||k===6?.12:.09;g.beginPath();cap(RI+k*LANE+(k===0?.14:k===6?-.14:0));g.stroke()}
   /* финиш на западной прямой, старты 100 м, старты с уступом */
   line([[35,-RO],[35,-RI]],.16);line([[-43,-RO],[-43,-RI]],.12);line([[-30,RI],[-30,RO]],.1);
   for(let k=0;k<6;k++){const r=RI+(k+.5)*LANE;for(const[da,sd]of[[35,-1],[-41.6,-1]]){g.save();g.translate(da,sd*r);g.rotate(Math.PI/2);g.scale(1,-1);g.fillStyle='#eef0ea';g.font='700 .9px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(k+1),0,-.0);g.restore()}
    const t=-Math.PI/2+k*LANE*3.1416/r*.9,q=RI+k*LANE;line([[S+Math.cos(t)*q,Math.sin(t)*q],[S+Math.cos(t)*(q+LANE),Math.sin(t)*(q+LANE)]],.1)}
  },TW,TW/2,true,false);
  const bf=mkB(),vert=(a,b)=>{const p=W(a,b);bf.p.push(p[0],H(p[0],p[1])+Y,p[1]);bf.u.push((a+A)/(2*A),1-(b+Bm)/(2*Bm))};
  const half=a=>{const d=Math.abs(a)-S;return d<=0?RO:Math.sqrt(Math.max(0,RO*RO-d*d))};
  const as=[];for(let a=-S;a<=S+1e-6;a+=S/22)as.push(a);for(let i=1;i<=28;i++){const d=RO*Math.sin(i/28*Math.PI/2);as.push(S+d);as.unshift(-S-d)}
  const nb=14;for(let i=0;i<as.length-1;i++){const a0=as[i],a1=as[i+1],h0=half(a0),h1=half(a1);for(let j=0;j<nb;j++){const t0=j/nb*2-1,t1=(j+1)/nb*2-1;vert(a0,h0*t0);vert(a1,h1*t0);vert(a0,h0*t1);vert(a1,h1*t0);vert(a1,h1*t1);vert(a0,h0*t1)}}
  sheet(bf,surfM(tex))}

 /* малые площадки: ось (ux,uz) вдоль длинной стороны, размеры площадки и холст в метрах */
 const courtHoles=[];
 function court(cx,cz,ux,uz,L,D,draw,hole){const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[cx+ux*i*L/2-uz*j*D/2,cz+uz*i*L/2+ux*j*D/2]);if(hole)courtHoles.push(c);
  const tex=canvasTex((g,w,h)=>{g.setTransform(w/L,0,0,h/D,w/2,h/2);draw(g,L,D)},mobile?512:1024,mobile?512:1024,true,false);
  const bf=mkB(),n=8;const vert=(i,j)=>{const a=(i/n-.5)*L,b=(j/n-.5)*D,x=cx+ux*a-uz*b,z=cz+uz*a+ux*b;bf.p.push(x,H(x,z)+Y,z);bf.u.push(i/n,1-j/n)};
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){vert(i,j);vert(i+1,j+1);vert(i+1,j);vert(i,j);vert(i,j+1);vert(i+1,j+1)}
  sheet(bf,surfM(tex));return c}
 const fill=(g,x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)},frameL=(g,x,y,w,h)=>{g.strokeStyle='#f1f1ec';g.lineWidth=.14;g.strokeRect(x,y,w,h)},seg=(g,x0,y0,x1,y1)=>{g.strokeStyle='#f1f1ec';g.lineWidth=.14;g.beginPath();g.moveTo(x0,y0);g.lineTo(x1,y1);g.stroke()},ring=(g,x,y,r,a0=0,a1=7)=>{g.strokeStyle='#f1f1ec';g.lineWidth=.14;g.beginPath();g.arc(x,y,r,a0,a1);g.stroke()};
  
 const ten=court(-121.8,-390.8,.887,-.462,39.6,19,(g,L,D)=>{fill(g,-L/2,-D/2,L,D,'#8c4a3c');fill(g,-14,-7,28,14,'#3f7f68');speck(g,-L/2,-D/2,L,D,3000,.15,.12);
  frameL(g,-11.885,-5.485,23.77,10.97);seg(g,-11.885,-4.115,11.885,-4.115);seg(g,-11.885,4.115,11.885,4.115);seg(g,-6.4,-4.115,-6.4,4.115);seg(g,6.4,-4.115,6.4,4.115);seg(g,-6.4,0,6.4,0);seg(g,0,-6,0,6)},true);
 /* красная площадка у входа (назначение условно: мини-футбол); укорочена и сдвинута, чтобы не заходить на плитку у «Олимпика» */
 const red=court(-74.2,-414.1,.912,-.41,21.6,20.5,(g,L,D)=>{fill(g,-L/2,-D/2,L,D,'#99503f');speck(g,-L/2,-D/2,L,D,2500,.2,.14);
  frameL(g,-9.5,-9,19,18);seg(g,0,-9,0,9);ring(g,0,0,3);for(const e of[-1,1])ring(g,e*9.5,0,5,e<0?-1.5708:1.5708,e<0?1.5708:4.7124)},true);
 /* две площадки к западу от трибуны: волейбол (условно) и баскетбол */
 {const P=a=>W(a,-80.3);
  const [x1,z1]=P(31),[x2,z2]=P(56.5);
  court(x1,z1,N[0],N[1],30,21,(g,L,D)=>{fill(g,-L/2,-D/2,L,D,'#3d6f5c');fill(g,-12,-6,24,12,'#a4503c');speck(g,-L/2,-D/2,L,D,2500,.2,.12);frameL(g,-9,-4.5,18,9);seg(g,0,-6,0,6);seg(g,-3,-4.5,-3,4.5);seg(g,3,-4.5,3,4.5)},false);
  court(x2,z2,N[0],N[1],31,25,(g,L,D)=>{fill(g,-L/2,-D/2,L,D,'#3d6f5c');fill(g,-14,-7.5,28,15,'#3f7f6a');speck(g,-L/2,-D/2,L,D,2500,.2,.12);for(const e of[-1,1]){fill(g,e<0?-14:8.2,-2.45,5.8,4.9,'#a4503c');g.fillStyle='#a4503c';g.beginPath();g.arc(e*8.2,0,1.8,0,7);g.fill();ring(g,e*8.2,0,1.8);frameL(g,e<0?-14:8.2,-2.45,5.8,4.9);ring(g,e*12.4,0,6.75,e<0?-1.36:1.78,e<0?1.36:4.5)}frameL(g,-14,-7.5,28,15);seg(g,0,-7.5,0,7.5);ring(g,0,0,1.8)},false);
  const net=(x,z,dx,dz,l)=>{for(const e of[-l/2,l/2]){const px=x+dx*e,pz=z+dz*e;rod(gray,[px,H(px,pz),pz],[px,H(px,pz)+2.45,pz],.06)}};
  net(x1,z1,U[0],U[1],10);
  for(const e of[-1,1]){const px=x2+N[0]*e*13.4,pz=z2+N[1]*e*13.4,y=H(px,pz),ix=px-N[0]*e*1.1,iz=pz-N[1]*e*1.1;rod(gray,[px,y,pz],[px,y+3.1,pz],.09);rod(gray,[px,y+3.1,pz],[ix,y+3.25,iz],.06);box(white,ix,y+3.35,iz,RYa,1.8,1.05,.06);box(M('#d8621f'),ix-N[0]*e*.3,y+3.05,iz-N[1]*e*.3,0,.45,.05,.45)}}

 /* территория: светлое покрытие вокруг (куски не накладываются друг на друга и на корты) */
 {const arc=(k0,k1)=>{const o=[];for(let i=k0;i<=k1;i++){let a,b;if(i<=24){const t=i/24*Math.PI/2;a=-S-RO*Math.cos(t);b=RO*Math.sin(t)}else if(i<=40){a=-S+(i-24)/16*2*S;b=RO}else if(i<=88){const t=(i-40)/48*Math.PI;a=S+RO*Math.sin(t);b=RO*Math.cos(t)}else if(i<=104){a=S-(i-88)/16*2*S;b=-RO}else{const t=(i-104)/24*Math.PI/2;a=-S-RO*Math.sin(t);b=-RO*Math.cos(t)}o.push(W(a,b))}return o};
  const x0=-150,z0=-434,SX=190,SZ=234;
  const tex=canvasTex((g,w,h)=>{g.setTransform(w/SX,0,0,h/SZ,-x0*w/SX,-z0*h/SZ);fill(g,x0,z0,SX,SZ,'#a89a7e');speck(g,x0,z0,SX,SZ,26000,.45,.12);
   g.fillStyle='#62803f';for(const P of[[[-136,-354],[-125,-359],[-112,-336],[-122,-332]],[[-30,-212],[-62,-206],[-58,-214],[-30,-220]],[[30,-255],[35,-251],[10,-226],[6,-232]]]){g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.fill()}},mobile?1024:2048,mobile?1024:2048,true,false);
  const m=surfM(tex);
  const piece=(P,holes=[])=>{const v=p=>new THREE.Vector2(p[0],p[1]),all=[P,...holes].flat(),tr=THREE.ShapeUtils.triangulateShape(P.map(v),holes.map(h=>h.map(v))),out=[];
   for(const t of tr){let a=all[t[0]],b=all[t[1]],c=all[t[2]];if((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1])<0){const k=b;b=c;c=k}subTri(a,b,c,out,7)}
   const bf=mkB();for(const p of out){bf.p.push(p[0],H(p[0],p[1])+Y,p[1]);bf.u.push((p[0]-x0)/SX,1-(p[1]-z0)/SZ)}sheet(bf,m)};
  const west=arc(64,128); // от южной вершины по западной стороне к северной
  piece([...west,...arc(1,14),[-23.7,-379.6],[-45.7,-395.9],[-48.9,-403],[-54.3,-403],[-57.6,-406],[-68.2,-427.2],[-69.6,-428.8],[-74.4,-431.2],[-89.4,-422.2],[-91.7,-422],[-92.6,-427.3],[-98.3,-424.6],[-100.3,-417],[-144.4,-391.5],[-148,-390.5],[-143.2,-373.5],[-138,-356],[-64,-204],[-30,-211],[-12.7,-214.5]],[ten,red]);
  piece([...arc(14,64),[-12.7,-214.5],[8,-224],[36,-252],[29,-267],[28,-269.2],[-23.7,-379.6]])}

 /* ---- бортик поля и белое ограждение дорожки ---- */
 {const pt=(r,s)=>{const P=2*S*2+2*Math.PI*r;s=((s%P)+P)%P;let a,b;if(s<2*S){a=-S+s;b=-r}else if(s<2*S+Math.PI*r){const t=(s-2*S)/r;a=S+r*Math.sin(t);b=-r*Math.cos(t)}else if(s<4*S+Math.PI*r){a=S-(s-2*S-Math.PI*r);b=r}else{const t=(s-4*S-Math.PI*r)/r;a=-S-r*Math.sin(t);b=r*Math.cos(t)}return W(a,b)};
  const loop=(r,step,fn)=>{const P=4*S+2*Math.PI*r,n=Math.round(P/step);for(let i=0;i<n;i++)fn(pt(r,i*P/n),pt(r,(i+1)*P/n),i)};
  loop(RI,2,(p,q)=>rod(gray,[p[0],H(...p)+.14,p[1]],[q[0],H(...q)+.14,q[1]],.06));
  loop(RO+.8,2.4,(p,q,i)=>{if(i%34===17)return;const y=H(...p),y2=H(...q);rod(white,[p[0],y,p[1]],[p[0],y+1.08,p[1]],.045);rod(white,[p[0],y+1.05,p[1]],[q[0],y2+1.05,q[1]],.04);rod(white,[p[0],y+.3,p[1]],[q[0],y2+.3,q[1]],.03);for(const t of[.33,.66]){const x=lerp(p[0],q[0],t),z=lerp(p[1],q[1],t),yy=lerp(y,y2,t);rod(white,[x,yy+.3,z],[x,yy+1.05,z],.02)}})}

 /* ---- ворота с сеткой ---- */
 const netTex=canvasTex((g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(245,247,250,.9)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*w/8,0);g.lineTo(i*w/8,h);g.moveTo(0,i*h/8);g.lineTo(w,i*h/8);g.stroke()}},128,128,true,true);
 const netM=new THREE.MeshStandardMaterial({map:netTex,transparent:true,alphaTest:.2,side:THREE.DoubleSide,roughness:.9});
 const quad=(m,p,uvs)=>{const g=geoFrom([...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]],[0,0,uvs[0],0,uvs[0],uvs[1],0,0,uvs[0],uvs[1],0,uvs[1]]);const me=new THREE.Mesh(g,m);me.receiveShadow=true;LM.add(me)};
 /* ax,az — направление от линии ворот в сетку */
 function goal(x,z,ax,az,w,h,d){const y=H(x,z),lx=-az,lz=ax;const P=(s,yy,dd)=>[x+lx*s*w/2+ax*dd,y+yy,z+lz*s*w/2+az*dd];
  for(const s of[-1,1]){rod(white,P(s,0,0),P(s,h,0),.065);rod(white,P(s,h,0),P(s,h*.82,d),.035);rod(white,P(s,h*.82,d),P(s,0,d*1.15),.035);rod(white,P(s,.04,0),P(s,.04,d*1.15),.035);quad(netM,[P(s,0,0),P(s,0,d*1.15),P(s,h*.82,d),P(s,h,0)],[2,2.4])}
  rod(white,P(-1,h,0),P(1,h,0),.065);rod(white,P(-1,0,d*1.15),P(1,0,d*1.15),.035);
  quad(netM,[P(-1,h,0),P(1,h,0),P(1,h*.82,d),P(-1,h*.82,d)],[w,1.6]);quad(netM,[P(-1,0,d*1.15),P(1,0,d*1.15),P(1,h*.82,d),P(-1,h*.82,d)],[w,h*1.2])}
 for(const e of[-1,1]){const p=W(e*50,0);goal(p[0],p[1],U[0]*e,U[1]*e,7.32,2.44,1.6)}
 for(const e of[-1,1])goal(-74.2+.912*e*9.5,-414.1-.41*e*9.5,.912*e,-.41*e,3,2,1);
 /* белый упор круга ядра, маты для прыжков в высоту, красные флажки по углам */
 for(let i=-3;i<=3;i++){const t=-.05+i*.2,a=-59+Math.cos(t)*1.1,b=-22+Math.sin(t)*1.1,p=W(a,b);box(white,p[0],H(...p)+.16,p[1],RYa-t-Math.PI/2,.27,.14,.14)}
 {const p=W(71.8,3.2);box(M('#d9dde2'),p[0],H(...p)+.36,p[1],RYb,5,.55,3);box(blueR,p[0],H(...p)+.7,p[1],RYb,5.05,.14,3.05)}
 for(const a of[-50,50])for(const b of[-30,30]){const p=W(a,b),y=H(...p);rod(white,[p[0],y,p[1]],[p[0],y+1.5,p[1]],.025);box(M('#d3342c'),p[0]+.22,y+1.35,p[1],0,.42,.28,.03)}

 /* ---- трибуны: бетонные ступени и синие кресла инстансами ---- */
 const standStair=M('#c7c9c6',{roughness:.92}); // светлые проходы между синими секциями, видны на 159649
 const seatG=(()=>{const p=[];const add3=(sx,sy,sz,x,y,z)=>{const g=new THREE.BoxGeometry(sx,sy,sz).toNonIndexed();g.translate(x,y,z);p.push(...g.attributes.position.array)};add3(.42,.07,.38,0,.22,0);add3(.46,.46,.07,0,.46,.19);add3(.08,.22,.08,0,.1,.05);return geoFrom(p)})();
 /* sd: +1 восточная (спиной к дому вдоль Мира), -1 западная */
 function stand(sd,a0,a1,front,rows,rise,base){const d=.75,len=a1-a0,nSec=Math.max(1,Math.round(len/17.5)),sl=len/nSec;const ry=RYa;
  const top=base+(rows-1)*rise;
  for(let k=0;k<nSec;k++){const am=a0+sl*(k+.5),y0=H(...W(am,sd*(front+rows*d/2)));
   for(let i=0;i<rows;i++){const b=sd*(front+i*d+d/2),h=base+i*rise,p=W(am,b);box(conc,p[0],y0+h/2-.2,p[1],ry,sl+.02,h+.4,d+.01);
    for(let a=-sl/2+1.15;a<sl/2-1.1;a+=.52){const q=W(am+a,b);inst(seatG,seatM,q[0],y0+h,q[1],ry+(sd>0?0:Math.PI),1,1,1)}
    /* проход-лестница на стыке секторов */
    for(const t of[0,.5]){const q=W(am-sl/2+.6,sd*(front+i*d+d*(t+.25)));box(standStair,q[0],y0+h+t*rise*.5+.02,q[1],ry,1.15,.05+t*rise,d/2)}}}
  const back=front+rows*d;
  for(let k=0;k<nSec;k++){const am=a0+sl*(k+.5),p=W(am,sd*(back+.14)),y0=H(...p);box(wall,p[0],y0+(top+.95)/2-.2,p[1],ry,sl+.02,top+1.35,.26);box(white,p[0],y0+top+1.02,p[1],ry,sl+.04,.16,.42)}
  for(const a of[a0-.14,a1+.14]){const y0=H(...W(a,sd*(front+rows*d/2)));for(let i=0;i<rows;i++){const p=W(a,sd*(front+i*d+d/2));box(white,p[0],y0+(base+i*rise+.55)/2-.2,p[1],ry,.26,base+i*rise+.95,d+.02)}}
  for(let a=a0+1;a<a1;a+=2.4){const p=W(a,sd*(front-.35)),q=W(Math.min(a1,a+2.4),sd*(front-.35)),y=H(...p);rod(white,[p[0],y,p[1]],[p[0],y+1.15,p[1]],.04);rod(white,[p[0],y+1.12,p[1]],[q[0],H(...q)+1.12,q[1]],.035);rod(white,[p[0],y+.6,p[1]],[q[0],H(...q)+.6,q[1]],.025)}}
 stand(1,-58,63,43.4,12,.36,.9);
 stand(-1,-58,-4,45.6,10,.36,.8);stand(-1,6,54,45.6,10,.36,.8);
  
 for(let a=-54;a<=60;a+=16.3){const p=W(a,41.7),y=H(...p);rod(gray,[p[0],y,p[1]],[p[0],y+3.6,p[1]],.05);box(white,p[0],y+3.66,p[1],0,.28,.14,.28)}
 /* скамейки запасных под изогнутыми навесами у западной стороны */
 {const canM=M('#8a7a6a',{transparent:true,opacity:.72,roughness:.3,metalness:.3,side:THREE.DoubleSide});
  for(const a of[-11,11]){const p=W(a,-42.6),y=H(...p);const g=new THREE.CylinderGeometry(1.5,1.5,7,18,1,true,Math.PI*.9,Math.PI*.75);g.rotateZ(Math.PI/2);
   add(g,canM,p[0],y+1.05,p[1],RYa);
   for(const e of[-3.5,0,3.5]){const q=W(a+e,-44),f=W(a+e,-42.6);rod(white,[q[0],y,q[1]],[q[0],y+1.9,q[1]],.04);rod(white,[q[0],y+1.9,q[1]],[f[0],y+2.55,f[1]],.035)}
   const q=W(a,-43.3);box(blueR,q[0],y+.46,q[1],RYa,6.4,.1,.45);box(blueR,q[0],y+.75,q[1],RYa,6.4,.4,.08);box(dark,q[0],y+.22,q[1],RYa,6.2,.44,.1)}}
  
 {const p=W(1,-50),y=H(...p);box(wall,p[0],y+1.6,p[1],RYa,8.6,3.4,7.4);box(blueR,p[0],y+3.42,p[1],RYa,9,.25,7.8);const d=W(1,-46.27);box(dark,d[0],y+1.1,d[1],RYa,1.2,2.2,.08);for(const e of[-2.8,2.8]){const q=W(1+e,-46.27);box(M('#3f5c7a',{roughness:.2,metalness:.5}),q[0],y+1.9,q[1],RYa,1.6,1,.08)}}

  
 const lampM=GM('#e9edf2',0xfff4dc,2.2);
 for(const[a,b]of[[-68,-39.5],[-68,40.2],[72,-39.5],[71,41]]){const p=W(a,b),y=H(...p),HT=27;const c=W(a*.35,0),ry=Math.atan2(c[0]-p[0],c[1]-p[1]);
  const Q=(t,i)=>{const s=lerp(1.5,.65,t),k=[[-1,-1],[1,-1],[1,1],[-1,1]][i%4];return[p[0]+k[0]*s,y+t*HT,p[1]+k[1]*s]};
  for(let i=0;i<4;i++){rod(white,Q(0,i),Q(1,i),.11);for(let j=0;j<11;j++){rod(white,Q(j/11,i),Q(j/11,i+1),.045);rod(white,Q(j/11,i),Q((j+1)/11,i+1),.04)}rod(white,Q(1,i),Q(1,i+1),.06)}
  const sx=Math.cos(ry),sz=-Math.sin(ry),fx=Math.sin(ry),fz=Math.cos(ry);
  for(let r=0;r<3;r++){const yy=y+HT+.35+r*.75;box(gray,p[0],yy-.3,p[1],ry,4.4,.1,.16);for(let k=-2.5;k<=2.5;k++){const x=p[0]+sx*k*.72+fx*.15,z=p[1]+sz*k*.72+fz*.15;box(dark,x,yy,z,ry,.6,.55,.28,.35);box(lampM,x+fx*.17,yy-.05,z+fz*.17,ry,.48,.42,.07,.35)}}
  foot.push([[p[0]-2,p[1]-2],[p[0]+2,p[1]-2],[p[0]+2,p[1]+2],[p[0]-2,p[1]+2]])}
  
 {const p=W(87.5,1),y=H(...p),ry=Math.atan2(-U[0],-U[1]);
  const t=canvasTex((g,w,h)=>{g.fillStyle='#0d1420';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e8eef8';g.font='700 92px "Golos Text",sans-serif';g.fillText('СТАДИОН «ХИМИК»',w/2,90);g.fillStyle='#ffb52e';g.font='700 230px monospace';g.fillText('0 : 0',w/2,310);g.fillStyle='#9fb0c8';g.font='600 60px "Golos Text",sans-serif';g.fillText('ХОЗЯЕВА            ГОСТИ',w/2,460)},1024,512,true,false);
  const bm=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0});bm.userData.k=.9;glowM.push(bm);
  box(dark,p[0],y+5,p[1],ry,9.6,4.8,.4);add(new THREE.PlaneGeometry(9,4.3),bm,p[0]-U[0]*.22,y+5,p[1]-U[1]*.22,ry);
  for(const e of[-3.5,3.5]){const q=W(87.7,1+e);rod(gray,[q[0],y,q[1]],[q[0],y+2.8,q[1]],.16)}}
 {const x=-93,z=-382,y=H(x,z);rod(white,[x,y,z],[x,y+15,z],.09);['#f4f4f2','#1f49b0','#cc2f2a'].forEach((c,i)=>box(M(c),x+1.05,y+14.65-i*.45,z,0,2,.45,.04))}

  
 function pavilion(p0,p1){const dx=p1[0]-p0[0],dz=p1[1]-p0[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,ry=Math.atan2(-uz,ux),nx=-uz,nz=ux;const cx=(p0[0]+p1[0])/2,cz=(p0[1]+p1[1])/2;const g=Math.max(H(...p0),H(...p1)),g0=Math.min(H(...p0),H(...p1))-.3;
  box(wall,cx,(g0+g+3.5)/2,cz,ry,L,g+3.5-g0,4.6);box(blueR,cx,g+3.55,cz,ry,L+.2,.3,4.9);
  for(let s=-L/2+2;s<L/2-1;s+=1.0)box(concD,cx+ux*s+nx*2.31,g+1.75,cz+uz*s+nz*2.31,ry,.03,3.3,.02);
  for(let s=-L/2+3;s<L/2-2;s+=6.5){const x=cx+ux*s+nx*2.48,z=cz+uz*s+nz*2.48;box(white,x,g+2.85,z,ry,.85,.55,.3);box(dark,x+nx*.16,g+2.85,z+nz*.16,ry,.36,.36,.02);
   const bx=cx+ux*(s+2)-nx*2.33,bz=cz+uz*(s+2)-nz*2.33;box(M('#3f5c7a',{roughness:.2,metalness:.5}),bx,g+1.7,bz,ry,2.2,1.4,.06);box(dark,bx+ux*2,g+1.15,bz+uz*2,ry,1,2.3,.06)}
  foot.push([[p0[0]+nx*2.4,p0[1]+nz*2.4],[p1[0]+nx*2.4,p1[1]+nz*2.4],[p1[0]-nx*2.4,p1[1]-nz*2.4],[p0[0]-nx*2.4,p0[1]-nz*2.4]])}
 pavilion([-146,-394],[-101.3,-418.8]);pavilion([-90.7,-424.2],[-76,-432.8]);
 /* будка с синей крышей у западной калитки */
 {const x=-129,z=-360,y=H(x,z);box(wall,x,y+1.4,z,.4,4,2.9,6);box(blueR,x,y+2.95,z,.4,4.4,.22,6.4);box(dark,x+1.85,y+1.05,z-.8,.4,.06,2.1,1)}

 /* ---- зелёный забор с арками по периметру; разрывы у входов; плитка «Олимпика» остаётся снаружи ---- */
 function fence(P,h=2.3){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/2.5));
   const at=(t,yy)=>{const x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);return[x,H(x,z)+yy,z]};
   for(let j=0;j<n;j++){const t0=j/n,t1=(j+1)/n;rod(green,at(t0,0),at(t0,h+.25),.065);rod(green,at(t0,.3),at(t1,.3),.028);rod(green,at(t0,h-.45),at(t1,h-.45),.028);
    let prev=at(t0,h-.25);for(let k=1;k<=6;k++){const q=at(lerp(t0,t1,k/6),h-.25+Math.sin(k/6*Math.PI)*.42);rod(green,prev,q,.026);prev=q}
    const m=Math.round(L/n/.22);for(let k=1;k<m;k++){const t=lerp(t0,t1,k/m);rod(green,at(t,.12),at(t,h-.25+Math.sin(k/m*Math.PI)*.42),.012)}}
   rod(green,at(1,0),at(1,h+.25),.065)}}
 const G2a=[-140.7,-362.9],G2b=[-142.3,-367.1];
 fence([[-69.6,-428.8],[-74.4,-431.2],[-89.4,-422.2],[-91.66,-422]]);
 fence([[-100.34,-417.04],[-144.4,-391.5],[-148,-390.5],[-143.2,-373.5],G2b]);
 fence([G2a,[-138,-356],[-64,-204],[-30,-211],[-12.7,-214.5],[8,-224],[36,-252],[29,-267]]);
 fence([[-59.2,-406.6],[-54.3,-403],[-49,-403]]);fence([[-24,-381],[-45.4,-395.4]]);

 /* ---- главный вход со Щорса: высокие серые ворота, калитка, столбы и вывеска (вывеска условная) ---- */
 const bars=(p,q,h,m=gray)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.round(L/.18);const at=(t,yy)=>{const x=lerp(p[0],q[0],t),z=lerp(p[1],q[1],t);return[x,H(x,z)+yy,z]};
  for(let k=0;k<=n;k++)rod(m,at(k/n,.12),at(k/n,h),k===0||k===n?.05:.016);for(const yy of[.15,1.1,h-.3,h])rod(m,at(0,yy),at(1,yy),.04)};
 const post=(p,h,r=.16,m=gray)=>rod(m,[p[0],H(...p)-.1,p[1]],[p[0],H(...p)+h,p[1]],r);
 {const gx=-96,gz=-419.5,ux=.868,uz=-.496,P=(s,f=0)=>[gx+ux*s-uz*f,gz+uz*s+ux*f]; // f>0 — внутрь стадиона
  for(const s of[-5,-1.9,-.6,4.2,5])post(P(s),3.2,.11);
  bars(P(-5),P(-1.9),2.9);bars(P(4.2),P(5),2.9);
  bars(P(-1.9),P(-.6),2.3);                        // калитка (закрыта)
  bars(P(-.6),P(-.2,2.4),3);bars(P(4.2),P(3.8,2.4),3); // распахнутые створки
  const p=P(1.8),y=H(...p),ry=Math.atan2(-ux,-uz)+Math.PI/2;
  const ryS=Math.atan2(uz,-ux); // лицо вывески — на улицу
  const t=canvasTex((g,W2,h)=>{g.fillStyle='#164a9c';g.fillRect(0,0,W2,h);g.strokeStyle='#fff';g.lineWidth=8;g.strokeRect(9,9,W2-18,h-18);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='800 100px "Golos Text",sans-serif';g.fillText('СТАДИОН «ХИМИК»',W2/2,h/2+4)},1024,160,true,false);
  const sm=M('#ffffff',{map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0});sm.userData.k=.7;glowM.push(sm);
  for(const s of[-1.3,4.9]){post(P(s),5.3,.08)}
  box(gray,p[0],y+4.85,p[1],ryS,6.1,1.04,.1);
  for(const[d,r]of[[-.07,ryS],[.07,ryS+Math.PI]]){const pl=add(new THREE.PlaneGeometry(5.95,.93),sm,p[0]-(-uz)*-d,y+4.85,p[1]-ux*-d,r);pl.castShadow=false}}
 /* ---- вторые ворота с калиткой у парковки ---- */
 {const d=[(G2b[0]-G2a[0]),(G2b[1]-G2a[1])],L=Math.hypot(...d),u=[d[0]/L,d[1]/L],P=s=>[G2a[0]+u[0]*s,G2a[1]+u[1]*s];
  for(const s of[0,1.2,L])post(P(s),2.8,.12,green);bars(P(0),P(1.2),2.2,green);bars(P(1.2),P((L+1.2)/2),2.5,green);bars(P((L+1.2)/2),P(L),2.5,green)}

 /* ---- ограждения кортов: столбы и сетка ---- */
 const meshM=new THREE.MeshStandardMaterial({map:netTex,color:0x9aa4a0,transparent:true,alphaTest:.12,side:THREE.DoubleSide,roughness:.7});meshM.userData.pfNet=1;// сетка ограждений: панели можно склеивать (см. pf)
 function cage(c,h,gapSide){for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.round(L/3);for(let j=0;j<n;j++){if(i===gapSide&&j===(n>>1))continue;
    const p=[lerp(a[0],b[0],j/n),lerp(a[1],b[1],j/n)],q=[lerp(a[0],b[0],(j+1)/n),lerp(a[1],b[1],(j+1)/n)],yp=H(...p),yq=H(...q);post(p,h,.05,dark);post(q,h,.05,dark);rod(dark,[p[0],yp+h,p[1]],[q[0],yq+h,q[1]],.035);
    quad(meshM,[[p[0],yp+.05,p[1]],[q[0],yq+.05,q[1]],[q[0],yq+h,q[1]],[p[0],yp+h,p[1]]],[L/n*2.4,h*2.4])}}}
 cage(ten,3,2);cage(red,3,2);
 /* теннисная сетка */
 {const x=-121.8,z=-390.8,vx=.462,vz=.887,y=H(x,z);const P=(s,yy)=>[x+vx*s*6.4,y+yy,z+vz*s*6.4];rod(dark,P(-1,0),P(-1,1.1),.05);rod(dark,P(1,0),P(1,1.1),.05);rod(white,P(-1,1),P(1,1),.03);quad(netM,[P(-1,.1),P(1,.1),P(1,1),P(-1,1)],[18,1.2])}

 for(const[m,k]of bat)for(const[g,l]of k){const me=new THREE.InstancedMesh(g,m,l.length);l.forEach((q,i)=>me.setMatrixAt(i,q));me.castShadow=me.receiveShadow=true;LM.add(me)}
}
