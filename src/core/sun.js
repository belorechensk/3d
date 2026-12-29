// Положение солнца и время

/* ================= sun ================= */
const RAD=Math.PI/180,EPS=RAD*23.4397,LAT=44.7614,LON=39.8713;
function sunPos(ms){const d=ms/864e5-0.5+2440588-2451545,M=RAD*(357.5291+0.98560028*d);
 const L=M+RAD*(1.9148*Math.sin(M)+0.02*Math.sin(2*M)+0.0003*Math.sin(3*M))+RAD*102.9372+Math.PI;
 const dec=Math.asin(Math.sin(EPS)*Math.sin(L)),ra=Math.atan2(Math.sin(L)*Math.cos(EPS),Math.cos(L));
 const Hh=RAD*(280.16+360.9856235*d)+RAD*LON-ra,phi=RAD*LAT;
 const alt=Math.asin(Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(Hh));
 const az=Math.atan2(Math.sin(Hh),Math.cos(Hh)*Math.sin(phi)-Math.tan(dec)*Math.cos(phi));
 return{alt:alt/RAD,az:(az/RAD+540)%360}}
const MSK=3*3600e3;
const msOf=(ds,min)=>{const[y,m,d]=ds.split('-').map(Number);return Date.UTC(y,m-1,d,0,min)-MSK};
function riseSet(ds){let r=null,s=null,p=null;for(let m=0;m<=1440;m+=1){const a=sunPos(msOf(ds,m)).alt;if(p!==null){if(p<-0.833&&a>=-0.833)r=m;if(p>=-0.833&&a<-0.833)s=m}p=a}return[r,s]}
const hm=m=>m==null?'—':String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(Math.round(m)%60).padStart(2,'0');
const RUM=['С','СВ','В','ЮВ','Ю','ЮЗ','З','СЗ'];const rum=a=>RUM[Math.round(a/45)%8];

export {RAD,MSK,sunPos,msOf,riseSet,hm,rum};
