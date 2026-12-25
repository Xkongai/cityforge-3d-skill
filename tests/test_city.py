import sys
import unittest
import tempfile
import zipfile
from pathlib import Path
from types import SimpleNamespace as NS
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import sources
import geo
import build
from shapely.geometry import Polygon, Point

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

if __name__=='__main__':unittest.main()
