"""Validate a small local style sheet and tag the old lanes it applies to. No city is hard-coded here."""
import json
import re

import shapely as sh
from shapely.geometry import Point

import geo

COLORS=dict(old=('walls','roofs'),city=('walls','lowRoofs','roofs','glass'))
CHOICES=dict(roof=('gable','flat'),gables=('plain','stepped','mixed'),facade=('lane','shop','home'),where=('dense','low'))

def check(raw):
    def bad(text): raise ValueError('style.json：'+text+'。见 references/style.md')
    if not isinstance(raw,dict): bad('需要一个 JSON 对象')
    extra=set(raw)-{'name','basis','sources','old','city'}
    if extra: bad('不认识的字段 '+'、'.join(sorted(extra)))
    text=lambda v,n:isinstance(v,str) and 0<len(v.strip())<=n and not any(ord(c)<32 for c in v)
    if not text(raw.get('name'),40): bad('name 要写风格名称，40 字以内')
    if not text(raw.get('basis'),200): bad('basis 要写依据，例如“用户指定”或查到的说法，200 字以内')
    links=raw.get('sources',[])
    if not isinstance(links,list) or len(links)>6 or not all(isinstance(u,str) and re.fullmatch(r'https://[^\s<>"@]{4,300}',u) for u in links): bad('sources 只能是最多 6 个公开 https 网址')
    if not raw.get('old') and not raw.get('city'): bad('old 和 city 至少填一组')
    out=dict(name=raw['name'].strip(),basis=raw['basis'].strip(),sources=links)
    for part,keys in COLORS.items():
        group=raw.get(part)
        if not group: continue
        if not isinstance(group,dict): bad(part+' 需要一个对象')
        known=set(keys)|({'trim','floors',*CHOICES} if part=='old' else set())
        if set(group)-known: bad(part+' 里不认识的字段 '+'、'.join(sorted(set(group)-known)))
        clean={}
        for key in keys:
            if key not in group:
                if part=='old': bad('old.'+key+' 要填颜色')
                continue
            value=group[key]
            if not isinstance(value,list) or not 1<=len(value)<=8 or not all(isinstance(c,str) and re.fullmatch('#[0-9a-fA-F]{6}',c) for c in value):
                bad(f'{part}.{key} 要写 1 到 8 个 #RRGGBB 颜色')
            clean[key]=value
        if part=='old':
            clean['trim']=group.get('trim','#59656e')
            if not isinstance(clean['trim'],str) or not re.fullmatch('#[0-9a-fA-F]{6}',clean['trim']): bad('old.trim 要写 #RRGGBB')
            for key,allowed in CHOICES.items():
                clean[key]=group.get(key,allowed[0])
                if clean[key] not in allowed: bad(f'old.{key} 只能是 '+'、'.join(allowed))
            floors=group.get('floors')
            if floors is not None:
                if not(isinstance(floors,list) and len(floors)==2 and all(type(n) is int for n in floors) and 1<=floors[0]<=floors[1]<=4): bad('old.floors 要写层数范围，例如 [1, 2]')
                clean['floors']=floors
        out[part]=clean
    return out

def load(path):
    if path.stat().st_size>20000: raise ValueError('style.json 太大。')
    try: return check(json.loads(path.read_text(encoding='utf8')))
    except json.JSONDecodeError as exc: raise ValueError(f'style.json 第 {exc.lineno} 行格式不对。') from None

def apply(data,style):
    """Attach the style and mark old lanes: many small low houses packed together. Returns how many were marked."""
    data['style']=style
    for b in data['buildings']:
        if b[9:]==['lane']: b[9]=''
    old=style.get('old'); count=0
    if old:
        fits=('','house','detached','terrace','retail','commercial','residential')
        low=[]
        for b in data['buildings']:
            if b[3] or b[8] or not 3<=b[2]<=14 or b[7]=='p' or (b[9] if len(b)>9 else '') not in fits: continue
            p=geo._to_poly(b[4])
            if p is not None and p.area<1200: low.append((b,p.area))
        if old['where']=='dense':
            small=[b[:2] for b,area in low if 15<area<260 and (len(b)<10 or b[9]!='residential')]
            points=sh.points(small) if small else []; tree=sh.STRtree(points)
            core=[p for p in points if len(tree.query(p.buffer(50),predicate='intersects'))>=20]
            zones=[z for z in geo.parts(sh.union_all([p.buffer(38) for p in core]),'Polygon') if z.area>=40000] if core else []
            tree=sh.STRtree(zones); low=[v for v in low if zones and len(tree.query(Point(v[0][:2]),predicate='within'))]
        for b,area in low:
            b[9:]=['lane']; count+=1
            if b[7]=='e' and 'floors' in old:
                # Still an estimate, and still labelled as one.
                a,z=old['floors']; n=sum(map(ord,str(b[5]))); tiny=area<40
                b[2]=round(3.9 if tiny else 3.1*(a+n%(z-a+1))+.6+n//7%4*.3,1)
    data['stats']['laneHouses']=count
    return count

def walk(data,walks):
    """Move the sample walk into the old lanes. The street that names the district comes first."""
    if not data['stats'].get('laneHouses'): return
    polys=[p for p in (geo._to_poly(b[4]) for b in data['buildings'] if b[9:]==['lane']) if p is not None]
    tree=sh.STRtree(polys); best=None
    for name,line,points,wid in walks:
        fronts=len(tree.query(line.buffer(12),predicate='intersects'))
        rank=(bool(name) and name==data.get('district'),fronts/max(1,line.length/100)**.35+3*bool(name),str(wid))
        if (fronts>=8 or rank[0]) and (best is None or rank>best[0]): best=(rank,dict(points=points,length=round(line.length),name=name,id='w'+str(wid)))
    if best:
        points=best[1]['points']; ends=[len(tree.query(Point(p).buffer(70),predicate='intersects')) for p in (points[0],points[-1])]
        if ends[1]>ends[0]*1.5+3: best[1]['points']=points[::-1] # Start among the old houses.
        data['route']=best[1]

def note(style):
    return ('Local style: '+style['name']+' | Basis: '+style['basis']+'\n'+''.join(u+'\n' for u in style['sources'])+
            'Applied colors, roof forms, windows and storeys are schematic. The map does not record them.\n')
