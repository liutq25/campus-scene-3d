"""Fit a physical perspective camera to measured architecture points, never warp a render.

Requires a capture projection beside the input config. Error is point registration,
not photo similarity, and still requires a visible, physically plausible camera.
"""
import json, sys
from pathlib import Path
import cv2
import numpy as np
from scipy.optimize import least_squares

path = Path(sys.argv[1])
cfg = json.loads(path.read_text(encoding='utf8'))
capture = json.loads(path.with_name(cfg.get('output', path.stem)+'-projection.json').read_text(encoding='utf8'))
world = np.array([a['world'] for a in capture['anchors']], dtype=np.float64)
pixels = np.array([a['photo'] for a in capture['anchors']], dtype=np.float64)
width, height = cfg['width'], cfg['height']

def project(p):
    eye, yaw, pitch, roll, fov, cx, cy = p[:3], *p[3:]
    forward = np.array([np.cos(pitch)*np.cos(yaw), np.sin(pitch), np.cos(pitch)*np.sin(yaw)])
    right = np.cross(forward, [0, 1, 0]); right /= np.linalg.norm(right)
    up = np.cross(right, forward)
    rr, uu = right*np.cos(roll)+up*np.sin(roll), -right*np.sin(roll)+up*np.cos(roll)
    q = world-eye; depth = q@forward; focal = height/(2*np.tan(np.radians(fov)/2))
    return np.stack([cx+focal*(q@rr)/depth, cy-focal*(q@uu)/depth], 1), forward, depth

def residual(p):
    result, _, depth = project(p)
    return np.r_[(result-pixels).ravel(), np.minimum(depth-1, 0)*100]

starts=[]
for focal in [height*.6, height, height*2, height*4, height*8]:
    intrinsics=np.array([[focal,0,width/2],[0,focal,height/2],[0,0,1]], dtype=np.float64)
    ok, rv, tv = cv2.solvePnP(world, pixels, intrinsics, None, flags=cv2.SOLVEPNP_SQPNP)
    if not ok: continue
    rotation=cv2.Rodrigues(rv)[0]; eye=(-rotation.T@tv).ravel()
    forward=rotation.T@np.array([0,0,1]); right=rotation.T@np.array([1,0,0])
    base=np.cross(forward,[0,1,0]); base/=np.linalg.norm(base); up=np.cross(base,forward)
    starts.append([*eye,np.arctan2(forward[2],forward[0]),np.arcsin(forward[1]),np.arctan2(right@up,right@base),np.degrees(2*np.arctan(height/2/focal)),width/2,height/2])
best=None
for start in starts:
    if start[1]<1.25: continue
    fit=least_squares(residual,start,bounds=([-10000,1.25,-10000,-10,-1.5707,-3.1416,2,-width/2,-height/2],[10000,10000,10000,10,1.5707,3.1416,120,width*1.5,height*1.5]),max_nfev=1800,x_scale='jac')
    score=np.linalg.norm(residual(fit.x))
    if best is None or score<best[0]: best=(score,fit.x)
if best is None: raise RuntimeError('No physically plausible initial camera')
p=best[1]; fitted,forward,_=project(p); error=np.linalg.norm(fitted-pixels,axis=1)
cfg.update(eye=p[:3].tolist(),target=(p[:3]+forward*30).tolist(),cameraSpace=False,roll=float(p[5]),fov=float(p[6]),cx=float(p[7]),cy=float(p[8]))
cfg['alignment']={'meanError':float(error.mean()),'maxError':float(error.max()),'errors':error.tolist(),'note':'建筑人工选点的投影偏差，不能当成整图像素一致率。'}
path.write_text(json.dumps(cfg,ensure_ascii=False,indent=2),encoding='utf8')
print(json.dumps(cfg['alignment'],ensure_ascii=False))
