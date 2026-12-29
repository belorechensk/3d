// Общие помощники зданий: стены, крыши
import {THREE,lmsg} from '../core/loader.js';
import {DT} from '../data/dt.js';
import {ll} from '../core/geo.js';
import {KINDS} from '../core/textures.js';

/* ================= buildings ================= */
lmsg.textContent='Ставлю дома…';
const tags=DT.trim().split('\n').map(l=>{const[a,b,t]=l.split(',');const[x,z]=ll(+b,+a);return{x,z,t}});
const WALL={panel:['#e6e2d6','#dcd6c8','#ece9e1','#d7d2c6'],office:['#efe6d2','#e6dccb','#f1ede3','#dfe3e5'],shop:['#e8e2d4','#f0ece2','#ddd8cc'],house:['#f3eee2','#efe3c8','#e9dfd2','#f2e6d0','#e8e8e2','#f0ddc6','#e3d8c4'],garage:['#c9c7c2','#bdbab3','#d4d1ca'],plain:['#d0c9bb']};
const ROOFC=['#8e3f2f','#7d3a2e','#5f4b3e','#6b7076','#4f6b55','#8a8f93','#9a5a3e','#3f5368'];
const BW={};KINDS.forEach(k=>BW[k]={p:[],n:[],c:[],u:[]});const BP={p:[],n:[],c:[]},BRoof={p:[],n:[],c:[],u:[]},BFlat={p:[],n:[],c:[],u:[]};
const foot=[],bInfo=[],specials=[];const SP={townhall:['office','#efe7d2','#3f6b4c'],elna:['shop','#e6e9ed','#2f55a8'],kristall:['shop','#9fb6d6',null],busst:['shop','#ece7da','#3f8a55']};const col=new THREE.Color(),col2=new THREE.Color();
function tri(B,a,b,c,color,uv){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2];let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;B.p.push(...a,...b,...c);for(let i=0;i<3;i++){B.n.push(nx,ny,nz);B.c.push(color.r,color.g,color.b)}if(B.u)B.u.push(...(uv||[0,0,0,0,0,0]))}
function walls(B,P,y0,y1,color,tex,vOff=0,out=0){let s=0;for(let i=0;i<P.length;i++){let a=P[i],b=P[(i+1)%P.length];const len=Math.hypot(b[0]-a[0],b[1]-a[1]);if(out){const nx=(b[1]-a[1])/len*out,nz=-(b[0]-a[0])/len*out;a=[a[0]+nx,a[1]+nz];b=[b[0]+nx,b[1]+nz]}
 const a0=[a[0],y0,a[1]],b0=[b[0],y0,b[1]],a1=[a[0],y1,a[1]],b1=[b[0],y1,b[1]];const u0=Math.round(s/3)*3/12,u1=u0+len/12,v0=vOff/12,v1=(vOff+y1-y0)/12;
 tri(B,a0,b1,b0,color,[u0,v0,u1,v1,u1,v0]);tri(B,a0,a1,b1,color,[u0,v0,u0,v1,u1,v1]);s+=len}}
function cap(B,P,y,color,uvS=6){const tr=THREE.ShapeUtils.triangulateShape(P.map(p=>new THREE.Vector2(p[0],p[1])),[]);for(const t of tr){let a=[P[t[0]][0],y,P[t[0]][1]],b=[P[t[1]][0],y,P[t[1]][1]],c=[P[t[2]][0],y,P[t[2]][1]];const ny=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);if(ny<0){const k=b;b=c;c=k}tri(B,a,b,c,color,[a[0]/uvS,a[2]/uvS,b[0]/uvS,b[2]/uvS,c[0]/uvS,c[2]/uvS])}}
function obb(P){let best=null;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];const ang=Math.atan2(b[1]-a[1],b[0]-a[0]);const c=Math.cos(ang),s=Math.sin(ang);let mn=[1e9,1e9],mx=[-1e9,-1e9];for(const p of P){const u=p[0]*c+p[1]*s,v=-p[0]*s+p[1]*c;mn=[Math.min(mn[0],u),Math.min(mn[1],v)];mx=[Math.max(mx[0],u),Math.max(mx[1],v)]}const A=(mx[0]-mn[0])*(mx[1]-mn[1]);if(!best||A<best.A)best={A,c,s,mn,mx}}const{c,s,mn,mx}=best;const T=(u,v)=>[u*c-v*s,u*s+v*c];return{A:best.A,P:[T(mn[0],mn[1]),T(mx[0],mn[1]),T(mx[0],mx[1]),T(mn[0],mx[1])]}}
function pitched(P,y,hip,rc,wc,over,profileBatch=null){// P rectangle 4 pts CCW
 let Q=P;const d01=Math.hypot(P[1][0]-P[0][0],P[1][1]-P[0][1]),d12=Math.hypot(P[2][0]-P[1][0],P[2][1]-P[1][1]);if(d12>d01)Q=[P[1],P[2],P[3],P[0]];
 const cxp=(Q[0][0]+Q[2][0])/2,czp=(Q[0][1]+Q[2][1])/2;Q=Q.map(p=>{const dx=p[0]-cxp,dz=p[1]-czp,l=Math.hypot(dx,dz);return[p[0]+dx/l*over,p[1]+dz/l*over]});
 const Lg=Math.hypot(Q[1][0]-Q[0][0],Q[1][1]-Q[0][1]),Ls=Math.hypot(Q[2][0]-Q[1][0],Q[2][1]-Q[1][1]);const rh=Math.min(3.4,Ls*.34);
 const ux=(Q[1][0]-Q[0][0])/Lg,uz=(Q[1][1]-Q[0][1])/Lg;const m30=[(Q[3][0]+Q[0][0])/2,(Q[3][1]+Q[0][1])/2],m12=[(Q[1][0]+Q[2][0])/2,(Q[1][1]+Q[2][1])/2];
 const inset=hip?Math.min(Ls/2,Lg/2-0.3):0;const r1=[m30[0]+ux*inset,y+rh,m30[1]+uz*inset],r2=[m12[0]-ux*inset,y+rh,m12[1]-uz*inset];const q=Q.map(p=>[p[0],y,p[1]]);
 // Для профильных листов ось u вдоль карниза, v по скату, а не по глобальному x/z.
 const U=(p)=>[p[0]/4,p[2]/4];const S=(p)=>[((p[0]-q[0][0])*ux+(p[2]-q[0][2])*uz)/.88,((p[0]-q[0][0])*(-uz)+(p[2]-q[0][2])*ux)*Math.hypot(1,2*rh/Ls)];
 const t=(a,b,c,cc,gable=false)=>{const B=profileBatch&&!gable?profileBatch:BRoof,F=B===profileBatch?S:U;tri(B,a,b,c,cc,[...F(a),...F(b),...F(c)])};
 t(q[0],q[1],r2,rc);t(q[0],r2,r1,rc);t(q[2],q[3],r1,rc);t(q[2],r1,r2,rc);
 t(q[1],q[2],r2,hip?rc:wc,!hip);t(q[3],q[0],r1,hip?rc:wc,!hip);return rh}

export {tags,WALL,ROOFC,BW,BP,BRoof,BFlat,foot,bInfo,specials,SP,col,col2,tri,walls,cap,obb,pitched};
