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
 def test_check_pristine(self):
    report=json.loads(self.run_cli('--check').stdout)
    self.assertFalse(report['local_env'])
    self.assertEqual(report['active_environment'],'current')
    self.assertEqual(report['project_versions'],{})
 def test_check_reads_project_metadata_without_running_it(self):
    with tempfile.TemporaryDirectory() as root:
        cache=Path(root)/'空 项目'
        venv=cache/'env'
        exe=venv/('Scripts/python.exe' if sys.platform=='win32' else 'bin/python')
        exe.parent.mkdir(parents=True)
        exe.touch()
        site=venv/('Lib/site-packages' if sys.platform=='win32' else 'lib/python3.12/site-packages')
        expected=dict(line.split('==') for line in (S/'requirements.txt').read_text().splitlines() if line)
        for name,version in expected.items():
            folder=site/f'{name}-{version}.dist-info'
            folder.mkdir(parents=True)
            (folder/'METADATA').write_text(f'Name: {name}\nVersion: {version}\n')
        check=lambda:json.loads(self.run_cli('--cache',str(cache),'--check').stdout)
        report=check()
        self.assertTrue(report['local_env'])
        self.assertEqual(report['project_versions'],expected)
        self.assertTrue(report['project_pins_match'])
        (folder/'METADATA').write_text(f'Name: {name}\nVersion: 0.0.1\n')
        self.assertFalse(check()['project_pins_match'])
 def test_prompt(self):
    self.assertIn('哪个城市',self.run_cli().stdout)
    self.assertIn('夫子庙',self.run_cli('南京').stdout)
    self.assertIn('片区',self.run_cli('其他城市').stdout)
 def test_three_choices_before_any_download(self):
    for flags in ([], ['南京'], ['Nanjing'], ['武汉']):
        with self.subTest(flags=flags):
            r=self.run_cli(*flags)
            self.assertEqual(r.returncode,0)
            for choice in ('1 片区','2 全城','3 指定地点','未下载地图'):
                self.assertIn(choice,r.stdout)
            self.assertLess(r.stdout.index('1 片区'),r.stdout.index('2 全城'))
            self.assertIn('推荐',r.stdout)
            if '武汉' in flags:self.assertNotIn('紫峰',r.stdout)
    self.assertIn('南京全城',self.run_cli('南京').stdout)
    self.assertIn('2 Whole city',self.run_cli('Nanjing','--lang','en').stdout)
 def test_landmark_is_local_and_exclusive(self):
    self.assertIn('--landmark', self.run_cli('--help').stdout)
    for flags in (['--area','新街口'],['--whole-city'],['--region','asia']):
        self.assertNotEqual(self.run_cli('南京','--landmark','紫峰大厦',*flags).returncode,0)
    self.args.area='紫峰大厦'
    point=district.locate(self.args,self.place)
    self.assertAlmostEqual(point['lat'],32.0628785,places=6)
    self.assertIn('/way/1567789358',point['center_source'])
    with self.assertRaises(ValueError):district.locate(self.args,dict(self.place,id=17))
 def test_documented_choices_do_not_force_a_city(self):
    root=S.parent
    for path in ('SKILL.md','assets/city-prompt.txt','references/automatic.md','agents/openai.yaml'):
        doc=(root/path).read_text()
        for mode in ('片区','全城','指定地点'):self.assertIn(mode,doc)
        self.assertNotIn('先问「你想做哪个城市的哪个片区',doc)
    self.assertNotIn('这次先做南京新街口。',(root/'README.md').read_text())
 def test_conflicts(self):
    for flags in [('--area','新街口','--whole-city'),('--boundary','file'),('--region','a'),
                  ('--area','新街口','--size','5000'),('--whole-city','--center','31','119')]:
        self.assertNotEqual(self.run_cli('南京',*flags).returncode,0)
 def test_failed_setup_can_be_retried(self):
    import city
    with tempfile.TemporaryDirectory() as d:
        env=Path(d).resolve()/'cache'/'env'
        def run(cmd,**kw):
            if 'venv' in cmd:env.mkdir(parents=True);(env/'half').write_text('x');return
            raise subprocess.CalledProcessError(1,cmd)
        argv=['city.py','南京','--area','新街口','--output',d,'--cache',str(env.parent)]
        with patch('importlib.metadata.version',return_value='0'),patch.object(city.subprocess,'run',side_effect=run),patch.object(sys,'argv',argv):
            for _ in range(2):
                with self.assertRaises(SystemExit) as stop:city.main()
                self.assertIn('重新运行',str(stop.exception))
                self.assertEqual(list(env.parent.iterdir()),[])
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
