// Ленина, 129 с магазином «Лицей»
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {parse} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,mkB} from '../core/draping.js';
import {ribbon,roadLines} from '../roads/roads.js';
import {paverTex} from '../roads/street-plan.js';
import {GM,LM,M,nightHooks} from '../landmarks/common.js';
import {liceyMaterials} from './school-photo-materials.js';

 
// локальные оси: x вдоль фасада от юго-восточного угла к северо-западному, z от стены к Ленина, y от тротуара у крыльца «Лицея»
{let lcS=4129;const lcR=()=>(lcS=(lcS*16807)%2147483647)/2147483647;
const lcP=parse(DB.trim().split('\n')[15].split('|')[1]);
const lcNear=(x,z)=>lcP.reduce((a,p)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(a[0]-x,a[1]-z)?p:a);
const A=lcNear(-346.7,-363.8),B=lcNear(-374.9,-413),L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=-uz,nz=ux;
const C=lcNear(-384.4,-407.5),D=Math.hypot(C[0]-B[0],C[1]-B[1]);// глубина дома
const W=(s,d)=>[A[0]+ux*s+nx*d,A[1]+uz*s+nz*d];
const gy=H(...W(37,4)),gh=(s,d)=>H(...W(s,d))-gy;
const ys=lcP.map(p=>H(p[0],p[1])),low=Math.min(...ys)-.5-gy;
const F0=1,FH=2.85,TOP=F0+5*FH+.1;
const g=new THREE.Group();g.position.set(A[0],gy,A[1]);g.rotation.y=Math.atan2(nx,nz);LM.add(g);
/* всё неподвижное складывается по материалам в общие сетки */
const bins=new Map(),dum=new THREE.Object3D();
const put=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{dum.position.set(x,y,z);dum.rotation.set(rx,ry,rz,'YXZ');dum.scale.set(1,1,1);dum.updateMatrix();const q=geo.index?geo.toNonIndexed():geo.clone();q.applyMatrix4(dum.matrix);if(!bins.has(m))bins.set(m,[]);bins.get(m).push(q)};
const box=(w,h,d,m,x,y,z,rx,ry,rz)=>put(new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
const cyl=(r,h,m,x,y,z,seg=10)=>put(new THREE.CylinderGeometry(r,r,h,seg),m,x,y,z);
const rod=(a,b,r,m,seg=6)=>{const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length();const q=new THREE.CylinderGeometry(r,r,l,seg).toNonIndexed();q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));put(q,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};
const tube=(pts,r,m)=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),48,r,7,false),m);
const flush=(parent,list,cast=true)=>{for(const[m,a]of list){const G=new THREE.BufferGeometry();for(const n of['position','normal','uv']){const sz=n==='uv'?2:3;const out=new Float32Array(a.reduce((s,q)=>s+q.attributes.position.count*sz,0));let o=0;for(const q of a){out.set(q.attributes[n].array,o);o+=q.attributes[n].array.length}G.setAttribute(n,new THREE.BufferAttribute(out,sz))}const me=new THREE.Mesh(G,m);me.castShadow=cast&&!m.transparent;me.receiveShadow=true;parent.add(me)}list.clear()};
/* ---- материалы ---- */
const brickT=canvasTex((c,w,h)=>{const rows=36,rh=h/rows,bw=w/12;c.fillStyle='#b9a594';c.fillRect(0,0,w,h);
 for(let j=0;j<rows;j++){const y=j*rh,v=1-(j+.5)/rows;const white=(v>.82&&v<.875)||(v>.24&&v<.29);for(let i=-1;i<12;i++){const x=i*bw+(j%2)*bw/2;
   const sp=!white&&lcR()<.06;c.fillStyle=white||sp?`hsl(36,${14+lcR()*10}%,${76+lcR()*10}%)`:`hsl(${13+lcR()*9},${48+lcR()*14}%,${43+lcR()*13}%)`;c.fillRect(x+1,y+1,bw-2,rh-2)}}},512,512);
const mBrick=new THREE.MeshStandardMaterial({map:brickT,roughness:.9});
const photoM=liceyMaterials();photoM.tile.side=THREE.DoubleSide;
const mWhite=M('#e9e8e2',{roughness:.55}),mSill=M('#cfccc2',{roughness:.7}),mGlass=photoM.glass,mLit=GM('#ffffff',0xffc478,.55),mCold=GM('#ffffff',0xcfe0ff,.4);
mLit.map=photoM.glassLit;mCold.map=photoM.glassLit;mLit.roughness=mCold.roughness=.36;mLit.metalness=mCold.metalness=.1;
const mConc=M('#a9a59c',{roughness:.9}),mIron=M('#2c2f33',{roughness:.5,metalness:.5}),mPipe=M('#9aa0a4',{roughness:.4,metalness:.6}),mRoof=M('#5d5e60',{roughness:.95}),
 mBlueS=M('#2458b8',{roughness:.5,metalness:.25}),mBordo=M('#6e2233',{roughness:.55,metalness:.25}),mBeigeS=M('#c9bfa6',{roughness:.7}),mAC=M('#e6e7e4',{roughness:.45}),mDark=M('#22262a',{roughness:.6});
const tileT=canvasTex((c,w,h)=>{c.fillStyle='#8d7d6e';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++){c.fillStyle=`hsl(26,${20+lcR()*6}%,${60+lcR()*6}%)`;c.fillRect(i*w/4+1.5,j*h/4+1.5,w/4-3,h/4-3)}},128,128);
const mTile=new THREE.MeshStandardMaterial({map:tileT,roughness:.55,side:THREE.DoubleSide});
const mCream=M('#e8dfb4',{roughness:.85}),mBlueW=M('#6fb2e6',{roughness:.7}),mBlueD=M('#2f7fce',{roughness:.6}),mRail=M('#1f55c4',{roughness:.35,metalness:.45}),mChrome=M('#c9cdd2',{roughness:.3,metalness:.8}),
 mStep=M('#b9bbba',{roughness:.8}),mYellow=M('#f2c81e',{roughness:.6}),mBlack=M('#15161a',{roughness:.45}),mCol=M('#9b9ea3',{roughness:.45,metalness:.3}),mBrown=M('#7a4a37',{roughness:.6}),
 mPink=M('#d8c3b4',{roughness:.8}),mRed=M('#8e2a2a',{roughness:.6}),mUrn=M('#1668c8',{roughness:.45,metalness:.3}),mGrass=M('#5c7a38',{roughness:1}),mSoil=M('#5a4636',{roughness:1}),
 mLeaf=M('#4f7a2e',{roughness:.9}),mLeaf2=M('#6c9438',{roughness:.9}),mFl=[M('#d8432c'),M('#f0a81c'),M('#7b3f9d'),M('#f2e8ea')],
 mPoly=new THREE.MeshStandardMaterial({color:'#2c75d3',roughness:.27,metalness:.13,transparent:true,opacity:.78,side:THREE.DoubleSide,emissive:'#1246a8',emissiveIntensity:0});
