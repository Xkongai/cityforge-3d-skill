# Modified for CityForge 3D 1.4.0.
"""Read a regional OSM PBF twice: city boundary first, then features within it."""
import math
import json
import re
from collections import Counter, defaultdict
import osmium as osm
import shapely as sh
from shapely.geometry import shape, Point, LineString, Polygon, box
from shapely.affinity import affine_transform
from shapely.ops import substring, linemerge
from sources import norm
import facts

BUDGET_TIERS = (30000, 45000, 70000)
DEFAULT_BUDGET = 45000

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

def _parse_int(t):
    raw=(t or '').strip()
    if not raw: return None
    match=re.fullmatch(r'[+-]?\d+',raw)
    return int(match[0]) if match else None

def _resolve_budget(budget):
    if budget is None:
        return DEFAULT_BUDGET
    if isinstance(budget,bool) or not isinstance(budget,(int,float)):
        raise ValueError('Building budget must be a positive integer.')
    val=int(budget)
    if val<1 or val!=budget:
        raise ValueError('Building budget must be a positive integer.')
    return val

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

def _compact_line(coords):
    out=[]
    for x,z in coords:
        pt=[round(float(x),1),round(float(z),1)]
        if not out or out[-1]!=pt:
            out.append(pt)
    return out

def rings(g):
    return [compact(list(r.coords)[:-1]) for r in (g.exterior,*g.interiors)]

def alias(tags,lang):
    return (tags.get('name:'+lang) or tags.get('name') or tags.get('name:en') or '')[:80]

def _alias_bridge(tags,lang):
    return (tags.get('bridge:name:'+lang) or tags.get('bridge:name')
            or tags.get('name:'+lang) or tags.get('name') or tags.get('name:en') or '')[:80]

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

# --- Height estimation helpers (bounded, robust, preserving 'e' tag) ---

_ANCILLARY_TYPES=frozenset((
    'shed','garage','garages','roof','carport','hut','kiosk','greenhouse','barn',
    'cabin','toilets','boathouse','outbuilding','sty','cowshed','chicken_coop','stable'
))
_LOW_RES_TYPES=frozenset((
    'house','detached','semidetached_house','bungalow','villa','terrace','farm','farm_auxiliary','static_caravan'
))
_RES_TYPES=frozenset(('apartments','residential','dormitory'))
_OFFICE_HOTEL_TYPES=frozenset(('office','hotel'))
_COMMERCIAL_TYPES=frozenset(('commercial',))
_RETAIL_TYPES=frozenset(('retail','supermarket','mall'))
_CIVIC_EDU_TYPES=frozenset((
    'school','college','university','kindergarten','hospital','civic','public','government',
    'library','museum','theatre','cinema','community_centre','train_station','transportation',
    'sports_centre','stadium','fire_station','police'
))
_INDUSTRIAL_TYPES=frozenset(('industrial','warehouse','factory','hangar','manufacture','service','storage_tank'))
_RELIGIOUS_HISTORIC_TYPES=frozenset((
    'church','cathedral','temple','mosque','shrine','chapel','pagoda','castle','palace','monastery','pavilion'
))

# Class bounds: (stage_a_min, stage_a_max, stage_b_min, stage_b_max, default_base)
_CLASS_SPEC={
    'ancillary':          (3.0,  6.0,  3.0,  5.5,  4.0),
    'low_res':            (5.5, 14.0,  5.5, 10.5,  7.0),
    'res':                (9.0, 66.0,  9.0, 28.0, 16.5),
    'office_hotel':       (12.0, 96.0, 12.0, 38.0, 24.0),
    'commercial':         (8.5, 72.0,  8.5, 30.0, 19.0),
    'retail':             (6.0, 34.0,  6.5, 18.0, 10.0),
    'civic_edu':          (7.0, 38.0,  7.5, 22.0, 14.5),
    'industrial':         (6.0, 22.0,  6.5, 14.0, 10.0),
    'religious_historic': (7.0, 28.0,  8.0, 20.0, 14.0),
    'generic':            (3.5, 60.0,  3.5, 22.0, 10.5),
}

_SUBTYPE_BASE={
    'shed':3.0,'kiosk':3.5,'hut':3.5,'toilets':3.5,'garage':4.0,'garages':4.0,'roof':4.0,'carport':4.0,
    'house':7.0,'detached':7.0,'bungalow':5.5,'terrace':8.0,'villa':8.0,
    'apartments':18.0,'residential':14.0,'dormitory':16.0,
    'office':25.0,'hotel':22.0,'commercial':19.0,'retail':10.0,'supermarket':9.0,'mall':15.0,
    'kindergarten':8.5,'school':13.0,'college':16.0,'university':17.0,'hospital':18.5,
    'civic':15.0,'public':14.5,'library':15.0,'museum':14.0,'train_station':16.0,'stadium':22.0,
    'industrial':10.0,'warehouse':9.5,'factory':10.5,'hangar':11.0,
    'church':16.0,'cathedral':20.0,'temple':12.0,'pavilion':8.5,'palace':15.0,
}

_GENERIC_DONOR_CLASSES=frozenset(('generic','res','commercial','retail','civic_edu','industrial','low_res','office_hotel'))

def _building_class(raw_btype,use):
    for val in (use,raw_btype):
        if not val or val=='yes': continue
        if val in _ANCILLARY_TYPES: return 'ancillary'
        if val in _LOW_RES_TYPES: return 'low_res'
        if val in _RES_TYPES: return 'res'
        if val in _OFFICE_HOTEL_TYPES: return 'office_hotel'
        if val in _COMMERCIAL_TYPES: return 'commercial'
        if val in _RETAIL_TYPES: return 'retail'
        if val in _CIVIC_EDU_TYPES: return 'civic_edu'
        if val in _INDUSTRIAL_TYPES: return 'industrial'
        if val in _RELIGIOUS_HISTORIC_TYPES: return 'religious_historic'
    return 'generic'

def _area_bounds(area,cls,stage_a):
    if cls=='ancillary': return (3.0,5.5)
    if cls=='low_res':
        return (5.0,8.5) if area<70 else (5.5,14.0 if stage_a else 10.5)
    if cls=='industrial':
        return (4.5,10.0) if area<120 else (6.0,22.0 if stage_a else 14.0)
    if area<60:
        return (3.5,7.5 if stage_a else 6.5)
    if area<150:
        return (5.0,15.0 if stage_a else 11.5)
    if area<350:
        return (6.5,32.0 if stage_a else 18.0)
    if area<1200:
        return (7.5,66.0 if stage_a else 30.0)
    if area<4000:
        return (8.5,96.0 if stage_a else 38.0)
    # Huge untagged footprints (>4000 m²) are typically malls, factories, stations or podiums, not supertalls.
    return (9.0,44.0 if stage_a else 24.0)

def _weighted_median(pairs):
    pairs.sort(key=lambda item:item[0])
    half=sum(w for _,w in pairs)*0.5
    acc=0.0
    for val,w in pairs:
        acc+=w
        if acc>=half:
            return val
    return pairs[-1][0]

def _poly_rings(geom,tol):
    if geom is None or geom.is_empty: return []
    try:
        simp=geom.simplify(tol)
    except (ValueError,sh.errors.GEOSException):
        simp=geom
    out=[]
    for p in parts(simp,'Polygon'):
        if p.area>0 and len(p.exterior.coords)>=4:
            r=rings(p)
            if r and len(r[0])>=3:
                out.append(r)
    return out

def _to_poly(ring_list):
    if not ring_list or len(ring_list[0])<3: return None
    try:
        p=Polygon(ring_list[0],[r for r in ring_list[1:] if len(r)>=3])
        if not p.is_valid: p=sh.make_valid(p)
        return p if (not p.is_empty and p.area>0) else None
    except (ValueError,sh.errors.GEOSException):
        return None

