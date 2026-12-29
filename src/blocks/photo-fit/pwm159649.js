// wm-159649 (вид на стадион «Химик», дата неизвестна): двухэтажный дом с зелёной мансардой южнее стадиона (DB 206)
import {THREE} from '../../core/loader.js';
import {H} from '../../core/height.js';
import {scene} from '../../core/scene.js';
import {parse} from '../../core/geo.js';
import {DB} from '../../data/db.js';
import {GM,M} from '../../landmarks/common.js';
import {canvasTex} from '../../core/textures.js';
import {bake} from '../../park/figures.js';

{const P=parse(DB.trim().split('\n')[206].split('|')[1]);
 const cx=P.reduce((s,p)=>s+p[0],0)/P.length,cz=P.reduce((s,p)=>s+p[1],0)/P.length;
 const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 // длинные стороны контура; фасад — южная (к парку)
 const E=P.map((a,i)=>[a,P[(i+1)%P.length]]).sort((a,b)=>len(...b)-len(...a)).slice(0,2);
 const [a,b]=E.sort((p,q)=>(q[0][1]+q[1][1])-(p[0][1]+p[1][1]))[0];
 const W=len(a,b),mx=(a[0]+b[0])/2,mz=(a[1]+b[1])/2,D=2*Math.hypot(mx-cx,mz-cz);
 const G=new THREE.Group(),ys=P.map(p=>H(...p)),g1=Math.max(...ys),low=g1-Math.min(...ys)+.4;
 G.position.set(cx,g1,cz);G.rotation.y=Math.atan2(mx-cx,mz-cz);
 const rng=s=>()=>((s=s*48271%2147483647)/2147483647);
 const wall=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(206);c.fillStyle='#a4c4cb';c.fillRect(0,0,w,h);for(let i=0;i<4500;i++){c.fillStyle=i%2?'rgba(246,240,223,.09)':'rgba(63,74,69,.08)';c.fillRect(r()*w,r()*h,.7+r()*2,.7+r()*2)}},192,192),roughness:.92}),
  green=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(159649);c.fillStyle='#2c754d';c.fillRect(0,0,w,h);for(let j=0;j<6;j++){const y=j*h/6,g=c.createLinearGradient(0,y,0,y+h/6);g.addColorStop(0,'#286c45');g.addColorStop(.14,'#3e8158');g.addColorStop(.75,'#347b52');g.addColorStop(1,'#286744');c.fillStyle=g;c.fillRect(0,y,w,h/6);c.fillStyle='rgba(29,49,36,.28)';c.fillRect(0,y+h/6-1,w,1)}for(let i=0;i<1600;i++){c.fillStyle=i%2?'rgba(217,231,208,.08)':'rgba(26,51,32,.09)';c.fillRect(r()*w,r()*h,1+r(),1+r())}},128,128),roughness:.69,metalness:.1,side:THREE.DoubleSide}),rib=M('#2b6948',{roughness:.64,metalness:.1}),
  white=M('#e2e1dc',{roughness:.7}),brown=M('#6a3530',{roughness:.6}),dark=M('#2a2c2e',{roughness:.6}),glass=GM('#ffffff','#ffcf8a',.20);
 green.name='db206-green-sheet';glass.map=canvasTex((c,w,h)=>{const g=c.createLinearGradient(0,0,w*.2,h);g.addColorStop(0,'#9baeb8');g.addColorStop(.6,'#738d92');g.addColorStop(1,'#485d5e');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(222,220,208,.35)';c.fillRect(w*.52,2,w*.42,h-4);c.fillStyle='#d8d9d1';c.fillRect(w*.5-1,0,2,h)},96,128,true,false);glass.roughness=.36;glass.metalness=.1;
 const add=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;G.add(o);return o};
 const box=(w,h,d,m,x,y,z)=>add(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 box(W,3.1+low,D,wall,0,(3.1-low)/2,0);
 // ярус кровли: от прямоугольника [w0,d0] на высоте y0 к [w1,d1] на y1
 const tier=(y0,w0,d0,y1,w1,d1)=>{const r=(w,d,y)=>[[-w/2,y,d/2],[w/2,y,d/2],[w/2,y,-d/2],[-w/2,y,-d/2]],A=r(w0,d0,y0),B=r(w1,d1,y1),v=[],uv=[];
  for(let i=0;i<4;i++){const j=(i+1)%4,axis=new THREE.Vector3(...A[j]).sub(new THREE.Vector3(...A[i])).normalize(),slope=new THREE.Vector3(...B[i]).sub(new THREE.Vector3(...A[i]));
   // UV: physical distances along the eave and up the sloping surface. Remove the along-eave component before normalizing.
   slope.addScaledVector(axis,-slope.dot(axis));slope.normalize();const o=new THREE.Vector3(...A[i]);for(const p of[A[i],A[j],B[j],A[i],B[j],B[i]]){const f=new THREE.Vector3(...p).sub(o);v.push(...p);uv.push(f.dot(axis)/1.4,f.dot(slope)/1.4);}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();add(g,green,0,0,0)};
 tier(3.05,W+.6,D+.6,5.7,W-.1,D-.1);tier(5.7,W-.1,D-.1,7.3,W-6,.1);box(W-5.95,.09,.17,rib,0,7.3,0);
 const zf=y=>D/2+.3-.35*(y-3.05)/2.65; // плоскость мансарды на фасаде
 // Профиль зелёных листов задан картой по скату; старые декоративные полосы больше не дублируются.
 for(const f of[.12,.23,.61,.72]){const x=(f-.5)*W;box(.95,1.5,.3,white,x,4.45,zf(4.45)-.06);box(.75,1.3,.3,glass,x,4.45,zf(4.45)-.03)}
 // вывеска (надпись на снимке не читается) и крыльцо с навесом
 const sx=-.09*W;box(3,2.4,.36,white,sx,4.4,zf(4.4)-.05);
 box(4,.22,1.9,white,sx,2.85,D/2+.95);for(const e of[-1.85,0,1.85])box(.14,2.75+low,.14,white,sx+e,(2.75-low)/2,D/2+1.75);
 box(1.9,2.3,.08,dark,sx-.6,1.15,D/2+.04);
 box(.75,1.3,.08,glass,.2*W,1.6,D/2+.04);
 box(1.45,2.5,.06,white,.33*W,1.25,D/2+.03);box(1.1,2.3,.08,brown,.33*W,1.15,D/2+.05);
 // Объединяем дом по материалам; геометрия и положение не изменены.
 const result=bake(G);result.name='stadium-neighbor-206-photo';result.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});scene.add(result);
}