mPoly.name='licey-photo-canopy';nightHooks.push(n=>mPoly.emissiveIntensity=n*.12);
/* вывеска: прямоугольник с рисунком на холсте, ночью слегка светится */
const sign=(w,h,draw,x,y,z,{k=.3,ry=0,rz=0,px=190,alpha=false}={})=>{const t=canvasTex(draw,Math.round(w*px),Math.round(h*px),true,false),e=t.clone();e.needsUpdate=true;
 const m=new THREE.MeshStandardMaterial({map:t,emissiveMap:e,emissive:0xffffff,emissiveIntensity:0,roughness:.5,alphaTest:alpha?.5:0,side:THREE.FrontSide});nightHooks.push(n=>m.emissiveIntensity=n*k);
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.rotation.set(0,ry,rz,'YXZ');o.receiveShadow=true;g.add(o);return o};
const txt=(c,s,x,y,fs,col,maxW,{al='center',wt=800,st,sw=0}={})=>{c.font=`${wt} ${fs}px "Golos Text",Arial,sans-serif`;c.textAlign=al;c.textBaseline='middle';if(st){c.lineJoin='round';c.lineWidth=sw;c.strokeStyle=st;c.strokeText(s,x,y,maxW)}c.fillStyle=col;c.fillText(s,x,y,maxW)};
/* ---- коробка: кирпичные стены, парапет, кровля ---- */
const wallQ=(x0,z0,x1,z1,y0,y1,mat=mBrick)=>{const len=Math.hypot(x1-x0,z1-z0),q=new THREE.PlaneGeometry(len,y1-y0);const uv=q.attributes.uv;for(let i=0;i<uv.count;i++){uv.setXY(i,uv.getX(i)*len/3,(y0-F0+uv.getY(i)*(y1-y0))/FH)}
 put(q,mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,0,Math.atan2(-(z1-z0),x1-x0),0)};
wallQ(0,0,L,0,low,TOP+.5);
// Крупный план 3701219 подтверждает смешанную белую/красную кладку только у входа.
wallQ(33.2,.012,43.0,.012,F0+FH,Math.min(F0+3*FH,TOP),photoM.brick);
wallQ(L,0,L,-D,low,TOP+.5);wallQ(L,-D,0,-D,low,TOP+.5);wallQ(0,-D,0,0,low,TOP+.5);
box(L-.1,.1,D-.1,mRoof,L/2,TOP,-D/2);
for(const[w,d,x,z]of[[L+.16,.3,L/2,-.07],[L+.16,.3,L/2,-D+.07],[.3,D,.07,-D/2],[.3,D,L-.07,-D/2]])box(w,.16,d,mSill,x,TOP+.56,z);
for(const s of[8,20.5,34,47])for(const d of[3.2,D-3.4]){box(2.4,.7,.7,mConc,s,TOP+.4,-d);box(2.5,.1,.85,mDark,s,TOP+.8,-d)}
for(const s of[3,27,53])cyl(.05,2.6,mIron,s,TOP+1.35,-D/2,5);
box(L+.1,F0-low,.1,mTile,L/2,(F0+low)/2,0);// цоколь по фасаду
/* ---- окна, балконы, кондиционеры: заготовки для инстансов ---- */
const proto=(build)=>{const tmp=new Map(),keep=new Map(bins);bins.clear();build();for(const[m,a]of bins)tmp.set(m,a);bins.clear();keep.forEach((v,k)=>bins.set(k,v));const h=new THREE.Group();flush(h,tmp);return{parts:h.children,at:[]}};
const winP=(w,hh,gl)=>proto(()=>{box(w,hh,.04,gl,0,0,.035);for(const x of[-w/2,w/2])box(.09,hh+.09,.11,mWhite,x,0,.05);for(const y of[-hh/2,hh/2])box(w+.09,.09,.11,mWhite,0,y,.05);
 box(.07,hh,.08,mWhite,-w*.16,0,.055);if(w>1.6)box(.07,hh,.08,mWhite,w*.18,0,.055);box(w*.34,.05,.07,mWhite,-w*.33,hh*.22,.055);box(w+.22,.07,.2,mSill,0,-hh/2-.07,.09);box(w+.3,.16,.05,mWhite,0,hh/2+.12,.02)});
const WIN={d2:winP(1.45,1.45,mGlass),d3:winP(2.05,1.45,mGlass),l2:winP(1.45,1.45,mLit),c2:winP(1.45,1.45,mCold),l3:winP(2.05,1.45,mLit),small:winP(.9,1.1,mGlass)};
WIN.t2=proto(()=>{box(1.45,1.45,.04,mGlass,0,0,.035);box(.66,1.36,.012,mSill,.34,0,.058);for(const x of[-.72,.72])box(.09,1.54,.11,mWhite,x,0,.05);for(const y of[-.72,.72])box(1.54,.09,.11,mWhite,0,y,.05);box(.07,1.45,.08,mWhite,-.23,0,.062);box(.48,.05,.08,mWhite,-.48,.32,.062);box(1.67,.07,.2,mSill,0,-.8,.09);box(1.75,.16,.05,mWhite,0,.85,.02)});
const addAt=(p,x,y,z,ry=0)=>p.at.push([x,y,z,ry]);
const win=(x,y,z,ry,wide)=>{const r=lcR();addAt(wide?(r<.24?WIN.l3:WIN.d3):r<.2?WIN.l2:r<.27?WIN.c2:r<.55?WIN.t2:WIN.d2,x,y,z,ry)};
const BW=2.9,BD=1;// балкон
const slab=proto(()=>{box(BW,.16,BD,mConc,0,.08,BD/2)});
const door=proto(()=>{box(.8,2.2,.05,mWhite,.62,1.25,.03);box(.6,1.2,.02,mGlass,.62,1.6,.065);box(1.25,1.4,.05,mWhite,-.45,1.65,.03);box(1.1,1.26,.02,mGlass,-.45,1.65,.065);box(.06,1.28,.02,mWhite,-.45,1.65,.085)});
const grill=proto(()=>{for(let x=-BW/2+.05;x<BW/2;x+=.16)box(.025,.92,.025,mIron,x,.62,BD-.04);for(const sx of[-1,1])for(let z=.16;z<BD;z+=.18)box(.025,.92,.025,mIron,sx*(BW/2-.03),.62,z);
 box(BW,.06,.07,mIron,0,1.1,BD-.04);for(const sx of[-1,1])box(.07,.06,BD,mIron,sx*(BW/2-.03),1.1,BD/2);box(BW,.04,.04,mIron,0,.24,BD-.04)});
