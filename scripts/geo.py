"""Read a regional OSM PBF twice: city boundary first, then features within it."""
import math
import json
import re
from collections import Counter
import osmium as osm
import shapely as sh
from shapely.geometry import shape, Point, Polygon, box
from shapely.affinity import affine_transform
from shapely.ops import substring
from sources import norm

def parts(g,kind):
    if g.is_empty: return
    if g.geom_type==kind: yield g
    elif hasattr(g,'geoms'):
        for p in g.geoms: yield from parts(p,kind)

class Frame:
    def __init__(self, place):
        self.lon,self.lat = place['lon'],place['lat']
        self.sx=111320*math.cos(math.radians(self.lat))
        self.sz=-111195
        if self.sx<9500: raise ValueError('Polar locations need a suitable regional projection.')
        self.matrix=[self.sx,0,0,self.sz,-self.sx*self.lon,-self.sz*self.lat]
    def project(self, g):
        return affine_transform(g,self.matrix)

def boundary(place,pbf,custom):
    point=Point(place['lon'],place['lat'])
    if custom:
        raw=json.loads(custom.read_text(encoding='utf-8-sig'))
        g=shape(raw.get('geometry',raw))
        if g.geom_type not in ('Polygon','MultiPolygon') or not g.is_valid or not g.covers(point):
            raise ValueError('Check boundary geometry, city, CRS and coordinate order.')
        return g,'GeoJSON',None
    names={norm(x) for x in place['aliases'] if x.strip()}
    filt=lambda:osm.filter.TagFilter(('boundary','administrative'))
    proc=(osm.FileProcessor(pbf).with_locations('sparse_mem_array').with_areas(filt())
          .with_filter(osm.filter.EntityFilter(osm.osm.AREA)).with_filter(filt()))
    gf=osm.geom.GeoJSONFactory()
    options=[]
    for a in proc:
        actual=[a.tags.get(k,'') for k in ('name','name:en','name:zh','short_name','int_name')]
        if not any(norm(n) in names for n in actual if n): continue
        try: g=sh.from_geojson(gf.create_multipolygon(a))
        except (RuntimeError,sh.errors.GEOSException): continue
        if not g.is_valid: g=sh.make_valid(g)
        if not g.covers(point) or g.area<=0: continue
        level=a.tags.get('admin_level','')
        if level in ('2','3') and place['cc'] not in ('MC','SG','VA','SM','AD','LI','MT'): continue
        if g.bounds[2]-g.bounds[0]>8 or g.bounds[3]-g.bounds[1]>7: continue
        # Prefer the smallest matching municipality containing the named city centre.
        ref=('w' if a.from_way() else 'r')+str(a.orig_id())
        options.append((g.area,ref,g,actual[0]))
    if options:
        _,ref,g,name=min(options,key=lambda x:x[0])
        return g,ref,name
    # A district window is explicitly labelled and never presented as a city boundary.
    scale=Frame(place)
    dx,dz=7000/scale.sx,7000/-scale.sz
    return box(point.x-dx,point.y-dz,point.x+dx,point.y+dz),'window',None

def measure(t):
    raw=t.strip().lower()
    match=re.fullmatch(r"(\d+(?:\.\d+)?)\s*(m|米|ft|feet|')?",raw)
    if not match: return 0
    return float(match[1])*(.3048 if match[2] in ('ft','feet',"'") else 1)

# Only keep recognised use tags. Unknown uses fall back to height in the viewer.
USES = frozenset(('house','detached','apartments','residential','terrace','office','commercial',
                  'retail','hotel','industrial','warehouse','factory','civic','public','hospital',
                  'school','college','university','kindergarten','library','museum'))

def building_use(tags):
    for key in ('building:use','building','building:part','amenity'):
        value=tags.get(key,'').strip().lower()
        if value in USES:return value
    return ''

