"""Open data downloads with limits. No end-user name is sent to a geocoding endpoint."""
import base64
import hashlib
import json
import os
import re
import shutil
import tarfile
import unicodedata
import zipfile
from pathlib import Path
from urllib.parse import urlsplit

import requests
from shapely.geometry import Point, shape

PLACES = 'https://download.geonames.org/export/dump/cities15000.zip'
INDEX = 'https://download.geofabrik.de/index-v1.json'
THREE = 'https://registry.npmjs.org/three/-/three-0.170.0.tgz'
CHECK = 'FQK+LEpYc0fBD+J8g6oSEyyNzjp+Q7Ks1C568WWaoMRLW+TkNNWmenWeGgJjV105Gd+p/2ql1ZcjYvNiPZBhuQ=='
MIB = 1024*1024
UA = {'User-Agent':'CityForge-3D-Standard/1.3 (local, single city)'}

def fetch(args, url, filename, limit):
    cache=args.cache/'map'
    cache.mkdir(parents=True,exist_ok=True)
    dest=cache/filename
    if dest.is_file() and dest.stat().st_size:
        if dest.stat().st_size>limit*MIB: raise ValueError(filename+' exceeds configured cache size limit.')
        return dest
    if args.offline:
        raise ValueError('Offline cache missing '+filename)
    partial=dest.with_suffix(dest.suffix+'.'+str(os.getpid())+'.part')
    try:
        print('↓', filename,flush=True)
        with requests.get(url,headers=UA,stream=True,timeout=(15,65)) as response:
            response.raise_for_status()
            if urlsplit(response.url).scheme!='https':
                raise ValueError('HTTPS required')
            size=int(response.headers.get('content-length',0))
            def check(n):
                if n>limit*MIB:
                    raise ValueError(f'{filename} exceeds {limit} MiB ({n/MIB:.1f} MiB). Request approval before raising --max-mb or use --pbf.')
            check(size)
            if shutil.disk_usage(cache).free < max(size*4,500*MIB):
                raise ValueError('Insufficient disk space for map processing.')
            with partial.open('xb') as f:
                for chunk in response.iter_content(256*1024):
                    check(f.tell()+len(chunk))
                    f.write(chunk)
            n=partial.stat().st_size
            if not n or (size and not response.headers.get('content-encoding') and size!=n):
                raise ValueError('Download incomplete: '+filename)
            partial.replace(dest)
        return dest
    except requests.RequestException as exc:
        raise ValueError('Download failed: '+filename+' ('+type(exc).__name__+'). Check connectivity or use a prepared cache.') from None
    finally:
        partial.unlink(missing_ok=True)

def norm(t):
    t=unicodedata.normalize('NFKC',t).casefold().strip()
    if len(t)>2 and t.endswith('市'):
        t=t[:-1]
    return t

def city(args):
    key=norm(args.name)
    found=[]
    z=fetch(args,PLACES,'cities15000.zip',20)
    with zipfile.ZipFile(z) as archive, archive.open('cities15000.txt') as file:
        if archive.getinfo('cities15000.txt').file_size>120*MIB:
            raise ValueError('Unexpected city index size.')
        for raw in file:
            f=raw.decode('utf-8').strip('\n').split('\t')
            if args.country and f[8]!=args.country.upper(): continue
            if args.id and int(f[0])!=args.id: continue
            if key.isascii() and key not in raw.decode('utf8').casefold() and not args.id: continue
            aliases=[f[1],f[2],*f[3].split(',')]
            if not key or not any(key==norm(x) for x in aliases if x): continue
            found.append(dict(id=int(f[0]),name=f[1],cc=f[8],population=int(f[14] or 0),
                              admin=f[10],lat=float(f[4]),lon=float(f[5]),aliases=aliases))
    if not found:
        raise ValueError('GeoNames cities15000 has no exact match. Try a local name, English name or nearby city. Do not substitute a different place silently.')
    found.sort(key=lambda x:-x['population'])
    if len(found)>1:
        raise ValueError('Multiple matches. Ask for the country/region or use --id after verification:\n'+'\n'.join(
            f"{f['name']}  {f['cc']}-{f['admin']}  ({f['lat']},{f['lon']})  --id {f['id']}" for f in found[:12]))
    return found[0]

def region(args,place):
    if not getattr(args,'whole_city',False) or getattr(args,'area',None):
        raise ValueError('Regional maps require explicit --whole-city.')
    if args.pbf:
        if not args.pbf.is_file(): raise ValueError('Missing local PBF.')
        return 'local','user-provided OSM extract',args.pbf
    index=json.loads(fetch(args,INDEX,'index-v1.json',35).read_bytes())
    matches=[]
    for f in index['features']:
        pr=f['properties']
        if args.region and pr['id']!=args.region: continue
        if not f.get('geometry') or not pr.get('urls',{}).get('pbf'): continue
        geom=shape(f['geometry'])
        if geom.covers(Point(place['lon'],place['lat'])):
            matches.append((geom.area,pr['id'],pr['urls']['pbf']))
    if not matches: raise ValueError('No matching Geofabrik region. Check --region or supply --pbf.')
    _,identifier,url=min(matches)
    if not re.fullmatch('[a-zA-Z0-9_.-]+',identifier) or not url.startswith('https://download.geofabrik.de/'):
        raise ValueError('Invalid public download entry.')
    print('Region',identifier,url,flush=True)
    if args.plan:
        cached=args.cache/'map'/(identifier+'.osm.pbf')
        if cached.is_file():
            print('Cache MiB',round(cached.stat().st_size/MIB,1))
        elif not args.offline:
            try:
                with requests.head(url,headers=UA,timeout=25,allow_redirects=True) as r:
                    r.raise_for_status()
                    size=int(r.headers.get('content-length',0))
                    print('Download MiB',round(size/MIB,1) if size else 'unknown')
            except requests.RequestException:
                print('Size unavailable. Keep the automatic cap in place.')
        return identifier,url,None
    return identifier,url,fetch(args,url,identifier+'.osm.pbf',args.max_mb)

def library(args):
    pkg=fetch(args,THREE,'three-0.170.0.tgz',20)
    if base64.b64encode(hashlib.sha512(pkg.read_bytes()).digest()).decode()!=CHECK:
        raise ValueError('Three.js package mismatch. Use a clean cache.')
    with tarfile.open(pkg,'r:gz') as arc:
        def read(path): return arc.extractfile('package/'+path).read()
        def mod(path): return 'data:text/javascript;base64,'+base64.b64encode(read(path)).decode()
        return ({'imports':{'three':mod('build/three.module.min.js'),'controls':mod('examples/jsm/controls/OrbitControls.js')}},
                read('LICENSE').decode())
