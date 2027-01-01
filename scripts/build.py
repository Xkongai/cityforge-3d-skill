# Modified for CityForge 3D 2.0.1. See NOTICE and SCOPE.md.
"""Create a portable offline viewer and an editable, attributable data snapshot."""
import csv
import datetime as dt
import json
import re
from pathlib import Path
from html import escape
from tempfile import TemporaryDirectory

import facts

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
    scene=(assets/'scene.mjs').read_text(encoding='utf8')
    for part in ('land','structures'):
        scene=scene.replace('// @CITYFORGE-2-'+part.upper()+'@',(assets/(part+'.mjs')).read_text(encoding='utf8'))
    notices='\n\n'.join((ROOT/path).read_text(encoding='utf8')
                         for path in ('ATTRIBUTION.md','NOTICE','LICENSE','SCOPE.md','LICENSES/CITYFORGE-COMMUNITY-1.0.md','LICENSES/Apache-2.0.txt','LICENSES/legacy.txt','DATA.md','LICENSES/scope.json'))
    credits=notices+'\n\nThree.js and OrbitControls\n'+lic
    fills={'IMPORTS':dumps(table),'SCENE':scene,
           'DATA':dumps(data),'LICENSE':escape(credits)}
    html=re.sub(r'@@(IMPORTS|SCENE|DATA|LICENSE)@@',lambda m:fills[m.group(1)],template)
    (out/'index.html').write_text(html,encoding='utf8')
    (out/'scene.json').write_text(dumps(data),encoding='utf8')
    (out/'CITYFORGE-LICENSES.txt').write_text(notices,encoding='utf8')
    (out/'THREE-LICENSE.txt').write_text(lic,encoding='utf8')

def build(args):
    import osmium, sources, geo, district, style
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
    quality=getattr(args,'quality','balanced')
    data=geo.load(place,pbf,args.boundary,lang,budget={'light':30000,'balanced':45000,'high':70000}[quality])
    data['quality']=quality
    stamp=dt.datetime.now(dt.timezone.utc)
    header=osmium.io.Reader(str(pbf))
    try: source_time=header.header().get('osmosis_replication_timestamp')
    finally:header.close()
    data.update(title=args.name.strip(),place=place['name'],country=place['cc'],lang=lang,
                id=place['id'],origin=[place['lon'],place['lat']],region=rid,osm=url,
                timestamp=source_time or place.get('snapshot','unknown'),built=stamp.isoformat(),version='2.0.1',
                references={k:v for k,v in REFS.items() if any(b[8]==k for b in data['buildings'])})
    if not args.whole_city:
        data.update(scope='district',district=place['area'],sideMetres=args.size,
                    centerSource=place['center_source'],title=args.name.strip()+' · '+place['area'])
    else:data['scope']='city'
    if data.get('id')==1799962 and data.get('country')=='CN' and not getattr(args,'osm_only',False):
        import nanjing
        nanjing.enhance(data)
    sheet=getattr(args,'buildings',None)
    if sheet:
        missed=facts.apply(data,sheet)
        print('Building sheet:',len(sheet)-len(missed),'matched',('• not found: '+'、'.join(missed)) if missed else '',flush=True)
    chosen=getattr(args,'style',None)
    walks=data.pop('walks',())
    if chosen:
        print('Style:',chosen['name'],'• old lane houses:',style.apply(data,chosen),flush=True)
        style.walk(data,walks)
    if not args.whole_city:
        gaps=geo.map_gaps(data)
        if gaps>=.25:data['gaps']=gaps
        if gaps>=.45:print(f'地图缺房提示：约 {gaps:.0%} 的沿街地块在公开地图里没有房屋。建议换一个画得更全的片区，或如实告诉用户空地是地图缺失。',flush=True)
    if not getattr(args,'flat',False):
        import relief
        relief.attach(args,data)
    terrain=('Simplified relief from Mapzen Terrain Tiles (Terrarium). https://registry.opendata.aws/terrain-tiles/ '
             'https://github.com/tilezen/joerd/blob/master/docs/attribution.md' if data.get('dem') else 'Flat terrain.')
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
            'Building height keys: h OSM tag, p published reference, l floors × 3.2 m, e estimated, not measured.\n'
            +(nanjing.SOURCES if data.get('nj') else '')+facts.note(data)+
            'Ground tint is illustrative. The Nanjing grid, when present, modulates colour and canopy placement. Trees, rooftop plant rooms and slopes are schematic. In the Nanjing Fuzimiao quarter, roof forms, gables, timber fronts, gateways and the screen wall are schematic.\n'
            +(style.note(chosen) if chosen else '')+
            'Landmark shapes use mapped positions with simplified structure. Bridge height, piers and spans are not surveyed.\n'
            f'{terrain} The walking route is for simulation only. In the Fuzimiao district it follows a schematic path to the main hall, through an opened gate bay. Objects are not surveyed.\n'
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
            'CityForge 3D · 2.0.1\n双击 index.html 离线打开。用支持 WebGL 2 的浏览器。无需启动服务器。\n'
            '在机位菜单切换光照和视角。地形、建筑外观和植被为简化示意。默认彩色。右上角可切换彩色和白模。屋顶与墙面按用途和高度示意配色。\n'
            'Color is on by default. Select Color or White to compare. Colors are illustrative.\n'
            'Open index.html in a WebGL 2 browser. No server or live network required.\n'
            'scene.json 为本次衍生数据库。网页内嵌快照，更新数据需重新生成页面。进度保存在 progress.json。\n'
            'Store your corrections in progress.json. To refresh the embedded snapshot, use scripts/rebuild.py.\n'
            'The area is approximate. A window is never an administrative boundary. See SOURCES.txt.\n',encoding='utf8')
        out.rename(target)
    print('Boundary:',data['source'],'Buildings:',s['drawnBuildings'],'/',s['inputBuildings'],
          'Route:',data['route']['length'] if data['route'] else 'none','m')
    print('Preview:',target/'index.html')