const sheet=m=>proto(()=>{box(BW,.98,.05,m,0,.64,BD-.03);for(let x=-BW/2+.08;x<BW/2;x+=.19)box(.085,.98,.035,m,x,.64,BD);for(const sx of[-1,1]){box(.05,.98,BD,m,sx*(BW/2-.025),.64,BD/2);for(let z=.1;z<BD;z+=.19)box(.035,.98,.085,m,sx*(BW/2+.008),.64,z)}box(BW+.06,.07,.1,mSill,0,1.16,BD-.02)});
const SH=[sheet(mBlueS),sheet(mBordo),sheet(mBeigeS)];
const glaze=proto(()=>{box(BW-.06,1.42,.03,mGlass,0,1.87,BD-.04);for(let x=-BW/2+.03;x<=BW/2;x+=(BW-.06)/5)box(.07,1.46,.06,mWhite,x,1.87,BD-.02);for(const y of[1.17,2.2,2.6])box(BW,.07,.07,mWhite,0,y,BD-.02);
 for(const sx of[-1,1]){box(.03,1.42,BD-.05,mGlass,sx*(BW/2-.04),1.87,BD/2);for(const z of[.06,BD*.5,BD-.03])box(.06,1.46,.06,mWhite,sx*(BW/2-.03),1.87,z)}box(BW+.14,.09,BD+.14,mPipe,0,2.66,BD/2)});
const acu=proto(()=>{box(.82,.56,.28,mAC,0,0,.19);put(new THREE.CircleGeometry(.21,16),mDark,-.12,0,.335);for(let i=-3;i<=3;i++)box(.44,.012,.012,mAC,-.12,i*.055,.342);for(const x of[-.3,.3])box(.04,.04,.34,mIron,x,-.3,.17);rod([.38,-.1,.1],[.46,-.6,.03],.01,mPipe,4)});
const balcony=(x,y,z,ry,type)=>{for(const p of[slab,door])addAt(p,x,y,z,ry);if(type===0)addAt(grill,x,y,z,ry);else if(type<4)addAt(SH[type-1],x,y,z,ry);else{addAt(SH[lcR()<.5?0:2],x,y,z,ry);addAt(glaze,x,y,z,ry)}};
const NB=17,bw=L/NB,sb=i=>(i+.5)*bw;
const balc={1:[4,0,2,0],4:[0,4,1,3],7:[2,0,4,0],8:[null,3,0,1],13:[null,4,0,4],15:[3,0,4,0]};// типы по этажам 2–5
balc[7][0]=2;balc[6]=[0,null,4,null];
for(let i=0;i<NB;i++){const x=sb(i);
 for(let k=0;k<5;k++){const y=F0+k*FH;
  if(k===0){if(x>48.5)lcR();else if(x<15)win(x,y+1.55,0,0,false);continue}
  if(i===13&&k===1)continue;// большой синий балкон строится отдельно
  const t=balc[i]?.[k-1];
  if(t!=null)balcony(x,y,0,0,t);else win(x,y+1.55,0,0,i%3===2);
  if(t==null&&lcR()<.17)addAt(acu,x+1.28,y+1.1+lcR()*.3,0)}
 // двор: подъезды с лестничными окнами
 const entry=i%4===2;for(let k=0;k<5;k++){const y=F0+k*FH;if(entry){if(k)addAt(WIN.small,L-x,y+.4,-D,Math.PI)}else if(k&&i%4===0)balcony(L-x,y,-D,Math.PI,(lcR()*5)|0);else win(L-x,y+1.55,-D,Math.PI,false)}
 if(entry){const s=L-x,yy=gh(s,-D-1.2);box(1.4,2.2,.08,mBrown,s,yy+1.15,-D-.04);box(2.6,.14,1.4,mConc,s,yy+2.6,-D-.7);box(2.2,.18,1.2,mStep,s,yy+.09,-D-.6)}}
for(const[s,ry]of[[0,-Math.PI/2],[L,Math.PI/2]])for(let k=0;k<5;k++)for(const d of[3.2,D-3.2])addAt(WIN.small,s,F0+k*FH+1.55,-d,ry);
for(const[x,y]of[[6.6,8],[18.4,5.2],[23.4,11],[41.15,4.6],[31.8,9.6],[50,6.2]])addAt(acu,x,y,0);
/* водосточные трубы */
for(const s of[3.35,16.68,30,43.35,56.45]){cyl(.075,TOP-gh(s,.2)-.3,mPipe,s,(TOP+gh(s,.2)+.3)/2,.12,8);box(.34,.3,.26,mPipe,s,TOP+.05,.16);rod([s,gh(s,.2)+.35,.12],[s,gh(s,.2)+.12,.45],.075,mPipe,8);for(let y=2.5;y<TOP;y+=2.85)box(.2,.05,.16,mIron,s,y,.07)}
/* бельё на решётке балкона */
{const x=sb(6),y=F0+FH;rod([x-1.4,y+1.45,1.04],[x+1.4,y+1.45,1.04],.012,mIron,4);
 [['#e8c21c',.42,1],['#d8d0da',.35,.55],['#c4447e',.3,.8],['#6a86c0',.45,.65],['#efefe9',.3,.45]].forEach(([c,w,h],i)=>box(w,h,.025,M(c,{roughness:.9}),x-1.05+i*.52,y+1.45-h/2,1.06))}
/* большой синий балкон над парикмахерской и реклама на нём */
{const x=45.1,y=F0+FH,w=4.6,d=1.15;box(w,.18,d,mConc,x,y+.09,d/2);box(w,1.3,.06,mBlueS,x,y+.83,d-.03);for(let s=-w/2+.08;s<w/2;s+=.18)box(.08,1.3,.04,mBlueS,x+s,y+.83,d+.01);
 for(const sx of[-1,1]){box(.06,1.3,d,mBlueS,x+sx*(w/2-.03),y+.83,d/2);for(let z=.1;z<d;z+=.18)box(.04,1.3,.08,mBlueS,x+sx*(w/2+.01),y+.83,z)}box(w+.08,.08,.12,mSill,x,y+1.52,d-.02);
 box(w-.3,1.15,.05,mGlass,x,y+2.15,.4);for(let s=-w/2+.15;s<=w/2;s+=(w-.3)/5)box(.07,1.2,.08,mWhite,x+s,y+2.15,.42);for(const yy of[1.56,2.72])box(w-.24,.08,.09,mWhite,x,y+yy,.42);
 sign(1.55,1.75,(c,W,h)=>{const gr=c.createLinearGradient(0,0,W,h);gr.addColorStop(0,'#c4462c');gr.addColorStop(1,'#2a1016');c.fillStyle=gr;c.fillRect(0,0,W,h);
  c.fillStyle='#3b1a14';c.beginPath();c.ellipse(W*.55,h*.55,W*.36,h*.42,0,0,7);c.fill();c.fillStyle='#e8b79a';c.beginPath();c.ellipse(W*.52,h*.54,W*.23,h*.29,-.15,0,7);c.fill();
  c.fillStyle='#3b1a14';c.beginPath();c.ellipse(W*.5,h*.3,W*.3,h*.11,-.25,0,7);c.fill();for(const ex of[.42,.64]){c.fillRect(W*ex-W*.06,h*.5,W*.11,h*.025)}c.fillStyle='#b0232c';c.beginPath();c.ellipse(W*.54,h*.69,W*.085,h*.032,0,0,7);c.fill();txt(c,'Салон',W*.5,h*.1,h*.11,'#fff',W*.9)},x+1.35,y+1.05,d+.07,{k:.1})}
