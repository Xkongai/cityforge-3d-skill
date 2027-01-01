"""Local regression tests for overlays and the downloadable sample."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
import facts


def row(**updates):
    return dict(dict(name='Test', ids=['w1'], basis='Reference',
                     sources=['https://example.org/source'], wall='#557788'), **updates)


class Overlays(unittest.TestCase):
    def test_invalid_values(self):
        for extra in [dict(ids=['w1','w1']),dict(floors=None),dict(height=None),
                      dict(facade=None),dict(top=None)]:
            with self.subTest(extra=extra),self.assertRaises(ValueError):
                facts.check(dict(items=[row(**extra)]))

    def test_multiple_passes(self):
        data=dict(buildings=[[0,0,25,0,[],'w1','','e','','']],stats={'e':1})
        facts.apply(data,[row(height=55)])
        facts.apply(data,[row(name='Second',roof='#999999')])
        self.assertEqual(data['stats']['p'],1)
        self.assertEqual(data['stats']['e'],0)
        self.assertEqual(data['finish']['w1']['w'],'#557788')
        self.assertIn('Test',facts.note(data))

    def test_delivery(self):
        sheet=ROOT/'assets/xinjiekou.json'
        entries=facts.load(sheet)
        self.assertGreaterEqual(len(entries),5)
        self.assertIn('--buildings',(ROOT/'SKILL.md').read_text(encoding='utf8'))
        with tempfile.TemporaryDirectory() as d:
            a=Path(d)
            (a/'index.html').write_text('<script type="importmap">{}</script>', encoding='utf8')
            for file in ('README.txt','SOURCES.txt','THREE-LICENSE.txt'):
                (a/file).write_text('test',encoding='utf8')
            (a/'progress.json').write_text('{}',encoding='utf8')
            scene=a/'scene.json'
            ident=entries[0]['ids'][0]
            scene.write_text(json.dumps(dict(buildings=[[0,0,15,0,[],ident,'','e','','']],stats={'e':1})))
            before=scene.read_bytes()
            cmd=[sys.executable,'-B',str(ROOT/'scripts/rebuild.py'),d,'--buildings',str(sheet)]
            result=subprocess.run(cmd,text=True,capture_output=True,timeout=15)
            self.assertEqual(result.returncode,0,result.stderr)
            self.assertEqual(before,scene.read_bytes())
            build,=a.glob('revision-*')
            obj=json.loads((build/'scene.json').read_text(encoding='utf8'))
            self.assertIn(ident,obj['finish'])
            self.assertIn(entries[0]['basis'],(build/'SOURCES.txt').read_text(encoding='utf8'))
            scene.write_text('{"buildings":[]}')
            self.assertNotEqual(subprocess.run(cmd,capture_output=True,timeout=15).returncode,0)
            self.assertEqual(len(list(a.glob('revision-*'))),1)