def height(tags):
    v=measure(tags.get('height',''))
    if 1<=v<=1000:return round(v,1),'h'
    floors=measure(tags.get('building:levels',''))
    if 0<floors<=180:return round(floors*3.2,1),'l'
    h={'house':7,'detached':7,'garages':4,'garage':4,'school':13,'industrial':10,'apartments':19,
       'commercial':21,'office':28,'church':18,'hospital':19,'retail':10,'shed':3,'roof':4,'hotel':23}
    return h.get(tags.get('building'),11),'e'

def compact(coords):
    return [[round(x,1),round(z,1)] for x,z in coords]

def rings(g):
    return [compact(list(r.coords)[:-1]) for r in (g.exterior,*g.interiors)]

def alias(tags,lang):
    return (tags.get('name:'+lang) or tags.get('name') or tags.get('name:en') or '')[:80]

def landmark(tags,ref,h):
    name=tags.get('name','')
    if ref=='w1567789358' and name=='紫峰大厦': return 'spire'
    if ref=='r21641063' and '南京奥林匹克' in name: return 'arches'
    if ref=='w206076447' and name=='北寺塔':return 'pagoda9'
    if tags.get('building')=='stadium': return 'stadium'
    if tags.get('building')=='pagoda': return 'pagoda'
    if tags.get('historic')=='city_gate':return 'gate'
    if tags.get('building') in ('cathedral','church') and name:return 'church'
    if name and h>=90:return 'tower'
    return ''

