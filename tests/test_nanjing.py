"""CityForge 2.0: protect district selection, attribution, and the spatial joins."""
import sys, unittest, json, gzip, base64, hashlib
from pathlib import Path
import shutil, subprocess
import shapely as sh
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'scripts'))
import nanjing

class Nanjing(unittest.TestCase):
    def test_filters(self):
        # First touching base structure, next across road, next in water, last two duplicate.
        a=[sh.box(x,0,x+3,3) for x in [0,4,8,12,13]]
        self.assertEqual(nanjing.keep_shapes(a,[sh.box(-2,0,-.5,3)],
             [sh.box(5,2,6,8)],[sh.box(9,-1,12-0.1,4)]),[3])
        self.assertEqual(nanjing.keep_shapes([],[],[],[]),[])
    def test_isolation(self):
        for d in [dict(id=1,country='CN'),dict(id=1799962,country='US'),
             dict(id=1799962,country='CN',origin=[118,33],bbox=[-800,-800,800,800])]:
            nanjing.enhance(d)
            self.assertNotIn('nj',d)
    def test_district_and_idempotence(self):
        d=dict(id=1799962,country='CN',origin=[118.77778,32.06167],scope='district',
               bbox=[-800,-800,800,800],areas=[],roads=[],marks=[],buildings=[],
               stats=dict(inputBuildings=0,drawnBuildings=0))
        nanjing.enhance(d)
        s=d['nj']; w,h=s['grid'][-2:]
        self.assertLessEqual(max(w,h),116)
        self.assertEqual(len(base64.b64decode(s['cells'])),w*h)
        count=len(d['buildings'])
        self.assertGreater(count,100)
        for b in d['buildings']:
            self.assertEqual(b[7],'c')
            self.assertTrue(sh.box(*d['bbox']).covers(nanjing.polygon(b[4])))
        nanjing.enhance(d)
        self.assertEqual(count,len(d['buildings']))
    def test_field_not_covered(self):
        d=dict(id=1799962,country='CN',origin=[118.77778,32.06167],scope='district',
             bbox=[-5700,5500,-5250,5810],areas=[],roads=[],marks=[],buildings=[],
             stats=dict(inputBuildings=0,drawnBuildings=0))
        nanjing.enhance(d)
        self.assertEqual(d['stats']['c'],0)
    def test_scope(self):
        scope=json.loads((ROOT/'LICENSES/scope.json').read_text())['files']
        self.assertNotIn('assets/nanjing.cmab.gz',scope)
        for f,entry in scope.items():
            self.assertEqual(hashlib.sha256((ROOT/f).read_bytes()).hexdigest(),entry['candidateSHA256'])
        self.assertIn('Apache License',(ROOT/'LICENSES/Apache-2.0.txt').read_text())
        self.assertIn('7 个自然日',(ROOT/'LICENSES/CITYFORGE-COMMUNITY-1.0.md').read_text())
        with gzip.open(ROOT/'assets/nanjing.land.gz') as f:self.assertEqual(len(f.read()),2048**2)

    @unittest.skipUnless(shutil.which("node"), "Optional Node.js renderer test")
    def test_neighbour_field(self):
        """Local glass heights use scene coordinates, even/odd courtyards and stable overdraw."""
        source=(ROOT/'assets/land.mjs').read_text()
        source=source[source.index('function makeNeighbourField('):]
        test=r"""
const assert = require('node:assert/strict');
const D={nj:true,quality:'light',buildings:[]};
assert.equal(makeNeighbourField(),null);
D.quality='balanced';D.nj=false;
assert.equal(makeNeighbourField(),null);
D.nj=true;
const local=true,span=1600,left=-300,right=1300,top=200,bottom=1800;
const groundAt=(x,z)=>x===800?-25:6;
const log=[],ctx={setTransform(...m){this.xf=m},beginPath(){this.rings=0},
  moveTo(){this.rings++},lineTo(){},closePath(){},
  fill(rule){log.push([this.fillStyle,rule,this.rings])}};
const document={createElement:()=>({getContext:()=>ctx})};
const T={CanvasTexture:class {constructor(c){this.image=c}},Vector4:class {constructor(...v){this.values=v}}};
const ring=[[410,700],[425,700],[425,735],[410,735]];
D.buildings=[[420,721,630,0,[ring]],[420,721,90,0,[ring,ring]],
             [420,721,3,0,[ring]],[800,721,10,0,[ring]],[8900,721,210,0,[ring]]];
const {tex,rect}=makeNeighbourField();
assert.equal(tex.image.width,1024);
assert.equal(tex.flipY,false);
assert.equal(tex.generateMipmaps,false);
assert.deepEqual(rect.values,[-316,184,1/1632,1/1632]);
assert.deepEqual(log,[['rgb(0,0,0)','evenodd',1],['rgb(48,0,0)','evenodd',2],['rgb(255,0,0)','evenodd',1]]);
"""
        subprocess.run(['node','-'],input=source+'\n'+test,text=True,check=True,timeout=15)
