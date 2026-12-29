"""Offline perspective alignment. Input: node scripts/photo-control-points.mjs
 | python scripts/fit-photo-alignment.py
Requires numpy and scipy. No runtime web dependency. Holdout points are not
used for fitting. Score = share of holdout landmarks within 2% image width.
This is agreement with the approximate scene, not GPS/EXIF accuracy.
"""
import json,sys
import numpy as np
from scipy.interpolate import RegularGridInterpolator
from scipy.optimize import least_squares

def fit_photo(c):
    a=c['initial'];points=np.array([p['world'] for p in c['controls']]);pixels=np.array([p['pixel'] for p in c['controls']]);fit=np.array([p['role']=='fit' for p in c['controls']]);check=~fit
    radius=int(c.get('gridRadius',12));n=2*radius+1;ter=RegularGridInterpolator((np.arange(-radius,radius+1),np.arange(-radius,radius+1)),np.array(c['heightGrid']).reshape(n,n))
    def project(v):
        dx,dz,yaw,pitch,fov=v;theta,phi=np.radians([yaw,pitch]);pos=np.array([a['x']+dx, float(ter([[dz,dx]])[0])+a['eye'],a['z']+dz])
        view=np.array([np.sin(theta)*np.cos(phi),np.sin(phi),-np.cos(theta)*np.cos(phi)])
        right=np.cross(view,[0,1,0]);right/=np.linalg.norm(right);up=np.cross(right,view)
        q=points-pos;d=q@view
        f=c['height']/(2*np.tan(np.radians(fov)/2))
        return np.column_stack([c['width']/2+f*(q@right)/np.maximum(d,.01),c['height']/2-f*(q@up)/np.maximum(d,.01)])
    initial=np.array([0.,0.,a['heading'],a['pitch'],a['fov']])
    # Weak regularization prevents implausible camera/zoom for nearly planar points.
    def err(v):
        r=(project(v)[fit]-pixels[fit]).flatten()
        reg=np.array([(v[0])/4,(v[1])/4,(v[2]-a['heading'])/8,(v[3]-a['pitch'])/8,(v[4]-a['fov'])/12])*4
        return np.r_[r,reg]
    fmin,fmax=(a['fov']-.02,a['fov']+.02) if a.get('fixedFov') else (32,68)
    shift=float(a.get('maxShift',11))
    bounds=([-shift,-shift,a['heading']-20,a['pitch']-14,fmin],[shift,shift,a['heading']+20,a['pitch']+14,fmax])
    opt=least_squares(err,initial,bounds=bounds,loss='soft_l1',f_scale=8)
    def scores(v):
        pr=project(v);e=np.linalg.norm(pr-pixels,axis=1);tol=c['width']*.02
        return {'fitRms':round(float(np.sqrt(np.mean(e[fit]**2))),1),'checkRms':round(float(np.sqrt(np.mean(e[check]**2))),1),'within':int(np.sum(e[check]<=tol)),'checks':int(np.sum(check)),'percent':int(np.floor(float(np.mean(e[check]<=tol)*100)+.5)), 'tolerance':round(tol,1),'points':[dict(label=p['label'],role=p['role'],pixel=p['pixel'],projected=[round(float(x),1) for x in point],error=round(float(error),1)) for p,point,error in zip(c['controls'],pr,e)]}
    dx,dz,yaw,pitch,fov=opt.x
    baseline=initial.copy();baseline[4]=a.get('baselineFov',a['fov'])
    return {'id':c['id'],'initial':scores(baseline),'fitted':scores(opt.x),'camera':[round(44.7607-(a['z']+dz)/111132,8),round(39.8728+(a['x']+dx)/79202,8)],'heading':round(float(yaw),2),'pitch':round(float(pitch),2),'fov':round(float(fov),2),'eye':a['eye'],'positionShift':round(float(np.hypot(dx,dz)),2),'solverSuccess':bool(opt.success)}

if __name__=='__main__':print(json.dumps([fit_photo(c) for c in json.load(sys.stdin)],ensure_ascii=False,indent=2))
