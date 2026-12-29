// Припаркованные машины
import {DA} from '../data/da.js';
import {inPoly,parse,rnd,setSeed} from '../core/geo.js';
import {centroid,inCenter} from '../core/center.js';
import {inDetail} from '../ground/terrain.js';
import {roadLines} from '../roads/roads.js';
import {obb} from '../buildings/common.js';
import {onBuilding} from '../core/occupancy.js';

const parked=[];setSeed(555);
const parkAreas=DA.trim().split('\n').filter(l=>l.startsWith('parking|')).map(l=>parse(l.split('|')[1])).filter(P=>inCenter(...centroid(P)));
parkAreas.forEach(P=>{const o=obb(P);const c=o.P;const ux=c[1][0]-c[0][0],uz=c[1][1]-c[0][1],L=Math.hypot(ux,uz),vx=c[3][0]-c[0][0],vz=c[3][1]-c[0][1],W=Math.hypot(vx,vz);for(let a=1.5;a<L-1.5;a+=2.7)for(let b=3;b<W-2;b+=6){if(rnd()<.35)continue;const x=c[0][0]+ux/L*a+vx/W*b,z=c[0][1]+uz/L*a+vz/W*b;if(inPoly(x,z,P))parked.push([x,z,Math.atan2(vx,vz)])}});
roadLines.forEach(r=>{if(r.k!=='r'&&r.k!=='t')return;const P=r.P;for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1];const len=Math.hypot(b[0]-a[0],b[1]-a[1]);const ux=(b[0]-a[0])/len,uz=(b[1]-a[1])/len;for(let s=8;s<len-8;s+=7){if(rnd()<.88)continue;const d=r.w/2-1.1;const x=a[0]+ux*s-uz*d,z=a[1]+uz*s+ux*d;if(inDetail(x,z,-5)&&!onBuilding(x,z))parked.push([x,z,Math.atan2(ux,uz)])}}});
/* ---------- движение: маршруты по полосам ---------- */
let carSeed=20261;const crnd=()=>{carSeed=carSeed+0x6D2B79F5|0;let t=Math.imul(carSeed^carSeed>>>15,1|carSeed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

export {parked,crnd};
