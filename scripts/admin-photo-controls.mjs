// CC BY-SA 3.0 photos osadvol, 12.09.2013. Pixel landmarks picked on the
// published 1024×683 versions; use model geometry, not the object's geotag.
// The fit is only a scene alignment. Crop and eye elevation are approximate.
globalThis.matchMedia=()=>({matches:false});globalThis.location={search:''};
const {DB}=await import('../src/data/db.js');
const {ll,parse,inPolyL}=await import('../src/core/geo.js');
const {H}=await import('../src/core/height.js');
const shapes=DB.trim().split('\n').map((line,i)=>{const [lv,cs]=line.split('|');const P=parse(cs);return {i,lv:+lv,P}});
const result=[];
for(const conf of [
 {id:'wm-3701207',db:58,district:true,offset:118,along:32,focal:14.9,cropH:2173,aim:3,fit:[['левое верхнее окно',0,5.775,.03,107,328],['второе верхнее окно',1,5.775,.03,163,325],['девятое верхнее окно',7,5.775,.03,531,306],['крайнее правое верхнее окно',9,5.775,.03,658,302],['нижнее окно слева',1,2.275,.03,161,424],['нижнее окно справа',8,2.275,.03,577,427]],
 check:[['третье верхнее окно',2,5.775,.03,202,322],['четвёртое верхнее окно',3,5.775,.03,241,320],['пятое верхнее окно',4,5.775,.03,279,318],['верхнее окно справа от входа',5,5.775,.03,429,311],['верхнее окно справа',6,5.775,.03,481,308],['верхнее предпоследнее окно',8,5.775,.03,581,305],['четвёртое нижнее окно',3,2.275,.03,239,427],['пятое нижнее окно',4,2.275,.03,278,427]]},
 {id:'wm-3701208',db:19,district:false,offset:74,along:16,focal:9.1,cropH:2168,aim:1,fit:[['левое верхнее окно',0,5.75,.03,236,334],['третье левое верхнее окно',2,5.75,.03,364,330],['портик центральное окно',4,5.775,.48,490,325],['правое верхнее окно',8,5.75,.03,806,318],['нижнее окно второго крыла слева',1,2.275,.03,300,414],['нижнее окно справа',8,2.275,.03,806,412]],
 check:[['второе левое верхнее окно',1,5.75,.03,300,332],['портик левое окно',3,5.75,.48,423,328],['портик правое окно',5,5.75,.48,561,325],['правое верхнее окно возле портика',6,5.75,.03,646,322],['предпоследнее верхнее окно',7,5.75,.03,725,320],['третье нижнее окно',2,2.275,.03,363,410],['портик нижнее правое окно',5,2.275,.48,561,412],['нижнее окно правого крыла',7,2.275,.03,725,411]]}
]){
 const {P,lv}=shapes.find(s=>s.i===conf.db);
 const g1=Math.max(...P.map(p=>H(...p))),h=lv*3.5+.9;
 const edges=P.map((a,i)=>{let b=P[(i+1)%P.length];const len=Math.hypot(b[0]-a[0],b[1]-a[1]);let dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
 if(inPolyL((a[0]+b[0])/2-dz*.3,(a[1]+b[1])/2+dx*.3,P)){a=b;dx=-dx;dz=-dz}return{a,len,dx,dz,nx:-dz,nz:dx}});
 const AF=[-117.1,-77.2],md=e=>Math.hypot(e.a[0]+e.dx*e.len/2-AF[0],e.a[1]+e.dz*e.len/2-AF[1]);
 const F=edges.filter(e=>e.len>25).sort((a,b)=>md(a)-md(b))[0],L=F.len,C=L/2;
 const at=(s,off)=>[F.a[0]+F.dx*s+F.nx*off,F.a[1]+F.dz*s+F.nz*off];
 let axes=[];
 if(conf.district)axes=[.072,.174,.240,.307,.374].flatMap(p=>[p*L,(1-p)*L]).sort((a,b)=>a-b);
 else {const wg=C-11.2/2;for(let i=0;i<3;i++){const s=.6+(wg-.9)*(i+.5)/3;axes.push(s,L-s)}axes.push(C-3.5,C,C+3.5);axes.sort((a,b)=>a-b)}
 const controls=[];
 for(const role of ['fit','check'])for(const [label,i,y,off,u,v] of conf[role]){
 const [x,z]=at(axes[i],off);controls.push({label,world:[x,g1+y,z],pixel:[u,v],role})
 }
 // Independent silhouette checks at the visible front cornice end(s).
 // The corner partly obscured by trees in the city frame is not scored.
 const ends=conf.district?[['левый верхний угол карниза',-.32,61,275],['правый верхний угол карниза',L+.32,724,239]]:[['правый верхний угол карниза',L+.32,917,245]];
 for(const [label,s,u,v] of ends){const [x,z]=at(s,.41);controls.push({label,world:[x,g1+h+.04,z],pixel:[u,v],role:'check'})}
 const [x,z]=at(C+conf.along,conf.offset),[tx,tz]=at(C+conf.aim,0);
 let heading=Math.atan2(tx-x,-(tz-z))*180/Math.PI;
 const radius=40,heightGrid=[];
 for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++)heightGrid.push(H(x+dx,z+dz));
 const fov=2*Math.atan((conf.cropH/14485.207100591717*25.4)/(2*conf.focal))*180/Math.PI;
 result.push({id:conf.id,width:1024,height:683,initial:{x,z,heading,pitch:1,eye:1.7,fov,fixedFov:true,maxShift:39},controls,heightGrid,gridRadius:radius});
}
console.log(JSON.stringify(result));