def load(place,pbf,custom,lang):
    if 'bounds' in place:
        raw,ref,local=box(*place['bounds']),'district',place['area']
    else:
        raw,ref,local=boundary(place,pbf,custom)
    frame=Frame(place)
    if raw.bounds[2]-raw.bounds[0]>9: raise ValueError('Use a local boundary without antimeridian crossings.')
    clip=frame.project(raw)
    sh.prepare(clip)
    west,south,east,north=raw.bounds
    width=clip.bounds[2]-clip.bounds[0]
    span=max(width,clip.bounds[3]-clip.bounds[1])
    print('Boundary',ref,round(clip.area/1e6,1),'km² (approx.)',flush=True)
    gf=osm.geom.GeoJSONFactory()
    area_filter=osm.filter.KeyFilter('building','building:part','natural','water','landuse','leisure','waterway')
    proc=(osm.FileProcessor(pbf).with_locations('sparse_mem_array').with_areas(area_filter)
          .with_filter(osm.filter.EntityFilter(osm.osm.AREA | osm.osm.WAY))
          .with_filter(osm.filter.KeyFilter('highway','waterway','building','building:part','natural','water','landuse','leisure')))
    roadClass={'motorway':0,'trunk':0,'primary':1,'secondary':2,'tertiary':3,'residential':4,
               'unclassified':4,'living_street':4,'pedestrian':5,'footway':5,'path':5,'service':6}
    routes=[]; streets=[]; buildings=[]; marks=[]; areas=[]; counts=Counter()
    for a in proc:
        t=a.tags
        line=a.is_way()
        if line:
            way=t.get('highway','')
            typ=roadClass.get(way)
            if typ is None and t.get('waterway') in ('river','canal'):typ=7
            if typ is None or len(a.nodes)<2 or t.get('tunnel')=='yes': continue
            first=a.nodes[0]
        else:
            building=t.get('building','no')!='no' or t.get('building:part','no')!='no'
            if building: typ='b'
            elif t.get('natural')=='water' or t.get('waterway')=='riverbank':typ='w'
            elif (t.get('natural') in ('wood','grassland','scrub') or t.get('leisure') in ('park','garden','golf_course')
                  or t.get('landuse') in ('forest','meadow','grass')):typ='g'
            elif t.get('landuse') in ('residential','industrial','commercial','retail'):typ='u'
            else:continue
            outer=next(iter(a.outer_rings()),None)
            if not outer:
                counts['empty_area']+=1
                continue
            first=outer[0]
        if not first.location.valid():
            counts['missing_location']+=1; continue
        margin=0.005 if typ=='b' else .14
        if not (west-margin<=first.lon<=east+margin and south-margin<=first.lat<=north+margin) and (typ=='b' or (line and len(a.nodes)<5)):
            continue
        try:
            geo=sh.from_geojson(gf.create_linestring(a) if line else gf.create_multipolygon(a))
            x1,y1,x2,y2=geo.bounds
            if x2<west or x1>east or y2<south or y1>north: continue
            if not geo.is_valid: geo=sh.make_valid(geo)
            g=frame.project(geo)
            if not clip.intersects(g):continue
            if not clip.contains(g):g=g.intersection(clip)
            if line:
                for part in parts(g,'LineString'):
                    length=part.length
                    if length<3:continue
                    dist=part.distance(Point(0,0))
                    counts['roads' if typ!=7 else 'rivers']+=1
                    if (typ>=4 and typ<=6 and dist>9000) or (typ==3 and dist>24000):continue
                    w=measure(t.get('width',''))
                    if w<1 or w>70:w=[26,20,14,11,7,3,5,27][typ]
                    bridge=int(t.get('bridge','no')!='no')
                    pts=compact(part.simplify(1.2 if dist<5000 else 8).coords)
                    streets.append([typ,w,pts,bridge])
                    if (typ in (4,5) and 95<length<2200 and dist<8500 and t.get('access') not in ('no','private')
                        and t.get('foot') not in ('no','private') and t.get('indoor')!='yes'):
                        routes.append((part,alias(t,lang),typ,a.id))
                continue
            for poly in parts(g,'Polygon'):
                size=poly.area
                if size<5: continue
                x,z=poly.centroid.coords[0]
                dist=math.hypot(x,z)
                if typ!='b':
                    threshold=1200 if dist<8000 else max(4500,min(40000,span*.15))
                    if size>=threshold:
                        areas.append([typ,round(size),rings(poly.simplify(2 if dist<8000 else max(5,span/4500)))])
                    continue
                if t.get('building') in ('construction','ruins','demolished'):continue
                rid=('w' if a.from_way() else 'r')+str(a.orig_id())
                h,source=height(t)
                base=measure(t.get('min_height','')) or 3.2*measure(t.get('building:min_level',''))
                if not 0<=base<h:base=0
                name=alias(t,lang)
                mark=landmark(t,rid,h)
                if mark=='spire':h,source=450,'p'
                if mark in ('stadium','arches') and size<9000:mark=''
                if mark=='gate' and size>30000:mark=''
                if mark=='pagoda' and source=='e': h=28
                if mark in ('stadium','arches') and source=='e':h=30
                if mark and not name: mark=''
                if h<=base:base=0
                item=[round(x,1),round(z,1),h,round(base,1),rings(poly.simplify(.75 if dist<5500 else 1.8)),
                      rid,name,source,mark,building_use(t)]
                buildings.append(item)
                if mark:marks.append(item)
        except (ValueError,RuntimeError,sh.errors.GEOSException,osm.InvalidLocationError):
            counts['skipped_geometry']+=1
    print('Raw',len(buildings),'building parts',len(streets),'line parts',len(routes),'route candidates',flush=True)
    if not buildings or not any(s[0]!=7 for s in streets): raise ValueError('No usable building/road data. Inspect the selected extract and boundary.')
    return assemble(dict(buildings=buildings,marks=marks,streets=streets,areas=areas,routes=routes,
                         counts=counts,clip=clip,span=span,ref=ref,local=local))

