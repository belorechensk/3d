// Красная пятиэтажка у остановки «Универмаг»
import {THREE} from '../core/loader.js';
import {DB} from '../data/db.js';
import {parse} from '../core/geo.js';
import {H} from '../core/height.js';
import {scene} from '../core/scene.js';
import {canvasTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {tileTex} from '../core/surfaces.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
import {GM,LM,M,nightHooks} from '../landmarks/common.js';

 
 
{let nS=3612;const nR=()=>(nS=(nS*16807)%2147483647)/2147483647;
const P0=parse(DB.trim().split('\n')[36].split('|')[1]);
const near_=(x,z)=>P0.reduce((a,p)=>Math.hypot(p[0]-x,p[1]-z)<Math.hypot(a[0]-x,a[1]-z)?p:a);
const S=near_(-310.4,-292.3),B=near_(-339.4,-346.8),R=near_(-349.6,-341.4);
const l0=Math.hypot(B[0]-S[0],B[1]-S[1]),ux=(B[0]-S[0])/l0,uz=(B[1]-S[1])/l0,A=[S[0]-ux*7,S[1]-uz*7],L=l0+7,nx=-uz,nz=ux,D=Math.hypot(R[0]-B[0],R[1]-B[1]);
const W=(s,d)=>[A[0]+ux*s+nx*d,A[1]+uz*s+nz*d];
foot.push([W(0,0),W(7,0),W(7,-D),W(0,-D)],[W(28.5,9),W(53,9),W(53,12),W(28.5,12)]);// пристройка к контуру и павильон: деревья и проход их обходят
const gy=H(...W(30,4)),gh=(s,d)=>H(...W(s,d))-gy,low=Math.min(gh(0,0),gh(L,0),gh(0,-D),gh(L,-D))-.5;
const F0=.9,FH=2.85,TOP=F0+5*FH+.1;
const g=new THREE.Group();g.position.set(A[0],gy,A[1]);g.rotation.y=Math.atan2(nx,nz);LM.add(g);
const bins=new Map(),dum=new THREE.Object3D();
const put=(geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{dum.position.set(x,y,z);dum.rotation.set(rx,ry,rz,'YXZ');dum.updateMatrix();const q=geo.index?geo.toNonIndexed():geo.clone();q.applyMatrix4(dum.matrix);if(!bins.has(m))bins.set(m,[]);bins.get(m).push(q)};
const box=(w,h,d,m,x,y,z,rx,ry,rz)=>put(new THREE.BoxGeometry(w,h,d),m,x,y,z,rx,ry,rz);
const rod=(a,b,r,m)=>{const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=v.length();const q=new THREE.CylinderGeometry(r,r,l,6).toNonIndexed();q.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize()));put(q,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)};
const flush=()=>{for(const[m,a]of bins){const G=new THREE.BufferGeometry();for(const n of['position','normal','uv']){const sz=n==='uv'?2:3,out=new Float32Array(a.reduce((s,q)=>s+q.attributes.position.count*sz,0));let o=0;for(const q of a){out.set(q.attributes[n].array,o);o+=q.attributes[n].array.length}G.setAttribute(n,new THREE.BufferAttribute(out,sz))}const me=new THREE.Mesh(G,m);me.castShadow=!m.transparent;me.receiveShadow=true;g.add(me)}};
const brickT=canvasTex((c,w,h)=>{const rows=36,rh=h/rows,bw=w/12;c.fillStyle='#a8907e';c.fillRect(0,0,w,h);
 for(let j=0;j<rows;j++){const v=1-(j+.5)/rows,white=(v>.82&&v<.875)||(v>.24&&v<.29);for(let i=-1;i<12;i++){c.fillStyle=white?`hsl(34,${16+nR()*10}%,${68+nR()*10}%)`:`hsl(${11+nR()*9},${42+nR()*12}%,${37+nR()*11}%)`;c.fillRect(i*bw+(j%2)*bw/2+1,j*rh+1,bw-2,rh-2)}}},512,512);
const mBrick=new THREE.MeshStandardMaterial({map:brickT,roughness:.9});
const mWhite=M('#e9e8e2',{roughness:.55}),mSill=M('#cfccc2',{roughness:.7}),mGlass=M('#465a6e',{roughness:.12,metalness:.55}),mLit=GM('#46525c',0xffc478,.55),mConc=M('#a9a59c',{roughness:.9}),mStep=M('#b4b6b5',{roughness:.8}),
 mIron=M('#2c2f33',{roughness:.5,metalness:.5}),mPipe=M('#9aa0a4',{roughness:.4,metalness:.6}),mRoof=M('#5d5e60',{roughness:.95}),mDoor=M('#e4e5e1',{roughness:.5}),mWood=M('#6e4428',{roughness:.8}),
 mMar=M('#6e2a3a',{roughness:.6,metalness:.25}),mBlue=M('#2458b8',{roughness:.5,metalness:.25}),mGrey=M('#7f97a8',{roughness:.6,metalness:.25}),mGreen=M('#3f7a62',{roughness:.6,metalness:.25}),mBeige=M('#c9bfa6',{roughness:.7}),
 mPav=M('#c9cccf',{roughness:.6,metalness:.2}),mPanel=M('#8e9499',{roughness:.6,metalness:.25}),mRed=M('#b32024',{roughness:.6});
const sign=(w,h,draw,x,y,z,{k=.25,alpha=false,px=150}={})=>{const t=canvasTex(draw,Math.round(w*px),Math.round(h*px),true,false),e=t.clone();e.needsUpdate=true;
 const m=new THREE.MeshStandardMaterial({map:t,emissiveMap:e,emissive:0xffffff,emissiveIntensity:0,roughness:.5,alphaTest:alpha?.5:0});nightHooks.push(n=>m.emissiveIntensity=n*k);
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(x,y,z);o.receiveShadow=true;g.add(o)};
const txt=(c,s,x,y,fs,col,maxW,wt=800)=>{c.font=`${wt} ${fs}px "Golos Text",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=col;c.fillText(s,x,y,maxW)};
/* ---- коробка ---- */
const wall=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),y0=low,y1=TOP+.5,q=new THREE.PlaneGeometry(len,y1-y0),uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*len/3,(y0-F0+uv.getY(i)*(y1-y0))/FH);put(q,mBrick,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,0,Math.atan2(-(z1-z0),x1-x0),0)};
wall(0,0,L,0);wall(L,0,L,-D);wall(L,-D,0,-D);wall(0,-D,0,0);
box(L-.1,.1,D-.1,mRoof,L/2,TOP,-D/2);for(const[w,d,x,z]of[[L+.16,.3,L/2,-.07],[L+.16,.3,L/2,-D+.07],[.3,D,.07,-D/2],[.3,D,L-.07,-D/2]])box(w,.16,d,mSill,x,TOP+.56,z);
for(const x of[8,25,43,60])box(2.4,.8,1.4,mConc,x,TOP+.45,-D/2);
box(L+.08,F0-low,.08,M('#6d625c',{roughness:.9}),L/2,(F0+low)/2,0);
/* окна: f — сторона (1 фасад, -1 двор) */
const win=(x,y,f,w=1.45,h=1.45)=>{const z=f>0?0:-D;box(w,h,.04,nR()<.18?mLit:mGlass,x,y,z+f*.035);for(const s of[-w/2,-w*.16,w/2])box(.08,h+.08,.09,mWhite,x+s,y,z+f*.05);for(const s of[-h/2,h/2])box(w+.08,.08,.09,mWhite,x,y+s,z+f*.05);box(w+.2,.07,.2,mSill,x,y-h/2-.07,z+f*.09)};
const balc=(x,y,m,glazed)=>{const w=2.9;box(w,.16,1,mConc,x,y+.08,.5);box(w,.95,.05,m,x,y+.63,.97);for(let s=-w/2+.1;s<w/2;s+=.2)box(.08,.95,.035,m,x+s,y+.63,1);for(const sx of[-1,1])box(.05,.95,1,m,x+sx*(w/2-.025),y+.63,.5);box(w+.06,.07,.1,mSill,x,y+1.13,.98);
 box(.75,2.1,.05,mWhite,x+.6,y+1.2,.03);box(1.2,1.3,.02,mGlass,x-.45,y+1.6,.05);if(glazed){box(w-.06,1.35,.03,mGlass,x,y+1.82,.96);for(let s=-w/2+.03;s<=w/2;s+=(w-.06)/5)box(.07,1.4,.06,mWhite,x+s,y+1.82,.98);box(w+.1,.09,1.1,mPipe,x,y+2.55,.52)}};
const NB=21,bw=L/NB,sb=i=>(i+.5)*bw;
 
const BC={4:[[mMar,1],[mGrey,1],null,null],7:[[mGrey,0],null,[mGrey,1],null],11:[[mGrey,1],[mBlue,0],[mBeige,1],[mGreen,0]],15:[null,[mBlue,1],null,[mBeige,0]],18:[[mBeige,1],null,[mBlue,0],null]};
for(let i=0;i<NB;i++){const x=sb(i);for(let k=1;k<5;k++){const y=F0+k*FH,b=BC[i]?.[k-1];if(b)balc(x,y,b[0],b[1]);else{win(x,y+1.55,1);if(nR()<.14){box(.82,.56,.28,mWhite,x+1.3,y+1.2,.15);box(.38,.38,.02,mIron,x+1.18,y+1.2,.3)}}win(x,y+1.55,-1)}
 if(i%5===2){box(1.4,2.2,.08,mWood,x,gh(x,-D-1)+1.15,-D-.04);box(2.6,.14,1.3,mConc,x,gh(x,-D-1)+2.6,-D-.65)}else win(x,F0+1.55,-1)}
for(const[x,f]of[[0,-1],[L,1]])for(let k=0;k<5;k++)for(const d of[3,D-3]){box(.08,1.1,.9,mWhite,x+f*.02,F0+k*FH+1.55,-d);box(.06,.98,.78,mGlass,x+f*.05,F0+k*FH+1.55,-d)}
for(const x of[.5,16.4,34,50,L-.5]){rod([x,gh(x,.2)+.3,.12],[x,TOP,.12],.07,mPipe)}
/* ---- первый этаж слева направо ---- */
const door=(x,w=1.15)=>{box(w,2.2,.06,mDoor,x,F0+1.1,.06);for(const s of[-w/2,w/2])box(.08,2.28,.1,mSill,x+s,F0+1.12,.07);box(.06,.25,.05,mIron,x+w*.28,F0+1.05,.12)};
const porch=(x,w,rail=true)=>{const y0=gh(x,2.6);box(w,F0-y0+.3,1.1,mStep,x,(F0+y0-.3)/2,.55);for(let i=0;i<5;i++){const top=F0-(F0-y0)*(i+1)/6;box(w-.3,top-y0+.3,.3,mStep,x,(top+y0-.3)/2,1.25+i*.3)}
 if(rail)for(const s of[-1,1]){const X=x+s*(w/2-.12);rod([X,F0+.95,.15],[X,F0+.95,1.1],.028,mIron);rod([X,F0+.95,1.1],[X,y0+.95,2.6],.028,mIron);for(const[y,z]of[[F0,1.1],[y0,2.6]])rod([X,y,z],[X,y+.95,z],.028,mIron)}};
const canopy=(x,w,m,y=F0+2.55)=>box(w,.1,1.15,m,x,y,.55,.16);
/* аптека у угла Щорса */
porch(3.6,2.6);door(3.6,1.1);canopy(3.6,2.8,mPanel);win(1.2,F0+1.55,1,1.3,1.5);win(6,F0+1.55,1,1.3,1.5);
sign(6.9,.62,(c,W,h)=>{c.fillStyle='#c0181e';c.fillRect(0,0,W,h);txt(c,'АПТЕКА НИЗКИХ ЦЕН',W/2,h*.53,h*.7,'#fff',W*.94)},3.65,F0+2.98,.14);
sign(1.5,.9,(c,W,h)=>{c.fillStyle='#f3f1ea';c.fillRect(0,0,W,h);txt(c,'SOS',W/2,h*.42,h*.56,'#c0181e',W*.9);txt(c,'☎ круглосуточно',W/2,h*.8,h*.16,'#333',W*.9)},8,F0+2.75,.12);
for(const x of[9.3,11.8,15.2,21.2])win(x,F0+1.55,1);
sign(1.1,.65,(c,W,h)=>{c.fillStyle='#b4232a';c.fillRect(0,0,W,h);for(let i=0;i<3;i++)txt(c,['ПРОДАЖА','АРЕНДА','ОБЪЯВЛЕНИЯ'][i],W/2,h*(.24+i*.27),h*.2,'#fff',W*.9)},13.3,F0+.9,.1,{k:0});
/* подъезд с тёмным козырьком */
porch(18.4,2.3);door(18.4);box(2.6,.14,1.3,mIron,18.4,F0+2.62,.65);put(new THREE.CylinderGeometry(1.3,1.3,.1,20,1,false,-Math.PI/2,Math.PI),mIron,18.4,F0+2.62,1.3,Math.PI/2);
/* «Домашний текстиль» */
porch(25,2.8);door(25,1.3);sign(2.5,.72,(c,W,h)=>{c.fillStyle='#8e2630';c.fillRect(0,0,W,h);c.fillStyle='#f4eee6';c.fillRect(6,6,W-12,h-12);txt(c,'Домашний',W/2,h*.33,h*.4,'#8e2630',W*.86);txt(c,'текстиль',W/2,h*.71,h*.38,'#8e2630',W*.86)},25,F0+2.65,.13);
win(27.9,F0+1.55,1,1.4,1.5);
/* вход с жёлтым баннером */
porch(31.2,2.2);door(31.2);canopy(31.2,2.4,mBlue,F0+2.95);
sign(1.9,.75,(c,W,h)=>{c.fillStyle='#d8cf5a';c.fillRect(0,0,W,h);txt(c,'АДВОКАТ',W/2,h*.36,h*.42,'#1d2a6a',W*.9);txt(c,'юридическая помощь',W/2,h*.74,h*.2,'#1d2a6a',W*.9)},30.9,F0+2.45,.14);
/* за павильоном: дверь и окна с решётками, дальше жилые окна */
porch(39.5,2,false);door(39.5);for(const x of[34.4,37,42,45.5,48.8]){win(x,F0+1.55,1);for(let s=-.6;s<=.6;s+=.2)box(.02,1.45,.02,mIron,x+s,F0+1.55,.13)}
for(const x of[52.3,55.6,58.9,62.2,65.5])win(x,F0+1.55,1);
/* ---- павильон остановки: «Ермолино», проход «Универмаг», BAZAR ---- */
const Z0=9,Z1=12,y=gh(38,11)+.22,T=y+3.45,mid=(Z0+Z1)/2;
box(24.1,.12,Z1-Z0+.35,mPav,40.5,T,mid+.05);box(24.1,.8,.14,mPav,40.5,T-.4,Z1+.05);box(24.1,.8,.14,mPanel,40.5,T-.4,Z0);for(const x of[28.52,52.48])box(.14,.8,Z1-Z0,mPav,x,T-.4,mid);
const solid=(x0,x1)=>{box(x1-x0,2.65,Z1-Z0-.1,mPav,(x0+x1)/2,y+1.32,mid);box(x1-x0+.04,.45,Z1-Z0-.04,mPanel,(x0+x1)/2,y+.22,mid)};
solid(28.5,35.5);solid(43.5,52.5);
for(const x of[35.5,43.5])box(.3,2.7,.3,mPav,x,y+1.35,Z1-.1);for(const x of[35.5,39.5,43.5])box(.14,2.7,.14,mPipe,x,y+1.35,Z0+.15);
box(5,.08,.45,mWood,39.4,y+.47,Z0+.55);box(5,.35,.06,mWood,39.4,y+.82,Z0+.32);for(const x of[37.2,39.4,41.6])box(.08,.45,.4,mIron,x,y+.23,Z0+.55);
sign(1.9,1.7,(c,W,h)=>{c.fillStyle='#e8ecd8';c.fillRect(0,0,W,h);c.fillStyle='#5a8a3c';c.fillRect(0,h*.78,W,h*.22);for(let i=0;i<5;i++){c.fillStyle=['#d8432c','#2f62b8','#f0a81c','#7b3f9d','#2f8a3c'][i];c.fillRect(W*(.08+i*.18),h*.4,W*.13,h*.45);c.fillStyle='#e8b79a';c.beginPath();c.arc(W*(.145+i*.18),h*.32,W*.055,0,7);c.fill()}},36.6,y+1.5,Z0+.2,{k:.1});
/* «Ермолино»: витрины с лесом */
for(let i=0;i<4;i++){const x=29.4+i*1.73;sign(1.6,2.05,(c,W,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3f7fc8');gr.addColorStop(.5,'#c4dcee');gr.addColorStop(.52,'#2c4a28');gr.addColorStop(1,'#5d8a34');c.fillStyle=gr;c.fillRect(0,0,W,h);for(let j=0;j<16;j++){const a=nR()*W,b=h*(.34+nR()*.16);c.fillStyle=`hsl(${105+nR()*30},38%,${18+nR()*14}%)`;c.beginPath();c.moveTo(a,b);c.lineTo(a+W*.09,h*.72);c.lineTo(a-W*.09,h*.72);c.fill()}c.strokeStyle='#dfe2e4';c.lineWidth=8;c.strokeRect(0,0,W,h)},x,y+1.55,Z1-.03,{k:.12,px:100})}
sign(6.3,.88,(c,W,h)=>{c.fillStyle='#eceeee';c.fillRect(0,0,W,h);for(const[x,w,t]of[[0,.4,'ПРОДУКТЫ'],[.57,.43,'ЕРМОЛИНО']]){c.fillStyle='#c11f24';c.fillRect(x*W,h*.06,w*W,h*.88);c.fillStyle='#fff';c.fillRect(x*W+6,h*.76,w*W-12,h*.05);txt(c,t,(x+w/2)*W,h*.45,h*.46,'#fff',w*W*.9)}c.fillStyle='#f6f1e4';c.fillRect(W*.42,h*.06,W*.13,h*.88);c.fillStyle='#8a3a22';c.beginPath();c.arc(W*.485,h*.45,h*.27,0,7);c.fill();txt(c,'ЕРМОЛИНО',W*.485,h*.82,h*.13,'#8a3a22',W*.12)},32,T-.38,Z1+.13,{k:.35});
/* значок автобуса и «УНИВЕРМАГ» */
sign(6.4,.72,(c,W,h)=>{c.clearRect(0,0,W,h);const cx=h*.5;c.fillStyle='#24408a';c.beginPath();c.arc(cx,h*.4,h*.38,0,7);c.fill();c.beginPath();c.moveTo(cx-h*.26,h*.66);c.lineTo(cx,h);c.lineTo(cx+h*.26,h*.66);c.fill();c.fillStyle='#fff';c.fillRect(cx-h*.19,h*.2,h*.38,h*.34);c.fillStyle='#24408a';c.fillRect(cx-h*.14,h*.25,h*.28,h*.13);for(const s of[-1,1])c.fillRect(cx+s*h*.11-h*.04,h*.43,h*.08,h*.06);txt(c,'«УНИВЕРМАГ»',(W+h)/2,h*.54,h*.74,'#3d4248',W-h*1.4)},39.3,T-.4,Z1+.14,{alpha:true,k:.3});
/* BAZAR Pizza & Coffee */
for(let i=0;i<3;i++){const x=44.35+i*1.45;sign(1.4,2.2,(c,W,h)=>{c.fillStyle='#232a2e';c.fillRect(0,0,W,h);c.fillStyle='rgba(190,215,225,.16)';c.fillRect(W*.1,0,W*.18,h);
  const rows=[['Pizza time','Pizza Pepperoni','MOZZARELLA','Tomato','Basilico','HOT PIZZA'],['PIZZA + COFFEE','BAZAR','Pizza & Coffee'],['coffee time','espresso','cappuccino','latte','CAFE']][i];
  if(i===1){c.strokeStyle='#fff';c.lineWidth=5;c.beginPath();c.arc(W/2,h*.55,W*.33,0,7);c.stroke();txt(c,rows[0],W/2,h*.2,h*.06,'#fff',W*.9);txt(c,rows[1],W/2,h*.53,h*.1,'#fff',W*.52);txt(c,rows[2],W/2,h*.63,h*.045,'#fff',W*.55)}else rows.forEach((t,j)=>txt(c,t,W/2,h*(.45+j*.075),h*.058,'#fff',W*.92));
  c.strokeStyle='#dfe2e4';c.lineWidth=7;c.strokeRect(0,0,W,h)},x,y+1.55,Z1-.03,{k:.3,px:120})}
sign(1.3,1.3,(c,W,h)=>{c.clearRect(0,0,W,h);c.fillStyle='#f6f6f4';c.beginPath();c.arc(W/2,h/2,W*.49,0,7);c.fill();c.strokeStyle='#1c2227';c.lineWidth=7;c.beginPath();c.arc(W/2,h/2,W*.43,0,7);c.stroke();txt(c,'BAZAR',W/2,h*.45,h*.22,'#1c2227',W*.76);txt(c,'Pizza&Coffee',W/2,h*.66,h*.1,'#1c2227',W*.7)},47.9,T-.4,Z1+.22,{alpha:true,k:.4});
for(const[x,m]of[[49.3,mPanel],[50.6,mWhite],[51.8,mPanel]])box(1.15,2.15,.05,m,x,y+1.55,Z1-.03);
/* двор и тротуар перед домом */
const bench=(x,z)=>{const y0=gh(x,z)+.22;box(1.7,.08,.45,mWood,x,y0+.45,z);box(1.7,.3,.05,mWood,x,y0+.78,z-.24);for(const s of[-.7,.7])box(.08,.45,.42,mIron,x+s,y0+.22,z)};
bench(55,8.2);bench(58.5,8.2);
{const bx=28.4,y0=gh(bx,7.4)+.22;for(const s of[-.65,.65])box(.07,2,.07,mIron,bx+s,y0+1,7.4);box(1.45,1.35,.08,mGrey,bx,y0+1.3,7.4);box(1.35,.2,.02,mBlue,bx,y0+1.85,7.45)}
/* киоск у угла дома */
{const x=-1.2,z=6.2,y0=gh(x,z)+.22;box(2.6,2.6,2.2,mWhite,x,y0+1.3,z);box(2.8,.16,2.4,mPanel,x,y0+2.68,z);box(2.2,1.3,.05,mGlass,x,y0+1.4,z+1.12);
 sign(2.5,.45,(c,W,h)=>{c.fillStyle='#1c46a8';c.fillRect(0,0,W,h);txt(c,'ДВЕРИ',W/2,h*.54,h*.7,'#fff',W*.9)},x,y0+2.32,z+1.13)}
const mLf=[M('#4f7a2e',{roughness:.9}),M('#5f8a36',{roughness:.9})];
for(const[x,z,r]of[[9.6,1.5,.7],[11.4,1.7,.8],[13.6,1.4,.7],[21.3,1.3,.6],[60,1.5,.75],[64,1.6,.7]])for(let i=0;i<8;i++)put(new THREE.IcosahedronGeometry(r*(.4+nR()*.25),1),mLf[i%2],x+(nR()-.5)*r*1.4,gh(x,z)+.2+r*(.3+nR()*.7),z+(nR()-.5)*r);
flush();
{const pv=mkB();drapedPoly([W(-1,0),W(L+1,0),W(L+1,8.6),W(-1,8.6)],.228,1.5,1,pv);drapedPoly([W(27.5,8.6),W(54,8.6),W(54,12.7),W(27.5,12.7)],.226,1.5,1,pv);
 const o=new THREE.Mesh(geoFrom(pv.p,pv.u),roadMat('#8f8d88',tileTex,1,.93,.6));o.receiveShadow=true;scene.add(o)}
for(const[s,d]of[[14,14.5],[22.5,14.5],[56.5,11.5],[63,12]]){const p=W(s,d);(globalThis.floraSpots??=[]).push(['maple',+p[0].toFixed(1),+p[1].toFixed(1),7.5])}
}
