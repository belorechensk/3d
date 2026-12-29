// Автоматическое качество
import {autoQ,buildPipe,pipe,quality,setQuality} from './post.js';
import {applyAll} from '../weather/daylight.js';

/* ---------- качество само: только понижаем, чтобы не дёргать туда-сюда ---------- */
const perf={wait:8,t:0,n:0,slow:0};
document.addEventListener('visibilitychange',()=>{perf.wait=Math.max(perf.wait,3);perf.t=perf.n=perf.slow=0});
function autoQuality(dt){if(!autoQ||quality==='low'||document.hidden||dt>1)return;if(perf.wait>0){perf.wait-=dt;return}
 perf.t+=dt;perf.n++;if(perf.t<1)return;perf.slow=perf.n/perf.t<29?perf.slow+1:0;perf.t=perf.n=0;
 if(perf.slow>=4){perf.slow=0;perf.wait=5;setQuality(quality==='high'?'mid':'low');if(pipe&&pipe.dispose)pipe.dispose();buildPipe();applyAll()}}

export {autoQuality};
