// Красная 84 (DB35/123) и узел связи (DB57): видимые материалы по открытым кадрам.
// Igor_S 1042617 и 1042607, Wikimapia CC BY-SA 3.0; исторические кадры, геометрия оценочная.
import {THREE} from '../core/loader.js';
import {H} from '../core/height.js';
import {DB} from '../data/db.js';
import {parse,inPolyL} from '../core/geo.js';
import {canvasTex} from '../core/textures.js';
import {LM,M,GM} from '../landmarks/common.js';
import {bake} from '../park/figures.js';

const rng=s=>()=>((s=s*48271%2147483647)/2147483647);
function grain(c,w,h,r,n,a=.12){for(let i=0;i<n;i++){c.fillStyle=r()<.5?`rgba(42,39,34,${a*r()})`:`rgba(246,245,233,${a*r()})`;c.fillRect(r()*w,r()*h,.5+r()*2,.5+r()*2)}}
function window(c,x,y,w,h,r,light=false){
 const t=r(),g=c.createLinearGradient(x,y,x+w*.2,y+h);g.addColorStop(0,light?'#a2b0b7':'#768994');g.addColorStop(.58,light?'#7c959a':'#516872');g.addColorStop(1,light?'#566a67':'#404c4b');
 c.fillStyle='#948e7f';c.fillRect(x-2,y-2,w+4,h+4);c.fillStyle=g;c.fillRect(x,y,w,h);
 if(t>.55){c.fillStyle='rgba(224,227,215,.34)';c.fillRect(x+w*.53,y+1,w*.44,h-2);for(let k=x+w*.57;k<x+w-2;k+=Math.max(3,w/12)){c.fillStyle='rgba(72,82,77,.12)';c.fillRect(k,y+2,1,h-4)}}
 const edge=Math.max(2,Math.min(4,w/25));c.strokeStyle='#e8e8df';c.lineWidth=edge;c.strokeRect(x,y,w,h);c.fillStyle='#e1e3dc';c.fillRect(x+w*.5-edge/2,y,edge,h);c.fillRect(x-2,y+h,w+4,2)
}
const brickFacade=GM('#ffffff','#ffffff',.45);brickFacade.roughness=.91;brickFacade.metalness=0;
brickFacade.map=canvasTex((c,w,h)=>{const r=rng(1042617),dx=w*.25/12,dy=h*.077/11.7;c.fillStyle='#a6a39b';c.fillRect(0,0,w,h);
 for(let j=0;j<Math.ceil(h/dy);j++)for(let i=-1;i<Math.ceil(w/dx);i++){const x=(i+.5*(j%2))*dx,y=j*dy,t=(r()-.5)*19;c.fillStyle=`rgb(${Math.round(209+t)},${Math.round(205+t)},${Math.round(192+t)})`;c.fillRect(x+.6,y+.65,dx-1.2,dy-1.3)}
 grain(c,w,h,r,12000,.13);
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){const dx=w/4,dy=h/4;window(c,(i+.24)*dx,(j+.21)*dy,dx*.52,dy*.55,r,true)}
},1024,1024,true,true);
brickFacade.emissiveMap=canvasTex((c,w,h)=>{const r=rng(2617);c.fillStyle='#000';c.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<4;i++)if(r()<.3){const dx=w/4,dy=h/4;c.fillStyle=r()<.7?'#cda86c':'#adc5ce';c.fillRect((i+.24)*dx,(j+.21)*dy,dx*.52,dy*.55);c.fillStyle='#262626';c.fillRect((i+.5)*dx,(j+.21)*dy,1,dy*.55)}},256,256,true,true);
const glazing=seed=>M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(seed),g=c.createLinearGradient(0,0,w*.2,h);g.addColorStop(0,'#b3c7ce');g.addColorStop(.46,'#7b929d');g.addColorStop(1,'#4b5c58');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<20;i++){const x=r()*w,y=r()*h,rad=5+r()*22,p=c.createRadialGradient(x,y,0,x,y,rad);p.addColorStop(0,i%2?'rgba(205,224,209,.19)':'rgba(33,66,44,.13)');p.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=p;c.fillRect(x-rad,y-rad,2*rad,2*rad)}
 if(seed%2){c.fillStyle='rgba(228,226,210,.28)';c.fillRect(w*.56,5,w*.40,h-10)}
 c.fillStyle='#e4e7e2';for(const x of[0,w/2,w-3])c.fillRect(x,0,3,h);c.fillRect(0,0,w,3);c.fillRect(0,h-3,w,3);if(seed%3===0)c.fillRect(0,h*.31,w,2)
 },256,128,true,false),roughness:.3,metalness:.14});
