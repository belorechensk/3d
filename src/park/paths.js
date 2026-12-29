// Дорожки Горпарка: сшивка продолжающих друг друга отрезков, подрезка на стыках, бордюры
import {GP} from '../data/park.js';
import {lerp} from '../core/geo.js';
import {cut,edges,emit,strip} from '../roads/junctions.js';
import {ribbon} from '../roads/roads.js';
import {walkStrips} from '../roads/streets.js';
import {VZ} from '../roads/street-plan.js';
import {curbB} from '../landmarks/common.js';

const box=P=>{const x=P.map(p=>p[0]),z=P.map(p=>p[1]);return[Math.min(...x),Math.min(...z),Math.max(...x),Math.max(...z)]};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const near=(p,P)=>{let best={d:1e9};for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*z)/(l*l))),d=Math.hypot(p[0]-a[0]-x*t,p[1]-a[1]-z*t);if(d<best.d)best={d,u:[x/l,z/l]}}return best};
/* направление от конца внутрь дорожки */
const into=(P,end)=>{const a=end?P[P.length-1]:P[0],b=end?P[P.length-2]:P[1],l=dist(a,b)||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]};

/* в данных у перекрёстков отрезки-огрызки по 0,5–1 м поперёк дорожки: из-за них торец заламывался */
function trimStubs(P){const Q=P.slice();while(Q.length>2&&dist(Q[0],Q[1])<2.5)Q.splice(1,1);while(Q.length>2&&dist(Q[Q.length-1],Q[Q.length-2])<2.5)Q.splice(Q.length-2,1);return Q}
/* концы, не сошедшиеся в узле на метр-другой, сводим в одну точку */
function snap(list){const N=[];for(const o of list)for(const e of[0,1]){const i=e?o.P.length-1:0,p=o.P[i];let n=N.find(n=>dist(n.p,p)<3.2);if(!n)N.push(n={p,m:[]});n.m.push([o,i,p])}
 for(const n of N){const q=[0,1].map(k=>n.m.reduce((s,m)=>s+m[2][k],0)/n.m.length);for(const[o,i]of n.m)o.P[i]=q}}
/* две дорожки, продолжающие друг друга, — одна полоса с ровным изломом */
function merge(list){for(;;){let best=null;
  for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){const a=list[i],b=list[j];if(a.closed||b.closed||a.w!==b.w||a.main!==b.main)continue;
   for(const ea of[0,1])for(const eb of[0,1]){const p=a.P[ea?a.P.length-1:0],q=b.P[eb?b.P.length-1:0];if(dist(p,q)>.3)continue;
    const u=into(a.P,ea),v=into(b.P,eb),c=u[0]*v[0]+u[1]*v[1];
    const deg=list.reduce((n,o)=>n+(dist(o.P[0],p)<.3)+(dist(o.P[o.P.length-1],p)<.3)+(near(p,o.P).d<.3&&dist(o.P[0],p)>.3&&dist(o.P[o.P.length-1],p)>.3?2:0),0);
    if(deg===2?c>.8:c>-.76)continue;if(!best||c<best.c)best={c,i,j,ea,eb}}}
  if(!best)return list;const{i,j,ea,eb}=best,a=list[i],b=list[j],A=ea?a.P:a.P.slice().reverse(),B=eb?b.P.slice().reverse():b.P;
  list[i]={...a,P:trimStubs([...A,...B.slice(1)])};list.splice(j,1)}}

