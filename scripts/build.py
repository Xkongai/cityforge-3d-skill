"""Create a portable offline viewer and an editable, attributable data snapshot."""
import csv
import datetime as dt
import json
import re
from pathlib import Path
from html import escape
from tempfile import TemporaryDirectory

import osmium

import sources
import geo
import district

ROOT=Path(__file__).resolve().parent.parent
REFS={
 'spire':'https://www.skyscraper.org/supertall/building/zifeng-tower/',
 'arches':'https://newtown.nanjing.gov.cn/xcyx/pzxc/wtpt/201703/t20170317_2110458.html',
 'pagoda9':'https://dfzb.suzhou.gov.cn/dfzb/szdq/201811/aa0d8f93533a4ff993a6f6f6db284f88.shtml'
}
def dumps(data):
    return json.dumps(data,ensure_ascii=False,allow_nan=False,separators=(',',':')).replace('<',r'\u003c')

def render(data,libs,out):
    table,lic=libs
    assets=ROOT/'assets'
    template=(assets/'view.html').read_text(encoding='utf8')
    notices='\n\n'.join((ROOT/path).read_text(encoding='utf8')
                         for path in ('NOTICE','LICENSE','LICENSES/legacy.txt'))
    credits=notices+'\n\nThree.js and OrbitControls\n'+lic
    fills={'IMPORTS':dumps(table),'SCENE':(assets/'scene.mjs').read_text(encoding='utf8'),
           'DATA':dumps(data),'LICENSE':escape(credits)}
    html=re.sub(r'@@(IMPORTS|SCENE|DATA|LICENSE)@@',lambda m:fills[m.group(1)],template)
    (out/'index.html').write_text(html,encoding='utf8')
    (out/'scene.json').write_text(dumps(data),encoding='utf8')
    (out/'CITYFORGE-LICENSES.txt').write_text(notices,encoding='utf8')
    (out/'THREE-LICENSE.txt').write_text(lic,encoding='utf8')

def build(args):
    place=sources.city(args)
    print('City:',place['name'],place['cc'],place['id'],flush=True)
    if args.whole_city:
        if args.area:raise ValueError('Choose only one scope.')
        rid,url,pbf=sources.region(args,place)
    else:
        if not args.area:raise ValueError('Select an area first.')
        place=district.locate(args,place)
        rid,url,pbf=district.region(args,place)
    if args.plan:return
    args.output.mkdir(parents=True, exist_ok=True)
    libs=sources.library(args)
    lang=args.lang or ('zh' if re.search('[\u3400-\u9fff]',args.name) else 'en')
    data=geo.load(place,pbf,args.boundary,lang)
    stamp=dt.datetime.now(dt.timezone.utc)
    header=osmium.io.Reader(str(pbf))
    try: source_time=header.header().get('osmosis_replication_timestamp')
    finally:header.close()
    data.update(title=args.name.strip(),place=place['name'],country=place['cc'],lang=lang,
                id=place['id'],origin=[place['lon'],place['lat']],region=rid,osm=url,
                timestamp=source_time or place.get('snapshot','unknown'),built=stamp.isoformat(),version='1.3.3',
                references={k:v for k,v in REFS.items() if any(b[8]==k for b in data['buildings'])})
    if not args.whole_city:
        data.update(scope='district',district=place['area'],sideMetres=args.size,
                    centerSource=place['center_source'],title=args.name.strip()+' · '+place['area'])
    else:data['scope']='city'
    name=re.sub('[^a-zA-Z0-9_-]+','-',place['name']).strip('-')[:40] or 'City'
    if not args.whole_city:name+="-Area"
    if not args.whole_city:
        name+='-'+re.sub(r'[^a-zA-Z0-9_一-鿿-]+','-',place['area'])[:30]
    slug=f"CityForge-{name}-{place['id']}-{stamp.strftime('%Y%m%d-%H%M%S-%f')}"
    target=args.output/slug
    with TemporaryDirectory(dir=args.output,prefix='.city-build-') as path:
        out=Path(path)
        render(data,libs,out)
        s=data['stats']
        (out/'SOURCES.txt').write_text(
            'Map and derived scene data © OpenStreetMap contributors • Open Database License 1.0\n'
            'https://www.openstreetmap.org/copyright\nhttps://opendatacommons.org/licenses/odbl/1-0/\n'
            f'OSM extract: {url}\nOSM snapshot: {data["timestamp"]}\nBoundary: {data["source"]}\n'
            f"Scope: {data['scope']} | Center: {data.get('centerSource','GeoNames')} | {data['origin']} (lon, lat)\n"
            'Projected, clipped, sampled and simplified. Downloadable local database: scene.json\n'
            'Building height keys: h OSM tag, p published reference, l floors × 3.2 m, e estimated by type.\n'
            'Illustrative colors based on use, height and feature ID. No measured facade or roof colors.\n'
            'Terrain is flat. This route is for simulation only. Objects are not surveyed.\n'
            'Location names and centres © GeoNames, CC BY 4.0 https://www.geonames.org/\n'
            'https://creativecommons.org/licenses/by/4.0/\n'
            f'Location record https://www.geonames.org/{place["id"]}/\n'
            'Viewer code: CITYFORGE-LICENSES.txt. Three.js r170 and OrbitControls: THREE-LICENSE.txt.\n'
            +'\n'.join(data['references'].values())+'\n',encoding='utf8')
        progress=json.loads((ROOT/'assets/progress.json').read_text(encoding='utf8'))
        progress.update(scope=data['scope'],district=data.get('district'),city=data['title'],language=lang,stage='preview',aoi=data['bbox'],origin=data['origin'],
                        current_candidate='index.html',crs='local equirectangular metres, x east / z south',
                        next_action='Verify overview, landmarks and path in a WebGL 2 browser. Ask for one correction.')
        (out/'progress.json').write_text(json.dumps(progress,ensure_ascii=False,indent=2),encoding='utf8')
        (out/'README.txt').write_text(
            'CityForge 3D · Standard 1.3.3\n双击 index.html 离线打开。用支持 WebGL 2 的浏览器。无需启动服务器。\n'
            '默认彩色。右上角可切换彩色和白模。屋顶与墙面按用途和高度示意配色。\n'
            'Color is on by default. Select Color or White to compare. Colors are illustrative.\n'
            'Open index.html in a WebGL 2 browser. No server or live network required.\n'
            'scene.json 为本次衍生数据库。网页内嵌快照，更新数据需重新生成页面。进度保存在 progress.json。\n'
            'Store your corrections in progress.json. To refresh the embedded snapshot, use scripts/rebuild.py.\n'
            'The area is approximate. A window is never an administrative boundary. See SOURCES.txt.\n',encoding='utf8')
        out.rename(target)
    print('Boundary:',data['source'],'Buildings:',s['drawnBuildings'],'/',s['inputBuildings'],
          'Route:',data['route']['length'] if data['route'] else 'none','m')
    print('Preview:',target/'index.html')