const balconyPanes=[2617,2618,2619].map(glazing);
const store=M('#ffffff',{map:canvasTex((c,w,h)=>{const r=rng(35),g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#b3c7ce');g.addColorStop(.45,'#839b9e');g.addColorStop(1,'#4a6261');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<48;i++){const x=r()*w,y=r()*h,rad=5+r()*30,p=c.createRadialGradient(x,y,0,x,y,rad);p.addColorStop(0,i%2?'rgba(228,240,228,.13)':'rgba(27,56,39,.17)');p.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=p;c.fillRect(x-rad,y-rad,2*rad,2*rad)}},256,128,true,true),roughness:.32,metalness:.13});
// Серая мелкофактурная облицовка узла связи; точный вид/размер плитки не обмерен.
const postMat=GM('#ffffff','#ffffff',.3);postMat.roughness=.89;postMat.metalness=0;
function postDraw(c,w,h,night=false){const r=rng(1042607),Y=y=>h*(12.2-y)/7.5;
 c.fillStyle=night?'#000':'#b9bdbb';c.fillRect(0,0,w,h);
 if(!night){grain(c,w,h,r,20000,.19);c.fillStyle='rgba(87,92,91,.19)';for(let i=0;i<=5;i++)c.fillRect(w*i/5,0,1,h);c.fillRect(0,Y(8),w,1)}
 // Лента нижнего ряда и пять высоких пар окон на верхнем этаже.
 const bandTop=Y(7.12),bandBottom=Y(5.72),n=25,bw=w/n;
 for(let i=0;i<n;i++){const x=i*bw+1;
 if(night){if(r()<.2){c.fillStyle='#d2b780';c.fillRect(x+2,bandTop+2,bw-5,bandBottom-bandTop-4)}}
 else window(c,x,bandTop,bw-2,bandBottom-bandTop,r,true)}
 for(let i=0;i<5;i++){const x=w*(i+.5)/5,w0=w*.054,y=Y(10.45),hh=Y(8.62)-y;
  if(night){if(r()<.35){c.fillStyle='#dfb989';c.fillRect(x-w0/2+2,y+2,w0-4,hh-4)}}
  else window(c,x-w0/2,y,w0,hh,r,false)}
}
postMat.map=canvasTex((c,w,h)=>postDraw(c,w,h),1024,512,true,false);
postMat.emissiveMap=canvasTex((c,w,h)=>postDraw(c,w,h,true),512,256,true,false);
const postGlass=M('#ffffff',{map:canvasTex((c,w,h)=>{const g=c.createLinearGradient(0,0,w*.2,h);g.addColorStop(0,'#647b78');g.addColorStop(.45,'#415754');g.addColorStop(1,'#283c39');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(207,226,217,.08)';c.fillRect(w*.13,0,w*.20,h);c.fillStyle='#8e9e9c';c.fillRect(0,0,2,h);c.fillRect(w-2,0,2,h);c.fillRect(w/2-1,0,2,h);c.fillRect(0,h*.22,w,2)},128,256,true,false),roughness:.33,metalness:.08});
const fin=M('#e1e1d9',{roughness:.86}),acM=M('#ffffff',{map:canvasTex((c,w,h)=>{c.fillStyle='#deded8';c.fillRect(0,0,w,h);c.fillStyle='#676d6c';c.beginPath();c.arc(w*.48,h*.5,h*.38,0,Math.PI*2);c.fill();c.strokeStyle='#bfc2be';c.lineWidth=2;for(let i=0;i<8;i++){c.beginPath();c.moveTo(w*.16,h*(.18+i*.09));c.lineTo(w*.80,h*(.18+i*.09));c.stroke()}},128,96,true,false),roughness:.75});
const acBody=M('#d1d1cb',{roughness:.85});
const poly=i=>parse(DB.trim().split('\n')[i].split('|')[1]);
const frame=(a,b,P)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/L,(b[1]-a[1])/L];let n=[-u[1],u[0]];const m=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(inPolyL(m[0]+n[0]*.3,m[1]+n[1]*.3,P))n=n.map(k=>-k);return{L,u,n,at:(s,d)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d]}};
const plane=(G,F,g,s0,s1,y0,y1,d,m,repeat=null)=>{const ge=new THREE.PlaneGeometry(s1-s0,y1-y0),uv=ge.attributes.uv;for(let i=0;repeat&&i<uv.count;i++)uv.setXY(i,uv.getX(i)*repeat[0],uv.getY(i)*repeat[1]);const o=new THREE.Mesh(ge,m),[x,z]=F.at((s0+s1)/2,d);o.position.set(x,g+(y0+y1)/2,z);o.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(o);return o};
const box=(G,F,g,s0,s1,y0,y1,d0,d1,m)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(s1-s0,y1-y0,d1-d0),m),[x,z]=F.at((s0+s1)/2,(d0+d1)/2);o.position.set(x,g+(y0+y1)/2,z);o.rotation.y=Math.atan2(F.n[0],F.n[1]);G.add(o)};
const finish=(G,n)=>{const o=bake(G);o.name=n;o.traverse(m=>{if(m.isMesh){m.castShadow=true;m.receiveShadow=true}});LM.add(o)};
{
 const P=poly(35),g=Math.max(...P.map(p=>H(...p))),G=new THREE.Group(),u=[-.877,.481],n=[-.481,-.877],a=[-417.7,-395],F={n,at:(s,d)=>[a[0]+u[0]*s+n[0]*d,a[1]+u[1]*s+n[1]*d]};
 // Только уличные стороны, видимые на кадре; дальние дворовые стены не переделываем.
 for(let i=0;i<P.length;i++){const E=frame(P[i],P[(i+1)%P.length],P);if(E.n[0]*n[0]+E.n[1]*n[1]>.93&&E.L>10)
  plane(G,E,g,0,E.L,3.6,15.3,.04,brickFacade,[E.L/12,1])}
 // Нынешние жёлтые экраны и белые рамы остаются; только видимые стеклопакеты получают фактуру.
 for(const s of[9,18,27,35,43,51,60,68,77,85,93])for(let f=1;f<5;f++){const y=f*3.06+.05;plane(G,F,g,s-1.43,s+1.43,y+1.1,y+2.57,1.29,balconyPanes[(s+f)%3])}
 // Стекло витрин между существующими стойками и жёлтым нижним поясом.
 const ground=Math.min(...[[0,0],[99,0],[99,-10],[0,-10]].map(([s,d])=>H(...F.at(s,d))));
 for(const [s0,s1,d]of[[-6.9,25.2,5.2],[25.2,68,5.15],[68,110,9]]){
  plane(G,F,ground,s0,s1,1.25,2.39,d+.115,store,[(s1-s0)/5,1]);
  plane(G,F,ground,s0,s1,2.54,2.83,d+.115,store,[(s1-s0)/5,.4])}
 finish(G,'krasnaya-84-photo-materials');
}
{
 const P=poly(57),g=Math.max(...P.map(p=>H(...p))),F=frame(P[3],P[0],P),G=new THREE.Group();
 // Реальный фасад к Ленина: верхнее поле, лента и высокие парные окна. Контур/этажность прежние.
 plane(G,F,g,0,F.L,4.7,12.2,.135,postMat);
 // Нижние проёмы существующей схемы: условное отражение вместо плоской окраски.
 // Сохраняем синие пилоны и не реконструируем скрытые на фото двери/вывески.
 const count=Math.round(F.L/1.6);
 for(let i=0;i<count;i++)if((count-1-i)%3!==2)plane(G,F,g,F.L*i/count+.015,F.L*(i+1)/count-.015,.66,3.99,.145,postGlass);

 for(let i=0;i<5;i++){const s=F.L*(i+.5)/5;
  box(G,F,g,s-.92,s-.74,8.48,10.67,.135,.47,fin)}
 // Три отчётливо видимых наружных блока: верх справа и один над входом.
 for(const [s,y]of[[F.L*.91,9.6],[F.L*.76,9.65],[F.L*.68,4.95]]){
  box(G,F,g,s-.34,s+.34,y,y+.52,.14,.43,acBody);plane(G,F,g,s-.32,s+.32,y+.02,y+.50,.44,acM)}
 finish(G,'post-office-photo-materials');
}
