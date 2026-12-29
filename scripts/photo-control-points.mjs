// Manual correspondences on original open reference JPGs, 1024 pixels wide.
// Model points from src/blocks/square-photo.js / krasnaya-smolevichi.js.
// Ground heights are sampled from the same terrain model as the scene.
// Output JSON for the offline least-squares calibration.
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {ll,parse,inPoly,toLL}=await import('../src/core/geo.js');
const {H}=await import('../src/core/height.js');
const {DB}=await import('../src/data/db.js');
const {PHOTO_REFS}=await import('../src/data/photo-refs.js');
// Fixed baseline from PR #17, for a reproducible before/after comparison.
const SEEDS={
 '64664547':{camera:[44.76655404,39.86633872],heading:153.2,pitch:7,eye:1.7,fov:46},
 '63488873':{camera:[44.76502047,39.86793038],heading:241.1,pitch:8,eye:1.7,fov:46},
 'wm-3548067':{camera:[44.76559965,39.86839068],heading:46.30,pitch:4,eye:1.7,fov:16.07451,fixedFov:true},
 'wm-3551335':{camera:[44.76549880,39.86741882],heading:86.3,pitch:4.3,eye:1.7,fov:17.3044,fixedFov:true},
 '53426000':{camera:[44.765108,39.867974],heading:315,pitch:-2,eye:1.7,fov:52},
 '53426083':{camera:[44.76614398,39.86838092],heading:194,pitch:-2,eye:2.3,fov:54},
 '53426156':{camera:[44.76605399,39.86838092],heading:312,pitch:-3,eye:2.3,fov:50,maxShift:6},
 'wm-3701216':{camera:toLL(-355,-443),heading:105,pitch:5,eye:2.3,fov:39.36595,fixedFov:true,maxShift:20},
 '53425968':{camera:[44.76492919,39.86819288],heading:10,pitch:-2,eye:1.7,fov:49,maxShift:11}
};
function face(P,i){
 const a=P[i],b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
 let n=[-(b[1]-a[1])/L,(b[0]-a[0])/L];
 if(inPoly(m[0]+n[0]*.3,m[1]+n[1]*.3,P))n=n.map(v=>-v);
 const u=[n[1],-n[0]],y0=Math.max(...P.map(p=>H(...p)));
 return{L,n,m,point:(s,y,o=0)=>[m[0]+s*u[0]+o*n[0],y0+y,m[1]+s*u[1]+o*n[1]]};
}
function corner(P,i,h){const p=P[i],g=Math.max(...P.map(q=>H(...q)));return [p[0],g+h,p[1]]}
function nearHipRidge(P,h,rise,k=0){
 const g=Math.max(...P.map(p=>H(...p))),c=P.reduce((s,p)=>[s[0]+p[0]/4,s[1]+p[1]/4],[0,0]),Q=P.map(p=>{const dx=p[0]-c[0],dz=p[1]-c[1],L=Math.hypot(dx,dz);return[p[0]+dx/L*.7,p[1]+dz/L*.7]});
 const q=j=>Q[(k+j)%4],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],A=mid(q(0),q(1)),C=mid(q(2),q(3)),D=Math.hypot(C[0]-A[0],C[1]-A[1]),L=Math.hypot(P[k][0]-P[(k+1)%4][0],P[k][1]-P[(k+1)%4][1]),t=Math.min(.45,L/2/D);
 return[A[0]+(C[0]-A[0])*t,g+h+rise,A[1]+(C[1]-A[1])*t];
}
const configs=[
 {id:'64664547',P:parse(DB.trim().split('\n')[454].split('|')[1]),edge:0,controls:F=>[
  ['край карниза слева',F.point(-F.L/2,5.36,.10),[141,274],'fit'],
  ['край карниза справа',F.point(F.L/2,5.36,.10),[869,263],'fit'],
  ['верх первого проёма',F.point(-.33*F.L,3.75,.13),[245,351],'fit'],
  ['верх четвёртого проёма',F.point(.34*F.L,3.75,.13),[744,351],'fit'],
  ['верх второго проёма',F.point(-.11*F.L,3.75,.13),[403,350],'check'],
  ['верх третьего проёма',F.point(.12*F.L,3.75,.13),[562,351],'check']
 ]},
 {id:'63488873',P:[[-395,-463],[-406,-481],[-412,-478],[-407,-468],[-419,-462],[-413,-453]].map(([x,z])=>ll(44.7607-z/111132,39.8728+x/79202)),edge:0,controls:F=>[
  ['верх парапета слева',F.point(-1.95,8.0,.32),[440,221],'fit'],
  ['верх парапета справа',F.point(1.95,8.0,.32),[625,221],'fit'],
  ['вершина козырька',F.point(0,5.61,1.5),[531,327],'fit'],
  ['левый край козырька',F.point(-1.83,4.79,1.5),[443,353],'fit'],
  ['правый край козырька',F.point(1.83,4.79,1.5),[624,353],'fit'],
  ['нижняя ступень левый угол',F.point(-2.2,.21,2.2),[379,630],'fit'],
  ['нижняя ступень правый угол',F.point(2.2,.21,2.2),[649,630],'fit'],
  ['центр верхней кромки двери',F.point(0,4.00,.09),[532,387],'check'],
  ['центр ближайшего левого окна',F.point(-3.9,2.65,.04),[350,482],'check'],
  ['центр дальнего левого окна',F.point(-8.3,2.65,.04),[116,482],'check'],
  ['верх арки парапета',F.point(0,8.58,.24),[529,204],'check']
 ]},
 {id:'wm-3548067',P:parse(DB.trim().split('\n')[448].split('|')[1]),edge:3,controls:F=>[
  ['наружный левый угол фронтона',F.point(-F.L/2,8.7,.125),[22,330],'fit'],
  ['наружный правый угол фронтона',F.point(F.L/2,8.7,.125),[988,352],'fit'],
  ['наружная вершина арки',F.point(.015*F.L,15.8,.125),[516,86],'fit'],
  ['левый цоколь',F.point(-F.L/2,0,.04),[20,660],'fit'],
  ['правый цоколь',F.point(F.L/2,0,.04),[975,654],'fit'],
  ['левое плечо арки',F.point(-.125*F.L,12.5,.125),[377,203],'check'],
  ['правое плечо арки',F.point(.155*F.L,12.5,.125),[663,208],'check'],
  ['верх белого пояса слева',F.point(-F.L/2,4.4,.15),[23,496],'check'],
  ['верх белого пояса справа',F.point(F.L/2,4.4,.15),[977,499],'check'],
  ['внутренняя вершина белой арки',F.point(.015*F.L,15.8-1.08,.125),[517,125],'check']
 ]},
 {id:'wm-3551335',P:parse(DB.trim().split('\n')[424].split('|')[1]),edge:2,controls:(F,P)=>{
 const E=face(P,1),top=9*3.2+3.4+.23,y=f=>f*3.2+.18+1.35,a=-F.L/2+F.L*.265,b=-F.L/2+F.L*.79,gap=(b-a)/3,
 corner=F.point(-F.L/2,top,.1),dist=(a,b)=>Math.hypot(a[0]-b[0],a[2]-b[2]),
 far=[E.point(-E.L/2,top,.1),E.point(E.L/2,top,.1)].sort((a,b)=>dist(b,corner)-dist(a,corner))[0];
 return [
 ['левый верх длинного фасада',corner,[147,145],'fit'],
 ['правый верх длинного фасада',F.point(F.L/2,top,.1),[748,190],'fit'],
 ['дальний верх узкого торца',far,[45,183],'fit'],
 ['верхнее левое окно',F.point(-F.L*.44,y(8),.075),[176,232],'fit'],
 ['центр верхней первой лоджии',F.point(a+.5*gap,y(8),.065),[361,237],'fit'],
 ['верхний узкий ряд окна справа',F.point(b+.8,y(8),.085),[631,252],'fit'],
 ['центральная лоджия 5-го видимого уровня',F.point(a+1.5*gap,y(4),.065),[470,451],'check'],
 ['правая лоджия 5-го видимого уровня',F.point(a+2.5*gap,y(4),.065),[573,459],'check'],
 ['левое обычное окно 5-го видимого уровня',F.point(-F.L*.44,y(4),.075),[174,448],'check'],
 ['верхнее окно узкого торца',E.point(E.L*.10,8*3.2+1.45,.075),[109,247],'check'],
 ['среднее окно узкого торца',E.point(E.L*.10,5*3.2+1.45,.075),[105,408],'check']
 ]}
 },
 {id:'53426000',P:parse(DB.trim().split('\n')[463].split('|')[1]),edge:3,controls:(F,P)=>[
  ['угол фасада и торца, карниз',corner(P,0,7.2),[187,213],'fit'],
  ['тот же угол, цоколь',corner(P,0,.5),[187,334],'fit'],
  ['конёк над ближним торцом',nearHipRidge(P,7.2,2.3),[170,179],'fit'],
  ['первое верхнее окно',F.point(-11.55,5.15,.08),[202,244],'fit'],
  ['четвёртое верхнее окно',F.point(-1.65,5.15,.08),[290,256],'fit'],
  ['второе верхнее окно',F.point(-8.25,5.15,.08),[234,250],'check'],
  ['третье верхнее окно',F.point(-4.95,5.15,.08),[261,253],'check'],
  ['первое нижнее окно',F.point(-11.55,1.95,.08),[201,309],'check'],
  ['второе нижнее окно',F.point(-8.25,1.95,.08),[235,311],'check']
 ]},
 {id:'53426083',P:parse(DB.trim().split('\n')[427].split('|')[1]),edge:1,controls:(F,P)=>{
  const Q=parse(DB.trim().split('\n')[422].split('|')[1]),g=Math.max(...P.map(p=>H(...p))),base=Math.min(...P.map(p=>H(...p)))-.15,lo=base-g+4.25,tx=F.L/2-3.5-.15;
  return [
   ['башня Эльны, верхний левый угол',F.point(F.L/2-7,12.55,.03),[245,180],'fit'],
   ['башня Эльны, верхний правый угол',F.point(F.L/2,12.55,.03),[318,181],'fit'],
   ['башня Эльны, нижний левый угол',F.point(F.L/2-7,0,.03),[245,344],'fit'],
   ['башня Эльны, нижний правый угол',F.point(F.L/2,0,.03),[318,344],'fit'],
   ['Ленина 141, ближайший угол карниза',corner(Q,1,7),[785,239],'fit'],
   ['стекло башни, верх слева',F.point(tx-1.825,10.55,.105),[279,211],'check'],
   ['стекло башни, верх справа',F.point(tx+1.825,10.55,.105),[314,211],'check'],
   ['стекло башни, низ слева',F.point(tx-1.825,lo,.105),[279,291],'check'],
   ['стекло башни, низ справа',F.point(tx+1.825,lo,.105),[314,291],'check'],
   ['Ленина 141, ближний конец конька',nearHipRidge(Q,7,2.5),[922,205],'check']
  ]}
 },
 {id:'wm-3701216',P:[[-332.2,-437.9],[-340.1,-452.8],[-338.5,-459.8],[-334.2,-462.1],[-334.7,-462.9],[-324.4,-468.9],[-312.8,-449.3],[-315.7,-447.6]],edge:0,controls:(F,P)=>{
  // Exact dimensions in skazka-univermag.js: shared slab height, S façade.
  const U=[P[0],[-300.9,-386.5],[-285,-396.4],P[7]],base=Math.max(...[...P,...U].map(q=>H(...q)))+.1,dy=base-Math.max(...P.map(q=>H(...q)));
  const sign=Math.hypot(F.point(F.L/2,0)[0]-P[0][0],F.point(F.L/2,0)[2]-P[0][1])<1?1:-1;
  const p=(u,y,o)=>F.point(sign*u,y+dy,o);
  return [
    ['первый пилястр, центр верхней плоскости',p(-7.6,8.45,.34),[219,129],'fit'],
    ['второй пилястр, центр верхней плоскости',p(-1.1,8.45,.34),[510,196],'fit'],
    ['третий пилястр, центр верхней плоскости',p(3.45,8.45,.34),[663,254],'fit'],
    ['четвёртый пилястр, центр верхней плоскости',p(7.75,8.45,.34),[756,294],'fit'],
    ['первый пилястр, низ',p(-7.6,.5,.2),[210,639],'fit'],
    ['третий пилястр, низ',p(3.45,.5,.2),[657,575],'fit'],
    ['центр первого верхнего окна',p(-5.45,7.05,.09),[341,250],'check'],
    ['центр второго верхнего окна',p(1.15,7.05,.09),[593,294],'check'],
    ['центр третьего верхнего окна',p(5.3,7.05,.09),[695,319],'check'],
    ['центр второго нижнего окна',p(1.15,2.4,.09),[593,507],'check'],
    ['центр третьего нижнего окна',p(5.3,2.4,.09),[711,513],'check']
  ];
 }},
 {id:'53426156',P:parse(DB.trim().split('\n')[446].split('|')[1]),edge:1,controls:(F,P)=>{
  const bay=F.L/3,center=i=>-F.L/2+(i+.5)*bay;
  // Historical fountain position (OSM node 1802406476, 28.07.2014),
  // only approximate ground anchor; it was removed during square renovation.
  const [fx,fz]=ll(44.7665629,39.8678432);
  return [
   ['левый фронтон, вершина',F.point(center(0),9.3,.1),[421,240],'fit'],
   ['средний фронтон, вершина',F.point(center(1),10.45,.1),[460,226],'fit'],
   ['правый фронтон, вершина',F.point(center(2),9.2,.1),[489,249],'fit'],
   ['исторический фонтан, центр основания',[fx,H(fx,fz),fz],[745,365],'fit'],
   ['длинный боковой скат, левый видимый край',corner(P,3,6.3),[250,257],'check'],
   ['правый край фронтона, карниз',F.point(F.L/2,6.3,.1),[505,263],'check'],
   ['среднее арочное окно, вершина',F.point(center(1),6.52,.08),[458,269],'check'],
   ['правое арочное окно, вершина',F.point(center(2),6.52,.08),[489,280],'check']
  ]}
 },
 {id:'53425968',P:parse(DB.trim().split('\n')[427].split('|')[1]),edge:1,controls:(F,P)=>{
 const Q=parse(DB.trim().split('\n')[422].split('|')[1]),B=parse(DB.trim().split('\n')[423].split('|')[1]), [sx,sz]=ll(44.7660372,39.8684294),g=H(sx,sz),
 bm=B.reduce((m,p)=>[m[0]+p[0]/B.length,m[1]+p[1]/B.length],[0,0]),bg=Math.max(...B.map(p=>H(...p)));
 // Tower visible opposite the front side. Some roof corners are partly obscured
 // by trees; the high residual must remain visible rather than claim precision.
 return[
 ['стела, исторический верх',[sx,g+12,sz],[415,244],'fit'],
 ['Ленина 141, правый видимый карниз',corner(Q,1,7),[267,258],'fit'],
 ['Эльна, западный угол башни, верх',F.point(F.L/2,12.55,-5.8),[656,199],'fit'],
 ['Эльна, западный угол башни, низ',F.point(F.L/2,0,-5.8),[641,341],'fit'],
 ['Ленина 141, ближний конец конька',nearHipRidge(Q,7,2.5),[229,237],'check'],
 ['Эльна, верх дальнего края башни',F.point(F.L/2-7,12.55,-5.8),[679,207],'check'],
 ['автовокзал, зелёный конёк (прибл.)',[bm[0],bg+6.3,bm[1]],[489,304],'check']
 ]}
 }
];
const out=configs.map(cfg=>{
 const p=PHOTO_REFS.find(x=>x.id===cfg.id),c=SEEDS[cfg.id],F=face(cfg.P,cfg.edge),[x,z]=ll(...(c.camera??c.marker??[p.lat,p.lon]));
 const radius=Math.max(12,(c.maxShift??11)+1),grid=[];for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++)grid.push(H(x+dx,z+dz));
 return {id:cfg.id,width:p.width,height:p.height,initial:{x,z,heading:c.heading,pitch:c.pitch,eye:c.eye,fov:c.fov,fixedFov:c.fixedFov??false,maxShift:c.maxShift??11},heightGrid:grid,gridRadius:radius,controls:cfg.controls(F,cfg.P).map(([label,world,pixel,role])=>({label,world,pixel,role}))};
});
console.log(JSON.stringify(out));
