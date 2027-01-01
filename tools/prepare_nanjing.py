"""Optional maintainer tool. Convert public CMAB shapefile and Sentinel-2 TCI into separate Nanjing layers.
Requires numpy, pyshp, shapely, pyproj and rasterio. No network. See DATA.md.
"""
import gzip,math,json,sys
from pathlib import Path
import numpy as np
import shapefile
import shapely as sh
from pyproj import Transformer
import rasterio
from rasterio.windows import from_bounds

BASE=Path(__file__).resolve().parents[1]/'assets'
LON,LAT=118.77778,32.06167
SX,SZ=111320*math.cos(math.radians(LAT)),111195
N=2048
STEP=14
# Anchor at the centre of the built-up area. z increases south.
X0,Z0=-N*STEP/2,2000-N*STEP/2

def footprint(src):
    src=shapefile.Reader(str(src))
    use={'Office':'office','Residence':'residential','Industry':'industrial','Business':'commercial','Public service':'public','Other':''}
    trans=Transformer.from_crs(3857,4326,always_xy=True)
    def project(x,y):
        lon,lat=trans.transform(x,y)
        return (lon-LON)*SX,(LAT-lat)*SZ
    count=0
    with gzip.GzipFile(filename=str(BASE/'nanjing.cmab.gz'),mode='wb',mtime=0,compresslevel=6) as out:
        for record in src.iterShapeRecords(fields=['Height','Function']):
            h,kind=record.record
            if not h or not 2<h<500:continue
            shape=record.shape
            ax,ay,bx,by=shape.bbox
            xx,zz=project((ax+bx)*.5,(ay+by)*.5)
            if not X0<xx<X0+STEP*N or not Z0<zz<Z0+STEP*N:continue
            geom=sh.transform(sh.geometry.shape(shape.__geo_interface__),project,interleaved=False)
            if not geom.is_valid:geom=sh.make_valid(geom)
            for n,poly in enumerate(sh.get_parts(geom)):
                if poly.geom_type!='Polygon' or poly.area<45 or poly.area>55000:continue
                poly=sh.set_precision(poly.simplify(1.4),.5)
                if poly.geom_type!='Polygon' or poly.is_empty:continue
                rings=[[[int(x*2),int(z*2)] for x,z in list(r.coords)[:-1]] for r in [poly.exterior,*poly.interiors]]
                row=[int(xx),int(zz),shape.oid*1000+n,round(h,1),use.get(kind,''),rings]
                out.write((json.dumps(row,separators=(',',':'))+'\n').encode())
                count+=1
    print('CMAB',count,flush=True)

def cover(path):
    # Aggregate a georeferenced optical signal into 8-bit cells. High 4 bits
    # vegetation proxy, low 4 bits surface brightness. Never claims individual trees.
    with rasterio.open(path) as src:
        trans=Transformer.from_crs(4326,src.crs,always_xy=True)
        ll=np.arange(N)+.5
        xlon=LON+(X0+ll*STEP)/SX
        zlat=LAT-(Z0+ll*STEP)/SZ
        a,b=trans.transform(LON,LAT-2000/SZ)
        w=from_bounds(a-15900,b-15150,a+15900,b+15150,src.transform).round_offsets().round_lengths()
        # Read only a window over Nanjing.
        arr=src.read(window=w)
        inv=~src.window_transform(w)
        out=np.zeros((N,N),np.uint8)
        for i in range(0,N,64):
            xc,yc=trans.transform(*np.meshgrid(xlon,zlat[i:i+64]))
            u,v=inv*(xc,yc)
            u=u.astype('i');v=v.astype('i')
            assert u.min()>=0 and v.min()>=0 and u.max()<arr.shape[2]-1 and v.max()<arr.shape[1]-1
            r,g,b=(arr[:,v,u].astype('f')*.65+arr[:,v+1,u]*.2+arr[:,v,u+1]*.15)
            green=np.clip((2*g-r-b-2)/42,0,1)
            lum=np.clip((r*.3+g*.57+b*.13-25)/120,0,1)
            out[i:i+64]=(np.rint(15*green)*16+np.rint(15*lum)).astype('B')
        print('Surface',np.percentile(out,[1,10,50,90]),(out==0).mean(),flush=True)
        with gzip.GzipFile(filename=str(BASE/'nanjing.land.gz'),mode='wb',mtime=0,compresslevel=7) as out_file:
            out_file.write(out.tobytes())

if __name__=='__main__':
    cover(sys.argv[2])
    footprint(sys.argv[1])

