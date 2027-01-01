"""Real colours and finishes: read map tags, and validate a small researched sheet of notable buildings."""
import json
import re

WALLS=('curtain','bands','ribs','grid','weave','mall','flats','plain')
NAMED=dict(white='#f4f3ee',grey='#9b9d9e',gray='#9b9d9e',lightgrey='#c9cacb',lightgray='#c9cacb',darkgrey='#6b6e70',darkgray='#6b6e70',
           silver='#c0c4c7',black='#33363a',red='#a8483c',maroon='#7d3b34',brown='#8a6249',beige='#e2d6bd',cream='#efe6d0',yellow='#dcc27a',
           orange='#c98a52',tan='#cbb08a',blue='#5d82a8',lightblue='#a9c6d8',green='#6f9478',pink='#d8b0a6',ivory='#f0ebdc')
# Used only when the map names a material but no colour.
STUFF=dict(brick='#a4705d',concrete='#b9b6af',sandstone='#cdb591',limestone='#d6cfbf',stone='#c4bcae',plaster='#ebe7dc',metal='#b4bcc2',steel='#b4bcc2')

def colour(text):
    text=str(text or '').strip().lower().replace(' ','').replace('_','')
    if re.fullmatch('#[0-9a-f]{6}',text): return text
    if re.fullmatch('#[0-9a-f]{3}',text): return '#'+''.join(c*2 for c in text[1:])
    return NAMED.get(text,'')

def tagged(tags):
    """Finish recorded on the map itself, or an empty dict."""
    material=(tags.get('building:material') or tags.get('building:facade:material') or '').strip().lower()
    shape=(tags.get('roof:shape') or '').strip().lower()
    out={}
    wall=colour(tags.get('building:colour') or tags.get('building:color')) or STUFF.get(material,'')
    roof=colour(tags.get('roof:colour') or tags.get('roof:color'))
    if wall: out['w']=wall
    if roof: out['r']=roof
    if material in ('glass','mirror'): out['k']='curtain'
    if shape: out['f']='flat' if shape in ('flat','skillion') else 'pitched' if shape in ('gabled','hipped','half-hipped','gambrel','mansard') else 'other'
    if out: out['s']='m'
    return out

def check(raw):
    def bad(text): raise ValueError('buildings.json：'+text+'。见 references/buildings.md')
    if not isinstance(raw,dict) or set(raw)-{'items'} or not isinstance(raw.get('items'),list): bad('需要 {"items": [...]}')
    if not 1<=len(raw['items'])<=60: bad('items 要有 1 到 60 栋楼')
    seen=set(); out=[]
    for row in raw['items']:
        if not isinstance(row,dict): bad('每栋楼需要一个对象')
        name=row.get('name')
        if not isinstance(name,str) or not 0<len(name.strip())<=60: bad('每栋楼都要有 name')
        extra=set(row)-{'ids','name','height','floors','wall','roof','facade','top','basis','sources'}
        if extra: bad(name+' 有不认识的字段 '+'、'.join(sorted(extra)))
        ids=row.get('ids')
        if not isinstance(ids,list) or not 1<=len(ids)<=60 or not all(isinstance(i,str) and re.fullmatch(r'[wr]\d{1,14}',i) for i in ids): bad(name+' 的 ids 要写 OSM 编号，例如 ["w123"]')
        if len(ids)!=len(set(ids)) or seen&set(ids): bad(name+' 的编号重复')
        seen|=set(ids)
        for key,top in (('height',1000),('floors',180)):
            v=row.get(key)
            if key in row and not(type(v) in (int,float) and 1<=v<=top): bad(f'{name} 的 {key} 不合理')
        if row.get('floors') is not None and type(row['floors']) is not int: bad(name+' 的 floors 要写整数')
        for key in ('wall','roof'):
            if key in row and not(isinstance(row[key],str) and re.fullmatch('#[0-9a-fA-F]{6}',row[key])): bad(f'{name} 的 {key} 要写 #RRGGBB')
        if 'facade' in row and row['facade'] not in WALLS: bad(f'{name} 的 facade 只能是 '+'、'.join(WALLS))
        if 'top' in row and row['top'] not in ('plain','crown'): bad(name+' 的 top 只能是 plain 或 crown')
        if not isinstance(row.get('basis'),str) or not 0<len(row['basis'].strip())<=300: bad(name+' 要写 basis，说明依据')
        links=row.get('sources')
        if not isinstance(links,list) or not 1<=len(links)<=6 or not all(isinstance(u,str) and re.fullmatch(r'https://[^\s<>"@]{4,300}',u) for u in links): bad(name+' 要有 1 到 6 个公开 https 来源')
        if not any(k in row for k in ('height','floors','wall','roof','facade','top')): bad(name+' 没有可用的资料')
        out.append(row)
    return out

def load(path):
    if path.stat().st_size>100000: raise ValueError('buildings.json 太大。')
    try: return check(json.loads(path.read_text(encoding='utf8')))
    except json.JSONDecodeError as exc: raise ValueError(f'buildings.json 第 {exc.lineno} 行格式不对。') from None

def apply(data,items):
    """Put the sheet on matching buildings. Returns names that matched nothing, so mistakes are visible."""
    byid={b[5]:b for b in data['buildings']}; finish=data.setdefault('finish',{}); missed=[]; used=list(data.get('facts',()))
    for row in items:
        hits=[byid[i] for i in row['ids'] if i in byid]
        if not hits: missed.append(row['name']); continue
        ref=dict(name=row['name'],basis=row['basis'],sources=row['sources'],ids=[q[5] for q in hits])
        if ref not in used: used.append(ref)
        peak=max(b[2] for b in hits)
        for b in hits:
            look=dict(finish.get(b[5],{}))
            for key,field in (('w','wall'),('r','roof'),('k','facade'),('t','top')):
                if field in row: look[key]=row[field]
            # A sheet that only corrects the height must not relabel a map colour.
            if any(k in row for k in ('wall','roof','facade')): look['s']='p'
            previous=b[7]
            if 'height' in row:
                # Scale stacked parts together so a mapped crown stays on its tower.
                if row['height']!=peak:
                    b[2]=round(b[2]*row['height']/peak,1); b[3]=round(b[3]*row['height']/peak,1)
                b[7]='p'
            elif 'floors' in row and b[7]=='e' and not b[3]: b[2],b[7]=round(row['floors']*3.2,1),'l'
            if 'floors' in row and not b[3]: look['n']=max(1,round(row['floors']*b[2]/max(q[2] for q in hits)))
            if previous!=b[7] and 'stats' in data:
                stats=data['stats']
                stats[previous]=max(0,stats.get(previous,0)-1)
                stats[b[7]]=stats.get(b[7],0)+1
            if look: finish[b[5]]=look
    data['facts']=used
    for m in data.get('marks',()): # Landmark list repeats the height.
        if isinstance(m,list) and len(m)>5 and m[5] in byid: m[2]=byid[m[5]][2]
    return missed

def note(data):
    look=data.get('finish') or {}
    text=(f"Colours or finishes taken from map tags: {sum(v.get('s')=='m' for v in look.values())} building parts. "
          f"From the researched sheet: {sum(v.get('s')=='p' for v in look.values())} building parts. All other colours are illustrative by building type.\n")
    for row in data.get('facts',()):
        text+=f"{row['name']} | {row['basis']}\n"+''.join(u+'\n' for u in row['sources'])
    return text