/* ---- первый этаж: магазин «Лицей» ---- */
const front=(x0,x1,m,y1=F0+FH-.05,y0=F0,z=.09)=>box(x1-x0,y1-y0,.08,m,(x0+x1)/2,(y0+y1)/2,z);
const dr=(x,w,h,fr,z=.14)=>{box(w,h,.05,mGlass,x,F0+h/2,z);for(const s of[-w/2,0,w/2])box(.09,h,.09,fr,x+s,F0+h/2,z+.02);for(const y of[.04,h*.36,h*.78,h])box(w+.09,.08,.09,fr,x,F0+y,z+.02);box(w/2-.08,h*.36,.06,fr,x-w/4,F0+h*.18,z+.01);box(w/2-.08,h*.36,.06,fr,x+w/4,F0+h*.18,z+.01);for(const s of[-.1,.1])box(.04,.3,.05,mChrome,x+s,F0+1.05,z+.09)};
const show=(x,w,h,y,z=.13)=>{box(w,h,.05,mLit,x,y+h/2,z);for(const s of[-w/2,w/2])box(.09,h+.09,.1,mWhite,x+s,y+h/2,z+.02);for(const yy of[0,h*.7,h])box(w+.09,.08,.1,mWhite,x,y+yy,z+.02);box(.06,h,.08,mWhite,x,y+h/2,z+.02)};
front(35.5,42,mBlueW);front(35.5,42,mBlueD,F0+.42,F0,.11);box(6.5,.07,.03,mCream,38.75,F0+1.02,.15);
dr(37.8,1.6,2.45,mWhite);show(41.15,1.25,2.05,F0+.35);
for(const[x,y,w,h,bg,fg,s]of[[36.55,2.75,.5,.72,'#f4f1e6','#27364a','ПРАЙС'],[37.15,2.75,.42,.62,'#f7f7f2','#a32a2a','КНИГИ'],[39.55,2.55,.55,.7,'#d9c690','#4a3514','ЧАСЫ РАБОТЫ'],[36.9,1.95,.48,.7,'#e8d9a0','#1d3f8a','КАНЦ ТОВАРЫ']])
 sign(w,h,(c,W,hh)=>{c.fillStyle=bg;c.fillRect(0,0,W,hh);c.strokeStyle='#6a5a3a';c.lineWidth=4;c.strokeRect(2,2,W-4,hh-4);s.split(' ').forEach((t,i)=>txt(c,t,W/2,hh*(.16+i*.14),hh*.12,fg,W*.9));c.fillStyle=fg;for(let i=0;i<5;i++)c.fillRect(W*.14,hh*(.5+i*.085),W*(.5+lcR()*.22),3)},x,y,.14,{k:.08});
put(new THREE.CylinderGeometry(.27,.27,.04,20),mChrome,39.55,3.25,.15,Math.PI/2);put(new THREE.CylinderGeometry(.19,.19,.04,20),mRail,39.55,3.25,.165,Math.PI/2);box(.24,.05,.02,mWhite,39.55,3.25,.19);
/* вход в салон «Элита»: коричневая дверь с коваными завитками */
front(33.1,35.5,mPink);dr(34.45,1.05,2.3,mBrown);for(const x of[33.6,35.25]){box(.34,2.45,.07,mBrown,x,F0+1.22,.16);for(let y=1.35;y<3.3;y+=.5)put(new THREE.TorusGeometry(.11,.016,5,14,5),mIron,x,y,.21,0,0,y*3)}
sign(1.5,.34,(c,W,h)=>{c.fillStyle='#6b3a2c';c.fillRect(0,0,W,h);txt(c,'ЭЛИТА',W/2,h/2,h*.72,'#efd9a8',W*.9)},34.45,3.6,.2);
/* козырёк: полукруглый поликарбонат на синих дугах */
const CP=Array.from({length:13},(_,i)=>{const a=Math.PI*(1-i/12);return[38.65+3.35*Math.cos(a),3.75+1.82*Math.sin(a)]}),cv3=new THREE.CatmullRomCurve3(CP.map(p=>new THREE.Vector3(p[0],p[1],0)));
{const N=40,pos=[],uv=[],Z=[.12,2.55];for(let i=0;i<N;i++){const a=cv3.getPoint(i/N),b=cv3.getPoint((i+1)/N);const q=[[a,Z[0]],[a,Z[1]],[b,Z[1]],[a,Z[0]],[b,Z[1]],[b,Z[0]]];for(const[p,z]of q){pos.push(p.x,p.y+.05,z);uv.push(i/N,z/3)}}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.computeVertexNormals();put(q,mPoly);
 for(const z of[.14,1.35,2.53])tube(CP.map(p=>[p[0],p[1],z]),z>2?.07:.04,mRail);for(const t of[0,.14,.3,.46,.62,.8,1]){const p=cv3.getPoint(t);rod([p.x,p.y,.1],[p.x,p.y,2.55],.028,mRail)}}
 // Синие криволинейные опоры опускаются в центральную клумбу справа от широкого марша.
 for(const [dx,r]of[[0,.052],[.30,.047],[.60,.043]])tube([[38.7+dx,5.45,2.52],[39.3+dx,4.40,2.54],[39.63+dx,3.15,2.58],[39.82+dx,2.10,2.65],[40.0+dx,1.06,2.72]],r,mRail);
 for(const [x,y,z]of[[39.3,4.4,2.54],[39.63,3.15,2.58],[39.82,2.10,2.65]])rod([x,y,z],[x+.6,y,z],.026,mRail);
 rod([35.30,3.78,2.5],[35.30,3.2,.12],.035,mRail);rod([42.0,3.78,2.5],[42.0,3.2,.12],.035,mRail);
 // Историческое название обычными буквами и условная книга, без копии персонажа/логотипа.
