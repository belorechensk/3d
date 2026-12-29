globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {ll,parse,inPoly,toLL}=await import('../src/core/geo.js');
const {H}=await import('../src/core/height.js');
const {DB}=await import('../src/data/db.js');
const {PHOTO_REFS}=await import('../src/data/photo-refs.js');
function face(P,i){
 const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];
 if(inPoly(m[0]+n[0]*.3,m[1]+n[1]*.3,P))n=n.map(v=>-v);
 const u=[n[1],-n[0]],y0=Math.max(...P.map(p=>H(...p)));
 return{L,n,m,point:(s,y,o=0)=>[m[0]+s*u[0]+o*n[0],y0+y,m[1]+s*u[1]+o*n[1]]};
}

// Model geometry from src/blocks/krasnaya-smolevichi.js, revised roof and
// entrance dimensions. Commons metadata: Pixel XL, 26 mm equiv., 3840×2592.
// Crop center and focal equivalence are approximate; no GPS or direction.
const cfg={id:'63488873',P:[[-395,-463],[-406,-481],[-412,-478],[-407,-468],[-419,-462],[-413,-453]].map(([x,z])=>ll(44.7607-z/111132,39.8728+x/79202)),edge:0,controls:F=>[
  ['левый край колпачка парапета',F.point(-1.66,7.28,.34),[440,221],'fit'],
  ['правый край колпачка парапета',F.point(1.66,7.28,.34),[624,221],'fit'],
  ['вершина козырька',F.point(0,5.29,1.545),[531,327],'fit'],
  ['левый край козырька',F.point(-1.555,4.60,1.545),[443,353],'fit'],
  ['правый край козырька',F.point(1.555,4.60,1.545),[624,353],'fit'],
  ['нижняя ступень левый угол',F.point(-2.2,.21,2.24),[378,630],'fit'],
  ['нижняя ступень правый угол',F.point(2.2,.21,2.24),[649,630],'fit'],
  ['центр верхней кромки фрамуги',F.point(0,3.67,.14),[531,411],'check'],
  ['центр нижней кромки фрамуги',F.point(0,3.05,.14),[531,438],'check'],
  ['центр ближайшего левого окна',F.point(-3.9,2.65,.04),[350,486],'check'],
  ['центр дальнего левого окна',F.point(-8.3,2.65,.04),[116,482],'check'],
  ['верх дуги парапета',F.point(0,7.42,.24),[529,204],'check'],
  ['верхняя ступень левый угол',F.point(-1.45,.62,1.12),[443,582],'check'],
  ['верхняя ступень правый угол',F.point(1.45,.62,1.12),[621,582],'check'],
  ['подоконник ближайшего окна',F.point(-3.9,1.45-.07,.32),[350,537],'check']
 ]};
const p=PHOTO_REFS.find(x=>x.id===cfg.id),F=face(cfg.P,cfg.edge);
// Vertical sensor equivalent from 35mm diagonal, original output aspect.
const fov=2*Math.atan(Math.hypot(36,24)/Math.hypot(3840/2592,1)/(2*26))*180/Math.PI;
const [x,z]=ll(44.76503417,39.8679014),radius=12,grid=[];
for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++)grid.push(H(x+dx,z+dz));
console.log(JSON.stringify([{id:cfg.id,width:p.width,height:p.height,initial:{x,z,heading:230.82,pitch:14.15,eye:1.7,fov,fixedFov:true,baselineFov:46.58,maxShift:11},heightGrid:grid,gridRadius:radius,controls:cfg.controls(F,cfg.P).map(([label,world,pixel,role])=>({label,world,pixel,role}))}]));
