"""Scope regression tests use isolated fixtures, never a public service."""
import json,sys,unittest,subprocess,tempfile
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import patch
S=Path(__file__).resolve().parents[1]/'scripts'
sys.path.insert(0,str(S))
import district,build,sources,geo

class Scope(unittest.TestCase):
 def setUp(self):
    self.place=dict(id=1799962,cc='CN',name='Nanjing',lat=32.05,lon=118.77)
    self.args=SimpleNamespace(name='南京',area='新街口',center=None,center_source=None,whole_city=False,
        plan=False,pbf=None,size=1600,max_mb=250,boundary=None,region=None,offline=True)
 def run_cli(self,*args):
    with tempfile.TemporaryDirectory() as d:
        t=subprocess.run([sys.executable,'-B',str(S/'city.py'),*args],cwd=d,capture_output=True,text=True,timeout=10)
        self.assertEqual(list(Path(d).iterdir()),[])
        return t
 def test_prompt(self):
    self.assertIn('哪个城市',self.run_cli().stdout)
    self.assertIn('夫子庙',self.run_cli('南京').stdout)
    self.assertIn('片区',self.run_cli('其他城市').stdout)
 def test_conflicts(self):
    for flags in [('--area','新街口','--whole-city'),('--boundary','file'),('--region','a'),
                  ('--area','新街口','--size','5000'),('--whole-city','--center','31','119')]:
        self.assertNotEqual(self.run_cli('南京',*flags).returncode,0)
 def test_no_region(self):
    with patch.object(sources,'fetch',side_effect=AssertionError):
        with self.assertRaises(ValueError):sources.region(self.args,self.place)
 def test_plan_routes(self):
    self.args.plan=True
    with patch.object(sources,'city',return_value=self.place),patch.object(sources,'region',return_value=('map','url',None)) as country,patch.object(sources,'fetch',side_effect=AssertionError):
        build.build(self.args)
        country.assert_not_called()
        self.args.area=None;self.args.whole_city=True
        build.build(self.args)
        country.assert_called_once()
 def test_area_bounds(self):
    for self.args.area in ('新街口','夫子庙'):
        d=district.locate(self.args,self.place)
        w,s,e,n=d['bounds']
        self.assertAlmostEqual((e-w)*geo.Frame(d).sx,1600,places=4)
        self.assertAlmostEqual((s-n)*geo.Frame(d).sz,1600,places=4)
 def test_offline_failure_stays_local(self):
    with patch.object(sources,'city',return_value=self.place),patch.object(sources,'region',side_effect=AssertionError),patch.object(district,'fetch',side_effect=ValueError('missing')) as m:
        with self.assertRaisesRegex(ValueError,'片区取图失败'):build.build(self.args)
        m.assert_called_once()
        self.assertIn('bbox',m.call_args.args[1])
        self.assertNotIn('南京',m.call_args.args[1])
 def test_other_place(self):
    self.args.area='另一地标'
    with self.assertRaises(ValueError):district.locate(self.args,self.place)
    self.args.center=(32.04,118.78)
    self.assertEqual(district.locate(self.args,self.place)['area'],self.args.area)
    self.args.center=(118,32)
    with self.assertRaises(ValueError):district.locate(self.args,self.place)
 def test_no_preset_transfer(self):
    with self.assertRaises(ValueError):district.locate(self.args,dict(self.place,id=123))
