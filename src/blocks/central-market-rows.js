// Центральный рынок, торговые ряды к северу от навесов: между павильонами асфальт, как на кадрах
// osadvol 3547948/52 (Wikimapia, 10.09.2013, CC BY-SA 3.0). Границы площадки оценочные, по контурам павильонов OSM.
import {THREE} from '../core/loader.js';
import {scene} from '../core/scene.js';
import {drapedPoly,geoFrom,mkB} from '../core/draping.js';
import {asfGrain} from '../roads/asphalt.js';
import {roadMat} from '../roads/streets.js';
import {foot} from '../buildings/common.js';
{
 const yard=[[-172,-489],[-104,-489],[-104,-541],[-172,-541]];
 const B=mkB();drapedPoly(yard,.083,4,5,B);
 const me=new THREE.Mesh(geoFrom(B.p,B.u),roadMat('#86847f',asfGrain,1,.95,.6));me.receiveShadow=true;scene.add(me);
 foot.push(yard);
}