function layPaths(amB,mmB){
 const main=new Set([3,26,39]),twin=new Set([24,27,2,4,23]);
 let list=[];GP.e.forEach(([w,a],i)=>{if(twin.has(i))return;const P=[];for(let k=0;k<a.length;k+=2)P.push([a[k],a[k+1]]);list.push({P,w:main.has(i)?9:w,main:main.has(i),closed:false})});
 snap(list);for(const o of list)o.P=trimStubs(o.P);
 // крохотные петли-аппендиксы в данных (меньше 12 м, конец рядом с началом) не рисуем
 list=list.filter(o=>dist(o.P[0],o.P[o.P.length-1])>3.5||o.P.reduce((s,p,i)=>i?s+dist(p,o.P[i-1]):0,0)>12);list=merge(list);
 GP.c.slice(0,2).forEach(([x,z,r])=>{const P=[];for(let i=0;i<56;i++){const a=i/56*6.2832;P.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}P.push(P[0]);list.push({P,w:3.5,main:false,closed:true})});
 const inPark=p=>p[0]>-130&&p[0]<240&&p[1]>-135&&p[1]<250,walks=walkStrips.filter(s=>s.P.some(inPark));
 const foreign=walks.flatMap(s=>strip(s.P,s.w,{step:6})).filter(q=>q.some(inPark));
 // заезд у автовокзала: дорожка кончается у его бордюра (сам бордюр ставит blocks/admin-parking.js), а не заезжает под него
 for(const[line,d]of[[VZ.park,1],[VZ.east,-1]])for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],l=dist(a,b)||1,n=[-(b[1]-a[1])/l*d,(b[0]-a[0])/l*d],at=(p,k)=>[p[0]+n[0]*k,p[1]+n[1]*k];
  const q=[at(a,.18),at(b,.18),at(b,-4),at(a,-4)];if(q.some(inPark))foreign.push(q)}
 const[fx,fz]=GP.c[2],disc=[];for(let i=0;i<72;i++){const a=i/72*6.2832;disc.push([fx+Math.cos(a)*17.3,fz+Math.sin(a)*17.3])}
 /* кто проходит насквозь, тот главнее примыкающего; иначе — широкая аллея, затем более длинная */
 const len=P=>P.reduce((s,p,i)=>i?s+dist(p,P[i-1]):0,0);
 list.forEach(o=>{o.len=len(o.P);o.rank=(o.main?1e6:0)+(o.closed?1e5:0)+o.w*1e3+o.len});
 const endsOn=(a,b)=>!a.closed&&[a.P[0],a.P[a.P.length-1]].some(p=>near(p,b.P).d<b.w/2+.3&&(b.closed||dist(p,b.P[0])>1&&dist(p,b.P[b.P.length-1])>1));
 const beats=(a,b)=>{const x=endsOn(b,a),y=endsOn(a,b);return x!==y?x:a.rank>b.rank};
 list.sort((a,b)=>b.rank-a.rank);
 /* торцы, упирающиеся в другую дорожку: продлеваем, чтобы оба угла дошли до её края, и отрезаем всё за ней */
 const others=[...list.map(o=>({P:o.P,w:o.w,o})),...walks.map(s=>({P:s.P,w:s.w}))];
 list.forEach(o=>{o.Q=o.P.slice();o.tee=[null,null];if(o.closed)return;
  for(const end of[0,1]){const E=o.P[end?o.P.length-1:0],v=into(o.P,end);let hit=null;
   for(const t of others){if(t.o===o||t.o&&!beats(t.o,o))continue;const q=near(E,t.P);if(q.d>t.w/2+.3||!t.o&&(dist(E,t.P[0])<.5||dist(E,t.P[t.P.length-1])<.5))continue;// перемычка, начатая от торца, его не режет
    const s=Math.abs(v[0]*q.u[1]-v[1]*q.u[0]);if(s<.4)continue;
    if(!hit||t.w>hit.w)hit={u:q.u,w:t.w,s,d:q.d,P:t.P}}
   if(!hit)continue;let n=[-hit.u[1],hit.u[0]];if(n[0]*v[0]+n[1]*v[1]<0)n=[-n[0],-n[1]];
   const c=Math.sqrt(1-hit.s*hit.s),ext=Math.min(4,o.w/2*c/hit.s+.3),R=o.w/2+hit.w/2+2;
   // ближняя точка оси главной дорожки: от неё отмеряется её край
   let F=E,bd=1e9;for(let i=0;i<hit.P.length-1;i++){const a=hit.P[i],b=hit.P[i+1],x=b[0]-a[0],z=b[1]-a[1],t=Math.max(0,Math.min(1,((E[0]-a[0])*x+(E[1]-a[1])*z)/(x*x+z*z||1))),p=[a[0]+x*t,a[1]+z*t];if(dist(p,E)<bd){bd=dist(p,E);F=p}}
   const at=(s,m)=>[F[0]+hit.u[0]*s+n[0]*m,F[1]+hit.u[1]*s+n[1]*m];
   o.tee[end]=[at(-R,-9),at(R,-9),at(R,0),at(-R,0)];// за осью главной; ближнюю половину вырезает сама её полоса
   const X=[E[0]-v[0]*ext,E[1]-v[1]*ext];if(end)o.Q.push(X);else o.Q.unshift(X)}});
 const inside=(p,P,m)=>{let pos=true,neg=true;for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],c=(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);if(c<0)pos=false;if(c>0)neg=false}
  if(pos||neg)return true;return near(p,[...P,P[0]]).d<m};
 list.forEach(o=>{const Q=strip(o.Q,o.w,{closed:o.closed}),clips=[disc,...foreign];
  list.forEach(t=>{if(t!==o&&beats(t,o))clips.push(...t.cover||(t.cover=strip(t.Q,t.w,{closed:t.closed,step:6}).flatMap(q=>cut(q,t.tee.filter(Boolean)))))});
  const last=o.Q.length-2,pieces=[],all=clips.map(C=>({C,x:box(C)}));o.tri=[];
  for(const q of Q){const tee=[];if(o.tee[0]&&q.seg<=1)tee.push(o.tee[0]);if(o.tee[1]&&q.seg>=last-1)tee.push(o.tee[1]);const b=box(q);pieces.push(...cut(q,[...tee,...all.filter(({x})=>b[2]>x[0]&&b[0]<x[2]&&b[3]>x[1]&&b[1]<x[3]).map(c=>c.C)]))}
  /* рисунок: между соседними стыками умещается целое число клеток, чтобы квадраты не резались пополам */
  all.push(...o.tee.filter(Boolean).map(C=>({C,x:box(C)})));const runs=[];let s=0,from=null;
  for(let i=0;i<o.Q.length-1;i++){const a=o.Q[i],b=o.Q[i+1],L=dist(a,b),m=Math.max(1,Math.ceil(L/.15));
   for(let k=0;k<m;k++){const p=[lerp(a[0],b[0],(k+.5)/m),lerp(a[1],b[1],(k+.5)/m)],hid=all.some(({C,x})=>p[0]>=x[0]&&p[0]<=x[2]&&p[1]>=x[1]&&p[1]<=x[3]&&inside(p,C,0));
    if(!hid&&from===null)from=s;if(hid&&from!==null){runs.push([from,s]);from=null}s+=L/m}}
  if(from!==null)runs.push([from,s]);
  const base=o.main?4.5:o.w;
  for(const p of pieces){const c=p.reduce((t,v)=>t+v[3],0)/p.length;let r=null,bd=1e9;for(const q of runs){const d=Math.max(q[0]-c,c-q[1],0);if(d<bd){bd=d;r=q}}if(!r)r=[0,s];
   const len=r[1]-r[0],n=Math.round(len/base);
   // в коротком промежутке квадрат не помещается — кладём гладкую кладку
   emit(p.map(v=>[v[0],v[1],v[2],n?(v[3]-r[0])*n/len:.02+.14*Math.max(0,Math.min(1,(v[3]-r[0])/(len||1)))]),.128,o.main?mmB:amB,1);o.tri.push(p)}});
 /* бордюры: всё, что попало на чужую дорожку, выбрасывается */
 const G=new Map(),C=4,put=(P,o)=>{const x=P.map(p=>p[0]),z=P.map(p=>p[1]);for(let i=Math.floor((Math.min(...x)-.2)/C);i<=Math.floor((Math.max(...x)+.2)/C);i++)for(let k=Math.floor((Math.min(...z)-.2)/C);k<=Math.floor((Math.max(...z)+.2)/C);k++){const key=i+'|'+k;(G.get(key)||G.set(key,[]).get(key)).push([P,o])}};
 list.forEach(o=>o.tri.forEach(P=>put(P,o)));foreign.forEach(P=>put(P,null));
 const blocked=(p,o)=>Math.hypot(p[0]-fx,p[1]-fz)<17.5||(G.get(Math.floor(p[0]/C)+'|'+Math.floor(p[1]/C))||[]).some(([P,t])=>t!==o&&inside(p,P,.01));
 list.forEach(o=>{const E=edges(o.Q,o.w+.18,o.closed);
  for(const line of[E.L,E.R]){const D=[];for(let i=0;i<line.length-1;i++){const a=line[i],b=line[i+1],m=Math.max(1,Math.ceil(dist(a,b)/.1));for(let t=0;t<m;t++)D.push([lerp(a[0],b[0],t/m),lerp(a[1],b[1],t/m)])}D.push(line[line.length-1]);
   let run=[];const flush=()=>{if(run.length>6){// обрывки короче полуметра не ставим
     const S=run.filter((p,i)=>i%8===0||i===run.length-1);// концы заводим на 8 см дальше, чтобы в углу стыка не оставалось щели
    for(const[e,f]of[[0,1],[S.length-1,S.length-2]]){const l=dist(S[e],S[f])||1;S[e]=[S[e][0]+(S[e][0]-S[f][0])/l*.08,S[e][1]+(S[e][1]-S[f][1])/l*.08]}ribbon(S,.18,.2,curbB,1)}run=[]};
   D.forEach(p=>{if(blocked(p,o)||o.tee.some(t=>t&&inside(p,t,.01)&&dist(p,o.Q[t===o.tee[0]?0:o.Q.length-1])<o.w+6))flush();else{run.push(p)}});flush()}})}

export {layPaths};