sign(3.5,1.3,(c,W,h)=>{c.clearRect(0,0,W,h);c.beginPath();c.moveTo(W*.02,h*.43);c.quadraticCurveTo(W*.5,h*-.04,W*.98,h*.2);c.lineTo(W*.98,h*.95);c.lineTo(W*.02,h*.97);c.closePath();c.clip();
 c.fillStyle='#f6c51f';c.fillRect(0,0,W,h);c.fillStyle='#c62f27';c.fillRect(0,h*.80,W,h*.2);
 txt(c,'МАГАЗИН',W*.65,h*.30,h*.13,'#1d3f9a',W*.48,{wt:700});txt(c,'ЛИЦЕЙ',W*.65,h*.61,h*.39,'#2450c8',W*.63,{st:'#fff',sw:h*.05});
 c.fillStyle='#f5efce';c.beginPath();c.moveTo(W*.06,h*.55);c.quadraticCurveTo(W*.15,h*.49,W*.23,h*.58);c.quadraticCurveTo(W*.31,h*.49,W*.38,h*.55);c.lineTo(W*.38,h*.76);c.quadraticCurveTo(W*.30,h*.70,W*.23,h*.79);c.quadraticCurveTo(W*.15,h*.70,W*.06,h*.76);c.closePath();c.fill();c.fillStyle='#345599';c.fillRect(W*.22,h*.58,W*.018,h*.20);
},38.65,4.38,2.66,{k:.32,alpha:true});
/* крыльцо: площадка, ступени с жёлтой кромкой, плавные стенки из бежевой плитки, клумба с перилами */
const stair=(x,w,z0,z1,y1,n,m=mStep,yel=false)=>{const y0=gh(x,z1);for(let i=0;i<n;i++){const top=y1-(y1-y0)*(i+1)/(n+1),za=z0+(z1-z0)*i/n,zb=z0+(z1-z0)*(i+1)/n;box(w,top-y0+.3,zb-za,m,x,(top+y0-.3)/2,(za+zb)/2);box(w,.03,.06,yel&&i===n-1?mYellow:mChrome,x,top,zb-.02);if(yel&&i===n-1)box(w,.19,.02,mYellow,x,top-.1,zb+.005)}};
// Two separate flights; tile UV in metres so risers/treads read as the small beige tiles in the photo.
const tileBox=(w,h,d,m,x,y,z)=>{const q=new THREE.BoxGeometry(w,h,d),a=q.attributes.position,n=q.attributes.normal,uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(Math.abs(n.getX(i))>.5?a.getZ(i):a.getX(i))/1.2,(Math.abs(n.getY(i))>.5?a.getZ(i):a.getY(i))/1.2);put(q,m,x,y,z)};
tileBox(6.5,F0+.5,1.5,photoM.tile,38.75,(F0-.5)/2,.75);
const photoStair=(x,w,z0,z1,n)=>{const y0=gh(x,z1)+.228;for(let i=0;i<n;i++){const top=F0-(F0-y0)*i/n,za=z0+(z1-z0)*i/n,zb=z0+(z1-z0)*(i+1)/n;tileBox(w,top-y0+.24,zb-za+.012,photoM.tile,x,(top+y0-.24)/2,(za+zb)/2);box(w,.026,.035,mSill,x,top+.01,zb-.012)}};
photoStair(37.15,3.05,1.5,3.85,7);
photoStair(41.76,1.18,1.5,3.65,6);
const curve=(pts,hs,th,m)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],0,p[1]))),N=20,pos=[],uv=[];const at=i=>{const t=i/N,p=c.getPoint(t),d=c.getTangent(t),k=t*(hs.length-1),j=Math.min(hs.length-2,Math.floor(k));return{p,ox:-d.z*th/2,oz:d.x*th/2,y:hs[j]+(hs[j+1]-hs[j])*(k-j),y0:gh(p.x,p.z)-.3}};
 const len=c.getLength(),quad=(a,b,cc,d,u0,u1)=>{for(const[v,uu]of[[a,[u0,a[1]]],[b,[u1,b[1]]],[cc,[u1,cc[1]]],[a,[u0,a[1]]],[cc,[u1,cc[1]]],[d,[u0,d[1]]]]){pos.push(...v);uv.push(uu[0]/1.2,uu[1]/1.2)}};
 for(let i=0;i<N;i++){const a=at(i),b=at(i+1),u0=len*i/N,u1=len*(i+1)/N,V=(e,s,y)=>[e.p.x+e.ox*s,y,e.p.z+e.oz*s];
  for(const s of[-1,1])quad(V(a,s,a.y0),V(b,s,b.y0),V(b,s,b.y),V(a,s,a.y),u0,u1);quad(V(a,-1,a.y),V(b,-1,b.y),V(b,1,b.y),V(a,1,a.y),u0,u1);
  if(!i)quad(V(a,-1,a.y0),V(a,1,a.y0),V(a,1,a.y),V(a,-1,a.y),0,th);if(i===N-1)quad(V(b,-1,b.y0),V(b,1,b.y0),V(b,1,b.y),V(b,-1,b.y),0,th)}
 const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.computeVertexNormals();put(q,m)};
