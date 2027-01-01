# Modified for CityForge 3D 2.0.1. See NOTICE and SCOPE.md.
"""Run from a new project directory. Only the optional tools need Node/Blender."""
import argparse
import json
import os
import platform
import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
# Some agents run Python in isolated mode, omitting the local script directory.
if sys.flags.safe_path and str(HERE) not in sys.path:
    sys.path.insert(0, str(HERE))

def show_choices(name, english):
    """Report scope choices before any data, environment or cache access."""
    nj = (name or '').strip().casefold() in ('南京', '南京市', 'nanjing')
    if english:
        print('Where in Nanjing would you like to start?' if nj else
              ('Which area would you like to build?' if name else 'Which city and area would you like to build?'))
        print('1 District (recommended) · 1.6 × 1.6 km' + (' · Xinjiekou or Fuzimiao' if nj else ''))
        print('2 Whole city · only on request · check the map size first')
        print('3 Specific place · center the neighborhood on a landmark' + (' · Zifeng Tower' if nj else ''))
        print('No map downloaded. Use a city name with --area, --whole-city or --landmark.')
    else:
        print('南京想从哪里开始？' if nj else
              ('你想在这座城市做多大范围？' if name else '你想做哪个城市？可以从一个片区开始，也可以做整个城市。'))
        print('1 片区（推荐） · 默认约 1.6 × 1.6 公里' + ('，可选新街口或夫子庙' if nj else '，可选一条街或商圈'))
        print('2 全城 · 明确选择后先核对市界和地图下载量' + ('，例如「南京全城」' if nj else ''))
        print('3 指定地点 · 围绕' + ('紫峰大厦等地标' if nj else '学校、公园或地标') + '建周边街区')
        print('未下载地图。命令行请在城市名后加 --area 片区名、--whole-city 或 --landmark 地点名。')


def main():
    p = argparse.ArgumentParser(description="CityForge 3D • Generate an offline city from a name.")
    p.add_argument("name", nargs="?")
    scope=p.add_mutually_exclusive_group()
    scope.add_argument("--area",help="Public district or landmark (default scope)")
    scope.add_argument("--landmark", help="Local streets around a public place. Supply a verified --center outside presets.")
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
    p.add_argument("--quality",choices=["light","balanced","high"],default="balanced",help="OSM record cap: 30000 / 45000 / 70000. Nanjing adds up to 10000 / 37000 / 60000 CMAB records")
    p.add_argument("--osm-only", action="store_true",help="Skip Nanjing supplemental building and land layers")
    p.add_argument("--flat",action="store_true",help="Skip terrain tiles and show a flat map")
    p.add_argument('--style',type=Path,help='Local colour and roof style sheet, see references/style.md')
    p.add_argument('--buildings',type=Path,help='Researched colours and heights of notable buildings, see references/buildings.md')
    p.add_argument("--lang", choices=['zh','en'], help="Viewer language, auto by default")
    args = p.parse_args()
    args.output = args.output.resolve()
    args.cache = (args.cache or args.output / '.cityforge').resolve()
    if sys.version_info < (3,11):
        raise SystemExit(f'当前 Python 是 {sys.version.split()[0]}，版本太旧。请从 python.org 安装 64 位 Python 3.12，再用 python3.12（Windows 用 py -3.12）运行同一条命令。\n'
                         'Use 64-bit Python 3.11–3.13 (3.12 recommended).')
    env = args.cache / 'env'
    exe = env / ('Scripts/python.exe' if os.name=='nt' else 'bin/python')
    if args.check:
        blender = bool(shutil.which('blender') or Path('/Applications/Blender.app').is_dir()
                       or list((Path(os.getenv('ProgramFiles','C:/Program Files'))/'Blender Foundation').glob('*/blender.exe')))
        # Inspect metadata only. Do not launch an interpreter supplied by a cache.
        from importlib.metadata import distributions,version,PackageNotFoundError
        pins=dict(line.split('==') for line in (HERE/'requirements.txt').read_text().splitlines() if line)
        def installed(name):
            try:return version(name)
            except PackageNotFoundError:return None
        current={name:installed(name) for name in pins}
        project={}
        if exe.is_file():
            roots=[env/'Lib'/'site-packages'] if os.name=='nt' else list((env/'lib').glob('python*/site-packages'))
            if len(roots)==1:
                versions={(entry.metadata.get('Name') or '').lower():entry.version
                          for entry in distributions(path=[str(roots[0])])}
                project={name:versions.get(name.lower()) for name in pins}
        mode='current' if current==pins or not exe.is_file() else 'project'
        selected=project if mode=='project' else current
        print(json.dumps(dict(system=platform.system(), python=platform.python_version(), node=bool(shutil.which('node')),
                              blender_detected=blender, local_env=exe.is_file(), active_environment=mode,
                              current_versions=current, project_versions=project, project_pins_match=project==pins,
                              modules={('PIL' if name=='Pillow' else name):bool(selected.get(name)) for name in pins},
                              pins_match=selected==pins, check_type="metadata only",
                              webgl2="test assets/check.html", three="bundled into each generated HTML"),indent=2))
        return
    if args.landmark is not None:
        args.area = args.landmark
    if args.whole_city and (args.center or args.size is not None or args.center_source):
        p.error('District flags cannot be combined with --whole-city.')
    if not args.whole_city and (args.boundary or args.region):
        p.error('--region and --boundary require an explicit --whole-city request.')
    if args.center_source and not args.center:p.error('--center-source requires --center.')
    name = (args.name or '').strip()
    if not name or (not args.whole_city and not (args.area or '').strip()):
        show_choices(name, args.lang == 'en')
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
                raise SystemExit('Offline mode requires an existing Python environment with the pinned dependencies.')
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
                try:
                    subprocess.run([sys.executable,'-I','-m','venv',str(env)],check=True)
                    subprocess.run([str(exe),'-I','-m','pip','install','--disable-pip-version-check','--no-input',
                                    '--only-binary=:all:','-r',str(HERE/'requirements.txt')],check=True)
                except BaseException as exc:
                    # Remove the half-built environment made just now, so the same command can simply be run again.
                    shutil.rmtree(env,ignore_errors=True)
                    if isinstance(exc,subprocess.CalledProcessError):
                        raise SystemExit('依赖没有装好，多半是网络中断。未完成的环境已清理，检查网络后重新运行同一条命令即可。\n'
                                         'Dependency setup failed. The partial environment was removed. Check the network and run the same command again.') from None
                    raise
            finally:
                if tmp.is_dir():
                    tmp.rmdir()
        raise SystemExit(subprocess.call([str(exe),'-E','-s','-B',str(HERE/'city.py'),*sys.argv[1:]]))
    if args.style:
        import style
        args.style=style.load(args.style)
    if args.buildings:
        import facts
        args.buildings=facts.load(args.buildings)
    from build import build
    build(args)

if __name__ == '__main__':
    try:
        main()
    except (ValueError, OSError, RuntimeError, subprocess.CalledProcessError) as exc:
        raise SystemExit('CityForge • '+str(exc)) from None
