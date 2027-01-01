import sys
import unittest
import tempfile
import zipfile
from pathlib import Path
from types import SimpleNamespace as NS
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import sources
import district
import geo
import build
import style
import facts
from shapely.geometry import LineString, Polygon, Point
import random
from collections import Counter

class City(unittest.TestCase):
    def setUp(self):
        tmp=tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root=Path(tmp.name)
        self.args=NS(cache=self.root,offline=True,name='河湾',country=None,id=None)
        (self.root/'map').mkdir()
        self.z=self.root/'map/cities15000.zip'
        def record(i,n,alt,lat,cc):
            return '\t'.join([str(i),n,n,alt,str(lat),'115.5','P','PPL',cc,'','01','','','',str(i*10000),'','','',''])+'\n'
        with zipfile.ZipFile(self.z,'w') as z:
            z.writestr('cities15000.txt', record(1,'River Bay','河湾',20,'AA')+
                       record(2,'River Bay','河湾',25,'BB')+record(3,'Elm','榆城市',42,'CC'))

    def test_ambiguous(self):
        with self.assertRaisesRegex(ValueError,'Multiple matches'): sources.city(self.args)
        self.args.country='AA'
        self.assertEqual(sources.city(self.args)['id'],1)
        self.args.country=None
        self.args.id=2
        self.assertEqual(sources.city(self.args)['lat'],25)
    def test_change_city(self):
        self.args.name='榆城'
        self.assertEqual(sources.city(self.args)['id'],3)
        self.args.name='River Bay'
        self.args.id=1
        self.assertEqual(sources.city(self.args)['lat'],20)
        self.args.name='Elm'
        with self.assertRaises(ValueError):sources.city(self.args)
    def test_unknown(self):
        self.args.name='No Such City'
        with self.assertRaisesRegex(ValueError,'no exact match'):sources.city(self.args)
    def test_missing_cache(self):
        previous=self.root/'index.html'
        previous.write_bytes(b'untouched')
        with patch.object(sources.requests,'get',side_effect=AssertionError):
            with self.assertRaisesRegex(ValueError,'Offline cache missing'):
                sources.fetch(self.args,'https://example.invalid','mock.pbf',1)
        self.assertEqual(previous.read_bytes(),b'untouched')
    def test_limits(self):
        (self.root/'map/huge').write_bytes(b'1'*(1024*1024+1))
        with self.assertRaisesRegex(ValueError,'size limit'):
            sources.fetch(self.args,'','huge',1)
    def test_use_for_colour(self):
        self.assertEqual(geo.building_use({'building':'yes','building:use':'school'}),'school')
        self.assertEqual(geo.building_use({'building:part':'office'}),'office')
        self.assertEqual(geo.building_use({'building':'warehouse'}),'warehouse')
        self.assertEqual(geo.building_use({'building':'yes'}),'')
        self.assertEqual(geo.building_use({'building':'unclassified'}),'')
    def test_height(self):
        self.assertEqual(geo.height({'height':'10 ft'}),(3.0,'h'))
        self.assertEqual(geo.height({'height':'unknown','building:levels':'8'}),(25.6,'l'))
        self.assertEqual(geo.height({'height':'-10'})[1],'e')
        self.assertEqual(geo.height({'height':'249','building:levels':'12'}),(249,'h'))
    def test_polygon(self):
        p=Polygon([(0,0),(6,0),(6,6),(0,6)],holes=[[(2,2),(4,2),(4,4),(2,4)]])
        r=geo.rings(p)
        self.assertEqual(len(r),2)
        self.assertFalse(Polygon(r[0],r[1:]).contains(Point(3,3)))
    def test_axes(self):
        f=geo.Frame(dict(lat=32,lon=118))
        p=f.project(Point(118.01,32.01))
        self.assertGreater(p.x,900);self.assertLess(p.y,-1100)
    def test_script_escape(self):
        import json
        trap='</script><script>marker</script>'
        self.assertNotIn('<',build.dumps(trap))
        self.assertEqual(json.loads(build.dumps(trap)),trap)
    def test_landmark_id(self):
        self.assertEqual(geo.landmark({'name':'紫峰大厦'},'w1567789358',450),'spire')
        self.assertNotEqual(geo.landmark({'name':'紫峰大厦'},'w22',30),'spire')
    def test_boundary(self):
        p=self.root/'bad.geojson'
        p.write_text('{"type":"Polygon","coordinates":[[[0,0],[0,1],[1,1],[1,0],[0,0]]]}')
        with self.assertRaisesRegex(ValueError,'boundary geometry'):
            geo.boundary(dict(lon=115,lat=20),None,p)
    def test_offline_licenses(self):
        from html import unescape
        build.render({}, ({}, 'Three.js fixture'), self.root)
        html=unescape((self.root/'index.html').read_text(encoding='utf8'))
        notices=(self.root/'CITYFORGE-LICENSES.txt').read_text(encoding='utf8')
        for path in ('NOTICE','LICENSE','LICENSES/legacy.txt'):
            text=(build.ROOT/path).read_text(encoding='utf8')
            self.assertIn(text,notices)
            self.assertIn(text,html)
        self.assertIn('Three.js fixture',html)
        self.assertEqual((self.root/'THREE-LICENSE.txt').read_text(encoding='utf8'),'Three.js fixture')
    def test_failed_integrity(self):
        (self.root/'map/three-0.170.0.tgz').write_bytes(b'wrong library')
        with self.assertRaisesRegex(ValueError,'mismatch'):sources.library(self.args)

