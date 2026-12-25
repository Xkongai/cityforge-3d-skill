"""Re-embed an edited scene in a new HTML without touching the accepted version."""
import argparse
import datetime
import json
from pathlib import Path
from build import render

p=argparse.ArgumentParser()
p.add_argument('project',type=Path)
a=p.parse_args().project
html=(a/'index.html').read_text(encoding='utf8')
imports=json.loads(html.split('<script type="importmap">',1)[1].split('</script>',1)[0])
data=json.loads((a/'scene.json').read_text(encoding='utf8'))
revision=a/('revision-'+datetime.datetime.now().strftime('%Y%m%d-%H%M%S-%f'))
revision.mkdir()
render(data,(imports,(a/'THREE-LICENSE.txt').read_text(encoding='utf8')),revision)
for name in ('README.txt','progress.json','SOURCES.txt'):
    (revision/name).write_bytes((a/name).read_bytes())
print(revision/'index.html')
