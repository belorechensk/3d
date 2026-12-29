// «Эльна», Ленина 82 (DB 427, OSM 151914071), не «Эльна Плаза».
// Собственная геометрия по OSM; фактические признаки фасада — CC BY 3.0
// фото 09.09.2010 и фото 23.03.2023 (только референс). См. docs/sources/elna-market.md.
import {THREE} from '../core/loader.js';
import {ll,inPoly} from '../core/geo.js';
import {H} from '../core/height.js';
import {canvasTex} from '../core/textures.js';
import {geoFrom} from '../core/draping.js';
import {LM,M} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

export function elnaMarket({P,top}) {
  const g=new THREE.Group(), base=Math.min(...P.map(p=>H(...p)))-.15;
  const plaza=ll(44.7660372,39.8684294);
  const edges=P.map((a,i)=>{
    const b=P[(i+1)%P.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L],
      m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    let n=[-u[1],u[0]];if(inPoly(m[0]+n[0]*.12,m[1]+n[1]*.12,P))n=n.map(v=>-v);
    return {a,b,L,u,m,n,ry:Math.atan2(n[0],n[1])};
  });
  // Фасад — длинная грань, обращённая к площади; x слева направо для зрителя с площади.
  const front=edges.filter(e=>e.L>35).sort((a,b)=>
    (b.n[0]*(plaza[0]-b.m[0])+b.n[1]*(plaza[1]-b.m[1]))-
    (a.n[0]*(plaza[0]-a.m[0])+a.n[1]*(plaza[1]-a.m[1])))[0];
  if(!front)throw new Error('Эльна: не найден фасад DB 427');
  const u=[front.n[1],-front.n[0]], n=front.n.map(v=>-v),a=front.u[0]*u[0]+front.u[1]*u[1]>0?front.a:front.b;
  const dot=(p,v)=>(p[0]-a[0])*v[0]+(p[1]-a[1])*v[1],
    local=P.map(p=>[dot(p,u),dot(p,n)]), L=front.L,
    D=Math.max(...local.map(p=>p[1]));
  const depths=local.map(p=>p[1]).filter(d=>d>1&&d<D-1);
  const dMain=depths.reduce((s,d)=>s+d,0)/depths.length,
    wingX=Math.min(...local.filter(p=>p[1]>D-1).map(p=>p[0]));
  const W=(x,d)=>[a[0]+u[0]*x+n[0]*d,a[1]+u[1]*x+n[1]*d];
  const wall=M('#dddeda',{roughness:.86}), stone=M('#bebfba',{roughness:.88,side:THREE.DoubleSide}),
    trim=M('#efeee7',{roughness:.74}), plinth=M('#333637',{roughness:.91}),
    white=M('#e6e8e8',{roughness:.65}), frames=M('#d8dce0',{roughness:.6}),
    panelJoint=M('#b5bdbf',{roughness:.8}), dark=M('#3c505b',{roughness:.42,metalness:.18}),
    glass=M('#4b708b',{roughness:.29,metalness:.28}), door=M('#435b69',{roughness:.38}),
    blue=M('#2469b2',{roughness:.72,metalness:.08}), ac=M('#c7c8c1',{roughness:.82}),
    grille=M('#737a7c',{roughness:.88});
  const roofTexture=canvasTex((c,w,h)=>{
    c.fillStyle='#fff';c.fillRect(0,0,w,h);
    c.strokeStyle='#aab5c0';c.lineWidth=2;
    for(let x=0;x<w;x+=16){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke()}
    c.strokeStyle='#c5cbd1';c.lineWidth=1.5;
    for(let y=0;y<h;y+=16){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke()}
  },128,128,true,true);
  const roof=M('#2355a2',{map:roofTexture,roughness:.74,metalness:.06,side:THREE.DoubleSide});
  const box=(w,h,d,m,x,y,z,ry=0)=>{
    const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.y=ry;g.add(o);return o;
  };
  const boxLocal=(w,h,d,m,x,y,v,ry=front.ry)=>{const p=W(x,v);return box(w,h,d,m,p[0],y,p[1],ry)};
  const planeLocal=(w,h,m,x,y,v)=>{
    const p=W(x,v),o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.position.set(p[0],y,p[1]);o.rotation.y=front.ry;g.add(o);return o;
  };
  const quad=(v,m)=>{
    const idx=v.length===3?[0,1,2]:[0,1,2,0,2,3],pts=idx.flatMap(i=>v[i]),uv=idx.flatMap(i=>[dot([v[i][0],v[i][2]],u)/4,(v[i][1]+dot([v[i][0],v[i][2]],n))/4]);
    g.add(new THREE.Mesh(geoFrom(pts,uv),m));
  };
  const v=(x,d,y)=>{const p=W(x,d);return[p[0],y,p[1]]};

  // Точный исходный L-контур; задние фасады имеют нейтральные оценочные проёмы.
  for(const e of edges){
    const x=e.m[0]-.08*e.n[0],z=e.m[1]-.08*e.n[1];
    box(e.L+.025,top-base,.16,wall,x,(top+base)/2,z,e.ry);
    box(e.L,.48,.20,plinth,x+e.n[0]*.025,base+.24,z+e.n[1]*.025,e.ry);
    box(e.L,.18,.23,trim,x+e.n[0]*.015,top-.09,z+e.n[1]*.015,e.ry);
    if(e===front)continue;
    const count=Math.max(1,Math.floor(e.L/3.6));
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,wx=e.a[0]+(e.b[0]-e.a[0])*t+e.n[0]*.035,
        wz=e.a[1]+(e.b[1]-e.a[1])*t+e.n[1]*.035;
      for(const y of [base+2,top-1.5]){
        box(1.4,1.65,.13,frames,wx,y,wz,e.ry);
        box(1.22,1.47,.14,dark,wx+e.n[0]*.047,y,wz+e.n[1]*.047,e.ry);
      }
    }
  }

  // Длинная синяя мансарда, два ската с переломом. Короткое крыло сохраняет
  // тот же цвет кровли, но его невидимый дальний скат — оценочная геометрия.
  const eave=top,ridge=top+3.55,breakD=dMain*.21,breakY=top+3.12;
  const profile=[[0,eave],[breakD,breakY],[dMain/2,ridge],[dMain-breakD,breakY],[dMain,eave]];
  for(let k=0;k<profile.length-1;k++){
    const [d0,y0]=profile[k],[d1,y1]=profile[k+1];
    quad([v(0,d0,y0),v(L,d0,y0),v(L,d1,y1),v(0,d1,y1)],roof);
    for(const x of [0,L]){
      const end=[v(x,d0,top),v(x,d1,top)];if(y1>top+.001)end.push(v(x,d1,y1));if(y0>top+.001)end.push(v(x,d0,y0));quad(end,stone);
    }
  }
  const wmid=(wingX+L)/2,wingTop=top+3.15;
  quad([v(wingX,dMain,top),v(wmid,dMain,wingTop),v(wmid,D,wingTop),v(wingX,D,top)],roof);
  quad([v(wmid,dMain,wingTop),v(L,dMain,top),v(L,D,top),v(wmid,D,wingTop)],roof);
  for(const d of [dMain,D])quad([v(wingX,d,top),v(wmid,d,wingTop),v(L,d,top)],stone);

  // Башня: в фото справа, у конца длинного фасада, не отдельно от здания.
  // Утопленная по плану в контур DB. Белые панели, узкая вертикальная стеклянная секция.
  const tw=7.0,td=5.8,tx=L-tw/2,th=top+5.15, low=Math.min(base,H(...W(tx,td/2))-.1);
  boxLocal(tw,th-low,td,white,tx,(th+low)/2,td/2);
  boxLocal(tw+.05,.22,td+.06,trim,tx,th-.11,td/2);
  boxLocal(tw,.38,.09,plinth,tx,low+.19,-.045);
  const glassX=tx-.15,glassLo=base+4.25,glassHi=th-2.0,glassH=glassHi-glassLo;
  boxLocal(3.65,glassH,.06,glass,glassX,(glassLo+glassHi)/2,-.065);
  for(let i=0;i<=4;i++)boxLocal(.055,glassH,.08,frames,glassX-1.825+3.65*i/4,(glassLo+glassHi)/2,-.103);
  for(let i=0;i<=7;i++)boxLocal(3.65,.055,.08,frames,glassX,glassLo+glassH*i/7,-.105);
  // Швы панельной облицовки вне стеклянной секции.
  for(let x=L-tw+1.2;x<L-.4;x+=1.2){
    boxLocal(.026,glassLo-low,.035,panelJoint,x,(glassLo+low)/2,-.077);
    boxLocal(.026,th-glassHi,.035,panelJoint,x,(th+glassHi)/2,-.077);
  }
  for(let y=low+1.25;y<th-.2;y+=1.25){
    if(y>glassLo&&y<glassHi)continue;
    boxLocal(tw-.15,.025,.035,panelJoint,tx,y,-.075);
  }

  // Нижние два этажа: светлые простенки, белые рамки, входы и синяя полоса.
  // Вывеска — обычный текст, не копия логотипа или остальных арендаторов.
  const avail=L-tw-.5, count=13;
  const wwin=Math.min(1.6,avail/count-.45), groundY=base+1.75,upY=top-1.55;
  const window=(x,y,w,h,mat=dark)=>{
    boxLocal(w+.16,h+.16,.10,frames,x,y,-.065);
    boxLocal(w,h,.095,mat,x,y,-.117);
    boxLocal(.055,h,.12,frames,x,y,-.125);
    boxLocal(w,.055,.12,frames,x,y+h*.22,-.126);
  };
  const doorSlots=new Set([0,2,5,10]);
  for(let i=0;i<count;i++){
    const x=(i+.5)*avail/count;
    window(x,upY,wwin,1.65,i%3===0?glass:dark);
    if(doorSlots.has(i)){
      boxLocal(1.85,2.55,.10,frames,x,base+1.56,-.067);
      boxLocal(1.65,2.34,.12,door,x,base+1.56,-.125);
      boxLocal(.065,2.34,.15,frames,x,base+1.56,-.156);
      boxLocal(2.2,.14,.85,blue,x,base+3.0,-.40);
    }else window(x,groundY,wwin,1.65,glass);
    if(i%3!==1){
      boxLocal(.72,.51,.32,ac,x+.99,upY+.56,-.18);
      boxLocal(.48,.37,.05,grille,x+.93,upY+.56,-.365);
    }
  }
  boxLocal(avail,.19,.27,trim,avail/2,base+3.34,-.09);
  boxLocal(avail*.58,.62,.18,blue,avail*.59,base+3.29,-.11);
  const sign=canvasTex((c,w,h)=>{
    c.fillStyle='#f2f1e9';c.fillRect(0,0,w,h);
    c.font='bold 78px Arial';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#305886';c.fillText('ЭЛЬНА',w/2,h/2,w*.88);
  },512,128,true,false);
  planeLocal(5.5,1.25,M('#ffffff',{map:sign,roughness:.76}),avail*.59,base+3.63,-.225);
  // Маленькие прямоугольные мансардные окна на синем фасадном скате.
  // Разместить поверхность чуть над наклонной кровлей, не вырезая её текстуру.
  const roofCount=9,roofAvail=L-tw-.6,slope=(breakY-eave)/breakD;
  for(let i=0;i<roofCount;i++){
    const x=(i+.5)*roofAvail/roofCount,d=breakD*.25,
      w=1.25,h=1.52,y0=eave+slope*d+.10,y1=y0+h+.18,cy=(y0+y1)/2,
      back=Math.min(breakD,(y1-eave)/slope),dbY=eave+slope*back;
    boxLocal(w+.20,h+.18,.15,trim,x,cy,d-.06);
    boxLocal(w,h,.13,dark,x,cy,d-.155);
    boxLocal(.055,h,.16,frames,x,cy,d-.238);
    for(const side of [-1,1]){
      const q=x+side*(w+.2)/2;
      const cheek=[v(q,d,y0),v(q,d,y1),v(q,back,dbY)];quad(side<0?cheek:cheek.reverse(),trim);
    }
    quad([v(x-(w+.2)/2,d,y1),v(x+(w+.2)/2,d,y1),v(x+(w+.2)/2,back,dbY),v(x-(w+.2)/2,back,dbY)],roof);
  }
  const model=bake(g);model.name='elna-market-82';
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  LM.add(model);
  return model;
}