def block(x,z,h,ref,w=16,mark='',name='',src='e'):
    r=w/2
    return [x,z,h,0,[[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]],ref,name,src,mark,'']

def town(buildings,marks=(),routes=(),budget=None):
    return dict(buildings=buildings,marks=list(marks),routes=list(routes),areas=[],counts=Counter(),
                streets=[[1,12,[[-900,0],[900,0]],0]],clip=Polygon([(-22000,-22000),(22000,-22000),(22000,22000),(-22000,22000)]),
                span=44000,ref='test',local='test',budget=budget or 45000)

class Sampling(unittest.TestCase):
    def make(self):
        rng=random.Random(4)
        rows=[block(rng.gauss(0,900),rng.gauss(0,900),rng.choice((9,18,40)),f'w{i}') for i in range(900)]
        # One lone building per remote cell once raised IndexError in the coverage pass.
        rows+=[block(6000+i*1700,9000+i*900,9,f'w{5000+i}') for i in range(8)]
        rows.append(block(300,300,180,'w9001',mark='tower',name='Tower',src='h'))
        return rows
    def draw(self,budget,shuffle=0):
        rows=self.make()
        if shuffle:random.Random(shuffle).shuffle(rows)
        marks=[b for b in rows if b[8]]
        return geo.assemble(town(rows,marks,budget=budget))
    def test_budget_tiers(self):
        got=[self.draw(n) for n in (150,400,700,5000)]
        self.assertEqual([len(d['buildings']) for d in got],[150,400,700,909])
        self.assertEqual([d['stats']['drawnBuildings'] for d in got],[150,400,700,909])
        for bad in (0,-1,1.5,True,'9'):
            with self.assertRaises(ValueError):geo._resolve_budget(bad)
    def test_isolated_cells(self):
        d=self.draw(300)
        self.assertTrue(any(b[0]>5000 for b in d['buildings']))
    def test_same_input_same_scene(self):
        ids=lambda d:sorted(b[5] for b in d['buildings'])
        self.assertEqual(ids(self.draw(300)),ids(self.draw(300)))
        self.assertEqual(ids(self.draw(300)),ids(self.draw(300,shuffle=8)))
    def test_marks_resolve(self):
        d=self.draw(150);drawn={b[5] for b in d['buildings']}
        self.assertEqual(d['marks'],['w9001'])
        self.assertLessEqual(set(d['marks']),drawn)
        for group in d['context'].values():
            if isinstance(group,list):
                for item in group:self.assertLessEqual(set(item.get('building_ids') or ()),drawn)
    def test_walk_avoids_buildings(self):
        blocked=LineString([(-100,0),(100,0)]);free=LineString([(-100,40),(100,40)])
        rows=[block(0,0,30,'w1'),block(0,80,30,'w2')]
        d=geo.assemble(town(rows,routes=[(blocked,'Blocked',5,11,0),(free,'Free',5,12,0)]))
        self.assertEqual(d['route']['id'],'w12')
        path=LineString(d['route']['points'])
        self.assertFalse(any(path.intersects(Polygon(b[4][0])) for b in d['buildings']))
        self.assertIsNone(geo.assemble(town(rows,routes=[(blocked,'Blocked',5,11,0)]))['route'])