def assemble(d):
    buildings,marks,streets,areas,routes,counts,clip,span,ref=(d[k] for k in
        ('buildings','marks','streets','areas','routes','counts','clip','span','ref'))
    rank={'spire':0,'arches':1,'pagoda9':0,'gate':3,'stadium':4,'pagoda':4,'church':5,'tower':6}
    highlights=[]
    for b in sorted(marks,key=lambda b:(rank[b[8]],math.hypot(b[0],b[1])/120-b[2])):
        if len(highlights)>=12: break
        if math.hypot(*b[:2])>30000:continue
        if sum(a[8]==b[8] for a in highlights)>= (4 if b[8]=='tower' else 2):continue
        if any(b[6]==a[6] or math.dist(b[:2],a[:2])<150 for a in highlights):continue
        highlights.append(b)
    if not highlights:
        named=[b for b in buildings if b[6]]
        highlights=sorted(named,key=lambda b:math.hypot(*b[:2])-b[2]*25)[:5]
    if ref=='district':
        # Prioritize the requested place over unrelated high-rises at the perimeter.
        near_named=[b for b in buildings if b[6] and math.hypot(*b[:2])<325 and
                    (b[6]==d['local'] or b[5]=='w371535526' and d['local'].startswith('夫子庙'))]
        if near_named:
            target=min(near_named,key=lambda b:math.hypot(*b[:2]))
            highlights=([target]+[b for b in highlights if b[5]!=target[5]])[:12]
    selected={b[5] for b in highlights}
    for b in buildings:
        if b[5] not in selected:b[8]=''
    # Avoid drawing underlying OSM parts through the simplified landmark.
    silhouettes=[(b[5],Polygon(b[4][0]).buffer(2)) for b in highlights if b[8] in ('spire','arches','pagoda9')]
    total=len(buildings)
    if silhouettes:
        hidden=set()
        coords=sh.points([b[:2] for b in buildings])
        for key,area in silhouettes:
            hidden.update(i for i in sh.contains(area,coords).nonzero()[0] if buildings[i][5]!=key)
        buildings=[b for i,b in enumerate(buildings) if i not in hidden]
        counts['suppressedParts']=len(hidden)
    # Pick a dense centre, without inventing missing buildings.
    tiles=Counter()
    for x,z,h,*_ in buildings:
        if math.hypot(x,z)<6000:
            tiles[(round(x/650),round(z/650))]+=1+min(h/32,10)**2
    center=[q*650 for q in max(tiles,key=tiles.get)] if tiles else buildings[0][:2]
    if ref=='district':center=[0,0]
    near=[b for b in buildings if math.dist(b[:2],center)<6300 and b[3]<2]
    obstacles=[Polygon(b[4][0],b[4][1:]) for b in near]
    tree=sh.STRtree(obstacles)
    best=None
    for line,name,kind,wid in routes:
        mid=line.interpolate(.5,normalized=True)
        dist=math.dist(mid.coords[0],center)
        if dist>5000 or not line.is_simple:continue
        if line.length>620:line=substring(line,line.length/2-280,line.length/2+280)
        if len(tree.query(line,predicate='intersects')): continue
        around=tree.query(mid.buffer(210),predicate='intersects')
        if not len(around): continue
        score=sum(min(6,near[i][2]/22) for i in around)+min(380,line.length)/9-dist/44+12*(kind==5)+14*bool(name)
        if not best or score>best[0]:best=(score,line,name,wid)
    route=None
    if best:
        _,line,name,wid=best
        route=dict(points=compact(line.coords),length=round(line.length),name=name,id='w'+str(wid))
        if ref!='district':center=compact([line.interpolate(.5,normalized=True).coords[0]])[0]
    def close(pt,r):
        return math.dist(pt,center)<r or any(math.dist(pt,b[:2])<r*.50 for b in highlights[:5])
    # Retain high-signal and close-up footprints. Sample the rest across the full city.
    def priority(b):
        return (b[5] in selected,close(b[:2],1600),b[2]>=65,math.dist(b[:2],center)<4000,
                int(b[5][1:])*2654435761%4294967296)
    buildings.sort(key=priority,reverse=True)
    kept=buildings[:30000]
    streets=[s for s in streets if s[0] in (0,1,2,3,7) or close(s[2][0],2900) or (route and s[2][0]==route['points'][0])]
    areas.sort(key=lambda e:e[1],reverse=True)
    counts.update({'inputBuildings':total,'drawnBuildings':len(kept),'drawnLines':len(streets),'drawnAreas':min(5500,len(areas))})
    counts.update(Counter(b[7] for b in kept))
    return dict(boundary=[rings(p.simplify(max(1,span/3700))) for p in parts(clip,'Polygon')],
                source=ref, label=d['local'],bbox=clip.bounds,areas=areas[:5500],buildings=kept,
                roads=streets,route=route,center=center,marks=[x[5] for x in highlights],stats=counts)
