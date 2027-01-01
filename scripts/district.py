"""Bounded neighborhood requests. Never fetch an administrative or regional map here."""
import math
import re
from urllib.parse import urlencode
from xml.etree import ElementTree
from sources import fetch, norm

# OpenStreetMap contributors, ODbL. Station, temple and tower footprint centroid.
PRESETS={
 '紫峰大厦':(32.0628785,118.7777925,'https://www.openstreetmap.org/way/1567789358'),
 '新街口':(32.0435852,118.7789021,'https://www.openstreetmap.org/node/9164163247'),
 '夫子庙':(32.0216367,118.7837804,'https://www.openstreetmap.org/way/590937998'),
}
ENDPOINT='https://overpass-api.de/api/interpreter'

def locate(args, place):
    area=args.area.strip()
    if norm(area) in ('全城','全市','整座城市','whole city','全部','整个城市',norm(args.name)) or area=='整个'+args.name:
        raise ValueError('请给出具体片区。仅当用户明确要求整座城市时使用 --whole-city。')
    if not area or len(area)>100 or any(ord(c)<32 for c in area):
        raise ValueError('Provide a public district or landmark name.')
    preset=area.removesuffix('周边').removesuffix('附近').removesuffix('片区')
    if preset.casefold()=='zifeng tower':preset='紫峰大厦'
    if args.center is not None:
        lat,lon=args.center
        source=args.center_source or 'User-supplied WGS84 center'
        if args.center_source and not re.fullmatch(r'https://[^\s<>?#@]+',source):
            raise ValueError('Use a public HTTPS reference without query parameters or credentials.')
    elif place['id']==1799962 and preset in PRESETS:
        lat,lon,source=PRESETS[preset]
    else:
        raise ValueError('请先核对该城市地标的 WGS84 坐标，使用 --center 纬度 经度。不会下载全城地图。')
    if not(-84<=lat<=84 and -179.8<=lon<=179.8):
        raise ValueError('Invalid WGS84 latitude/longitude.')
    km=math.hypot((place['lat']-lat)*111.195,(place['lon']-lon)*111.32*math.cos(math.radians(lat)))
    if km>150:raise ValueError('Center is too far from the city. Check city, coordinate order and CRS.')
    half=args.size/2
    dx=half/(111320*math.cos(math.radians(lat)))
    dy=half/111195
    return dict(place,lat=lat,lon=lon,area=area,center_source=source,
                bounds=(lon-dx,lat-dy,lon+dx,lat+dy))

def region(args,place):
    w,s,e,n=place['bounds']
    bbox=','.join(f'{x:.7f}' for x in (s,w,n,e))
    print(f"片区 {place['area']} · {args.size} × {args.size} m · WGS84 {bbox}",flush=True)
    if args.pbf:
        if not args.pbf.is_file():raise ValueError('Missing local extract.')
        return 'district','Local OSM extract (clipped to the requested district)',args.pbf
    if args.plan:
        print('Overpass · district only. No regional download.')
        return 'district',ENDPOINT,None
    # Numeric bbox only. No user text, administrative relations or recursive region expansion.
    query=(f'[out:xml][timeout:40][bbox:{bbox}];'
           '(way[~"^(building|building:part|highway|waterway|natural|landuse|leisure)$"~"."];'
           'rel[type=multipolygon][~"^(building|building:part|natural|waterway|landuse|leisure)$"~"."];);'
           '(._;>;);out body;')
    filename='neighborhood-v1-'+bbox.replace(',','_')+'.osm'
    try:
        path=fetch(args,ENDPOINT+'?'+urlencode({'data':query}),filename,min(args.max_mb,40))
        with path.open('rb') as f:
            start=f.read(2048).lower()
        if b'<osm ' not in start or b'<!doctype' in start or b'<!entity' in start:
            raise ValueError('Invalid district map.')
        ways=0
        for _,el in ElementTree.iterparse(path):
            if el.tag=='meta':place['snapshot']=el.get('osm_base','unknown')
            if el.tag=='remark':raise ValueError('Incomplete map response.')
            if el.tag=='way':ways+=1
            el.clear()
        if not ways:raise ValueError('No map ways in district.')
    except (ValueError,ElementTree.ParseError) as exc:
        raise ValueError(f'{exc} 片区取图失败。可重试新缓存，或提供本地 --pbf。不会改下区域包。') from None
    return 'district',ENDPOINT+' (bbox S,W,N,E '+bbox+')',path
