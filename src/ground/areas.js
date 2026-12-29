// Площади (DA): парки, стоянки, фонтаны
import {THREE} from '../core/loader.js';
import {DA} from '../data/da.js';
import {parse} from '../core/geo.js';
import {centroid,inCenter} from '../core/center.js';
import {H} from '../core/height.js';
import {RAD} from '../core/sun.js';
import {float,mix,scene,texture,uSnow,uWet,uv,vec3} from '../core/scene.js';
import {flatTex} from '../core/textures.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asfGrain,asfMat} from '../roads/asphalt.js';
import {grassTex,plazaTex} from '../core/surfaces.js';
import {waterMat} from './terrain.js';

/* ================= areas (draped) ================= */
const AREA={park:['#6f8350',.05,grassTex,9],grass:['#7a9455',.06,grassTex,7],pitch:['#4f8a45',.07,grassTex,5],courtDark:['#2b2f36',.075,flatTex,6],courtRed:['#6e3a30',.075,flatTex,6],courtLine:['#d9dbdc',.095,flatTex,6],parking2:['#3e4144',.065,flatTex,8],stadium:['#66834e',.045,grassTex,8],track:['#a3533e',.075,flatTex,6],parking:['#5c5f62',.065,asfGrain,14],fountain:['#3f6f8f',.16,null,1],water:['#3d6a86',.08,null,1],tree_row:['#6a7d4b',.05,grassTex,8],plaza:['#aeaaa3',.074,plazaTex,12,(10.7+45)*RAD]};
const areaB={},areaPolys={park:[],grass:[],plaza:[]},fountains=[];
DA.trim().split('\n').forEach(line=>{const[k,cs]=line.split('|');const P=parse(cs);if(!inCenter(...centroid(P)))return;if((k==='stadium'||k==='track'||k==='pitch')&&P.every(p=>p[0]>-145&&p[0]<45&&p[1]>-440&&p[1]<-175))return;/* стадион «Химик» строится отдельным блоком */if(areaPolys[k])areaPolys[k].push(P);if(k==='fountain'){let x=0,z=0;P.forEach(p=>{x+=p[0];z+=p[1]});x/=P.length;z/=P.length;if(Math.hypot(x-92.7,z-71)<6){fountains.push([x,z,6.5,1]);return}/* gp26: в Горпарке плоскостной фонтан без чаши */if(Math.hypot(x+219,z+226)<5)return;if(Math.hypot(x+117,z+77)<6){fountains.push([x,z,8]);return}fountains.push([x,z,Math.sqrt(Math.abs(area2(P))/2/Math.PI)])}
 let ak=k;if(k==='pitch'){const[px,pz]=centroid(P),at=(x,z)=>Math.hypot(px-x,pz-z)<6;if(at(-464,-284)||at(-63,229))ak='courtDark';else if(at(-145,100))ak='courtRed'} 
 const st=AREA[ak]||AREA.grass;const B=areaB[ak]||(areaB[ak]=mkB());drapedPoly(P,st[1],8,st[3],B,st[4]||0)});
 
{const put=(k,P)=>{const st=AREA[k],B=areaB[k]||(areaB[k]=mkB());drapedPoly(P,st[1],4,st[3],B,0)};
 const A=[-491,-309],D=[-471,-320],Bq=[-457,-248],C=[-437,-259],L=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],at=(u,v)=>L(L(A,Bq,u),L(D,C,u),v);
 const line=(u0,v0,u1,v1)=>{const du=.14/70,dv=.14/23;put('courtLine',u0===u1?[at(u0-du,v0),at(u0+du,v0),at(u0+du,v1),at(u0-du,v1)]:[at(u0,v0-dv),at(u1,v0-dv),at(u1,v0+dv),at(u0,v0+dv)])};
 line(.05,.07,.55,.07);line(.05,.93,.55,.93);for(const u of[.05,.3,.55])line(u,.07,u,.93);
 for(let i=0;i<24;i++){const a=i/24*6.2832,b=(i+1)/24*6.2832,q=(a,r)=>at(.3+Math.cos(a)*r/70,.5+Math.sin(a)*r/23);put('courtLine',[q(a,2.9),q(b,2.9),q(b,3.15),q(a,3.15)])}
 for(const P of[[[-397,-249],[-347,-277],[-339,-264],[-389,-236]],[[-328,-209],[-304,-229],[-286,-204],[-312,-187]],[[-288,-99],[-272,-110],[-232,-64],[-246,-53]]])put('parking2',P)}
function area2(P){let s=0;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];s+=a[0]*b[1]-b[0]*a[1]}return s}
const areaMats={};
for(const k in areaB){const st=AREA[k]||AREA.grass;const isW=k==='fountain'||k==='water';const m=isW?waterMat:st[2]===asfGrain?asfMat('lot',1):new THREE.MeshStandardNodeMaterial({roughness:.95,metalness:0,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 if(!isW&&st[2]!==asfGrain){const c=new THREE.Color(st[0]);const tc=st[2]?texture(st[2],uv()).rgb:vec3(1);const base=tc.mul(0.5).add(0.6).mul(vec3(c.r,c.g,c.b));const snowK=k==='track'||k==='parking'?0.6:0.9;m.colorNode=mix(base,vec3(.93,.95,.97),uSnow.mul(snowK));m.roughnessNode=float(.95).sub(uWet.mul(k==='parking'?0.6:0.2))}
 areaMats[k]=m;const me=new THREE.Mesh(geoFrom(areaB[k].p,areaB[k].u),m);me.receiveShadow=true;scene.add(me)}
fountains.forEach(([x,z,r,flat])=>{if(flat||Math.hypot(x+117,z+77)<6)return;const y=H(x,z);const ring=new THREE.Mesh(new THREE.TorusGeometry(r,.45,10,56),new THREE.MeshStandardMaterial({color:0xd8d0c0,roughness:.6}));ring.position.set(x,y+.35,z);ring.rotation.x=Math.PI/2;ring.castShadow=true;ring.receiveShadow=true;scene.add(ring)});

export {area2,AREA,areaMats,areaPolys,fountains};
