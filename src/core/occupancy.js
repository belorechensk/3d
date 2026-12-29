// Где уже стоят дома и дороги
import {inPoly} from './geo.js';
import {roadLines} from '../roads/roads.js';
import {foot} from '../buildings/common.js';

const grid=new Map();const gk=(x,z)=>(Math.floor(x/40))+','+(Math.floor(z/40));
foot.forEach(P=>{let mx=1e9,Mx=-1e9,mz=1e9,Mz=-1e9;P.forEach(p=>{mx=Math.min(mx,p[0]);Mx=Math.max(Mx,p[0]);mz=Math.min(mz,p[1]);Mz=Math.max(Mz,p[1])});for(let x=Math.floor((mx-3)/40);x<=Math.floor((Mx+3)/40);x++)for(let z=Math.floor((mz-3)/40);z<=Math.floor((Mz+3)/40);z++){const k=x+','+z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(P)}});
const onBuilding=(x,z)=>{const L=grid.get(gk(x,z));if(!L)return false;for(const P of L)if(inPoly(x,z,P))return true;return false};
const rgrid=new Map();roadLines.forEach(r=>{const half=r.w/2+(r.k==='f'?.8:2.6);for(let i=0;i<r.P.length-1;i++){const a=r.P[i],b=r.P[i+1];const seg=[a,b,half];const x0=Math.floor((Math.min(a[0],b[0])-half)/40),x1=Math.floor((Math.max(a[0],b[0])+half)/40),z0=Math.floor((Math.min(a[1],b[1])-half)/40),z1=Math.floor((Math.max(a[1],b[1])+half)/40);for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){const k=x+','+z;if(!rgrid.has(k))rgrid.set(k,[]);rgrid.get(k).push(seg)}}});
const distSeg=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)};
const onRoad=(x,z)=>{const L=rgrid.get(gk(x,z));if(!L)return false;for(const s of L)if(distSeg(x,z,s[0],s[1])<s[2])return true;return false};

export {onBuilding,distSeg,grid,gk};
