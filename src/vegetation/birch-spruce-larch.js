// Берёзы, голубые ели, лиственницы
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {flAdd,flBuf,flFrond,flLimb,flNeedleM,flNeedleTex,flNorm,flRGB,flRng} from './flora.js';
import {AF} from '../blocks/admin-square.js';
import {onBuilding} from '../core/occupancy.js';
import {trees} from './tree-places.js';
import {leafM,mapleGeo,maples,placeTrees,setPlaceTrees,woodM} from './maples.js';

/* ---------- flora (fl): плакучая берёза, голубая ель, лиственница ----------
   другие блоки кладут места в globalThis.floraSpots=['birch'|'spruce'|'larch'|'maple'|'willow',x,z,высота_м]; сажаем при первом placeTrees, когда все блоки уже выполнены */
{const barkT=canvasTex((g,w,h)=>{g.fillStyle='#e9e6de';g.fillRect(0,0,w,h);const R=flRng(12);for(let i=0;i<150;i++){g.fillStyle=R()<.8?'rgba(55,50,46,.75)':'rgba(120,112,100,.5)';g.fillRect(R()*w,R()*h,6+R()*30,1.5+R()*4)}
  for(let i=0;i<9;i++){g.fillStyle='rgba(38,34,31,.85)';g.beginPath();g.ellipse(R()*w,R()*h,8+R()*14,5+R()*9,0,0,6.3);g.fill()}},128,256);
 const leafT=canvasTex((g,w,h)=>{g.clearRect(0,0,w,h);const R=flRng(29);for(let i=0;i<95;i++){const x=w/2+(R()-.5)*w*.85*(.5+.5*Math.sin(Math.PI*i/95)),y=h*.03+h*.94*(i/95),l=190+R()*65|0;g.fillStyle=`rgb(${l},${l},${l})`;g.beginPath();g.ellipse(x,y,5+R()*3,8+R()*4,(R()-.5)*1.4,0,6.3);g.fill()}},96,256,true,false);
 // побелка: одна краска и одна функция для всех деревьев сцены; ствол внутри гильзы, поэтому «пеньков» без дерева не бывает
 const limeM=new THREE.MeshStandardMaterial({color:'#e8e6de',roughness:.92,side:THREE.DoubleSide});
 const sleeve=(pts,rs)=>{const B=flBuf();for(let i=0;i<pts.length-1;i++)flLimb(B,pts[i],pts[i+1],rs[i]*1.09+.004,rs[i+1]*1.09+.004,10,[1,1,1]);return B.geo()};
 const mapleLime=sleeve([[0,0,0],[0,.5,0],[0,1.35,0]],[.33,.24,.216]);
 for(const m of maples){const s=new THREE.InstancedMesh(mapleLime,limeM,m.list.length);s.instanceMatrix=m.w.instanceMatrix;s.castShadow=s.receiveShadow=true;s.name='fl-lime';scene.add(s)}
 const barkM=new THREE.MeshStandardMaterial({color:0xffffff,map:barkT,vertexColors:true,roughness:.95,side:THREE.DoubleSide});
 const flWoodM=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,side:THREE.DoubleSide});
 const bLeafM=new THREE.MeshStandardMaterial({color:0xffffff,map:leafT,alphaTest:.45,roughness:.9});
 const lLeafM=new THREE.MeshStandardMaterial({color:0xffffff,map:flNeedleTex,alphaTest:.4,roughness:.92,vertexColors:true});
 const white=[1,1,1];
 // все модели высотой 10 м
 function birch(sd){const R=flRng(sd),W=flBuf(),T=flBuf(),L=flBuf();const dark=flRGB('#6a605a'),mid=flRGB('#b9b2a8'),tw=flRGB('#6e4a42');
  const tops=[];const lean=[(R()-.5)*.9,(R()-.5)*.9];
  const trunk=y=>[lean[0]*(y/10)**1.5+Math.sin(y*.7+sd)*.09,y,lean[1]*(y/10)**1.5+Math.cos(y*.55+sd)*.09];
  const ys=[0,.5,2,3.4,4.8,6.2,7.6,8.8,9.7],rs=[.27,.2,.18,.16,.135,.11,.08,.055,.02];
  for(let i=0;i<ys.length-1;i++)flLimb(W,trunk(ys[i]),trunk(ys[i+1]),rs[i],rs[i+1],8,i<1?mid:white,[ys[i]/3,ys[i+1]/3]);
  for(let i=0;i<13;i++){const y=3+i*.48+R()*.3,a=i*2.4+R()*.5,len=2.5*(1-(y-3)/11)+R()*.5,p=trunk(Math.min(y,9.2)),d=[Math.cos(a),0,Math.sin(a)];
   const m=[p[0]+d[0]*len*.45,p[1]+len*.55,p[2]+d[2]*len*.45],e=[p[0]+d[0]*len,p[1]+len*.72,p[2]+d[2]*len];
   flLimb(W,p,m,.075,.045,5,i%3?mid:white,[0,.5]);flLimb(W,m,e,.045,.014,4,dark,[0,.5]);tops.push([p,m,e,d])}
  for(let i=0;i<150;i++){const[p,m,e,d]=tops[i%tops.length],t=R(),s=t<.3?flAdd(p,flAdd(m,p,-1),.5+t*1.6):flAdd(m,flAdd(e,m,-1),(t-.3)/.7);
   const out=flNorm([d[0]+(R()-.5)*1.5,0,d[2]+(R()-.5)*1.5]),drop=Math.min(s[1]-2,1.2+R()*2.6),reach=.25+R()*.7;
   const at=k=>[s[0]+out[0]*reach*Math.sin(k*1.57),s[1]+.45*Math.sin(Math.min(1,k*2)*3.14)*(1-k)-drop*k*k,s[2]+out[2]*reach*Math.sin(k*1.57)];
   const side=flNorm([-out[2]+(R()-.5),0,out[0]+(R()-.5)]),nn=flNorm([out[0],.6,out[2]]);
   for(let k=0;k<4;k++){const a=at(k/4),b=at((k+1)/4),w=.022*(1-k*.18);T.tri(flAdd(a,side,w),flAdd(a,side,-w),b,nn,tw,undefined,true)}
   for(let k=0;k<2;k++){const a=at(.28+k*.34),b=at(Math.min(1.02,.72+k*.34)),w=.15;
    L.tri(flAdd(a,side,-w),flAdd(a,side,w),flAdd(b,side,w),nn,white,[[0,1],[1,1],[1,0]],true);L.tri(flAdd(a,side,-w),flAdd(b,side,w),flAdd(b,side,-w),nn,white,[[0,1],[1,0],[0,0]],true)}}
  return[[W.geo(),barkM],[T.geo(),flWoodM],[L.geo(),bLeafM,1],[sleeve([trunk(0),trunk(.5),trunk(1.35)],[.27,.2,.19]),limeM]]}
 function spruce(sd){const R=flRng(sd),W=flBuf(),F=flBuf();const C=['#5b7f89','#4a6d79','#6f929b','#3f626b'].map(flRGB),core=flRGB('#2b4146');
  flLimb(W,[0,0,0],[0,9.3,0],.2,.03,6,flRGB('#4a3b30'));flLimb(F,[0,1.1,0],[0,9.2,0],1.25,.02,9,core,[.5,.5]);
  const n=19;for(let i=0;i<n;i++){const k=i/(n-1),y=.75+k*8.5,r=(2.35+R()*.25)*Math.pow(1-k*.93,.92),m=Math.round(12-5*k);
   for(let j=0;j<m;j++){const a=j/m*6.2832+i*1.7+R()*.35,d=[Math.cos(a),0,Math.sin(a)],l=r*(.82+R()*.34),col=C[(R()*4)|0],yy=y+(R()-.5)*.28;
    flFrond(F,[d[0]*.1,yy+.42,d[2]*.1],[d[0]*l,yy-l*.16+R()*.14,d[2]*l],Math.max(.3,l*.58),.17,col,flNorm([d[0],.85,d[2]]))}}
  for(let j=0;j<5;j++){const a=j*1.257;flFrond(F,[Math.cos(a)*.22,9,Math.sin(a)*.22],[Math.cos(a)*.03,10,Math.sin(a)*.03],.32,0,C[j%4],flNorm([Math.cos(a),.6,Math.sin(a)]))}
  return[[W.geo(),flWoodM],[F.geo(),flNeedleM],[sleeve([[0,0,0],[0,1.3,0]],[.2,.176]),limeM]]}
 function larch(sd){const R=flRng(sd),W=flBuf(),F=flBuf();const bk=flRGB('#6b5546'),br=flRGB('#80664f');
  flLimb(W,[0,0,0],[0,2.2,0],.3,.21,7,bk);flLimb(W,[0,2.2,0],[0,6.5,0],.21,.11,7,bk);flLimb(W,[0,6.5,0],[0,10,0],.11,.015,6,bk);
  for(let i=0;i<52;i++){const k=i/52,y=1.6+k*7.9+(R()-.5)*.25,a=i*2.39996+R()*.4,d=[Math.cos(a),0,Math.sin(a)],l=(2.3+R()*.5)*(1-k*.86),col=[.82+R()*.3,.85+R()*.25,.85];
   const p=[0,y,0],m=[d[0]*l*.6,y-l*.05,d[2]*l*.6],e=[d[0]*l,y+l*.16,d[2]*l],sdv=[-d[2],0,d[0]];
   flLimb(W,p,m,.05*(1-k*.6),.025,3,br);flLimb(W,m,e,.025,.006,3,br);
   const nn=flNorm([d[0],.9,d[2]]);flFrond(F,[d[0]*l*.1,y+.05,d[2]*l*.1],flAdd(e,d,.15),Math.max(.32,l*.42),.14,col,nn);
   for(const s of[-1,1]){const q=flAdd(m,sdv,s*l*.24);flFrond(F,flAdd(p,d,l*.34),[q[0]+d[0]*l*.2,q[1]-.12-R()*.2,q[2]+d[2]*l*.2],Math.max(.22,l*.24),.05,col,nn)}}
  flFrond(F,[0,8.9,0],[0,10.15,0],.45,0,white,[0,.5,1]);flFrond(F,[0,8.9,0],[.01,10.1,.02],.45,0,white,[1,.5,0]);
  return[[W.geo(),flWoodM],[F.geo(),lLeafM,1],[sleeve([[0,0,0],[0,1.5,0]],[.3,.24]),limeM]]}
 // плакучая ива: короткий толстый ствол, дуги сучьев и длинные плети почти до земли
 function willow(sd){const R=flRng(sd),W=flBuf(),T=flBuf(),L=flBuf();const bk=flRGB('#6a5c4c'),tw=flRGB('#8a7a3c');
  flLimb(W,[0,0,0],[0,.6,0],.48,.36,9,bk);flLimb(W,[0,.6,0],[0,3,0],.36,.28,9,bk);
  const limbs=[];for(let i=0;i<8;i++){const a=i*2.4+R()*.4,len=i<6?2.4+R()*.9:1+R(),d=[Math.cos(a),0,Math.sin(a)],p=[0,2.4+i*.12,0],m=[d[0]*len*.5,6+R()*1.6+(i>5?1:0),d[2]*len*.5],e=[d[0]*len,m[1]+.3+R()*.8,d[2]*len];
   flLimb(W,p,m,.17,.09,6,bk);flLimb(W,m,e,.09,.03,5,bk);limbs.push([m,e,d])}
  for(let i=0;i<260;i++){const[m,e,d]=limbs[i%limbs.length],s=flAdd(m,flAdd(e,m,-1),R()*1.05),out=flNorm([d[0]+(R()-.5)*2,0,d[2]+(R()-.5)*2]),drop=Math.min(s[1]-1.3-R()*1.6,3+R()*4),reach=.4+R()*1.1;
   const at=k=>[s[0]+out[0]*reach*Math.sin(k*1.57),s[1]+.9*Math.sin(Math.min(1,k*2)*3.14)*(1-k)-drop*k*k,s[2]+out[2]*reach*Math.sin(k*1.57)];
   const side=flNorm([-out[2]+(R()-.5),0,out[0]+(R()-.5)]),nn=flNorm([out[0],.7,out[2]]);
   for(let k=0;k<4;k++)T.tri(flAdd(at(k/4),side,.022),flAdd(at(k/4),side,-.022),at((k+1)/4),nn,tw,undefined,true);
   for(let k=0;k<3;k++){const a=at(.16+k*.28),b=at(.46+k*.27),w=.14;
    L.tri(flAdd(a,side,-w),flAdd(a,side,w),flAdd(b,side,w),nn,white,[[0,1],[1,1],[1,0]],true);L.tri(flAdd(a,side,-w),flAdd(b,side,w),flAdd(b,side,-w),nn,white,[[0,1],[1,0],[0,0]],true)}}
  return[[W.geo(),flWoodM],[T.geo(),flWoodM],[L.geo(),bLeafM,1],[sleeve([[0,0,0],[0,.6,0],[0,1.5,0]],[.48,.36,.33]),limeM]]}
 function maple(sd){const{wood,fol}=mapleGeo(sd);fol.computeBoundingBox();const top=fol.boundingBox.max.y,k=new THREE.Matrix4().makeScale(10/top,10/top,10/top);
  return[[wood.applyMatrix4(k),woodM],[fol.applyMatrix4(k),leafM,1],[mapleLime.clone().applyMatrix4(k),limeM]]}
  
 const[fx,fz]=AF,U=[.555,.832],N=[.832,-.555];const own=(k,L)=>L.map(([s,t,h])=>[k,fx+U[0]*s+N[0]*t,fz+U[1]*s+N[1]*t,h]);
 const OWN=[...own('spruce',[[25.4,24.2,5],[28.4,24.2,5.6],[31.4,24.2,5.2],[46.9,24.2,5],[50.2,24.2,4.6],[-49.8,25.9,6.4],[-46.3,25.9,6.1],[-43.7,25.9,5.8],[-29.8,25.9,6.2],[-25.8,25.9,6]]),
  ...own('larch',[[-17,30,10.5],[-11,33,12],[15,32,10],[-56.5,27,11],[-61,33,12.5],[-55,39,10]]),
  ...own('birch',[[-63,-8,9.5],[-42,-9,8.6],[-31,-7,10],[-21,-10,8.4],[21,-9,9.6],[31,-6,10.5],[43,-7,9],[66,-6,10],[71,-13,8.6]])];
 let flora=null;const obj=new THREE.Object3D(),tc=new THREE.Color();
 function plant(){const all=[...OWN];for(const s of globalThis.floraSpots||[]){const[k,x,z,h,dy=0]=s;if(!['birch','spruce','larch','maple','willow'].includes(k)||!isFinite(x)||!isFinite(z)||all.some(q=>Math.hypot(q[1]-x,q[2]-z)<1.4)||trees.some(t=>Math.hypot(t[0]-x,t[1]-z)<1.4))continue;all.push([k,x,z,h>0?h:7,dy])}
  const R=flRng(77),at=all.filter(q=>!onBuilding(q[1],q[2])).map(([k,x,z,h,dy=0])=>({k,x,z,h,dy,rot:R()*6.283,v:R(),tone:R()}));
  const kinds={birch:[101,202,303].map(birch),spruce:[11,22,33].map(spruce),larch:[5,6].map(larch),maple:[13,41].map(maple),willow:[7,19].map(willow)},out=[];
  for(const k in kinds){const V=kinds[k];V.forEach((parts,v)=>{const list=at.filter(t=>t.k===k&&((t.v*V.length)|0)===v);if(!list.length)return;
    for(const[g,m,seasonal]of parts){const im=new THREE.InstancedMesh(g,m,list.length);list.forEach((t,i)=>{obj.position.set(t.x,H(t.x,t.z)+t.dy,t.z);obj.rotation.set(0,t.rot,0);obj.scale.setScalar(t.h/10);obj.updateMatrix();im.setMatrixAt(i,obj.matrix)});
     im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();im.name='fl-'+k;scene.add(im);if(seasonal)out.push({im,list,k})}})}
  return out}
 const COL={birch:{'Весна':'#a9cc58','Лето':'#6d9238','Осень':'#e8c22c'},larch:{'Весна':'#a6cf72','Лето':'#6f9c55','Осень':'#d6a030'}};
 COL.willow={'Весна':'#a6c052','Лето':'#809c42','Осень':'#c9b83e'};
 const maplesOnly=placeTrees;
 setPlaceTrees(function(S){maplesOnly(S);flora??=plant();const key=S.n.startsWith('Лето')?'Лето':S.n;
  for(const{im,list,k}of flora){im.visible=S.leaf;if(!S.leaf)continue;list.forEach((t,i)=>im.setColorAt(i,tc.set(k==='maple'?(key==='Осень'?['#eab322','#e2891c','#f0c534','#d96a1e'][(t.tone*4)|0]:S.c):COL[k][key]||'#80a647').offsetHSL((t.tone-.5)*.035,0,(t.v-.5)*.09)));im.instanceColor.needsUpdate=true}})}