class Style(unittest.TestCase):
    sheet=dict(name='灰砖灰瓦',basis='用户指定',old=dict(walls=['#8c8f8f'],roofs=['#5e666b'],floors=[1,1]))
    def scene(self,step):
        def house(x,z,h=11,src='e',use=''):return [x,z,h,0,[[[x-4,z-4],[x+4,z-4],[x+4,z+4],[x-4,z+4]]],f'w{x}{z}','',src,'',use]
        homes=[house(x,z) for x in range(0,300,step) for z in range(0,300,step)]
        return dict(stats={},buildings=homes+[house(152,152,45),house(154,150,9,'h'),house(148,150,9,'e','school')])
    def test_dense_lanes_only(self):
        d=self.scene(12);self.assertGreater(style.apply(d,style.check(self.sheet)),300)
        tower,measured,school=d['buildings'][-3:]
        self.assertEqual((tower[2],tower[9]),(45,''));self.assertEqual((measured[2],measured[9]),(9,'lane'));self.assertEqual((school[2],school[9]),(9,'school'))
        self.assertTrue(all(b[2]<5 for b in d['buildings'] if b[9]=='lane' and b[7]=='e'))
        d=self.scene(40);before=repr(d['buildings']);self.assertEqual(style.apply(d,style.check(self.sheet)),0);self.assertEqual(repr(d['buildings']),before)
    def test_walk_moves_into_lanes(self):
        from shapely.geometry import LineString
        d=self.scene(12);style.apply(d,style.check(self.sheet));d.update(district='x',route='old')
        walks=[('大街',LineString([(-300,900),(300,900)]),[[-300,900],[300,900]],1),('胡同',LineString([(6,0),(6,200)]),[[6,0],[6,200]],2)]
        style.walk(d,walks);self.assertEqual(d['route']['name'],'胡同')
        d['district']='大街';style.walk(d,walks);self.assertEqual(d['route']['name'],'大街')
    def test_missing_houses_are_reported(self):
        house=[30,30,9,0,[[[20,20],[40,20],[40,40],[20,40]]]]
        road=lambda x:[4,6,[[x,5],[x,55]],0]
        self.assertEqual(geo.map_gaps(dict(roads=[road(30)],buildings=[house])),0)
        self.assertEqual(geo.map_gaps(dict(roads=[road(30),road(900)],buildings=[house])),.5)
    def test_bad_sheets_are_explained(self):
        for change in (dict(old=dict(walls=['red'],roofs=['#000000'])),dict(old=None),dict(basis=''),dict(sources=['http://a.b']),dict(colour=1),dict(name='<x>'*30),
                       dict(old=dict(walls=['#ffffff'],roofs=['#000000'],floors=[2,9])),dict(old=dict(walls=['#ffffff'],roofs=['#000000'],roof='dome'))):
            with self.assertRaisesRegex(ValueError,'style.md'):style.check({**self.sheet,**change})
    def test_documented_examples(self):
        import json,re
        text=(Path(__file__).resolve().parents[1]/'references/style.md').read_text(encoding='utf8')
        sheets=[json.loads(x) for x in re.findall(r'~~~json\n(.*?)~~~',text,re.S)]
        self.assertGreaterEqual(len(sheets),4)
        for x in sheets:style.check(x)

