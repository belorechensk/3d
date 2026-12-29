// Координаты, случайные числа, общие помощники, признак телефона

/* ================= geo ================= */
const LAT0=44.7607,LON0=39.8728,KX=79202,KY=111132;
const X0=(LON0-39.8)*1e6,Y0=(LAT0-44.7)*1e6;
const cx=X=>(X-X0)*1e-6*KX, cz=Y=>-(Y-Y0)*1e-6*KY;
const ll=(lat,lon)=>[(lon-LON0)*KX,-(lat-LAT0)*KY];
const toLL=(x,z)=>[LAT0-z/KY,LON0+x/KX];
const parse=s=>{const a=s.split(',').map(Number),o=[];for(let i=0;i<a.length;i+=2)o.push([cx(a[i]),cz(a[i+1])]);return o};
let seed=7;const rnd=()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
const lerp=(a,b,t)=>a+(b-a)*t;
const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const mobile=matchMedia('(max-width:760px)').matches||/iPhone|iPad|Android/.test(navigator.userAgent)||iOS||/[?&]lite/.test(location.search);
function inPolyL(x,z,P){let ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins}
function inPoly(x,z,P){let ins=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])ins=!ins}return ins}
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;

const setSeed=v=>(seed=v);
export {ll,parse,lerp,inPoly,toLL,smooth,mobile,rnd,inPolyL,ease,setSeed};
