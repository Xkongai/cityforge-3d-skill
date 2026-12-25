"""Run from a new project directory. Only the optional tools need Node/Blender."""
import argparse
import importlib.util
import json
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent

def main():
    p = argparse.ArgumentParser(description="CityForge 3D • Generate an offline city from a name.")
    p.add_argument("name", nargs="?")
    scope=p.add_mutually_exclusive_group()
    scope.add_argument("--area",help="Public district or landmark (default scope)")
    scope.add_argument("--whole-city",action="store_true",help="Only on explicit request. Allow the regional map download.")
    p.add_argument("--center",nargs=2,type=float,metavar=("LAT","LON"),help="Verified WGS84 center of --area")
    p.add_argument("--center-source",help="Public reference for --center")
    p.add_argument("--size",type=int,help="District side length in metres, 600–2400, default 1600")
    p.add_argument("--check", action="store_true", help="Read-only local environment report")
    p.add_argument("--output", type=Path, default=Path.cwd())
    p.add_argument("--cache", type=Path)
    p.add_argument("--id", type=int, help="GeoNames ID to resolve an ambiguous name")
    p.add_argument("--country", help="ISO two-letter country filter")
    p.add_argument("--region", help="Geofabrik region id")
    p.add_argument("--pbf", type=Path, help="User-provided OSM .osm.pbf extract")
    p.add_argument("--boundary", type=Path, help="Verified single WGS84 GeoJSON Polygon/MultiPolygon")
    p.add_argument("--max-mb", type=int, default=250, help="Max size of automatic map download in MiB")
    p.add_argument("--offline", action="store_true", help="Use only an already prepared cache and environment")
    p.add_argument("--plan", action="store_true", help="Resolve and estimate, without downloading a region")
    p.add_argument("--lang", choices=['zh','en'], help="Viewer language, auto by default")
    args = p.parse_args()
    args.output = args.output.resolve()
    args.cache = (args.cache or args.output / '.cityforge').resolve()
    if sys.version_info < (3,11):
        raise SystemExit('Use 64-bit Python 3.11–3.13 (3.12 recommended).')
    env = args.cache / 'env'
    exe = env / ('Scripts/python.exe' if os.name=='nt' else 'bin/python')
    if args.check:
        blender = bool(shutil.which('blender') or Path('/Applications/Blender.app').is_dir()
                       or list((Path(os.getenv('ProgramFiles','C:/Program Files'))/'Blender Foundation').glob('*/blender.exe')))
        print(json.dumps(dict(system=platform.system(), python=platform.python_version(), node=bool(shutil.which('node')),
                              blender_detected=blender, local_env=exe.is_file(),
                              modules={k:bool(importlib.util.find_spec(k)) for k in ('osmium','shapely','requests')},
                              webgl2="test assets/check.html", three="bundled into each generated HTML"),indent=2))
        return
    if args.whole_city and (args.center or args.size is not None or args.center_source):
        p.error('District flags cannot be combined with --whole-city.')
    if not args.whole_city and (args.boundary or args.region):
        p.error('--region and --boundary require an explicit --whole-city request.')
    if args.center_source and not args.center:p.error('--center-source requires --center.')
    if not args.name or not args.name.strip():
        print('你想搭建哪个城市的哪个片区？例如南京新街口、夫子庙，也可以指定其他城市的地标。')
        return
    if not args.whole_city and not (args.area or '').strip():
        print('南京想先看新街口、夫子庙，还是其他地点？' if args.name.strip() in ('南京','南京市','Nanjing') else
              '你想先看这个城市的哪个片区或地标周边？')
        print('未下载地图。请选择 --area 地点。仅在明确要求全城时使用 --whole-city。')
        return
    if args.size is None:args.size=1600
    if not 600<=args.size<=2400:p.error('District side length must be 600–2400 m.')
    if len(args.name)>110 or args.max_mb<1:
        p.error('Provide a public city name and a positive size limit.')
    if args.output.is_relative_to(HERE.parent) or args.cache.is_relative_to(HERE.parent):
        p.error('Run in your own empty work folder outside the Skill.')
    from importlib.metadata import version, PackageNotFoundError
    def ready():
        try:
            return all(version(k)==v for k,v in
                       (row.split('==') for row in (HERE/'requirements.txt').read_text().splitlines() if row))
        except PackageNotFoundError:
            return False
    if not ready():
        if Path(sys.prefix).resolve()==env:
            raise SystemExit('Incomplete project environment. Repair it with requirements.txt.')
        if not exe.exists():
            if args.offline:
                raise SystemExit('Offline mode requires an existing Python environment with the three dependencies.')
            print('Preparing a local Python environment • no system installs',flush=True)
            args.cache.mkdir(exist_ok=True,parents=True)
            tmp=env.with_name('setup-in-progress')
            try:
                tmp.mkdir()
            except FileExistsError:
                raise SystemExit('Environment setup in progress. Use a different --cache after an interrupted installation.')
            try:
                if env.exists():
                    raise SystemExit('Incomplete env. Choose a fresh --cache directory.')
                subprocess.run([sys.executable,'-I','-m','venv',str(env)],check=True)
                subprocess.run([str(exe),'-I','-m','pip','install','--disable-pip-version-check','--no-input',
                                '--only-binary=:all:','-r',str(HERE/'requirements.txt')],check=True)
            finally:
                if tmp.is_dir():
                    tmp.rmdir()
        raise SystemExit(subprocess.call([str(exe),'-E','-s','-B',str(HERE/'city.py'),*sys.argv[1:]]))
    from build import build
    build(args)

if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, RuntimeError, subprocess.CalledProcessError) as exc:
        raise SystemExit('CityForge • '+str(exc)) from None
