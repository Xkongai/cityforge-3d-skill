"""CityForge 3D 2.0 · community module. Optional, bounded Nanjing data fusion."""
import base64
import gzip
import math
import json
from pathlib import Path
import shapely as sh
from shapely.geometry import Polygon,LineString
import numpy as np
import facts

ASSETS=Path(__file__).resolve().parents[1]/'assets'
LON,LAT=118.77778,32.06167
SX,SZ=111320*math.cos(math.radians(LAT)),111195
N,STEP=2048,14
X0,Z0=-N*STEP/2,2000-N*STEP/2
SOURCES="""Nanjing supplemental layers
CMAB: Zhang, Y., Zhao, H. & Long, Y. (2025). https://doi.org/10.1038/s41597-025-04730-5
https://doi.org/10.6084/m9.figshare.27992417.v7 • file 53778023 • processed_nanjing_20201231_all.
CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ • reprojected, simplified, filtered. c = CMAB model-estimated heights.
Contains modified Copernicus Sentinel data 2025. S2A_50SPA_20251009_1_L2A, TCI, 2025-10-09.
https://registry.opendata.aws/sentinel-2-l2a-cogs/ • Ground brightness and excess green sampled on 14 m cells.
Public architectural references, approximate geometry and materials:
https://www.jinyinghotels.com/Home/MeetIntro?HotelId=1
https://www.somchina.cn/projects/紫峰大厦/
https://newtown.nanjing.gov.cn/xcyx/pzxc/wtpt/201703/t20170317_2110458.html
"""
def polygon(rings):
    p=Polygon(rings[0],rings[1:])
    return p if p.is_valid else p.buffer(0)

def keep_shapes(areas,base,roads,water):
    # Spatial joins, never merge new geometry into an OSM building or copy its height.
    if not areas:return []
    arr=np.asarray(areas,dtype=object)
    keep=np.ones(len(areas),dtype=bool)
    if base:
        a,b=sh.STRtree(base).query(arr,predicate='dwithin',distance=.75)
        keep[a]=False
    for forbidden in (roads,water):
        if not forbidden:continue
        ids=np.flatnonzero(keep)
        if len(ids):keep[ids[sh.STRtree(forbidden).query(arr[ids],predicate='intersects')[0]]]=False
    # Overlap between records within CMAB itself. Prefer the first record in source order.
    ids=np.flatnonzero(keep)
    if len(ids):
        u,v=sh.STRtree(arr[ids]).query(arr[ids],predicate='intersects')
        mask=u<v
        u,v=ids[u[mask]],ids[v[mask]]
        if len(u):
            both=sh.area(sh.intersection(arr[u],arr[v]))
            for i,j in zip(u[both>.05],v[both>.05]):
                if keep[i]:keep[j]=False
    return np.flatnonzero(keep).tolist()

