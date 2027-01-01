<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="212" alt="小孔的AI奇异点">
</picture>
</a>

[简体中文](../README.md) · **English** · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cityforge.png" width="100%" alt="CityForge 3D · Build a hometown you can explore · Brand illustration">

**Start with a district, explore a whole city or build around one landmark.**

**[↓ Get Skill](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)** · **[Prompt](#start)** · **[Gallery](#gallery)** · **[License](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**

[![Skill v2.0.1](https://img.shields.io/badge/Agent_Skill-v2.0.1-087F70?style=flat-square)](../CHANGELOG.md)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![License](https://img.shields.io/badge/License-Mixed_terms-B3701B?style=flat-square)](../LICENSE)
[![Afdian](https://img.shields.io/badge/Afdian-Support-8655C8?style=flat-square)](https://afdian.com/a/XkongAi)

</div>

**Nanjing · From Xuanwu Lake to the Yangtze**

![Nanjing · From Xuanwu Lake to the Yangtze](images/nanjing-panorama.jpg)

This in-app panorama shows central Nanjing in whole-city mode. Open the middle map below to see the full municipal boundary.

| 1　District · Start here | 2　Whole city | 3　Specific place |
| :---: | :---: | :---: |
| [![District · Start here](images/view-district.jpg)](images/view-district.jpg) | [![Whole city](images/view-city.jpg)](images/view-city.jpg) | [![Specific place](images/view-place.jpg)](images/view-place.jpg) |
| **Xinjiekou, Nanjing**<br>Explore a 1.6 × 1.6 km area | **All of Nanjing**<br>See the city limits and 12 Nanjing views | **Around Zifeng Tower**<br>Center the streets on a landmark |

| Golden Eagle World · Skybridge | Olympic Sports Center · Twin arches |
| :---: | :---: |
| ![Golden Eagle World · Skybridge](images/golden.jpg) | ![Olympic Sports Center · Twin arches](images/olympic.jpg) |

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)　·　[GeoNames](https://www.geonames.org/)　·　[CMAB · Zhang, Zhao & Long](../DATA.md)　·　[Contains modified Copernicus Sentinel data 2025](../DATA.md)

> **[License · 1.0](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**　Read sections 2A–7 before downloading. Non-commercial use of the specified additions is free. Retain attribution and share the corresponding source when distributing or hosting covered work. Section 3 permits ordinary platform rewards for qualifying free public videos. Paid commissions and advertising require prior written permission. Earlier grants and map terms remain separate. [License ↗](../SCOPE.md)

[Why CityForge 3D?](#why) · [Quick start](#start) · [Nanjing gallery](#gallery) · [One building, two views](#repair) · [Make it look local](#style) · [Features](#features) · [Map sources](#maps) · [Save and resume](#resume) · [Privacy and FAQ](#faq) · [Support](#support)

<a name="start"></a>

## Quick start

**[Get Skill · ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)**　·　[Checksums](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/SHA256SUMS.txt)　·　[Source ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1-source.zip)　·　[Contribute](../CONTRIBUTING.md)

Try Xinjiekou in Nanjing first, a 1.6 × 1.6 km district. The first build needs an internet connection. Open the finished page offline.

### Copy this prompt into your AI agent

Use an agent that can download files, write to your computer, run commands and open a browser. It can download the ZIP for you.

~~~text
Please download and install the CityForge 3D Skill for me.

Official GitHub repository
https://github.com/Xkongai/cityforge-3d-skill

Under Releases, download the Skill package for the latest stable version, verify its checksum and install it.

Read SKILL.md and the related guides in full. Follow the Skill’s workflow to check my setup, install any missing dependencies and guide me through building my own 3D city.

If this client doesn’t support Skill installation, extract the package into a local workspace and follow the instructions there.

Start now. Handle the installation yourself and ask me which city I’d like to build once you’re ready.
~~~

Name a city first. A district is recommended. Only an explicit whole-city request triggers a regional map check. A specific place stays local.

<details>
<summary><b>Run Manually</b></summary>

Fully extract the ZIP.

Create a separate working folder outside the install directory. Replace `SKILL_DIR` with the absolute path to the extracted cityforge-3d folder and run with Python 3.12 (`py -3.12` on Windows). First run requires internet.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

**District · Start here** `--area "新街口"` · **Whole city** `--whole-city --plan` → `--whole-city` · **Specific place** `--landmark "紫峰大厦"`

</details>

### Try a block offline

Open the extracted `assets/check.html` locally and rotate the test block. This checks WebGL 2 without fetching a map. Make sure the ZIP matches `SHA256SUMS.txt` before extracting it.

<p align="center"><img width="670" src="images/check.jpg" alt="WebGL 2"></p>

[SKILL.md](../SKILL.md) · [WebGL 2](../assets/check.html) · [Python / Blender](../references/setup.md)

<a name="why"></a>

![CityForge 3D · Nanjing](images/nanjing.jpg)

## Why CityForge 3D?

Start at a corner you know. Look down from above, then try the same street on foot. Tell the agent which building looks wrong. Ask for one change and compare it from the same spot.

![Nanjing · 新街口](images/skyline.jpg)

| Your question | What the agent does | What to look for |
| --- | --- | --- |
| Where do I find maps? | Checks coverage and picks a short route with a landmark | Can you trace the walk? |
| Why does this street feel unfamiliar? | Checks road width, doors, roofline and eye height | Compare the corner from above and on foot |
| What if I can’t name the problem? | Points to one visible feature and offers two possibilities | Choose one or ask for another angle |
| Will I lose an earlier fix? | Records approved areas, keeps versions and walks the old route again | Reopen a working version |

<a name="gallery"></a>

## Nanjing from the city limits to street level

### 1. City layout

![Nanjing](images/municipal.jpg)

![Nanjing · The Yangtze and the city center](images/nanjing-river.jpg)

Whole-city views give a sampled overview. District scenes are better for inspecting individual buildings.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

The Nanjing build shows 81,997 records including building parts. CMAB contributes 37,000 outlines with estimated heights. Sentinel-2 guides ground tones and tree placement. Select a district first. The whole city requires an explicit request.

![Nanjing · Hexi](images/hexi.jpg)

### 2. Landmarks and blocks

| Jiangsu Grand Theatre · 江苏大剧院 | Fuzimiao · 大成殿 |
| --- | --- |
| ![Jiangsu Grand Theatre · 江苏大剧院](images/theatre.jpg) | ![Fuzimiao · 大成殿](images/temple.jpg) |

| Xuanwu · 玄武湖 | Yangtze · 南京长江大桥 |
| --- | --- |
| ![Xuanwu · 玄武湖](images/lake.jpg) | ![Yangtze · 南京长江大桥](images/bridge.jpg) |

![Zifeng · 紫峰大厦](images/dusk.jpg)

### 3. At street level

| Xinjiekou · 新街口 | Fuzimiao · 夫子庙 |
| --- | --- |
| ![Xinjiekou · 新街口](images/xinjiekou.jpg) | ![Fuzimiao · 夫子庙](images/fuzimiao.jpg) |

![Street](images/walk.jpg)

<a name="repair"></a>

## One building, two views · Deji Plaza

| --osm-only | 2.0 · CMAB + Sentinel-2 + Xinjiekou |
| --- | --- |
| ![Default façade](images/before.jpg) | ![With building records](images/after.jpg) |

The same map and camera show Deji Plaza in Xinjiekou. All nine records matched this map snapshot. The blue-green glass is an estimate from photos. For a different city, check the local building IDs first.

Replace `PROJECT` with your original project folder. The new page goes into a separate revision folder. If no IDs match, the script stops. Keep the original folder and compare both pages.

~~~sh
python3 "SKILL_DIR/scripts/rebuild.py" "PROJECT" --buildings "SKILL_DIR/assets/xinjiekou.json"
~~~

[--buildings](../references/buildings.md) · [xinjiekou.json](../assets/xinjiekou.json) · [OpenStreetMap](https://www.openstreetmap.org/copyright)

> Please keep the tower as it is. Check the podium against a dated photo, then show both versions from this angle.

<a name="style"></a>

## Make it look local

Tell the agent "make it look like the local old houses" or "white walls, dark grey roofs". It checks sources for wall colors, roofs and storeys, fills in a small [style sheet](../references/style.md), and rebuilds the scene. No code changes per city.

| Suzhou Pingjiang Road · default | Suzhou Pingjiang Road · with a style sheet |
| --- | --- |
| ![Suzhou Pingjiang Road · default](images/suzhou-plain.jpg) | ![Suzhou Pingjiang Road · with a style sheet](images/suzhou.jpg) |
| **Beijing Xisi · grey single-storey courtyards** | **Beijing Xisi · walking a hutong** |
| ![Beijing Xisi · grey single-storey courtyards](images/beijing.jpg) | ![Beijing Xisi · walking a hutong](images/beijing-walk.jpg) |

Colors, roofs, windows and storeys are schematic, not a survey of each house. Swallowtail ridges, arcades and individual temples are not generated. Houses missing from OpenStreetMap stay empty. The agent warns you when a district has large gaps, as around Nanluoguxiang in Beijing.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

<a name="features"></a>

## Explore and Give Feedback

- Double-click `index.html` offline in a WebGL 2 browser. Click a building to see how its height was determined.
- Switch between white-model and color views.
- Try simulated walking at street level.
- Keep earlier versions after confirming feedback, and save the full project folder including `scene.json` and `progress.json`.

Terrain is a coarse approximation (use `--flat` to skip it). The 12 landmark views and detailed landmarks are hand-tuned for Nanjing only. Other cities get generic buildings. Colors and some heights are estimated, and output is not for navigation.

| White · 白模 | Color · 彩色 |
| --- | --- |
| ![White · 白模](images/white.jpg) | ![Color · 彩色](images/area.jpg) |

### What to expect at each step

| Stage | What you can check |
| --- | --- |
| Choose a place | The agent checks maps against local authorities and architects’ records. It flags gaps in dates, junctions and shorelines. |
| Build a first route | Inspect the skyline, an oblique block view and the street in Three.js. Try selecting, zooming, orbiting and resetting. Blender is optional for finer details. |
| Check the view | “Something feels off” is enough. The agent picks one issue, checks the sources, keeps the old version and compares from the same viewpoint where possible. |
| Keep building | Save the view, open questions and approved landmarks. “Leave the bridge alone and keep going along the river” protects the bridge while the next block takes shape. |

### Setup

- Python 3.12 · [osmium / Shapely / requests / Pillow](../scripts/requirements.txt)
- [WebGL 2 / Three.js](../references/graphics.md) · [Node.js / Blender / GLB](../references/setup.md)
- [--whole-city](../references/automatic.md) · `--quality light` 30 000 + 10 000 · `balanced` 45 000 + 37 000 · `high` 70 000 + 60 000 (OSM + CMAB)

<a name="maps"></a>

## Map sources

[2.0 · Nanjing](../DATA.md) · OpenStreetMap + Terrain Tiles + CMAB + Sentinel-2　/　--osm-only

| Source | Use | Limit |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) · [Geofabrik](https://download.geofabrik.de/) | Roads, water, bridges and building parts | Overpass and Geofabrik share an upstream source |
| [CMAB](https://doi.org/10.1038/s41597-025-04730-5) · [Beijing City Lab](https://www.beijingcitylab.org/data/data-049/index.html) | Chinese building footprints and estimated heights | Verify year, fields and coverage |
| [Overture Maps](https://docs.overturemaps.org/guides/buildings/) | Fill gaps in footprints | Check provenance and duplicates |
| [GHSL · GHS-BUILT-H](https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php) | Area-level height estimates | A 100 m cell cannot establish a single roof height |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Ridgelines, lowlands and shores | Broad terrain cannot resolve steps |
| [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) | Land cover, greenery and water | Vegetation indices identify regions, not individual trees |

Check tall buildings with designers and CTBUH. For entrances and renovations use venue records, archives and dated photos. Keep image, map and completion dates distinct. Log licenses and changes.

[GeoNames](https://www.geonames.org/) · [sources.csv](../assets/sources.csv) · [Credits](credits.md)

<a name="resume"></a>

## What to keep

Keep the entire folder. Open `index.html` offline, edit `scene.json`, record approved changes in `progress.json` and keep `SOURCES.txt` with the licenses.

### Requests to try next

> Please keep the tower as it is. Check the podium against a dated photo, then show both versions from this angle.

> Something feels off. Check a current photo and show the most important detail from two angles.

[progress.json](../assets/progress.json) · [rebuild.py](../scripts/rebuild.py)

<a name="faq"></a>

## Privacy and FAQ

Map services receive the selected area. Choose a public place and check coordinates, screenshots and notes before sharing. Report problems with your browser, operating system and the steps to reproduce them.

<details>
<summary><b>How do I switch cities?</b></summary>

Nanjing includes `新街口`, `夫子庙` and `紫峰大厦` (Zifeng Tower). Elsewhere, ask the agent to verify WGS84 coordinates and use `--area` or `--landmark` with `--center` (latitude, longitude). Only use `--whole-city` for an explicit citywide request.

</details>

<details>
<summary><b>What if map fetching fails?</b></summary>

Check your first-run connection, verify `--center` coordinates, and retry OpenStreetMap. If `--whole-city` stalls on a regional package download, start with a district first.

</details>

<details>
<summary><b>Is Blender required?</b></summary>

No. Python generates the offline Three.js page directly. Node and Blender are optional only when extending.

</details>

<a name="support"></a>

## Support

**[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [License scope](../SCOPE.md) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Credits](credits.md) · [Afdian](https://afdian.com/a/XkongAi)

[↑ Quick Start](#start)

## 项目来源 · Original credits

- 原始项目　**CityForge 3D**
- 原作者 / 抖音昵称　**小孔的Ai奇异点**
- 抖音号　**XkongAi**
- 抖音主页　<https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E?from_tab_name=main&vid=7684213459856264486>
- GitHub 作者　[Xkongai](https://github.com/Xkongai)
- 原始仓库　[Xkongai/cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
- 原仓库链接　https://github.com/Xkongai/cityforge-3d-skill

请保留上述信息。此处的作者署名仅表示原始项目来源，不表示原作者认可衍生项目或为其提供支持。此声明不改变旧版与第三方许可。