// Sloping rounded planter wall between flights. Source shows the blue railing around the planter,
// not across the main flight. Keep side clearance to the adjacent business.
const planter=[[39.0,1.48],[40.45,1.48],[40.93,2.03],[40.99,3.24],[40.62,3.66],[39.38,3.70],[38.86,3.28],[38.86,2.22],[39.0,1.48]],ph=[1.12,1.12,1.04,.80,.64,.64,.82,1.03,1.12];
curve(planter,ph,.30,photoM.tile);
const ring=new THREE.CatmullRomCurve3(planter.map(p=>new THREE.Vector3(p[0],0,p[1])));
const soilPts=[...Array(30)].map((_,i)=>{const p=ring.getPoint(i/30);return[p.x,p.z]});const sh=new THREE.Shape(soilPts.map(p=>new THREE.Vector2(p[0],-p[1]))),geo=new THREE.ShapeGeometry(sh);geo.rotateX(-Math.PI/2);put(geo,mSoil,0,.58,0);
for(let i=0;i<44;i++){const x=39.08+lcR()*1.65,z=1.86+lcR()*1.44,y=.66+lcR()*.10;put(new THREE.IcosahedronGeometry(.07+lcR()*.05,0),i%2?mLeaf:mLeaf2,x,y,z);if(i%3===0)put(new THREE.IcosahedronGeometry(.045,0),mFl[0],x,y+.13,z)}
const railPts=planter.map(([x,z],i)=>[x,ph[i]+.85,z]);
for(const off of[0,-.28,-.55])tube(railPts.map(p=>[p[0],p[1]+off,p[2]]),.028,mRail);
for(let i=0;i<planter.length-1;i++){const[x,z]=planter[i],y=ph[i];rod([x,y,z],[x,y+.85,z],.031,mRail)}
// Outer low curved tiled retaining wall at the left of the broader stair.
curve([[35.53,3.8],[35.60,2.6],[35.76,1.5],[35.85,.15]],[.34,.72,1.02,1.10],.28,photoM.tile);
/* ---- справа: кремовый простенок, плакат «Учебник», парикмахерская ---- */
front(42,48.5,mCream);
sign(3.5,2.3,(c,W,h)=>{c.fillStyle='#f3efe2';c.fillRect(0,0,W,h);c.strokeStyle='#d0a62a';c.lineWidth=10;c.strokeRect(5,5,W-10,h-10);
 c.strokeStyle='#2c62b8';c.lineWidth=6;for(const[x,y]of[[.07,.06],[.52,.1],[.5,.5]]){c.fillStyle='#fff';c.beginPath();c.moveTo(W*x,h*(y+.05));c.quadraticCurveTo(W*(x+.11),h*y,W*(x+.22),h*(y+.07));c.quadraticCurveTo(W*(x+.33),h*y,W*(x+.43),h*(y+.04));c.lineTo(W*(x+.41),h*(y+.34));c.quadraticCurveTo(W*(x+.3),h*(y+.3),W*(x+.21),h*(y+.37));c.quadraticCurveTo(W*(x+.1),h*(y+.3),W*(x+.02),h*(y+.34));c.closePath();c.fill();c.stroke()}
 txt(c,'УЧЕБНИК',W*.3,h*.2,h*.15,'#c4252b',W*.5,{st:'#fff',sw:6});txt(c,'ЗА',W*.73,h*.34,h*.16,'#c4252b',W*.3);txt(c,'50',W*.53,h*.72,h*.27,'#c4252b',W*.2);txt(c,'РУБЛЕЙ?',W*.78,h*.7,h*.12,'#c4252b',W*.34);
 c.fillStyle='#1c1a1c';c.beginPath();c.ellipse(W*.22,h*.5,W*.09,h*.17,0,0,7);c.fill();c.fillStyle='#d9cfc6';c.beginPath();c.ellipse(W*.22,h*.53,W*.058,h*.12,0,0,7);c.fill();c.fillStyle='#222';c.beginPath();c.moveTo(W*.06,h*.97);c.quadraticCurveTo(W*.1,h*.66,W*.22,h*.67);c.quadraticCurveTo(W*.36,h*.66,W*.4,h*.97);c.fill();c.fillStyle='#eee';c.fillRect(W*.2,h*.74,W*.16,h*.19);for(const ex of[.19,.235])c.fillRect(W*ex,h*.5,W*.022,h*.018)},45.4,2.55,.15,{k:.1});
{const sg=new THREE.Group(),x=46.2,z=2.5,yaw=-.55,base=gh(46.2,3.6),top=F0,n=6,run=2.3,w=2.5;
 const ca=Math.cos(yaw),sa=Math.sin(yaw),T=(lx,lz)=>[x+lx*ca+lz*sa,z-lx*sa+lz*ca];
 for(let i=0;i<n;i++){const t=top-(top-base)*i/n,[px,pz]=T(0,-run/2+(i+.5)*run/n);box(w,t-base+.3,run/n+.02,mStep,px,(t+base-.3)/2,pz,0,yaw,0);const[qx,qz]=T(0,-run/2+(i+1)*run/n);box(w,.03,.05,mWhite,qx,t,qz,0,yaw,0)}
 for(const sx of[-1,1]){const P=(lz,y)=>{const[px,pz]=T(sx*(w/2-.04),lz);return[px,y,pz]};const a=P(run/2+.1,base+(top-base)/n),b=P(-run/2,top),up=(p,h)=>[p[0],p[1]+h,p[2]];
  for(const h of[.95,.6])rod(up(a,h),up(b,h),.035,mChrome);for(const t of[0,.5,1]){const p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];rod(up(p,-.3),up(p,.95),.03,mChrome)}}
 {const[px,pz]=T(0,-run/2-.45);box(w,top+.5,.9,mStep,px,(top-.5)/2,pz,0,yaw,0)}
 /* жёлтая доска со стрелкой по левым перилам */
 const rise=(top-base)*(n-1)/n,[mx,mz]=T(-w/2-.02,.05);const slope=Math.atan2(rise,3.1);
 sign(3.1,.46,(c,W,h)=>{c.fillStyle='#f6d416';c.fillRect(0,0,W,h);txt(c,'ПАРИКМАХЕРСКАЯ  →',W/2,h*.54,h*.62,'#15130c',W*.94)},mx-.1,base+(top-base)*.5+.82,3.66,{k:.18,rz:slope});
 for(const s of[-1,1])rod([mx-.1+s*1.2,gh(mx-.1+s*1.2,3.6),3.62],[mx-.1+s*1.2,base+(top-base)*.5+.82+s*1.2*Math.tan(slope),3.62],.03,mChrome)}
dr(47.75,1,2.25,mWhite);box(1.5,F0+.5,1.2,mStep,47.75,(F0-.5)/2,.65);
sign(2,.36,(c,W,h)=>{c.fillStyle='#1b1813';c.fillRect(0,0,W,h);txt(c,'✂ Парикмахерская',W/2,h/2,h*.62,'#f0c83a',W*.94)},46.2,F0+.22,.16);
 
{const mB=M('#4c97d8',{roughness:.8}),mBd=M('#1d4fb0',{roughness:.45,metalness:.35});
 front(49.2,L,mB);front(49.2,L,M('#6b7077',{roughness:.9}),F0,low,.1);
 box(1.5,1.45,.05,mGlass,50.3,F0+1.55,.15);for(const x of[-.75,0,.75])box(.09,1.54,.06,mBrown,50.3+x,F0+1.55,.17);for(const y of[-.72,.72])box(1.59,.09,.06,mBrown,50.3,F0+1.55+y,.17);
 dr(53.1,1.3,2.3,mDark,.15);for(let x=-.6;x<=.6;x+=.2)box(.025,2.3,.025,mIron,53.1+x,F0+1.15,.23);
 put(new THREE.TorusGeometry(1.35,.035,6,28,Math.PI),mBd,53.1,F0+1.95,.3);
 /* синий козырёк уголком */
 for(const sx of[-1,1])box(3,.08,1.15,mBd,53.1+sx*1.42,F0+3.02,.6,0,0,-sx*.13);
 sign(2.5,1.05,(c,W,h)=>{c.clearRect(0,0,W,h);c.fillStyle='#f3c915';c.beginPath();c.moveTo(0,h);c.lineTo(0,h*.72);c.quadraticCurveTo(W*.5,h*-.55,W,h*.72);c.lineTo(W,h);c.fill();txt(c,'САЛОН-АТЕЛЬЕ',W/2,h*.36,h*.13,'#5a2a1a',W*.5);txt(c,'ОЧАРОВАНИЕ',W/2,h*.7,h*.32,'#c3222a',W*.9)},53.1,F0+2.45,.3,{k:.15,alpha:true});
 sign(1.85,1.05,(c,W,h)=>{c.fillStyle='#173a96';c.fillRect(0,0,W,h);txt(c,'РЕМОНТ СОТОВЫХ',W/2,h*.2,h*.2,'#ffe13a',W*.94);txt(c,'ТЕЛЕФОНОВ',W/2,h*.47,h*.26,'#ffe13a',W*.94);txt(c,'покупка продажа',W/2,h*.72,h*.15,'#ff6a4a',W*.9);txt(c,'● ● ●',W/2,h*.9,h*.1,'#fff',W*.9)},53.1,F0+1.3,.36,{k:.25});
 /* крыльцо: площадка у двери и ступени вдоль стены к углу дома */
 box(2.2,F0+.5,1.25,mStep,53.1,(F0-.5)/2,.7);{const n=6,x0=54.2,w=2.4,y0=gh(55.4,1);for(let i=0;i<n;i++){const top=F0-(F0-y0)*(i+1)/(n+1);box(w/n+.02,top-y0+.3,1.25,mStep,x0+(i+.5)*w/n,(top+y0-.3)/2,.7)}
  for(const z of[.12,1.3]){for(const h of[.95,.55]){rod([52,F0+h,z],[x0,F0+h,z],.028,mBd);rod([x0,F0+h,z],[x0+w,y0+h,z],.028,mBd)}for(const[x,y]of[[52,F0],[x0,F0],[x0+w,y0]])rod([x,y,z],[x,y+.95,z],.03,mBd)}}}