def enhance(data):
    if data.get('nj') or data.get('id')!=1799962 or data.get('country')!='CN':return
    lon,lat=data['origin']
    dx,dz=(LON-lon)*111320*math.cos(math.radians(lat)),(lat-LAT)*SZ
    sc=math.cos(math.radians(lat))/math.cos(math.radians(LAT))
    x0,z0,x1,z1=data['bbox']
    x,z=X0*sc+dx,Z0+dz
    i0=max(0,int((x0-x)/STEP/sc));i1=min(N,math.ceil((x1-x)/STEP/sc))
    j0=max(0,int((z0-z)/STEP));j1=min(N,math.ceil((z1-z)/STEP))
    if i1<=i0 or j1<=j0:return
    with gzip.open(ASSETS/'nanjing.land.gz') as f:
        a=np.frombuffer(f.read(N*N+1),dtype='u1').reshape(N,N)[j0:j1,i0:i1]
    light=data.get('quality')=='light'
    step=2 if light and data['scope']=='city' else 1
    a=a[::step,::step]
    ox=x+i0*STEP*sc;oz=z+j0*STEP
    data['nj']={'grid':[ox,oz,STEP*sc*step,STEP*step,a.shape[1],a.shape[0]],
                'cells':base64.b64encode(a.tobytes()).decode('ascii')}
    if data['scope']=='city':
        region=sh.union_all([polygon(r) for r in data['boundary']])
        sh.prepare(region)
    else:region=sh.box(x0,z0,x1,z1)
    areas=[];rows=[]
    with gzip.open(ASSETS/'nanjing.cmab.gz','rt',encoding='utf8') as f:
        for entry in f:
            # Coordinates of simplified vertices are stored as multiples of 0.5 m.
            xx,zz,rid,h,use,r= json.loads(entry)
            if not (x0<xx*sc+dx<x1 and z0<zz+dz<z1):continue
            rings=[[[round(dx+xx*.5*sc,1),round(dz+zz*.5,1)] for xx,zz in q] for q in r]
            p=Polygon(rings[0],rings[1:])
            if not p.is_valid or p.area<40 or not region.covers(p):continue
            c=p.centroid
            # Protect historic courtyards and the Olympic campus from incompatible vintages of roof data.
            if math.hypot(c.x-dx-585*sc,c.y-dz-4370)<235:continue
            if math.hypot((c.x-dx)/sc+5475,c.y-dz-5686)<435:continue
            rows.append([round(c.x,1),round(c.y,1),h,0,rings,'cmab'+str(rid),'','c','',use])
            areas.append(p)
    water=[polygon(r) for kind,_,r,*rest in data['areas'] if kind=='w']
    # Suppress unlabelled bank blocks only if the current mapped water covers their centres.
    # Do not discard named structures, bridge supports or the original source data.
    suspect={'w1527754759','w1527754756','w1527754757'}
    drop={b[5] for b in data['buildings'] if b[5] in suspect and not b[6] and not b[3]
          and any(sh.contains_xy(part,b[0],b[1]) for part in water)}
    s=data['stats']
    s['waterConflicts']=len(drop)
    if drop:
        for b in data['buildings']:
            if b[5] in drop:s[b[7]]=max(0,s.get(b[7],0)-1)
        data['buildings']=[b for b in data['buildings'] if b[5] not in drop]
        data['marks']=[k for k in data['marks'] if k not in drop]
        s['drawnBuildings']=len(data['buildings'])
    base=[polygon(b[4][:1] if b[8] in ('arches','stadium') else b[4]) for b in data['buildings']]
    roads=[LineString(line).buffer(max(1,w*.5),quad_segs=1) for k,w,line,*extra in data['roads'] if len(line)>1 and (k<5 or k==7)]
    if data.get('route') and len(data['route']['points'])>=2:
        roads.append(LineString(data['route']['points']).buffer(2))
    keep=keep_shapes(areas,base,roads,water)
    limit={'light':10000,'balanced':37000,'high':60000}.get(data.get('quality'),37000)
    if len(keep)>limit:
        def rank(j):
            x1,z1,h=rows[j][:3]
            # Preserve compact clusters in the core with a small preference for higher roofs.
            return math.hypot(x1-dx+1150,z1-dz-2250)-min(h,100)*13
        keep=sorted(keep,key=rank)[:limit]
    data['buildings'].extend(rows[j] for j in keep)
    s=data['stats'];s['osmShown']=s['drawnBuildings'];s['osmInput']=s['inputBuildings']
    s['cmabBudget']=limit;s['c']=len(keep);s['drawnBuildings']=len(data['buildings'])
    s['inputBuildings']+=len(keep)
    sample=facts.load(ASSETS/'xinjiekou.json')
    lost=facts.apply(data,sample)
    data['nj']['sampleMatched']=len(sample)-len(lost)
    print('Nanjing • CMAB',len(keep),'• ground grid',a.shape,'• Xinjiekou',len(sample)-len(lost),flush=True)