def _estimate_heights(buildings,bmeta,landuse_zones,counts):
    if not buildings: return
    n=len(buildings)
    lu_for_building=['']*n
    if landuse_zones:
        # Sort largest first so smaller, more specific landuse polygons overwrite enclosing ones.
        ordered_lu=sorted(landuse_zones,key=lambda item:item[0].area,reverse=True)
        lu_polys=[p for p,_ in ordered_lu]
        lu_kinds=[k for _,k in ordered_lu]
        lu_tree=sh.STRtree(lu_polys)
        pts=sh.points([[b[0],b[1]] for b in buildings])
        pairs=lu_tree.query(pts,predicate='intersects')
        if getattr(pairs,'ndim',0)==2 and pairs.shape[1]>0:
            for bi,li in zip(pairs[0].tolist(),pairs[1].tolist()):
                lu_for_building[bi]=lu_kinds[li]

    donor_by_cls=defaultdict(list)
    donor_all=defaultdict(list)
    zone_grid=defaultdict(list)
    for b,m in zip(buildings,bmeta):
        src=b[7]
        if src not in ('h','l') or b[3]>=3.0 or b[2]<3.0:
            continue
        cls=m['cls']
        if cls=='ancillary':
            continue
        x,z,h=b[0],b[1],b[2]
        zx,zz=int(x//500.0),int(z//500.0)
        zone_grid[(zx,zz)].append(h)
        gx,gz=int(x//200.0),int(z//200.0)
        rec=(x,z,h,m['log_area'],cls,src)
        cls_bucket=donor_by_cls[(gx,gz,cls)]
        if len(cls_bucket)<24:
            cls_bucket.append(rec)
        all_bucket=donor_all[(gx,gz)]
        if len(all_bucket)<48:
            all_bucket.append(rec)

    active_cells=set()
    for gx,gz in donor_all:
        for ox in (-1,0,1):
            for oz in (-1,0,1):
                active_cells.add((gx+ox,gz+oz))

    zone_scale_cache={}
    def zone_scale_at(x,z):
        zx,zz=int(x//500.0),int(z//500.0)
        key=(zx,zz)
        cached=zone_scale_cache.get(key)
        if cached is not None: return cached
        vals=[]
        for ox in (-1,0,1):
            for oz in (-1,0,1):
                bucket=zone_grid.get((zx+ox,zz+oz))
                if bucket: vals.extend(bucket)
        if len(vals)>=5:
            vals.sort()
            z_med=vals[len(vals)//2]
            if z_med<=9.0: scale=0.78
            elif z_med<16.0: scale=0.78+0.22*(z_med-9.0)/7.0
            elif z_med<=36.0: scale=1.0+0.24*(z_med-16.0)/20.0
            else: scale=1.24
        else:
            d0=math.hypot((zx+0.5)*500.0,(zz+0.5)*500.0)
            if d0<3500.0: scale=1.04
            elif d0<9000.0: scale=0.95
            elif d0<18000.0: scale=0.85
            else: scale=0.78
        zone_scale_cache[key]=scale
        return scale

    est_neighbor=0
    est_fallback=0
    for i,(b,m) in enumerate(zip(buildings,bmeta)):
        if b[7]!='e':
            continue
        # Preserve landmark schematic defaults for untagged pagodas / stadiums / arches.
        if b[8] in ('pagoda','stadium','arches'):
            continue
        x,z=b[0],b[1]
        area=m['area']
        log_area=m['log_area']
        cls=m['cls']
        raw_btype=m['raw_btype']
        lu_zone=lu_for_building[i]
        a_lo,a_hi,b_lo,b_hi,cls_base=_CLASS_SPEC[cls]

        # Stage B bounded schematic prior (used directly when evidence is insufficient and as shrinkage anchor).
        z_scale=zone_scale_at(x,z)
        base=_SUBTYPE_BASE.get(raw_btype,_SUBTYPE_BASE.get(b[9],cls_base))
        eff_cls=cls
        if cls=='generic' and lu_zone:
            if lu_zone=='industrial':
                eff_cls='industrial'
                base=9.5
                a_lo,a_hi,b_lo,b_hi,_=_CLASS_SPEC['industrial']
            elif lu_zone=='commercial':
                base=12.5
                b_hi=24.0
            elif lu_zone=='retail':
                base=9.5
                b_hi=16.0
            elif lu_zone=='residential':
                base=11.5
                b_hi=22.0

        if eff_cls=='ancillary':
            h_prior=max(b_lo,min(b_hi,base))
        elif eff_cls=='low_res':
            h_prior=5.5 if area<60 else (base if area<180 else min(b_hi,base*1.2))
            h_prior=max(b_lo,min(b_hi,h_prior))
        else:
            if area<60: area_f=0.55
            elif area<150: area_f=0.78
            elif area<450: area_f=1.00
            elif area<1400: area_f=1.18
            elif area<4000: area_f=1.00 if eff_cls in ('industrial','retail') else 1.08
            else: area_f=0.92
            h_prior=base*z_scale*area_f
            if raw_btype=='kindergarten' or b[9]=='kindergarten':
                b_hi=min(b_hi,11.0)
                a_hi=min(a_hi,14.0)
            ab_lo,ab_hi=_area_bounds(area,eff_cls,stage_a=False)
            lo_b=max(b_lo,ab_lo)
            hi_b=min(b_hi,ab_hi)
            if lo_b>hi_b: lo_b=hi_b
            h_prior=max(lo_b,min(hi_b,h_prior))

        # Stage A robust neighbor estimation from labeled same-class, similar-footprint nearby buildings.
        used_neighbor=False
        h_final=h_prior
        if eff_cls!='ancillary':
            gx,gz=int(x//200.0),int(z//200.0)
            if (gx,gz) in active_cells:
                matches=[]
                if eff_cls!='generic':
                    r_lim=350.0
                    r2_lim=r_lim*r_lim
                    log_lim=0.80
                    for ox in (-1,0,1):
                        for oz in (-1,0,1):
                            bucket=donor_by_cls.get((gx+ox,gz+oz,eff_cls))
                            if not bucket: continue
                            for dx_x,dx_z,dh,dlog,_,dsrc in bucket:
                                dlog_diff=abs(log_area-dlog)
                                if dlog_diff>log_lim: continue
                                d2=(x-dx_x)*(x-dx_x)+(z-dx_z)*(z-dx_z)
                                if d2>r2_lim: continue
                                w=(1.0/(1.0+d2/19600.0))*math.exp(-1.5*dlog_diff)*(1.2 if dsrc=='h' else 1.0)
                                matches.append((dh,w))
                else:
                    # Generic building=yes: try same-class generic donors first, else tightly matched nearby urban donors.
                    r2_gen=280.0*280.0
                    log_gen=0.65
                    for ox in (-1,0,1):
                        for oz in (-1,0,1):
                            bucket=donor_by_cls.get((gx+ox,gz+oz,'generic'))
                            if not bucket: continue
                            for dx_x,dx_z,dh,dlog,_,dsrc in bucket:
                                dlog_diff=abs(log_area-dlog)
                                if dlog_diff>log_gen: continue
                                d2=(x-dx_x)*(x-dx_x)+(z-dx_z)*(z-dx_z)
                                if d2>r2_gen: continue
                                w=(1.0/(1.0+d2/16900.0))*math.exp(-1.6*dlog_diff)*(1.2 if dsrc=='h' else 1.0)
                                matches.append((dh,w))
                    if len(matches)<3:
                        matches.clear()
                        r2_cross=260.0*260.0
                        log_cross=0.58
                        for ox in (-1,0,1):
                            for oz in (-1,0,1):
                                bucket=donor_all.get((gx+ox,gz+oz))
                                if not bucket: continue
                                for dx_x,dx_z,dh,dlog,dcls,dsrc in bucket:
                                    if dcls not in _GENERIC_DONOR_CLASSES: continue
                                    if dcls=='office_hotel' and dh>65.0 and lu_zone!='commercial': continue
                                    dlog_diff=abs(log_area-dlog)
                                    if dlog_diff>log_cross: continue
                                    d2=(x-dx_x)*(x-dx_x)+(z-dx_z)*(z-dx_z)
                                    if d2>r2_cross: continue
                                    cls_w=1.0 if dcls=='generic' else 0.8
                                    w=(1.0/(1.0+d2/14400.0))*math.exp(-1.8*dlog_diff)*cls_w*(1.2 if dsrc=='h' else 1.0)
                                    matches.append((dh,w))

                k=len(matches)
                if k>=3:
                    raw_h=sorted(v for v,_ in matches)
                    q25=raw_h[k//4]
                    q75=raw_h[(3*k)//4]
                    q85=raw_h[min(k-1,int(0.85*(k-1)))]
                    spread=q75/max(q25,1.0)
                    if not (spread>2.6 and k<6):
                        h_med=_weighted_median(matches)
                        shrink_k=1.2 if spread<=1.45 else (2.5 if spread<=2.2 else 4.0)
                        alpha=k/(k+shrink_k)
                        h_blend=alpha*h_med+(1.0-alpha)*h_prior
                        # Never overshoot above observed neighbor 85th percentile (unless prior itself is higher).
                        h_blend=max(min(h_prior,raw_h[0]),min(max(h_prior,q85),h_blend))
                        aa_lo,aa_hi=_area_bounds(area,eff_cls,stage_a=True)
                        lo_a=max(a_lo,aa_lo)
                        hi_a=min(a_hi,aa_hi)
                        if lo_a>hi_a: lo_a=hi_a
                        h_final=round(max(lo_a,min(hi_a,h_blend)),1)
                        used_neighbor=True

        if used_neighbor:
            est_neighbor+=1
        else:
            h_final=round(h_prior*2.0)/2.0
            est_fallback+=1

        b[2]=h_final
        base_raw=m.get('base_raw',0.0)
        b[3]=round(base_raw,1) if 0.0<base_raw<h_final else 0

    counts['estimatedNeighbor']=est_neighbor
    counts['estimatedFallback']=est_fallback

# --- Context recognition helpers (raw OSM tags only; walls / bridges / towers / heritage) ---

_WALL_HISTORIC=frozenset(('citywalls','fortification','rampart'))
_GATE_HISTORIC=frozenset(('city_gate',))
_GATE_BUILDINGS=frozenset(('gatehouse','fortification'))
_BRIDGE_STRUCTURES=frozenset((
    'cable_stayed','suspension','arch','truss','cantilever','tied_arch','extradosed',
    'box_girder','beam','viaduct','floating','movable','bascule','swing','lift','trestle','humpback','covered'
))
_ICONIC_BRIDGE_STRUCTURES=frozenset((
    'cable_stayed','suspension','arch','truss','cantilever','tied_arch','extradosed',
    'movable','bascule','swing','lift'
))
_HERITAGE_BUILDINGS=frozenset(('temple','shrine','palace','pavilion','cathedral','church','mosque','monastery'))
_HERITAGE_HISTORIC=frozenset((
    'temple','palace','monument','memorial','heritage','monastery','shrine','pavilion',
    'manor','archaeological_site','castle'
))
_TOWER_TYPES_ICONIC=frozenset(('observation','bell_tower','clock','pagoda','defensive','minaret','watchtower','landmark'))
_MODERN_NON_HERITAGE=frozenset(('commercial','retail','office','hotel','apartments','industrial','warehouse','factory'))

_BRIDGE_SUFFIX_RE=re.compile(
    r'(?:\s*(?:\([^)]*\)|（[^）]*）)|'
    r'(?:主桥|引桥|北引桥|南引桥|东引桥|西引桥|辅道|匝道|上层|下层|公路桥|铁路桥|人行道|非机动车道|北幅|南幅|东幅|西幅|大桥桥面|桥面))+$'
)
_COMPLEX_SUFFIX_RE=re.compile(
    r'(?:(?:\s*(?:\([^)]*\)|（[^）]*）))|'
    r'(?:[A-Za-z0-9一二三四五六七八九十东中西南北主副]{1,3}(?:座|栋|幢|号楼|号塔|塔楼|塔|楼|期|区))|'
    r'(?:裙楼|写字楼|主楼|副楼|东塔|西塔|南塔|北塔|双塔|塔楼)|'
    r'(?:(?:(?<=[\u4e00-\u9fff])|\s+)(?:t\d+|[a-z]|(?:\d+#)))|'
    r'(?:\s+(?:tower|block|building|wing|phase|podium)\s*[a-z0-9]*))+$',
    re.IGNORECASE
)
_HERITAGE_NAME_CUE_RE=re.compile(r'(?:夫子庙|文庙|孔庙|大成殿|牌坊|古戏台|书院|宗祠|(?:庙|寺|宫|殿|阁|祠|陵)$)')
_HERITAGE_NAME_EXCLUDE_RE=re.compile(r'(?:地铁|站|广场|商城|酒店|公寓|小区|小学|中学|医院|银行|大厦|中心|市场|社区|街道|商务|超市|宾馆|饭店|园区)')

def _pick_tags(tags,keys):
    out={}
    for k in keys:
        v=tags.get(k)
        if v:
            out[k]=str(v)[:80]
    return out

def _looks_like_gate_name(name):
    if not name: return False
    low=name.lower()
    return ('门' in name or '瓮城' in name or 'gate' in low or 'barbican' in low)

def _wall_kind(tags,name=''):
    hist=(tags.get('historic') or '').strip().lower()
    bar=(tags.get('barrier') or '').strip().lower()
    wall=(tags.get('wall') or '').strip().lower()
    bldg=(tags.get('building') or '').strip().lower()
    if hist in _GATE_HISTORIC or bldg in _GATE_BUILDINGS:
        return 'city_gate'
    if hist=='castle' and (_looks_like_gate_name(name) or bar=='city_wall' or wall=='city_wall'):
        return 'city_gate'
    if hist in _WALL_HISTORIC or bar=='city_wall' or wall=='city_wall':
        return 'city_wall' if (hist=='citywalls' or bar=='city_wall' or wall=='city_wall') else 'fortification'
    if bar=='wall' and hist and hist!='no':
        return 'city_wall'
    return ''

def _norm_bridge_name(name):
    raw=norm(name or '')
    if not raw: return ''
    stem=_BRIDGE_SUFFIX_RE.sub('',raw).strip(' -·')
    return stem if len(stem)>=2 else raw

def _norm_complex_name(name):
    raw=norm(name or '')
    if not raw: return ''
    stem=_COMPLEX_SUFFIX_RE.sub('',raw).strip(' -·')
    return stem if len(stem)>=2 else raw

class _UnionFind:
    def __init__(self,n):
        self.parent=list(range(n))
    def find(self,x):
        while self.parent[x]!=x:
            self.parent[x]=self.parent[self.parent[x]]
            x=self.parent[x]
        return x
    def union(self,a,b):
        ra,rb=self.find(a),self.find(b)
        if ra!=rb:
            self.parent[rb]=ra

def _merge_lines(lines,tol):
    valid=[ln for ln in lines if ln is not None and not ln.is_empty and ln.length>=2.0]
    if not valid: return []
    if len(valid)==1:
        pts=_compact_line(valid[0].simplify(tol).coords)
        return [pts] if len(pts)>=2 else []
    try:
        merged=linemerge(valid)
        out=[]
        for part in parts(merged,'LineString'):
            pts=_compact_line(part.simplify(tol).coords)
            if len(pts)>=2: out.append(pts)
        return out
    except (ValueError,sh.errors.GEOSException):
        out=[]
        for ln in valid:
            pts=_compact_line(ln.simplify(tol).coords)
            if len(pts)>=2: out.append(pts)
        return out

def _round_bbox(bounds):
    return [round(float(v),1) for v in bounds]

def _merge_bounds(boxes):
    return [
        round(min(b[0] for b in boxes),1),
        round(min(b[1] for b in boxes),1),
        round(max(b[2] for b in boxes),1),
        round(max(b[3] for b in boxes),1),
    ]

def _best_display_name(names,prefer_sub=''):
    clean=[n.strip() for n in names if n and n.strip()]
    if not clean: return ''
    counts=Counter(clean)
    return max(counts.items(),key=lambda kv:(bool(prefer_sub and prefer_sub in kv[0]),kv[1],-len(kv[0]),kv[0]))[0]

def _build_walls_context(wall_lines,wall_areas,center):
    # Separate gates from linear/rampart walls.
    gates=[]
    walls=[]
    for item in wall_areas:
        (gates if item['kind']=='city_gate' else walls).append(item)
    for item in wall_lines:
        (gates if item['kind']=='city_gate' else walls).append(item)

    result=[]
    wall_building_rids=set()

    # Group city gates by shared name (within 180m) or intersecting/nearby footprint (within 35m).
    if gates:
        uf=_UnionFind(len(gates))
        geoms=[g['geom'] for g in gates]
        tree=sh.STRtree(geoms)
        by_name=defaultdict(list)
        for idx,g in enumerate(gates):
            key=_norm_complex_name(g['name'])
            if key: by_name[key].append(idx)
            for j in tree.query(g['geom'].buffer(35.0),predicate='intersects'):
                j=int(j)
                if j>idx: uf.union(idx,j)
        for idxs in by_name.values():
            for a_i in range(len(idxs)):
                for b_i in range(a_i+1,len(idxs)):
                    ia,ib=idxs[a_i],idxs[b_i]
                    if math.dist(gates[ia]['center'],gates[ib]['center'])<=180.0:
                        uf.union(ia,ib)
        groups=defaultdict(list)
        for idx in range(len(gates)):
            groups[uf.find(idx)].append(gates[idx])
        for members in groups.values():
            name=_best_display_name([m['name'] for m in members],prefer_sub='门')
            boxes=[m['geom'].bounds for m in members]
            bbox=_merge_bounds(boxes)
            cx,cz=round((bbox[0]+bbox[2])*0.5,1),round((bbox[1]+bbox[3])*0.5,1)
            b_ids=sorted({m['rid'] for m in members if m.get('in_buildings')})
            wall_building_rids.update(b_ids)
            ring_list=[]
            line_geoms=[]
            for m in members:
                if m['is_line']:
                    line_geoms.append(m['geom'])
                elif not m.get('in_buildings'):
                    ring_list.extend(_poly_rings(m['geom'],1.0))
            heights=[m['h_obs'] for m in members if m.get('h_obs')]
            widths=[m['w_obs'] for m in members if m.get('w_obs')]
            tags={}
            for m in members:
                for k,v in m['tags'].items():
                    if k not in tags: tags[k]=v
            total_len=round(sum(ln.length for ln in line_geoms),1)
            total_area=round(sum(m['geom'].area for m in members if not m['is_line']),1)
            result.append({
                'kind':'city_gate',
                'name':name,
                'center':[cx,cz],
                'bbox':bbox,
                'length':total_len,
                'area':total_area,
                'height':round(max(heights),1) if heights else None,
                'width':round(max(widths),1) if widths else None,
                'lines':_merge_lines(line_geoms,1.2)[:16],
                'rings':ring_list[:12],
                'building_ids':b_ids[:24],
                'ids':sorted({m['rid'] for m in members})[:32],
                'tags':tags,
            })

    # Group wall sections by normalized name or spatial proximity (<=220m).
    if walls:
        uf=_UnionFind(len(walls))
        geoms=[w['geom'] for w in walls]
        tree=sh.STRtree(geoms)
        by_name=defaultdict(list)
        for idx,w in enumerate(walls):
            key=norm(w['name']) if w['name'] else ''
            if key: by_name[key].append(idx)
            for j in tree.query(w['geom'].buffer(120.0),predicate='intersects'):
                j=int(j)
                if j>idx:
                    na=norm(w['name']) if w['name'] else ''
                    nb=norm(walls[j]['name']) if walls[j]['name'] else ''
                    if not na or not nb or na==nb:
                        uf.union(idx,j)
        for idxs in by_name.values():
            base=idxs[0]
            for other in idxs[1:]:
                uf.union(base,other)
        groups=defaultdict(list)
        for idx in range(len(walls)):
            groups[uf.find(idx)].append(walls[idx])
        for members in groups.values():
            name=_best_display_name([m['name'] for m in members],prefer_sub='城墙')
            boxes=[m['geom'].bounds for m in members]
            bbox=_merge_bounds(boxes)
            cx,cz=round((bbox[0]+bbox[2])*0.5,1),round((bbox[1]+bbox[3])*0.5,1)
            b_ids=sorted({m['rid'] for m in members if m.get('in_buildings')})
            wall_building_rids.update(b_ids)
            line_geoms=[m['geom'] for m in members if m['is_line']]
            poly_members=[m for m in members if not m['is_line']]
            poly_members.sort(key=lambda m:m['geom'].area,reverse=True)
            ring_list=[]
            for m in poly_members:
                if not m.get('in_buildings'):
                    ring_list.extend(_poly_rings(m['geom'],1.2))
                    if len(ring_list)>=32: break
            ring_list=ring_list[:32]
            heights=[m['h_obs'] for m in members if m.get('h_obs')]
            widths=[m['w_obs'] for m in members if m.get('w_obs')]
            tags={}
            for m in members:
                for k,v in m['tags'].items():
                    if k not in tags: tags[k]=v
            kind='city_wall' if any(m['kind']=='city_wall' for m in members) else 'fortification'
            merged_lines=_merge_lines(line_geoms,1.5)
            merged_lines.sort(key=lambda pts:len(pts),reverse=True)
            total_len=round(sum(ln.length for ln in line_geoms),1)
            total_area=round(sum(m['geom'].area for m in poly_members),1)
            if total_len<8.0 and total_area<25.0 and not name:
                continue
            result.append({
                'kind':kind,
                'name':name,
                'center':[cx,cz],
                'bbox':bbox,
                'length':total_len,
                'area':total_area,
                'height':round(max(heights),1) if heights else None,
                'width':round(max(widths),1) if widths else None,
                'lines':merged_lines[:96],
                'rings':ring_list,
                'building_ids':b_ids[:32],
                'ids':sorted({m['rid'] for m in members})[:48],
                'tags':tags,
            })

    result.sort(key=lambda e:(
        e['kind']=='city_gate',
        bool(e['name']),
        e['length']+e['area']*0.05,
        -math.dist(e['center'],center)
    ),reverse=True)
    return result[:64],wall_building_rids

def _build_bridges_context(bridge_ways,bridge_areas,water_geoms,center,highlights):
    items=[]
    for w in bridge_ways:
        items.append(w)
    for a in bridge_areas:
        items.append(a)
    if not items:
        return [],set()

    water_tree=sh.STRtree(water_geoms) if water_geoms else None
    for it in items:
        if water_tree is not None:
            it['over_water']=bool(len(water_tree.query(it['geom'].buffer(8.0),predicate='intersects')))
        else:
            it['over_water']=False

    n=len(items)
    uf=_UnionFind(n)
    geoms=[it['geom'] for it in items]
    tree=sh.STRtree(geoms)

    # Rule 1: Merge bridge items sharing the same normalized bridge name within 900m.
    by_name=defaultdict(list)
    for idx,it in enumerate(items):
        key=_norm_bridge_name(it['name'])
        it['norm_name']=key
        if key: by_name[key].append(idx)
    for idxs in by_name.values():
        if len(idxs)<2: continue
        # Sweep-line merge segments sharing the same bridge name when bounding boxes are within 900m.
        ordered=sorted(idxs,key=lambda idx:items[idx]['geom'].bounds[0])
        for a_i in range(len(ordered)):
            ia=ordered[a_i]
            ba=items[ia]['geom'].bounds
            for b_i in range(a_i+1,len(ordered)):
                ib=ordered[b_i]
                bb=items[ib]['geom'].bounds
                if bb[0]-ba[2]>900.0: break
                gap_x=max(0.0,max(ba[0]-bb[2],bb[0]-ba[2]))
                gap_z=max(0.0,max(ba[1]-bb[3],bb[1]-ba[3]))
                if gap_x*gap_x+gap_z*gap_z<=900.0*900.0:
                    uf.union(ia,ib)

    # Rule 2: Merge ways touching/overlapping a man_made=bridge footprint (e.g. combined road+rail deck).
    for idx,it in enumerate(items):
        if it['is_area']:
            for j in tree.query(it['geom'].buffer(12.0),predicate='intersects'):
                uf.union(idx,int(j))
        else:
            for j in tree.query(it['geom'].buffer(10.0),predicate='intersects'):
                j=int(j)
                if j<=idx or items[j]['is_area']: continue
                na,nb=it['norm_name'],items[j]['norm_name']
                if (na and na==nb) or (not na or not nb) and (it['mode']==items[j]['mode'] or (it['over_water'] and items[j]['over_water'])):
                    uf.union(idx,j)

    groups=defaultdict(list)
    for idx in range(n):
        groups[uf.find(idx)].append(items[idx])

    mark_pts=[m[:2] for m in highlights]
    candidates=[]
    for members in groups.values():
        ways=[m for m in members if not m['is_area']]
        polys=[m for m in members if m['is_area']]
        modes={m['mode'] for m in ways if m['mode']!='bridge'}
        if 'road' in modes and 'rail' in modes: kind='road_rail'
        elif modes=={'pedestrian'}: kind='pedestrian'
        elif modes=={'rail'}: kind='rail'
        elif 'road' in modes: kind='road'
        else: kind='bridge'

        over_water=any(m['over_water'] for m in members)
        structs=[m['structure'] for m in members if m.get('structure')]
        struct=''
        if structs:
            iconic=[s for s in structs if s in _ICONIC_BRIDGE_STRUCTURES]
            struct=Counter(iconic or structs).most_common(1)[0][0]
        name=_best_display_name(
            [m['name'] for m in members if m['name']],
            prefer_sub='桥'
        )
        boxes=[m['geom'].bounds for m in members]
        bbox=_merge_bounds(boxes)
        cx,cz=round((bbox[0]+bbox[2])*0.5,1),round((bbox[1]+bbox[3])*0.5,1)
        chord=math.hypot(bbox[2]-bbox[0],bbox[3]-bbox[1])
        max_way_len=max((m['geom'].length for m in ways),default=0.0)
        span=round(max(chord,max_way_len),1)
        area_sum=round(sum(m['geom'].area for m in polys),1)

        # Keep high-signal bridges; drop short unnamed dry overpasses/culverts.
        keep=(
            (over_water and (bool(name) or bool(struct) or span>=80.0 or bool(polys)))
            or kind=='road_rail'
            or (kind=='pedestrian' and (over_water or bool(struct) or (bool(name) and span>=35.0)))
            or struct in _ICONIC_BRIDGE_STRUCTURES
            or (bool(polys) and (bool(name) or area_sum>=1800.0))
            or (bool(name) and span>=150.0)
        )
        if not keep:
            continue

        # Merge deck polylines by (mode, rounded width, layer) to stay compact.
        deck_buckets=defaultdict(list)
        for m in ways:
            deck_buckets[(m['mode'],round(m['w'],1),m.get('layer'))].append(m['geom'])
        decks=[]
        for (mode,w_val,layer_val),geoms_list in deck_buckets.items():
            for pts in _merge_lines(geoms_list,2.0):
                d_len=sum(math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]) for k in range(1,len(pts)))
                decks.append((d_len,{'mode':mode,'w':w_val,'layer':layer_val,'pts':pts}))
        decks.sort(key=lambda item:item[0],reverse=True)
        deck_out=[item[1] for item in decks[:24]]

        polys.sort(key=lambda m:m['geom'].area,reverse=True)
        ring_out=[]
        for m in polys[:8]:
            ring_out.extend(_poly_rings(m['geom'],1.5))
            if len(ring_out)>=8: break
        ring_out=ring_out[:8]
        widths=[m['w'] for m in ways if m.get('w')]
        layers=sorted({m['layer'] for m in members if m.get('layer') is not None})
        tags={}
        for m in members:
            for k,v in m['tags'].items():
                if k not in tags: tags[k]=v

        d_center=math.dist((cx,cz),center)
        d_mark=min((math.dist((cx,cz),mp) for mp in mark_pts),default=1e9)
        score=(
            (45.0 if kind=='road_rail' else 0.0)
            +(32.0 if struct in _ICONIC_BRIDGE_STRUCTURES else (10.0 if struct else 0.0))
            +(26.0 if over_water else 0.0)
            +(22.0 if (kind=='pedestrian' and over_water and bool(name)) else 0.0)
            +(14.0 if name else 0.0)
            +(10.0 if polys else 0.0)
            +min(30.0,math.log1p(span)*4.2)
            +max(0.0,12.0-d_center/1800.0)
            +max(0.0,10.0-d_mark/1200.0)
        )
        candidates.append((score,{
            'name':name,
            'kind':kind,
            'structure':struct,
            'over_water':over_water,
            'center':[cx,cz],
            'bbox':bbox,
            'span':span,
            'width':round(max(widths),1) if widths else None,
            'layers':layers,
            'decks':deck_out,
            'rings':ring_out,
            'ids':sorted({m['rid'] for m in members})[:32],
            'tags':tags,
        },{m['rid'] for m in ways}))

    candidates.sort(key=lambda item:(item[0],item[1]['span'],item[1]['name']),reverse=True)
    kept_bridges=[]
    kept_way_rids=set()
    for _,entry,way_rids in candidates[:64]:
        kept_bridges.append(entry)
        kept_way_rids.update(way_rids)
    return kept_bridges,kept_way_rids

def _build_towers_context(buildings,bmeta,tower_areas,center,ref):
    # Collect tower, supertall complex, skybridge, and pagoda candidates from buildings & standalone tower areas.
    h_thresh=55.0 if ref=='district' else 75.0
    cands=[]
    name_to_bidx=defaultdict(list)
    for idx,(b,m) in enumerate(zip(buildings,bmeta)):
        cname=_norm_complex_name(b[6])
        if cname: name_to_bidx[cname].append(idx)
        raw_b=m['raw_btype']
        man_made=m['man_made']
        ttype=m['tower_type']
        is_pagoda=(b[8] in ('pagoda','pagoda9') or raw_b=='pagoda')
        is_skybridge=(b[3]>=18.0 and b[7] in ('h','l'))
        is_tall=(b[7] in ('p','h','l') and b[2]>=h_thresh)
        is_tower_tag=(
            raw_b in ('tower','skyscraper')
            or b[8] in ('spire','tower')
            or (man_made=='tower' and (b[2]>=35.0 or bool(b[6]) or ttype in _TOWER_TYPES_ICONIC))
        )
        if not (is_pagoda or is_skybridge or is_tall or is_tower_tag):
            continue
        cands.append({
            'is_building':True,
            'bidx':idx,
            'rid':b[5],
            'name':b[6],
            'norm_name':cname,
            'center':[b[0],b[1]],
            'h':b[2],
            'base':b[3],
            'source':b[7],
            'mark':b[8],
            'area':m['area'],
            'bbox':m['bbox'],
            'geom':_to_poly(b[4]),
            'is_pagoda':is_pagoda,
            'is_skybridge':is_skybridge,
            'tags':m['clue_tags'],
        })

    for ta in tower_areas:
        cands.append({
            'is_building':False,
            'bidx':None,
            'rid':ta['rid'],
            'name':ta['name'],
            'norm_name':_norm_complex_name(ta['name']),
            'center':ta['center'],
            'h':ta['h_obs'] or 0.0,
            'base':0.0,
            'source':ta['source'],
            'mark':'',
            'area':ta['geom'].area,
            'bbox':ta['geom'].bounds,
            'geom':ta['geom'],
            'is_pagoda':ta['tags'].get('tower:type')=='pagoda',
            'is_skybridge':False,
            'tags':ta['tags'],
        })

    if not cands:
        return [],set()

    n=len(cands)
    uf=_UnionFind(n)
    geoms=[c['geom'] if c['geom'] is not None else Point(c['center']) for c in cands]
    tree=sh.STRtree(geoms)

    by_name=defaultdict(list)
    for idx,c in enumerate(cands):
        if c['norm_name']:
            by_name[c['norm_name']].append(idx)
        for j in tree.query(geoms[idx].buffer(15.0),predicate='intersects'):
            j=int(j)
            if j>idx: uf.union(idx,j)

    # Simple 3D Buildings support: link unnamed building:part towers sharing an enclosing named building outline.
    parent_hosts=[]
    parent_polys=[]
    for b_i,(b,m) in enumerate(zip(buildings,bmeta)):
        if b[6] and 400.0<=m['area']<=80000.0:
            poly=_to_poly(b[4])
            if poly is not None:
                parent_hosts.append((b[5],b[6],_norm_complex_name(b[6])))
                parent_polys.append(poly)
    parent_names_by_cand=defaultdict(list)
    parent_rids_by_cand=defaultdict(list)
    if parent_polys:
        host_tree=sh.STRtree(parent_polys)
        cand_pts=sh.points([c['center'] for c in cands])
        hpairs=host_tree.query(cand_pts,predicate='intersects')
        host_to_cands=defaultdict(list)
        if getattr(hpairs,'ndim',0)==2 and hpairs.shape[1]>0:
            for ci,hi in zip(hpairs[0].tolist(),hpairs[1].tolist()):
                host_to_cands[hi].append(ci)
                rid_h,name_h,stem_h=parent_hosts[hi]
                parent_rids_by_cand[ci].append(rid_h)
                parent_names_by_cand[ci].append((name_h,stem_h))
        for hi,c_idxs in host_to_cands.items():
            if len(c_idxs)>=2:
                base_c=c_idxs[0]
                for other_c in c_idxs[1:]:
                    uf.union(base_c,other_c)

    for idxs in by_name.values():
        for a_i in range(len(idxs)):
            for b_i in range(a_i+1,len(idxs)):
                ia,ib=idxs[a_i],idxs[b_i]
                if math.dist(cands[ia]['center'],cands[ib]['center'])<=320.0:
                    uf.union(ia,ib)

    groups=defaultdict(list)
    for idx in range(n):
        groups[uf.find(idx)].append((idx,cands[idx]))

    out=[]
    tower_rids=set()
    for indexed_members in groups.values():
        members=[m for _,m in indexed_members]
        host_names=[]
        host_stems=[]
        host_rids=set()
        for ci,_ in indexed_members:
            for nm,st in parent_names_by_cand.get(ci,()):
                host_names.append(nm)
                if st: host_stems.append(st)
            host_rids.update(parent_rids_by_cand.get(ci,()))

        max_h=max(m['h'] for m in members)
        tall_members=[m for m in members if m['h']>=60.0 and not m['is_skybridge']]
        sky_members=[m for m in members if m['is_skybridge']]
        # Measure horizontal spread across tall parts to distinguish a multi-tower complex from one setback tower.
        spread=0.0
        for a_i in range(len(tall_members)):
            for b_i in range(a_i+1,len(tall_members)):
                d=math.dist(tall_members[a_i]['center'],tall_members[b_i]['center'])
                if d>spread: spread=d

        if any(m['is_pagoda'] for m in members):
            kind='pagoda'
        elif sky_members and not tall_members:
            kind='skybridge'
        elif (len(tall_members)>=2 and spread>=40.0) or (tall_members and sky_members):
            kind='tower_complex'
        else:
            kind='tower'

        # Prefer common complex name when multi-part, otherwise tallest member name or enclosing outline name.
        tallest=max(members,key=lambda m:(m['h'],m['area']))
        stem_counts=Counter(m['norm_name'] for m in members if m['norm_name'])
        if not stem_counts and host_stems:
            stem_counts=Counter(host_stems)
        display_name=tallest['name'] or _best_display_name([m['name'] for m in members]) or _best_display_name(host_names)
        if kind=='tower_complex' and stem_counts:
            top_stem=stem_counts.most_common(1)[0][0]
            matching=[m['name'] for m in members if m['norm_name']==top_stem and m['name']]
            if matching:
                common=_common_prefix(matching).strip(' -·()（）')
                display_name=common if len(common)>=2 else _best_display_name(matching)
            elif host_names:
                display_name=_best_display_name(host_names)

        # Pull in enclosing building outline and same-complex adjacent wings within 110m.
        b_id_set={m['rid'] for m in members if m['is_building']} | host_rids
        if stem_counts:
            top_stem=stem_counts.most_common(1)[0][0]
            ref_pts=[m['center'] for m in members]
            for extra_i in name_to_bidx.get(top_stem,()):
                eb=buildings[extra_i]
                if eb[5] in b_id_set: continue
                if eb[2]>=18.0 or eb[3]>=12.0:
                    if any(math.dist((eb[0],eb[1]),rp)<=110.0 for rp in ref_pts):
                        b_id_set.add(eb[5])
                        if len(b_id_set)>=24: break

        boxes=[m['bbox'] for m in members]
        bbox=_merge_bounds(boxes)
        w_sum=sum(max(1.0,m['h']*math.sqrt(max(1.0,m['area']))) for m in members)
        cx=round(sum(m['center'][0]*max(1.0,m['h']*math.sqrt(max(1.0,m['area']))) for m in members)/w_sum,1)
        cz=round(sum(m['center'][1]*max(1.0,m['h']*math.sqrt(max(1.0,m['area']))) for m in members)/w_sum,1)

        members_sorted=sorted(members,key=lambda m:(m['h'],m['area']),reverse=True)
        sub_towers=[{
            'rid':m['rid'],
            'name':m['name'],
            'center':m['center'],
            'height':round(float(m['h']),1),
            'base':round(float(m['base']),1),
            'source':m['source'],
        } for m in members_sorted[:8]]
        skybridges=[{
            'rid':m['rid'],
            'center':m['center'],
            'base':round(float(m['base']),1),
            'height':round(float(m['h']),1),
        } for m in sorted(sky_members,key=lambda m:m['base'],reverse=True)[:6]]
        ring_list=[]
        for m in members_sorted:
            if not m['is_building'] and m['geom'] is not None:
                ring_list.extend(_poly_rings(m['geom'],1.0))
                if len(ring_list)>=6: break
        ring_list=ring_list[:6]

        mark_priority={'spire':4,'pagoda9':4,'pagoda':3,'tower':2,'':0}
        best_mark=max((m['mark'] for m in members),key=lambda mk:mark_priority.get(mk,1),default='')
        tags={}
        for m in members_sorted:
            for k,v in m['tags'].items():
                if k not in tags: tags[k]=v

        score=(
            (60.0 if best_mark in ('spire','pagoda9') else (25.0 if best_mark else 0.0))
            +(40.0 if (kind=='tower_complex' and skybridges) else (24.0 if kind=='tower_complex' else 0.0))
            +(20.0 if kind=='pagoda' else 0.0)
            +min(120.0,max_h*0.35)
            +(16.0 if display_name else 0.0)
            +max(0.0,14.0-math.dist((cx,cz),center)/1500.0)
        )
        entry={
            'name':display_name,
            'kind':kind,
            'center':[cx,cz],
            'bbox':bbox,
            'height':round(float(max_h),1),
            'height_source':tallest['source'],
            'parts':len(members),
            'sub_towers':sub_towers,
            'skybridges':skybridges,
            'mark':best_mark,
            'building_ids':sorted(b_id_set)[:24],
            'rings':ring_list,
            'ids':sorted({m['rid'] for m in members} | b_id_set)[:32],
            'tags':tags,
        }
        out.append((score,entry,b_id_set))

    out.sort(key=lambda item:(item[0],item[1]['height'],item[1]['name']),reverse=True)
    kept=[]
    for _,entry,rids in out[:80]:
        kept.append(entry)
        tower_rids.update(rids)
    return kept,tower_rids

def _common_prefix(strings):
    if not strings: return ''
    s1,s2=min(strings),max(strings)
    for i,ch in enumerate(s1):
        if ch!=s2[i]:
            return s1[:i]
    return s1

def _heritage_kind(raw_b,hist,amenity,tourism,name):
    if raw_b in ('temple','shrine','monastery') or hist in ('temple','shrine','monastery') or amenity=='place_of_worship':
        return 'temple'
    if raw_b in ('church','cathedral','mosque'):
        return 'church'
    if raw_b=='palace' or hist=='palace':
        return 'palace'
    if raw_b=='pavilion' or hist=='pavilion':
        return 'pavilion'
    if hist in ('monument','memorial'):
        return 'monument'
    if tourism=='museum' or raw_b=='museum':
        return 'museum'
    if hist in _HERITAGE_HISTORIC:
        return 'historic'
    if name and _HERITAGE_NAME_CUE_RE.search(name):
        return 'temple' if any(ch in name for ch in ('庙','寺','殿','祠')) else 'historic'
    return 'historic'

def _build_heritage_context(buildings,bmeta,heritage_areas,claimed_rids,center,highlights):
    cands=[]
    for b,m in zip(buildings,bmeta):
        if b[5] in claimed_rids:
            continue
        raw_b=m['raw_btype']
        hist=m['historic']
        amenity=m['amenity']
        tourism=m['tourism']
        rel=m['religion']
        heritage_tag=m['heritage']
        name=b[6]
        by_tag=(
            raw_b in _HERITAGE_BUILDINGS
            or (amenity=='place_of_worship' and (bool(name) or m['area']>=120.0))
            or hist in _HERITAGE_HISTORIC
            or bool(heritage_tag)
            or (tourism in ('attraction','museum') and bool(name) and b[9] not in _MODERN_NON_HERITAGE and b[2]<50.0)
        )
        by_name=(
            not by_tag
            and bool(name)
            and b[9] not in _MODERN_NON_HERITAGE
            and raw_b in ('','yes')
            and b[2]<35.0
            and bool(_HERITAGE_NAME_CUE_RE.search(name))
            and not _HERITAGE_NAME_EXCLUDE_RE.search(name)
        )
        if not (by_tag or by_name):
            continue
        kind=_heritage_kind(raw_b,hist,amenity,tourism,name)
        tag_strength=3 if (hist in _HERITAGE_HISTORIC or raw_b in _HERITAGE_BUILDINGS or heritage_tag or rel) else (2 if amenity=='place_of_worship' else (1 if by_tag else 0))
        cands.append({
            'is_building':True,
            'rid':b[5],
            'name':name,
            'norm_name':_norm_complex_name(name),
            'kind':kind,
            'tag_strength':tag_strength,
            'center':[b[0],b[1]],
            'h':b[2],
            'source':b[7],
            'area':m['area'],
            'bbox':m['bbox'],
            'geom':_to_poly(b[4]),
            'tags':m['clue_tags'],
        })

    for ha in heritage_areas:
        if ha['rid'] in claimed_rids:
            continue
        cands.append({
            'is_building':False,
            'rid':ha['rid'],
            'name':ha['name'],
            'norm_name':_norm_complex_name(ha['name']),
            'kind':ha['kind'],
            'tag_strength':3,
            'center':ha['center'],
            'h':ha['h_obs'] or 0.0,
            'source':ha['source'],
            'area':ha['geom'].area,
            'bbox':ha['geom'].bounds,
            'geom':ha['geom'],
            'tags':ha['tags'],
        })

    if not cands:
        return [],set()

    n=len(cands)
    uf=_UnionFind(n)
    geoms=[c['geom'] if c['geom'] is not None else Point(c['center']) for c in cands]
    tree=sh.STRtree(geoms)
    by_name=defaultdict(list)
    for idx,c in enumerate(cands):
        if c['norm_name']:
            by_name[c['norm_name']].append(idx)
        for j in tree.query(geoms[idx].buffer(18.0),predicate='intersects'):
            j=int(j)
            if j>idx and (c['kind']==cands[j]['kind'] or (c['norm_name'] and c['norm_name']==cands[j]['norm_name'])):
                uf.union(idx,j)
    for idxs in by_name.values():
        for a_i in range(len(idxs)):
            for b_i in range(a_i+1,len(idxs)):
                ia,ib=idxs[a_i],idxs[b_i]
                if math.dist(cands[ia]['center'],cands[ib]['center'])<=180.0:
                    uf.union(ia,ib)

    groups=defaultdict(list)
    for idx in range(n):
        groups[uf.find(idx)].append(cands[idx])

    mark_pts=[m[:2] for m in highlights]
    out=[]
    for members in groups.values():
        name=_best_display_name([m['name'] for m in members])
        if not name and max(m['tag_strength'] for m in members)<3:
            continue
        kind_counts=Counter(m['kind'] for m in members)
        kind=kind_counts.most_common(1)[0][0]
        boxes=[m['bbox'] for m in members]
        bbox=_merge_bounds(boxes)
        cx,cz=round((bbox[0]+bbox[2])*0.5,1),round((bbox[1]+bbox[3])*0.5,1)
        tallest=max(members,key=lambda m:(m['h'],m['area']))
        b_ids=sorted({m['rid'] for m in members if m['is_building']})
        non_b=[m for m in members if not m['is_building'] and m['geom'] is not None]
        non_b.sort(key=lambda m:m['area'],reverse=True)
        ring_list=[]
        for m in non_b[:6]:
            ring_list.extend(_poly_rings(m['geom'],1.2))
            if len(ring_list)>=6: break
        ring_list=ring_list[:6]
        tags={}
        for m in sorted(members,key=lambda item:(item['tag_strength'],item['area']),reverse=True):
            for k,v in m['tags'].items():
                if k not in tags: tags[k]=v

        d_center=math.dist((cx,cz),center)
        d_mark=min((math.dist((cx,cz),mp) for mp in mark_pts),default=1e9)
        score=(
            max(m['tag_strength'] for m in members)*12.0
            +(16.0 if kind in ('temple','palace','monument') else 8.0)
            +(14.0 if name else 0.0)
            +min(18.0,len(members)*3.0)
            +min(16.0,math.log1p(sum(m['area'] for m in members))*1.6)
            +max(0.0,14.0-d_center/1500.0)
            +max(0.0,12.0-d_mark/1000.0)
        )
        out.append((score,{
            'name':name,
            'kind':kind,
            'center':[cx,cz],
            'bbox':bbox,
            'height':round(float(tallest['h']),1),
            'height_source':tallest['source'],
            'parts':len(members),
            'building_ids':b_ids[:24],
            'rings':ring_list,
            'ids':sorted({m['rid'] for m in members})[:32],
            'tags':tags,
        },set(b_ids[:24])))

    out.sort(key=lambda item:(item[0],item[1]['parts'],item[1]['name']),reverse=True)
    kept=[]
    heritage_rids=set()
    for _,entry,rids in out[:60]:
        kept.append(entry)
        heritage_rids.update(rids)
    return kept,heritage_rids

def _prune_context_rids(context,kept_rids):
    for key in ('walls','towers','heritage'):
        for entry in context[key]:
            if 'building_ids' in entry:
                entry['building_ids']=[rid for rid in entry['building_ids'] if rid in kept_rids]
            if 'sub_towers' in entry:
                entry['sub_towers']=[st for st in entry['sub_towers'] if (st['rid'] in kept_rids or not entry['building_ids'])]
            if 'skybridges' in entry:
                entry['skybridges']=[sb for sb in entry['skybridges'] if sb['rid'] in kept_rids]

# --- Deterministic spatial-priority & grid-coverage building sampling ---

def _rasterize_cells(pts,step,target_set):
    prev=None
    for x,z in pts:
        if prev is None:
            target_set.add((int(x//50.0),int(z//50.0)))
        else:
            dx,dz=x-prev[0],z-prev[1]
            seg=math.hypot(dx,dz)
            steps=max(1,int(seg//step)+1)
            for k in range(1,steps+1):
                t=k/steps
                target_set.add((int((prev[0]+dx*t)//50.0),int((prev[1]+dz*t)//50.0)))
        prev=(x,z)

def map_gaps(data,cell=60):
    """Share of street cells with no mapped house. High values mean the map is unfinished there, not that the land is empty."""
    street,house=set(),set()
    for typ,_,pts,_ in data.get('roads',()):
        if typ==7: continue
        for (x,z),(X,Z) in zip(pts,pts[1:]):
            n=max(1,math.ceil(math.hypot(X-x,Z-z)/15))
            street.update((math.floor((x+(X-x)*i/n)/cell),math.floor((z+(Z-z)*i/n)/cell)) for i in range(n+1))
    for b in data['buildings']:
        xs=[p[0] for p in b[4][0]]; zs=[p[1] for p in b[4][0]]
        house.update((i,j) for i in range(math.floor(min(xs)/cell),math.floor(max(xs)/cell)+1) for j in range(math.floor(min(zs)/cell),math.floor(max(zs)/cell)+1))
    return round(len(street-house)/len(street),2) if street else 0

def narrow_canals(streets,buildings):
    """Untagged waterways default to a wide river. Lanes of houses along both banks mean a canal, so fit it between them."""
    lines=[s for s in streets if s[0]==7 and s[1]==27]
    polys=[p for p in (_to_poly(b[4]) for b in buildings if b[3]<6) if p is not None] if lines else []
    if not polys: return
    tree=sh.STRtree(polys)
    for s in lines:
        line=LineString(s[2])
        near=sorted(polys[int(i)].distance(line) for i in tree.query(line.buffer(13.5),predicate='intersects'))
        if len(near)>=5 and len(near)/line.length>=.015:
            s[1]=round(min(27,max(4,2*near[2]-1)),1)

def _build_road_grid(streets,route):
    route_cells=set()
    arterial_cells=set()
    collector_cells=set()
    local_cells=set()
    if route and route.get('points'):
        _rasterize_cells(route['points'],25.0,route_cells)
    for typ,_,pts,_ in streets:
        if typ==7 or len(pts)<2: continue
        if typ in (0,1,2): _rasterize_cells(pts,35.0,arterial_cells)
        elif typ in (3,5): _rasterize_cells(pts,35.0,collector_cells)
        else: _rasterize_cells(pts,40.0,local_cells)

    grid={}
    for cell in local_cells:
        grid[cell]=1
    for gx,gz in collector_cells:
        for ox in (-1,0,1):
            for oz in (-1,0,1):
                key=(gx+ox,gz+oz)
                val=2 if (ox==0 and oz==0) else 1
                if val>grid.get(key,0): grid[key]=val
    for gx,gz in arterial_cells:
        for ox in (-1,0,1):
            for oz in (-1,0,1):
                key=(gx+ox,gz+oz)
                val=3 if (ox==0 and oz==0) else 2
                if val>grid.get(key,0): grid[key]=val
    for gx,gz in route_cells:
        for ox in (-1,0,1):
            for oz in (-1,0,1):
                grid[(gx+ox,gz+oz)]=3
    return grid

def _route_sample_points(route):
    if not route or not route.get('points'): return []
    pts=route['points']
    out=[pts[0]]
    for k in range(1,len(pts)):
        x0,z0=pts[k-1]
        x1,z1=pts[k]
        seg=math.hypot(x1-x0,z1-z0)
        steps=max(1,int(seg//35.0)+1)
        for s in range(1,steps+1):
            t=s/steps
            out.append([x0+(x1-x0)*t,z0+(z1-z0)*t])
    return out

def _select_buildings(buildings,bmeta,highlights,selected_rids,context_rids,streets,route,center,span,budget,counts):
    total=len(buildings)
    if total<=budget:
        counts['gridCoveredCells']=0
        return list(range(total))

    road_grid=_build_road_grid(streets,route)
    mark_pts=[(m[0],m[1]) for m in highlights]
    route_pts=_route_sample_points(route)

    # Local 250m tile building density for neighborhood / block coherence (replaces ID-hash scatter).
    tile_counts=Counter((int(b[0]//250.0),int(b[1]//250.0)) for b in buildings)

    # Scale urban core falloff smoothly with target budget tier (30k / 45k / 70k).
    tier_scale=max(0.75,min(1.65,math.sqrt(budget/45000.0)))
    center_scale=3600.0*tier_scale
    mark_halo=1500.0*min(1.25,max(0.9,tier_scale))

    cx0,cz0=center
    scores=[0.0]*total
    local_scores=[0.0]*total
    d_centers=[0.0]*total
    d_marks=[1e9]*total
    d_routes=[1e9]*total
    nearest_mark=[-1]*total

    for i,(b,m) in enumerate(zip(buildings,bmeta)):
        x,z,h=b[0],b[1],b[2]
        area=m['area']
        src=b[7]
        dc=math.hypot(x-cx0,z-cz0)
        d_centers[i]=dc

        dm=1e9
        mi=-1
        for k,(mx,mz) in enumerate(mark_pts):
            d=math.hypot(x-mx,z-mz)
            if d<dm:
                dm=d
                mi=k
        d_marks[i]=dm
        nearest_mark[i]=mi

        if route_pts and dc<2500.0:
            dr=min(math.hypot(x-rx,z-rz) for rx,rz in route_pts)
            d_routes[i]=dr

        # Road frontage rank (check centroid plus footprint bbox corners for large complexes).
        r_rank=road_grid.get((int(x//50.0),int(z//50.0)),0)
        if r_rank<3 and area>=1600.0:
            x1,z1,x2,z2=m['bbox']
            for px,pz in ((x1,z1),(x1,z2),(x2,z1),(x2,z2)):
                rv=road_grid.get((int(px//50.0),int(pz//50.0)),0)
                if rv>r_rank:
                    r_rank=rv
                    if r_rank==3: break

        known_rank=3.0 if src=='p' else (2.0 if src=='h' else (1.5 if src=='l' else 0.0))
        size_s=2.3*math.log1p(area/55.0)
        height_s=min(h,180.0)*0.14
        named_s=3.2 if b[6] else 0.0
        road_s=r_rank*4.6
        known_s=known_rank*4.2
        dens_s=1.5*math.log1p(tile_counts[(int(x//250.0),int(z//250.0))])

        loc=road_s+known_s+size_s+height_s+named_s+dens_s
        local_scores[i]=loc

        mark_s=0.0
        if dm<mark_halo:
            u=1.0-dm/mark_halo
            mark_s=28.0*(u**1.35)+(14.0 if dm<700.0 else 0.0)
        center_s=24.0/(1.0+(dc/center_scale)**1.35)
        scores[i]=loc+mark_s+center_s

    def det_key(i,primary_score):
        b=buildings[i]
        return (primary_score,bmeta[i]['area'],b[2],-d_centers[i],-b[0],-b[1],b[5])

    picked=[]
    picked_set=set()
    def add_idx(i):
        if i not in picked_set and len(picked)<budget:
            picked_set.add(i)
            picked.append(i)
            return True
        return False

    # Phase 1: Hard anchors — selected landmarks, context structures, walking route corridor,
    # immediate surroundings of ALL highlights, confirmed tall towers & huge landmark footprints.
    p1_must=[]
    p1_mark_buckets=defaultdict(list)
    p1_skyline=[]
    for i,b in enumerate(buildings):
        rid=b[5]
        if rid in selected_rids or rid in context_rids or d_routes[i]<240.0:
            p1_must.append(i)
            continue
        if d_marks[i]<420.0 and nearest_mark[i]>=0:
            p1_mark_buckets[nearest_mark[i]].append(i)
            continue
        area=bmeta[i]['area']
        if (b[7]!='e' and b[2]>=65.0) or b[2]>=85.0 or area>=4500.0 or (area>=2400.0 and b[7]!='e'):
            p1_skyline.append(i)

    p1_must.sort(key=lambda i:(
        buildings[i][5] in selected_rids,
        buildings[i][5] in context_rids,
        d_routes[i]<240.0,
        det_key(i,scores[i])
    ),reverse=True)
    for i in p1_must:
        if not add_idx(i): break

    # Immediate surroundings of EVERY highlight (capped per highlight to prevent pathological micro-shed takeover).
    per_mark_cap=max(250,min(650,int(budget*0.013)))
    if len(picked)<budget and p1_mark_buckets:
        mark_selected=[]
        for bucket in p1_mark_buckets.values():
            bucket.sort(key=lambda i:det_key(i,scores[i]),reverse=True)
            mark_selected.extend(bucket[:per_mark_cap])
        mark_selected.sort(key=lambda i:det_key(i,scores[i]),reverse=True)
        for i in mark_selected:
            if not add_idx(i): break

    if len(picked)<budget and p1_skyline:
        p1_skyline.sort(key=lambda i:det_key(i,scores[i]),reverse=True)
        skyline_cap=int((budget-len(picked))*0.45)
        for i in p1_skyline[:skyline_cap]:
            if not add_idx(i): break

    # Phase 2: Outer / suburban grid coverage floor (prevents blank far suburbs and ID-hash scatter).
    remaining=budget-len(picked)
    covered_cells=0
    if remaining>0:
        grid_cell=max(750.0,min(1600.0,span/60.0))
        core_guard=3200.0*min(1.25,max(0.85,tier_scale))
        outer_cells=defaultdict(list)
        for i in range(total):
            if i in picked_set: continue
            if d_centers[i]>=core_guard and d_marks[i]>=950.0:
                b=buildings[i]
                outer_cells[(int(b[0]//grid_cell),int(b[1]//grid_cell))].append(i)
        if outer_cells:
            outer_reserve=int(remaining*0.20)
            cell_queues=[]
            for cell_key,idxs in outer_cells.items():
                idxs.sort(key=lambda i:det_key(i,local_scores[i]),reverse=True)
                cell_cap=min(len(idxs),max(2,int(round(1.6*math.sqrt(len(idxs))))))
                # Prioritize denser, higher-signal suburban towns over single isolated sheds.
                cell_rank=(local_scores[idxs[0]]+2.2*math.log1p(len(idxs)),len(idxs),cell_key)
                cell_queues.append((cell_rank,idxs,cell_cap))
            cell_queues.sort(key=lambda item:item[0],reverse=True)
            taken_outer=0
            touched=set()
            round_idx=0
            while taken_outer<outer_reserve:
                progressed=False
                for q_i,(_,idxs,cell_cap) in enumerate(cell_queues):
                    if round_idx<min(len(idxs),cell_cap):
                        if add_idx(idxs[round_idx]):
                            taken_outer+=1
                            touched.add(q_i)
                            progressed=True
                            if taken_outer>=outer_reserve:
                                break
                if not progressed:
                    break
                round_idx+=1
            covered_cells=len(touched)
    counts['gridCoveredCells']=covered_cells

    # Phase 3: Contiguous priority fill (all landmark halos, city center, arterial corridors, known heights, large footprints).
    remaining=budget-len(picked)
    if remaining>0:
        rest=[i for i in range(total) if i not in picked_set]
        rest.sort(key=lambda i:det_key(i,scores[i]),reverse=True)
        for i in rest[:remaining]:
            add_idx(i)

    return picked

# --- Main OSM PBF loader & scene assembler ---

def load(place,pbf,custom,lang,budget=DEFAULT_BUDGET):
    budget=_resolve_budget(budget)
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
    area_filter=osm.filter.KeyFilter(
        'building','building:part','natural','water','landuse','leisure','waterway',
        'historic','heritage','man_made','barrier','bridge'
    )
    proc=(osm.FileProcessor(pbf).with_locations('sparse_mem_array').with_areas(area_filter)
          .with_filter(osm.filter.EntityFilter(osm.osm.AREA | osm.osm.WAY))
          .with_filter(osm.filter.KeyFilter(
              'highway','railway','waterway','building','building:part',
              'natural','water','landuse','leisure',
              'historic','heritage','man_made','barrier','bridge','bridge:name'
          )))
    roadClass={'motorway':0,'trunk':0,'primary':1,'secondary':2,'tertiary':3,'residential':4,
               'unclassified':4,'living_street':4,'pedestrian':5,'footway':5,'path':5,'service':6}
    routes=[]; streets=[]; street_meta=[]; buildings=[]; bmeta=[]; marks=[]; areas=[]; looks={}; counts=Counter()
    landuse_zones=[]; water_geoms=[]
    wall_lines=[]; wall_areas=[]; bridge_ways=[]; bridge_areas=[]; tower_areas=[]; heritage_areas=[]

    for a in proc:
        t=a.tags
        line=a.is_way()
        if line:
            if len(a.nodes)<2: continue
            way=t.get('highway','')
            typ=roadClass.get(way)
            if typ is None and t.get('waterway') in ('river','canal'): typ=7
            tunnel=t.get('tunnel','no') not in ('','no')
            if tunnel: typ=None

            bridge_tag=(t.get('bridge') or 'no').strip().lower()
            is_bridge=bridge_tag not in ('','no') and not tunnel
            rail_bridge=is_bridge and bool(t.get('railway'))
            extra_hw_bridge=is_bridge and typ is None and (
                way in ('cycleway','bridleway','steps') or way.endswith('_link')
            )
            standalone_bridge_way=(
                (t.get('man_made')=='bridge' or is_bridge)
                and typ is None and not rail_bridge and not extra_hw_bridge
                and not a.is_closed() and not tunnel
            )
            w_name=alias(t,lang)
            w_kind=_wall_kind(t,w_name)
            # Closed ways without area=no are handled in the AREA branch to prevent duplicates.
            is_wall_way=bool(w_kind) and (not a.is_closed() or t.get('area')=='no') and t.get('building','no')=='no'

            if typ is None and not rail_bridge and not extra_hw_bridge and not standalone_bridge_way and not is_wall_way:
                continue
            first=a.nodes[0]
        else:
            building=t.get('building','no')!='no' or t.get('building:part','no')!='no'
            raw_b=(t.get('building') or t.get('building:part') or '').strip().lower()
            if building: typ='b'
            elif t.get('natural')=='water' or t.get('waterway')=='riverbank': typ='w'
            elif (t.get('natural') in ('wood','grassland','scrub') or t.get('leisure') in ('park','garden','golf_course')
                  or t.get('landuse') in ('forest','meadow','grass')): typ='g'
            elif t.get('landuse') in ('residential','industrial','commercial','retail'): typ='u'
            else: typ=None

            a_name=alias(t,lang)
            a_wall_kind=_wall_kind(t,a_name)
            a_is_bridge=(t.get('man_made')=='bridge')
            a_hist=(t.get('historic') or '').strip().lower()
            a_is_tower=(not building and t.get('man_made')=='tower')
            a_is_heritage=(
                not building and not a_wall_kind
                and (a_hist in _HERITAGE_HISTORIC or bool(t.get('heritage')) or t.get('amenity')=='place_of_worship')
            )

            if typ is None and not (a_wall_kind or a_is_bridge or a_is_tower or a_is_heritage):
                continue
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
            if not clip.intersects(g): continue
            if not clip.contains(g): g=g.intersection(clip)

            if line:
                layer_val=_parse_int(t.get('layer',''))
                level_val=_parse_int(t.get('level',''))
                underground=(layer_val is not None and layer_val<0) or (level_val is not None and level_val<0)
                covered=t.get('covered','no') not in ('','no')
                wid_str='w'+str(a.id)

                if is_wall_way:
                    h_obs=measure(t.get('height','')) or None
                    w_obs=measure(t.get('width','')) or None
                    w_tags=_pick_tags(t,('historic','barrier','wall','name','height','width'))
                    for part in parts(g,'LineString'):
                        if part.length<3: continue
                        mx,mz=part.interpolate(0.5,normalized=True).coords[0]
                        wall_lines.append({
                            'geom':part,'rid':wid_str,'kind':w_kind,'name':w_name,
                            'center':[round(mx,1),round(mz,1)],'is_line':True,'in_buildings':False,
                            'h_obs':h_obs,'w_obs':w_obs,'tags':w_tags,
                        })

                b_struct=(t.get('bridge:structure') or '').strip().lower()
                if not b_struct and bridge_tag in _BRIDGE_STRUCTURES:
                    b_struct=bridge_tag
                b_name=_alias_bridge(t,lang) if is_bridge or standalone_bridge_way else ''

                if rail_bridge or extra_hw_bridge or standalone_bridge_way:
                    mode='rail' if rail_bridge else ('pedestrian' if way in ('cycleway','bridleway','steps') else ('road' if extra_hw_bridge else 'bridge'))
                    bw=measure(t.get('width',''))
                    if bw<1 or bw>70: bw=10 if mode=='rail' else (4 if mode=='pedestrian' else 12)
                    b_tags=_pick_tags(t,('bridge','bridge:structure','bridge:support','bridge:name','man_made','highway','railway','layer','name'))
                    for part in parts(g,'LineString'):
                        if part.length<5: continue
                        bridge_ways.append({
                            'geom':part,'rid':wid_str,'is_area':False,'mode':mode,
                            'name':b_name,'structure':b_struct,'w':bw,'layer':layer_val,'tags':b_tags,
                        })

                if typ is None:
                    continue

                # Skip underground pedestrian/service walkways on flat terrain to prevent building clipping.
                if typ in (4,5,6) and underground:
                    continue

                for part in parts(g,'LineString'):
                    length=part.length
                    if length<3: continue
                    dist=part.distance(Point(0,0))
                    counts['roads' if typ!=7 else 'rivers']+=1
                    if typ==7 and length>=20:
                        water_geoms.append(part.simplify(4.0))

                    w=measure(t.get('width',''))
                    if w<1 or w>70: w=[26,20,14,11,7,3,5,27][typ]
                    bridge=int(is_bridge)

                    # Capture notable highway/pedestrian bridge clues BEFORE outer local-road distance pruning.
                    notable_bridge=False
                    if bridge and typ!=7 and (b_name or b_struct or length>=75.0):
                        mode='pedestrian' if typ==5 else 'road'
                        b_tags=_pick_tags(t,('bridge','bridge:structure','bridge:support','bridge:name','man_made','highway','layer','name'))
                        bridge_ways.append({
                            'geom':part,'rid':wid_str,'is_area':False,'mode':mode,
                            'name':b_name,'structure':b_struct,'w':w,'layer':layer_val,'tags':b_tags,
                        })
                        if b_struct or t.get('bridge:name') or length>=80.0 or (typ==5 and b_name):
                            notable_bridge=True

                    if not notable_bridge and ((typ>=4 and typ<=6 and dist>9000) or (typ==3 and dist>24000)):
                        continue
                    tol=1.5 if bridge else (1.2 if dist<5000 else 8)
                    pts=_compact_line(part.simplify(tol).coords)
                    if len(pts)<2: continue
                    streets.append([typ,w,pts,bridge])
                    street_meta.append((wid_str,notable_bridge))
                    alley=typ==6 and t.get('service')=='alley' and alias(t,lang)
                    if ((typ in (4,5) or alley) and 95<length<2200 and dist<8500
                        and t.get('access') not in ('no','private')
                        and t.get('foot') not in ('no','private')
                        and t.get('indoor')!='yes'
                        and not covered and not underground):
                        routes.append((part,alias(t,lang),typ,a.id,bridge))
                continue

            rid=('w' if a.from_way() else 'r')+str(a.orig_id())
            for poly in parts(g,'Polygon'):
                size=poly.area
                if size<5: continue
                x,z=poly.centroid.coords[0]
                dist=math.hypot(x,z)

                # Capture man_made=bridge deck footprints (may coexist with landuse/building tags).
                if a_is_bridge and size>=40.0:
                    b_struct=(t.get('bridge:structure') or '').strip().lower()
                    b_tag=(t.get('bridge') or '').strip().lower()
                    if not b_struct and b_tag in _BRIDGE_STRUCTURES: b_struct=b_tag
                    bridge_areas.append({
                        'geom':poly,'rid':rid,'is_area':True,'mode':'bridge',
                        'name':_alias_bridge(t,lang),'structure':b_struct,
                        'w':0.0,'layer':_parse_int(t.get('layer','')),
                        'tags':_pick_tags(t,('man_made','bridge','bridge:structure','bridge:name','layer','name')),
                    })

                if typ!='b':
                    if typ in ('w','g','u'):
                        threshold=1200 if dist<8000 else max(4500,min(40000,span*.15))
                        if size>=threshold:
                            areas.append([typ,round(size),rings(poly.simplify(2 if dist<8000 else max(5,span/4500)))])
                        if typ=='u' and size>=2500:
                            landuse_zones.append((poly,t.get('landuse','')))
                        if typ=='w' and size>=1200:
                            water_geoms.append(poly.simplify(3.0 if dist<8000 else 10.0))

                    # Non-building city wall / gate / rampart polygon (distinguish ribbon walls from city-enclosing rings).
                    if a_wall_kind and size<=200000.0:
                        perim=poly.exterior.length
                        est_w=2.0*size/max(perim,1.0)
                        h_obs=measure(t.get('height','')) or None
                        w_obs=measure(t.get('width','')) or None
                        w_tags=_pick_tags(t,('historic','barrier','wall','name','height','width'))
                        if a_wall_kind!='city_gate' and a.from_way() and t.get('area')!='yes' and est_w>80.0:
                            ext_line=LineString(poly.exterior.coords)
                            wall_lines.append({
                                'geom':ext_line,'rid':rid,'kind':a_wall_kind,'name':a_name,
                                'center':[round(x,1),round(z,1)],'is_line':True,'in_buildings':False,
                                'h_obs':h_obs,'w_obs':w_obs,'tags':w_tags,
                            })
                        elif (a_wall_kind=='city_gate' and size<=50000.0) or a_wall_kind!='city_gate':
                            wall_areas.append({
                                'geom':poly,'rid':rid,'kind':a_wall_kind,'name':a_name,
                                'center':[round(x,1),round(z,1)],'is_line':False,'in_buildings':False,
                                'h_obs':h_obs,'w_obs':w_obs,'tags':w_tags,
                            })
                    elif a_is_tower and size<=25000.0:
                        ttype=(t.get('tower:type') or '').strip().lower()
                        th,tsrc=height(t)
                        if a_name or (tsrc in ('h','l') and th>=30.0) or ttype in _TOWER_TYPES_ICONIC:
                            tower_areas.append({
                                'geom':poly,'rid':rid,'name':a_name,'center':[round(x,1),round(z,1)],
                                'h_obs':th if tsrc in ('h','l') else None,'source':tsrc,
                                'tags':_pick_tags(t,('man_made','tower:type','historic','height','name')),
                            })
                    elif a_is_heritage and 15.0<=size<=120000.0 and (a_name or size>=100.0):
                        th,tsrc=height(t)
                        heritage_areas.append({
                            'geom':poly,'rid':rid,'name':a_name,'center':[round(x,1),round(z,1)],
                            'kind':_heritage_kind('',a_hist,t.get('amenity',''),t.get('tourism',''),a_name),
                            'h_obs':th if tsrc in ('h','l') else None,'source':tsrc,
                            'tags':_pick_tags(t,('historic','heritage','amenity','religion','tourism','name')),
                        })
                    continue

                if t.get('building') in ('construction','ruins','demolished'): continue
                h,source=height(t)
                base_raw=measure(t.get('min_height','')) or 3.2*measure(t.get('building:min_level',''))
                base=base_raw if 0<=base_raw<h else 0
                name=alias(t,lang)
                mark=landmark(t,rid,h)
                if mark=='spire': h,source=450,'p'
                if mark in ('stadium','arches') and size<9000: mark=''
                if mark=='gate' and size>30000: mark=''
                if mark=='pagoda' and source=='e': h=28
                if mark in ('stadium','arches') and source=='e': h=30
                if mark and not name: mark=''
                if h<=base: base=0
                use=building_use(t)
                b_rings=rings(poly.simplify(.75 if dist<5500 else 1.8))
                item=[round(x,1),round(z,1),h,round(base,1),b_rings,rid,name,source,mark,use]
                buildings.append(item)
                look=facts.tagged(t)
                if look: looks[rid]=look
                bmeta.append({
                    'area':float(size),
                    'log_area':math.log(max(size,1.0)),
                    'bbox':poly.bounds,
                    'cls':_building_class(raw_b,use),
                    'raw_btype':raw_b,
                    'base_raw':float(base_raw),
                    'historic':(t.get('historic') or '').strip().lower(),
                    'heritage':(t.get('heritage') or '').strip().lower(),
                    'man_made':(t.get('man_made') or '').strip().lower(),
                    'tower_type':(t.get('tower:type') or '').strip().lower(),
                    'amenity':(t.get('amenity') or '').strip().lower(),
                    'religion':(t.get('religion') or '').strip().lower(),
                    'tourism':(t.get('tourism') or '').strip().lower(),
                    'clue_tags':_pick_tags(t,(
                        'building','building:part','building:use','historic','heritage',
                        'man_made','tower:type','amenity','religion','tourism','bridge','name'
                    )),
                })
                if mark: marks.append(item)
                if a_wall_kind and size<=50000.0:
                    wall_areas.append({
                        'geom':poly,'rid':rid,'kind':a_wall_kind,'name':name,
                        'center':[round(x,1),round(z,1)],'is_line':False,'in_buildings':True,
                        'h_obs':h if source in ('h','l','p') else None,
                        'w_obs':measure(t.get('width','')) or None,
                        'tags':_pick_tags(t,('historic','barrier','wall','building','name','height')),
                    })
        except (ValueError,RuntimeError,sh.errors.GEOSException,osm.InvalidLocationError):
            counts['skipped_geometry']+=1

    print('Raw',len(buildings),'building parts',len(streets),'line parts',len(routes),'route candidates',flush=True)
    if not buildings or not any(s[0]!=7 for s in streets):
        raise ValueError('No usable building/road data. Inspect the selected extract and boundary.')
    data=assemble(dict(
        buildings=buildings,bmeta=bmeta,marks=marks,streets=streets,street_meta=street_meta,
        areas=areas,routes=routes,counts=counts,clip=clip,span=span,ref=ref,local=local,
        budget=budget,landuse_zones=landuse_zones,water_geoms=water_geoms,
        wall_lines=wall_lines,wall_areas=wall_areas,bridge_ways=bridge_ways,
        bridge_areas=bridge_areas,tower_areas=tower_areas,heritage_areas=heritage_areas,
    ))
    data['finish']={b[5]:looks[b[5]] for b in data['buildings'] if b[5] in looks}
    return data

def assemble(d):
    buildings,marks,streets,areas,routes,counts,clip,span,ref=(d[k] for k in
        ('buildings','marks','streets','areas','routes','counts','clip','span','ref'))
    budget=_resolve_budget(d.get('budget',DEFAULT_BUDGET))
    bmeta=d.get('bmeta')
    if bmeta is None or len(bmeta)!=len(buildings):
        bmeta=[]
        for b in buildings:
            poly=_to_poly(b[4])
            area=float(poly.area) if poly is not None else 50.0
            bbox=poly.bounds if poly is not None else (b[0],b[1],b[0],b[1])
            bmeta.append({
                'area':area,'log_area':math.log(max(area,1.0)),'bbox':bbox,
                'cls':_building_class('',b[9]),'raw_btype':'','base_raw':float(b[3]),
                'historic':'','heritage':'','man_made':'','tower_type':'',
                'amenity':'','religion':'','tourism':'','clue_tags':{},
            })
    street_meta=d.get('street_meta')
    if street_meta is None or len(street_meta)!=len(streets):
        street_meta=[('',False)]*len(streets)

    rank={'spire':0,'arches':1,'pagoda9':0,'gate':3,'stadium':4,'pagoda':4,'church':5,'tower':6}
    highlights=[]
    for b in sorted(marks,key=lambda b:(rank[b[8]],math.hypot(b[0],b[1])/120-b[2])):
        if len(highlights)>=12: break
        if math.hypot(*b[:2])>30000: continue
        if sum(a[8]==b[8] for a in highlights)>=(4 if b[8]=='tower' else 2): continue
        if any(b[6]==a[6] or math.dist(b[:2],a[:2])<150 for a in highlights): continue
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
        if b[5] not in selected: b[8]=''

    # Avoid drawing underlying OSM parts through the simplified landmark.
    silhouettes=[]
    for b in highlights:
        if b[8] in ('spire','arches','pagoda9'):
            sp=_to_poly(b[4])
            if sp is not None:
                silhouettes.append((b[5],sp.buffer(2)))
    total=len(buildings)
    if silhouettes:
        hidden=set()
        coords=sh.points([b[:2] for b in buildings])
        for key,area in silhouettes:
            hidden.update(i for i in sh.contains(area,coords).nonzero()[0] if buildings[i][5]!=key)
        buildings=[b for i,b in enumerate(buildings) if i not in hidden]
        bmeta=[m for i,m in enumerate(bmeta) if i not in hidden]
        counts['suppressedParts']=len(hidden)

    # Upgrade missing-height estimates ('e') using labeled neighbors and bounded schematic tiers.
    _estimate_heights(buildings,bmeta,d.get('landuse_zones') or (),counts)

    # Pick a dense centre, without inventing missing buildings.
    tiles=Counter()
    for x,z,h,*_ in buildings:
        if math.hypot(x,z)<6000:
            tiles[(round(x/650),round(z/650))]+=1+min(h/32,10)**2
    center=[q*650 for q in max(tiles,key=tiles.get)] if tiles else (buildings[0][:2] if buildings else [0,0])
    if ref=='district': center=[0,0]

    # Build non-clipping obstacle trees for route selection (ground & low overhangs < 6m, landmark margins, water, walls).
    obstacles=[]; near_h=[]
    for b in buildings:
        if math.dist(b[:2],center)<6300 and b[3]<6.0:
            poly=_to_poly(b[4])
            if poly is None: continue
            if b[8] in ('spire','arches','pagoda9','pagoda','gate','stadium'):
                poly=poly.buffer(4.0)
            obstacles.append(poly)
            near_h.append(b[2])
    tree=sh.STRtree(obstacles) if obstacles else None

    water_polys=[]
    for w_geom in (d.get('water_geoms') or ()):
        if w_geom.geom_type in ('Polygon','MultiPolygon') and w_geom.distance(Point(center))<6300:
            water_polys.append(w_geom)
    water_tree=sh.STRtree(water_polys) if water_polys else None

    wall_obs=[]
    for wl in (d.get('wall_lines') or ()):
        if wl['kind']!='city_gate' and math.dist(wl['center'],center)<6300:
            wall_obs.append(wl['geom'].buffer(3.0))
    for wa in (d.get('wall_areas') or ()):
        if wa['kind']!='city_gate' and not wa.get('in_buildings') and math.dist(wa['center'],center)<6300:
            wall_obs.append(wa['geom'].buffer(1.5))
    wall_tree=sh.STRtree(wall_obs) if wall_obs else None

    best=None; walks=[]
    for item in routes:
        if len(item)==5:
            line,name,kind,wid,is_bridge=item
        else:
            line,name,kind,wid=item
            is_bridge=0
        mid=line.interpolate(.5,normalized=True)
        dist=math.dist(mid.coords[0],center)
        if dist>5000 or not line.is_simple: continue
        if line.length>620: line=substring(line,line.length/2-280,line.length/2+280)
        cpts=_compact_line(line.coords)
        if len(cpts)<2: continue
        cline=LineString(cpts)
        if cline.length<80 or not cline.is_simple: continue
        if tree is not None:
            if len(tree.query(cline,predicate='intersects')): continue
            if not len(tree.query(cline.buffer(2.8),predicate='intersects')):
                clearance_tier=2
            elif not len(tree.query(cline.buffer(1.5),predicate='intersects')):
                clearance_tier=1
            elif not len(tree.query(cline.buffer(0.6),predicate='intersects')):
                clearance_tier=0
            else:
                continue
        else:
            clearance_tier=2
        if not is_bridge and water_tree is not None and len(water_tree.query(cline.buffer(1.0),predicate='intersects')):
            continue
        if wall_tree is not None and len(wall_tree.query(cline.buffer(1.5),predicate='intersects')):
            continue
        cmid=cline.interpolate(.5,normalized=True)
        around=tree.query(cmid.buffer(210),predicate='intersects') if tree is not None else ()
        if not len(around): continue
        score=(sum(min(6,near_h[int(i)]/22) for i in around)
               +min(380,cline.length)/9-dist/44+12*(kind==5)+14*bool(name))
        cand=(clearance_tier,score,cpts,cline,name,wid)
        if ref=='district' and clearance_tier and cline.length>=100: walks.append((name,cline,cpts,wid))
        if kind!=6 and (not best or (cand[0],cand[1])>(best[0],best[1])): # Alleys only serve a styled old quarter.
            best=cand

    route=None
    route_wid=''
    if best:
        _,__,cpts,cline,name,wid=best
        route_wid='w'+str(wid)
        route=dict(points=cpts,length=round(cline.length),name=name,id=route_wid)
        if ref!='district':
            center=compact([cline.interpolate(.5,normalized=True).coords[0]])[0]

    # Build independent context clues (walls / bridges / towers / heritage) from raw OSM tags.
    walls_ctx,wall_rids=_build_walls_context(d.get('wall_lines') or (),d.get('wall_areas') or (),center)
    bridges_ctx,bridge_way_rids=_build_bridges_context(
        d.get('bridge_ways') or (),d.get('bridge_areas') or (),d.get('water_geoms') or (),center,highlights
    )
    towers_ctx,tower_rids=_build_towers_context(buildings,bmeta,d.get('tower_areas') or (),center,ref)
    heritage_ctx,heritage_rids=_build_heritage_context(
        buildings,bmeta,d.get('heritage_areas') or (),wall_rids | tower_rids,center,highlights
    )
    context={
        'version':1,
        'walls':walls_ctx,
        'bridges':bridges_ctx,
        'towers':towers_ctx,
        'heritage':heritage_ctx,
    }
    context_rids=wall_rids | tower_rids | heritage_rids

    # Deterministic priority + grid-covered sampling (no ID-hash scattering).
    picked_indices=_select_buildings(
        buildings,bmeta,highlights,selected,context_rids,streets,route,center,span,budget,counts
    )
    kept=[buildings[i] for i in picked_indices]
    kept_rids={b[5] for b in kept}
    _prune_context_rids(context,kept_rids)

    def close(pt,r):
        return math.dist(pt,center)<r or any(math.dist(pt,b[:2])<r*.50 for b in highlights)

    narrow_canals(streets,buildings)
    kept_streets=[]
    for s,(swid,notable_b) in zip(streets,street_meta):
        pts=s[2]
        mid_pt=pts[len(pts)//2]
        if (s[0] in (0,1,2,3,7)
            or close(pts[0],2900)
            or close(mid_pt,2900)
            or (route_wid and swid==route_wid)
            or (notable_b and swid in bridge_way_rids)):
            kept_streets.append(s)

    areas.sort(key=lambda e:e[1],reverse=True)
    for k,v in (
        ('inputBuildings',total),
        ('drawnBuildings',len(kept)),
        ('buildingBudget',budget),
        ('drawnLines',len(kept_streets)),
        ('drawnAreas',min(5500,len(areas))),
        ('contextWalls',len(walls_ctx)),
        ('contextBridges',len(bridges_ctx)),
        ('contextTowers',len(towers_ctx)),
        ('contextHeritage',len(heritage_ctx)),
    ):
        counts[k]=v
    counts.update(Counter(b[7] for b in kept))
    return dict(
        boundary=[rings(p.simplify(max(1,span/3700))) for p in parts(clip,'Polygon')],
        source=ref,
        label=d['local'],
        bbox=clip.bounds,
        areas=areas[:5500],
        buildings=kept,
        roads=kept_streets,
        route=route,
        center=center,
        marks=[x[5] for x in highlights],
        stats=counts,
        context=context,
        walks=walks,
    )
