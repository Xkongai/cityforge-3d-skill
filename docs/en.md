<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="220" alt="小孔的AI奇异点">
</picture>
</a>

# CityForge 3D

**Build a 3D city from OpenStreetMap and explore it offline with your AI agent.**

[![Skill v1.3.4](https://img.shields.io/badge/Agent_Skill-v1.3.4-087F70?style=flat-square)](https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![Apache](https://img.shields.io/badge/License-Apache_2.0-B3701B?style=flat-square)](../LICENSE)

[简体中文](../README.md) · **English** · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cover.jpg" width="100%" alt="CityForge 3D · Nanjing">

**[Download Skill · v1.3.4 ↗](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip)**　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)　·　[SKILL.md](../SKILL.md)　·　[Releases](https://github.com/Xkongai/cityforge-3d-skill/releases)

</div>

## Nanjing from the city limits to street level

![Nanjing](images/nanjing.jpg)

Whole-city views give a sampled overview. District scenes are better for inspecting individual buildings.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

## Quick Start

1. Fully extract the ZIP.
2. Give it to an agent that can download online, write files, run commands, and open a browser. Ask it to read `SKILL.md` and `references/automatic.md`.
3. Pick a city and district. If you name only a city, the agent will suggest a district.

~~~text
Read `SKILL.md` and `references/automatic.md`. Check my environment first, then build a 1.6 km × 1.6 km CityForge 3D scene around Nanjing Xinjiekou (新街口). Only run `--whole-city` if I explicitly ask for the whole city. Test `index.html` offline in a WebGL 2 browser, and after each round invite me to point out one thing to change.
~~~

## Run Manually

Create a separate working folder outside the install directory. Replace `SKILL_DIR` with the absolute path to the extracted cityforge-3d folder and run with Python 3.12 (`py -3.12` on Windows). First run requires internet.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

## Explore and Give Feedback

- Double-click `index.html` offline in a WebGL 2 browser. Click a building to see how its height was determined.
- Switch between white-model and color views.
- Try simulated walking at street level.
- Keep earlier versions after confirming feedback, and save the full project folder including `scene.json` and `progress.json`.

Terrain is flat, colors and some heights are estimated, and output is not for navigation.

![Street](images/walk.jpg)

## FAQ

**How do I switch cities?**
Presets are `新街口` (Xinjiekou) and `夫子庙` (Fuzimiao). For other places, the agent checks WGS84 coordinates and passes `--area` and `--center` latitude and longitude. Use `--whole-city` only when explicitly requesting an entire city.

**What if map fetching fails?**
Check your first-run connection, verify `--center` coordinates, and retry OpenStreetMap. If `--whole-city` stalls on a regional package download, start with a district first.

**Is Blender required?**
No. Python generates the offline Three.js page directly. Node and Blender are optional only when extending.

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [Apache 2.0](../LICENSE) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Xkongai](https://github.com/Xkongai)