/* ---- слева: салон красоты, Brand, аптека ---- */
front(30.1,33.1,mCream);dr(31.7,1.25,2.3,mWhite);
box(3.7,.42,1.7,mBlack,31.6,3.75,.85);box(3.8,.08,1.8,mBlack,31.6,4,.88);for(const x of[30.2,32.95]){cyl(.17,F0+2.55-gh(x,1.55),mCol,x,(F0+2.55+gh(x,1.55))/2,1.5,14);for(let y=1.4;y<3.4;y+=.55)cyl(.185,.05,mBlack,x,y,1.5,14)}
sign(3.6,.4,(c,W,h)=>{c.fillStyle='#141519';c.fillRect(0,0,W,h);txt(c,'Элита',W*.2,h*.36,h*.55,'#f4ead6',W*.34);txt(c,'салон красоты',W*.2,h*.76,h*.32,'#f4ead6',W*.34,{wt:600});txt(c,'Афродита',W*.68,h*.52,h*.62,'#e8e2d8',W*.55,{wt:500})},31.6,3.75,1.71);
box(3.2,F0+.5,1.2,mStep,31.6,(F0-.5)/2,.65);stair(31.7,1.7,1.25,3.1,F0,5);
sign(1.35,1.75,(c,W,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a5ea8');gr.addColorStop(1,'#10131e');c.fillStyle=gr;c.fillRect(0,0,W,h);c.fillStyle='#d7a58c';c.beginPath();c.ellipse(W*.55,h*.3,W*.17,h*.15,.2,0,7);c.fill();c.fillStyle='#46262a';c.beginPath();c.ellipse(W*.68,h*.38,W*.13,h*.25,-.2,0,7);c.fill();c.fillStyle='#b5305c';c.fillRect(W*.3,h*.47,W*.45,h*.53);txt(c,'СТРИЖКИ',W/2,h*.9,h*.09,'#fff',W*.9)},29.4,2.55,.15,{k:.15});
front(20.5,28.6,mWhite);show(22.3,2.3,1.9,F0+.45);dr(25.2,1.2,2.3,mWhite);show(27.2,1.7,1.9,F0+.45);
box(7.2,.55,1,mWhite,24.6,3.72,.5);
sign(3.8,.52,(c,W,h)=>{c.fillStyle='#8d1f2c';c.fillRect(0,0,W,h);txt(c,'Brand',W*.5,h*.52,h*.9,'#fff',W*.8,{wt:600})},26.1,3.72,1.01);
sign(3.2,.5,(c,W,h)=>{c.fillStyle='#b4232a';c.fillRect(0,0,W,h);txt(c,'ПРОВАНСАЛЬ',W*.5,h*.52,h*.62,'#fde9c0',W*.94)},22.55,3.72,1.02);
box(6,F0+.5,1.2,mStep,24.6,(F0-.5)/2,.65);stair(25.2,2.2,1.25,3.1,F0,5);
for(const x of[21.6,24,26.4,27.6]){rod([x,gh(x,3.1)+.9,3.1],[x,F0+.9,1.25],.028,mIron);rod([x,gh(x,3.1),3.1],[x,gh(x,3.1)+.9,3.1],.028,mIron);rod([x,F0,1.25],[x,F0+.9,1.25],.028,mIron)}rod([21.6,F0+.9,1.25],[24,F0+.9,1.25],.028,mIron);
const stand=(x,z,w,h,draw)=>{const y=gh(x,z);box(w+.07,h+.07,.05,mIron,x,y+.35+h/2,z-.035);for(const s of[-w/2+.05,w/2-.05])cyl(.025,.4,mIron,x+s,y+.2,z-.04,5);sign(w,h,draw,x,y+.35+h/2,z,{k:.1})};
stand(27.9,3.45,.8,1.15,(c,W,h)=>{c.fillStyle='#f6f6f2';c.fillRect(0,0,W,h);txt(c,'НЕМЕЦКИЕ',W/2,h*.14,h*.09,'#1d3f8a',W*.9);txt(c,'ОКНА',W/2,h*.36,h*.23,'#c4222a',W*.94);c.fillStyle='#8fb8d8';c.fillRect(W*.15,h*.55,W*.7,h*.34);c.fillStyle='#fff';c.fillRect(W*.48,h*.55,W*.04,h*.34)});
stand(29.8,3.5,.75,1.05,(c,W,h)=>{c.fillStyle='#17161a';c.fillRect(0,0,W,h);['Маникюр','Стрижки','Брови','Макияж','Солярий'].forEach((s,i)=>txt(c,s,W/2,h*(.16+i*.17),h*.11,i%2?'#e8c8d8':'#fff',W*.9))});
front(15,20.5,mBeigeS);dr(18.7,1.15,2.25,mWhite);show(16.4,1.8,1.6,F0+.55);box(2.4,F0+.5,1.2,mStep,18.7,(F0-.5)/2,.65);stair(18.7,1.6,1.25,3.1,F0,5);
for(const x of[17.95,19.45]){rod([x,gh(x,3.1)+.9,3.1],[x,F0+.9,1.25],.028,mRail);rod([x,gh(x,3.1),3.1],[x,gh(x,3.1)+.9,3.1],.028,mRail)}
sign(2.9,.5,(c,W,h)=>{c.fillStyle='#168a43';c.fillRect(0,0,W,h);txt(c,'АПТЕКА',W*.5,h*.54,h*.72,'#fff',W*.8)},17.6,3.55,.18);
{const y=gh(19.9,3.5);for(const s of[-.9,.9])cyl(.035,1.5,mIron,19.6+s,y+.75,3.45,6);sign(2.5,.46,(c,W,h)=>{c.clearRect(0,0,W,h);c.fillStyle='#12753a';c.beginPath();c.moveTo(0,h*.1);c.lineTo(W*.84,h*.1);c.lineTo(W,h*.5);c.lineTo(W*.84,h*.9);c.lineTo(0,h*.9);c.fill();txt(c,'АПТЕКА →',W*.45,h*.53,h*.55,'#ffe526',W*.8)},19.6,y+1.45,3.5,{k:.3,rz:.3,alpha:true})}
/* ---- клумбы, кусты, урны ---- */
const bush=(x,z,r,y=gh(x,z))=>{for(let i=0;i<9;i++)put(new THREE.IcosahedronGeometry(r*(.45+lcR()*.25),1),i%3?mLeaf:mLeaf2,x+(lcR()-.5)*r*1.5,y+r*(.4+lcR()*.8),z+(lcR()-.5)*r)};
const bed=(x0,x1,z0,z1,fl)=>{const x=(x0+x1)/2,z=(z0+z1)/2,y=gh(x,z);box(x1-x0,.3,z1-z0,mGrass,x,y+.1,z);box(x1-x0,.16,.1,mConc,x,y+.28,z1);
 if(fl){for(let i=0;i<90;i++){const a=lcR()*6.28,r=Math.sqrt(lcR());const px=x+Math.cos(a)*r*(x1-x0)*.3,pz=z+.3+Math.sin(a)*r*.45;put(new THREE.IcosahedronGeometry(.07,0),mFl[(lcR()*4)|0],px,y+.34+lcR()*.07,pz);if(i%3===0)put(new THREE.IcosahedronGeometry(.09,0),mLeaf,px+.05,y+.29,pz)}
  for(let i=0;i<16;i++){const a=i/16*6.28,px=x+Math.cos(a)*(x1-x0)*.34,pz=z+.3+Math.sin(a)*.55;box(.2,.14,.1,mFl[3],px,y+.3,pz,0,-a+1.57,0)}
  for(const px of[x0+.5,x1-.6])for(let i=0;i<9;i++){const a=i/9*6.28;put(new THREE.ConeGeometry(.035,.6,4),mLeaf2,px+Math.cos(a)*.13,y+.5,z-.6+Math.sin(a)*.13,Math.sin(a)*.5,0,-Math.cos(a)*.5)}}};
bed(42.35,44,1.5,3.45,true);bed(9,14.8,.2,3.4,false);
for(const[x,z,r]of[[20.4,2.6,.62],[21.2,2.9,.45],[10,1.4,.6],[12.4,1.6,.75],[49,1.5,.45],[29,1.2,.35]])bush(x,z,r);
for(const x of[5,7])bush(x,.9,.5);
for(const[x,z]of[[42.85,3.8],[29,3.85],[14.6,3.85]]){const y=gh(x,z)+.2;put(new THREE.CylinderGeometry(.2,.15,.45,12),mUrn,x,y+.5,z);cyl(.215,.04,mDark,x,y+.73,z,12);for(const s of[-.24,.24])cyl(.022,.8,mUrn,x+s,y+.38,z,5)}
flush(g,bins);
for(const p of[...Object.values(WIN),slab,door,grill,...SH,glaze,acu]){if(!p.at.length)continue;for(const src of p.parts){const im=new THREE.InstancedMesh(src.geometry,src.material,p.at.length);p.at.forEach(([x,y,z,ry],i)=>{dum.position.set(x,y,z);dum.rotation.set(0,ry,0);dum.updateMatrix();im.setMatrixAt(i,dum.matrix)});im.castShadow=im.receiveShadow=true;g.add(im)}}
/* ---- тротуар: серая плитка у дома, бордюр и второй ход; соединён с тротуаром Ленина ---- */
const pvB=mkB(),cbB=mkB();
const pv=(s0,s1,d0,d1,off)=>{const P=[W(s0,d0),W(s1,d0),W(s1,d1),W(s0,d1)];drapedPoly(P,off,1.5,1,pvB)};
pv(-1.5,L+1.5,0,6.05,.228);pv(-1.5,L+1.5,6.05,8.9,.224);
// до тротуара Ленина: расстояние до его ближнего края считаем от оси проезжей части
const lcEdge=s=>{let best=11;for(let d=8;d<16;d+=.1){const[x,z]=W(s,d);let m=1e9;for(const r of roadLines)if(r.n==='улица Ленина'&&r.k!=='f')for(let i=1;i<r.P.length;i++){const a=r.P[i-1],b=r.P[i],ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));m=Math.min(m,Math.hypot(x-a[0]-t*ex,z-a[1]-t*ez)-r.w/2-1.8-2.8)}if(m<=0)return d}return best};
for(const[s0,s1]of[[-1.5,1.5],[35.6,39.2],[L-1.5,L+1.5]])pv(s0,s1,8.9,Math.min(lcEdge((s0+s1)/2)+.35,9.4+1.5*(s0+s1)/2/L),.222);// sw5: дальше стоянка
// дорожки от подъездов до дворового проезда
for(let i=2;i<NB;i+=4){const s=L-sb(i);for(let d=D+1.2;d<30;d+=.25){const[x,z]=W(s,-d);if(roadLines.some(r=>r.P.some((b,k)=>{if(!k)return false;const a=r.P[k-1],ex=b[0]-a[0],ez=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*ex+(z-a[1])*ez)/(ex*ex+ez*ez||1)));return Math.hypot(x-a[0]-t*ex,z-a[1]-t*ez)<r.w/2}))){pv(s-.9,s+.9,-d-.2,-D,.226);break}}}
const curb=(s0,s1,d,off=.3)=>ribbon([W(s0,d),W((s0+s1)/2,d),W(s1,d)],.18,off,cbB,1);
curb(-1.5,13,6.05);curb(13,30,6.05);curb(30,44,6.05);curb(44,L+1.5,6.05);
for(const[s0,s1]of[[1.5,13],[13,24],[24,35.6],[39.2,49],[49,L-1.5]])curb(s0,s1,8.95,.27);
for(const[s0,s1]of[[9,14.8],[40,44],[49,55.5]])curb(s0,s1,3.55,.27);
const pvT=paverTex.clone();pvT.needsUpdate=true;
const flat=(Bf,m)=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(Bf.p,3));if(Bf.u.length)q.setAttribute('uv',new THREE.Float32BufferAttribute(Bf.u,2));
 const nr=new Float32Array(Bf.p.length);for(let i=1;i<nr.length;i+=3)nr[i]=1;q.setAttribute('normal',new THREE.BufferAttribute(nr,3));const me=new THREE.Mesh(q,m);me.receiveShadow=true;scene.add(me)};
for(let v=0;v<pvB.p.length/3;v++){const x=pvB.p[v*3]-A[0],z=pvB.p[v*3+2]-A[1];pvB.u[v*2]=(x*ux+z*uz)/1.2;pvB.u[v*2+1]=(x*nx+z*nz)/1.2}
flat(pvB,new THREE.MeshStandardMaterial({map:pvT,color:'#c9c7c2',roughness:.9,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
flat(cbB,new THREE.MeshStandardMaterial({color:'#b9b7b0',roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
window.__lc={W,gy,L,D,edge:lcEdge(37)};
}
