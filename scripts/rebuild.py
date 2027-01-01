"""Re-embed an edited scene in a new HTML without touching the accepted version."""
import argparse
import datetime
import json
from pathlib import Path
# Modified for CityForge 3D 2.0.1. Resolve sibling modules under Python -I.
import sys
if sys.flags.safe_path:
    sys.path.insert(0,str(Path(__file__).resolve().parent))
from build import render
import facts

p=argparse.ArgumentParser()
p.add_argument('project',type=Path)
p.add_argument('--style',type=Path,help='Recolour with a style sheet, see references/style.md')
p.add_argument('--buildings',type=Path,help='Apply researched building finishes to the existing scene')
args=p.parse_args()
a=args.project
html=(a/'index.html').read_text(encoding='utf8')
imports=json.loads(html.split('<script type="importmap">',1)[1].split('</script>',1)[0])
data=json.loads((a/'scene.json').read_text(encoding='utf8'))
if args.buildings:
    try:
        rows=facts.load(args.buildings)
    except (ValueError,OSError) as exc:
        p.error(str(exc))
    missed=facts.apply(data,rows)
    if len(missed)==len(rows):
        p.error('未匹配到楼宇，请核对地图编号。No matching building IDs.')
    print('Building sheet:',len(rows)-len(missed),'matched',('• not found: '+'、'.join(missed)) if missed else '')
chosen=None
if args.style:
    try:
        import style
        chosen=style.load(args.style)
    except ImportError as exc:
        p.error('请使用首次生成时的 Python 环境。Use your CityForge environment for --style: '+str(exc))
if chosen:print('Style:',chosen['name'],'• old lane houses:',style.apply(data,chosen))
revision=a/('revision-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
revision.mkdir()
render(data,(imports,(a/'THREE-LICENSE.txt').read_text(encoding='utf8')),revision)
for name in ('README.txt','progress.json','SOURCES.txt'):
    (revision/name).write_bytes((a/name).read_bytes())
if chosen:
    with (revision/'SOURCES.txt').open('a',encoding='utf8') as f:f.write(style.note(chosen))
if args.buildings:
    with (revision/'SOURCES.txt').open('a',encoding='utf8') as f:
        f.write('\nUpdated building finishes (current totals and source history)\n'+facts.note(data))
print(revision/'index.html')