class Canals(unittest.TestCase):
    def test_width_fits_between_houses(self):
        def house(x,z):return [x,z,8,0,[[[x-4,z-4],[x+4,z-4],[x+4,z+4],[x-4,z+4]]],'w1','','e','','']
        homes=[house(x,z) for x in range(0,300,20) for z in (-8,8)]
        canal,river,tagged,street=[7,27,[[0,0],[300,0]],0],[7,27,[[0,900],[300,900]],0],[7,12,[[0,0],[300,0]],0],[3,11,[[0,0],[300,0]],0]
        geo.narrow_canals([canal,river,tagged,street],homes)
        self.assertLess(canal[1],8);self.assertGreaterEqual(canal[1],4)
        self.assertEqual([river[1],tagged[1],street[1]],[27,12,11])

class Relief(unittest.TestCase):
    def data(self):return dict(origin=[118.7,32.0],bbox=[-800,-800,800,800],center=[0,0],scope='district',areas=[],roads=[],boundary=[])
    def test_missing_tiles_fall_back_to_flat(self):
        import relief
        d=self.data()
        with tempfile.TemporaryDirectory() as t:
            relief.attach(NS(cache=Path(t),offline=True,area='x',whole_city=False),d)
        self.assertNotIn('dem',d)
    def test_flat_never_requests_elevation(self):
        import relief
        stop=RuntimeError('render reached')
        place=dict(id=1,cc='AA',name='Town',lat=32.,lon=118.,center_source='test',area='x')
        for flat in (True,False):
            with self.subTest(flat=flat),tempfile.TemporaryDirectory() as t, \
                 patch.object(sources,'city',return_value=place),patch.object(district,'locate',return_value=place), \
                 patch.object(district,'region',return_value=('r','u',Path(t)/'m.osm')),patch.object(sources,'library',return_value=({}, '')), \
                 patch.object(geo,'load',return_value=dict(buildings=[],stats={},source='district')),patch.object(build,'render',side_effect=stop), \
                 patch.object(relief,'attach') as attach:
                (Path(t)/'m.osm').write_text('<osm version="0.6"/>')
                args=NS(name='Town',area='x',whole_city=False,plan=False,output=Path(t)/'out',lang='en',boundary=None,size=1600,flat=flat)
                with self.assertRaisesRegex(RuntimeError,'render reached'):build.build(args)
                self.assertEqual(attach.call_count,0 if flat else 1)

class Facts(unittest.TestCase):
    def row(self,**kw):
        return dict(dict(ids=['w1'],name='A',wall='#112233',basis='photo',sources=['https://example.org/a']),**kw)
    def test_map_tags(self):
        self.assertEqual(facts.tagged({'building:colour':'Grey','roof:shape':'flat'}),dict(w='#9b9d9e',f='flat',s='m'))
        self.assertEqual(facts.tagged({'building:colour':'#abc','building:material':'glass'}),dict(w='#aabbcc',k='curtain',s='m'))
        self.assertEqual(facts.tagged({'building':'yes'}),{})
        self.assertEqual(facts.tagged({'building:colour':'<script>'}),{})
    def test_sheet_is_strict(self):
        self.assertEqual(len(facts.check({'items':[self.row()]})),1)
        for bad in (dict(ids=['1']),dict(wall='red'),dict(facade='gold'),dict(sources=[]),dict(sources=['http://a.org']),dict(height=0),dict(height=True),dict(floors=2.5),dict(basis=''),dict(extra=1)):
            with self.assertRaises(ValueError): facts.check({'items':[self.row(**bad)]})
        with self.assertRaises(ValueError): facts.check({'items':[self.row(),self.row()]})
    def test_height_keeps_stacked_parts_together(self):
        b=lambda i,h,lo:[0,0,h,lo,[],i,'','h','','']
        data=dict(buildings=[b('w1',200,0),b('w2',220,200),b('w3',50,0)])
        self.assertEqual(facts.apply(data,[self.row(ids=['w1','w2'],height=110),self.row(ids=['w9'],name='缺')]),['缺'])
        self.assertEqual([q[2:4]+[q[7]] for q in data['buildings']],[[100,0,'p'],[110,100,'p'],[50,0,'h']])
        self.assertEqual(data['finish']['w1'],dict(w='#112233',s='p')); self.assertNotIn('w3',data['finish'])
        self.assertIn('https://example.org/a',facts.note(data))

if __name__=='__main__':unittest.main()
