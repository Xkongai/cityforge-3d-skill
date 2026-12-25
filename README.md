<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/brand-dark.png">
  <img src="docs/images/brand-light.png" width="220" alt="小孔的AI奇异点">
</picture>
</a>

# CityForge 3D

**告诉 AI 一个地点，用真实地图搭一座能走进去的 3D 城市。**

[![Skill v1.3.4](https://img.shields.io/badge/Agent_Skill-v1.3.4-087F70?style=flat-square)](https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](references/graphics.md)
[![Apache](https://img.shields.io/badge/License-Apache_2.0-B3701B?style=flat-square)](LICENSE)

**简体中文** · [English](docs/en.md) · [日本語](docs/ja.md) · [한국어](docs/ko.md) · [繁體中文](docs/zh-Hant.md) · [Español](docs/es.md) · [Português](docs/pt-BR.md) · [Français](docs/fr.md)

<img src="docs/images/cover.jpg" width="100%" alt="CityForge 3D · Nanjing">

**[下载 Skill · v1.3.4 ↗](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip)**　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)　·　[SKILL.md](SKILL.md)　·　[版本记录](https://github.com/Xkongai/cityforge-3d-skill/releases)

[南京实机画廊](#gallery) · [快速开始](#start) · [功能与环境](#features) · [地图与资料](#maps) · [保存与续建](#resume) · [常见问题](#faq)

</div>

> **第一次用？** 直接[复制这段话](#start)给助手。默认只建一个约 1.6 × 1.6 公里的街区。想从市界看起，明确说「帮我建整个南京」。

<a name="gallery"></a>

## 从整个南京，到脚下这条路

同一座城市，拉远和走近时，你想看的东西并不一样。先看长江怎样穿过南京，再找紫峰大厦和奥体中心。认出熟悉的地标之后，选一条你走过的路，从地面看看两边的房子。

![南京全域 · 市界、长江、湖泊和主干路](docs/images/nanjing.jpg)

**01　全域**　按 [南京市域边界](https://www.openstreetmap.org/relation/2131524) 裁切。沿长江找两岸的道路和建成区，再点「城区」看楼群。本次取到 **73,314** 条建筑与构件记录，画面保留 **30,000** 条。远处经过抽样，构件数也不等于楼栋数。

| 02　城区 · 路网与水系 | 03　街区 · 建筑的高低关系 |
| --- | --- |
| ![南京城区斜视](docs/images/core.jpg) | ![南京街区近景](docs/images/area.jpg) |

**04　地标**　点开右下角的地标列表，选一个名字，镜头会直接移到建筑旁。点选楼体，信息卡会显示高度来自地图、楼层推算、公开资料还是类型估计。

| 紫峰大厦 · 看塔身的退台和塔尖 | 南京奥体中心 · 看看台与双拱 |
| --- | --- |
| ![紫峰大厦简化体块](docs/images/zifeng.jpg) | ![奥体中心简化拱架](docs/images/stadium.jpg) |

**05　片区与步行**　想看得更近，可以只取地标周边的地图。下面是两次独立的片区生成。新街口适合看高楼间距，夫子庙适合看屋顶和河岸。步行时拖动画面转头，点「+20 m」向前，或者拖动进度条。

| 新街口 · 904 条建筑与构件 | 夫子庙 · 988 条建筑与构件 |
| --- | --- |
| ![新街口的彩色楼群](docs/images/xinjiekou.jpg) | ![夫子庙片区](docs/images/fuzimiao.jpg) |

![模拟步行 · 夫子庙片区](docs/images/walk.jpg)

> 图片均来自 CityForge 3D 生成的场景。地图 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [数据处理与署名](docs/credits.md)。地面按平地处理，外观、树木和部分高度为示意。步行是沿选定线段的模拟，不能用作导航。

<a name="start"></a>

## 第一次使用

### 直接把这段话发给 AI 助手

适用于能联网、下载和读写文件、运行终端命令、打开浏览器的 Agent。想看其他城市，换掉最后一行即可。

~~~text
请从 CityForge 3D 官方发布页获取 v1.3.4。
https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4
下载 CityForge-3D-v1.3.4.zip 和 SHA256SUMS.txt，核对 SHA-256 后解压到独立目录。
读取 cityforge-3d/SKILL.md 与 references/automatic.md，使用这份 Skill。
先检查环境，在安装目录外新建工作目录，不覆盖旧工程。
如果我只给城市名，请推荐当地两个有代表性的片区，让我选一个。
先建一个片区。仅当我明确要求整座城市时才下载区域包、生成全城。
请打开生成的网页，实测缩放、点楼、彩色和白模切换，以及可用的步行路线。
给我打开入口、实测截图和估算说明。每轮主动问我一处哪里需要改。
这次先带我看南京新街口。
~~~

**要复现上面的南京全景**，将最后一行换成「这次我要做整个南京市，先核对边界和区域包大小，再生成全域、城区和地标视角。」

<details>
<summary><b>手动下载 ZIP，交给助手</b></summary>

1. 下载 [Skill 安装包](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip) 和 [SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)。校验后解压，保留完整的 `cityforge-3d` 文件夹。
2. 客户端支持本地 Skill 时，将该文件夹放入客户端指定的技能目录，按需刷新。其他客户端可以直接打开该目录，要求助手读取 [SKILL.md](SKILL.md)。
3. 告诉助手城市与片区。首次运行要联网，等待终端出现 `Preview:`，用浏览器打开它后面的文件。

仅能对话的客户端可先使用[完整建城提示词](assets/city-prompt.txt)整理需求，再转到能运行本地命令的环境。客户端是否会自动识别 Skill 取决于它的设置。

</details>

<details>
<summary><b>用 Git 和命令行自己搭建</b></summary>

在一个新的父目录执行以下命令。让下载的 Skill 与生成的城市工作目录并排存放。

~~~sh
git clone --depth 1 --branch v1.3.4 https://github.com/Xkongai/cityforge-3d-skill.git cityforge-3d
mkdir my-city
cd my-city
python3 ../cityforge-3d/scripts/city.py --check
python3 ../cityforge-3d/scripts/city.py "南京" --area "新街口"
~~~

Windows 可将 `python3` 换为 `py -3.12`。用夫子庙试跑时，将最后的「新街口」替换为「夫子庙」。脚本会在工作目录下新建带时间戳的项目。再次生成会得到新目录。

</details>

<details>
<summary><b>明确需要全城时，如何检查地图下载量？</b></summary>

在上面的 my-city 工作目录运行。第一条会准备必要依赖和索引，报告区域包信息。确认下载量可接受后才运行第二条。

~~~sh
python3 ../cityforge-3d/scripts/city.py "南京" --whole-city --plan
python3 ../cityforge-3d/scripts/city.py "南京" --whole-city
~~~

全城可能需要整省的 OSM 提取包。默认自动下载上限为 250 MiB。若找不到匹配的市界，网页会标明局部预览。不要把这个结果当作全城展示。可用可信的 `--pbf` 与核实过的 `--boundary` 指定本地数据。

</details>

<a name="features"></a>

## 动手试一次

| 你想看的内容 | 可以这样操作 |
| --- | --- |
| 换个方向看天际线 | 在画面上拖动旋转，滚轮缩放。点「复位」回到初始概览。 |
| 比较两幢楼的高度 | 点选楼体看高度来源。切到「白模」排除窗墙颜色的干扰，再点「彩色」回到原机位。 |
| 找熟悉的地标 | 从列表跳转，核对它在道路哪一边。地标取决于数据中的名称和类别。 |
| 走一段路 | 点击「步行」，用方向键或滑块前后移动。缺少合适路线时该入口会停用。 |
| 让助手修改一处 | 圈出画面，告诉它「右边的楼好像偏高」。助手核对地图和公开资料，保留原版并交付对照。 |

### 同一机位，看轮廓还是看颜色

| 白模 · 比较楼体和间距 | 彩色 · 区分屋面和立面 |
| --- | --- |
| ![白模](docs/images/white.jpg) | ![彩色](docs/images/area.jpg) |

### 电脑需要准备什么

| 项目 | 作用 | 什么时候需要 |
| --- | --- | --- |
| Python 3.12、venv、pip | 创建局部环境，处理地名和地图 | 推荐先准备好 64 位 Python 3.12 |
| osmium、Shapely、requests | 读取地图、处理几何、获取公开数据 | 首次运行按[固定版本](scripts/requirements.txt)准备 |
| WebGL 2、Three.js | 浏览器内绘制和点选建筑 | 生成器获取 Three.js 并嵌入本地网页 |
| Node.js、Blender | 扩展开发、另建简化模型 | 先检查。基础流程不需要安装 |
| 可操作的浏览器 | 验证交互、记录实际画面 | 可手动操作或用 Playwright |

解压后打开 [assets/check.html](assets/check.html) 测试 WebGL 2。这个小场景只验证浏览器绘制能力。命令行 `--check` 负责检查本机工具，不代表显卡已通过测试。详见[环境与安装](references/setup.md)。

<a name="maps"></a>

## 从公开地图到三维场景

| 步骤 | 用什么 | 在画面中能看到什么 |
| --- | --- | --- |
| 选地点 | [GeoNames](https://www.geonames.org/) 与地标中心 | 核对同名城市，在目标附近建立局部坐标。 |
| 定范围 | 片区用 [Overpass](https://overpass-api.de/)，全城用 [Geofabrik](https://download.geofabrik.de/) | 片区按矩形裁切，全城优先匹配行政边界。 |
| 建骨架 | [OpenStreetMap](https://www.openstreetmap.org/) | 水系、绿地、道路和楼体轮廓。地图缺失的地方可能留空。 |
| 加高度 | 地图高度、公开资料、楼层和建筑类别 | 用轮廓生成楼体，未测高度保留来源标记。 |
| 区分材质 | 屋面、墙面和窗格的程序化配色 | 住宅与办公楼有不同的窗墙比例。颜色只供辨认。 |
| 验证场景 | [Three.js](https://threejs.org/) 和浏览器 | 从总览走到街面，查看可用地标和路线。 |

换城市时，告诉助手一个公共地标即可。南京新街口、夫子庙有内置中心点。其他地点让助手核对城市与公开 WGS84 坐标，按 `--area 地点 --center 纬度 经度` 传入。遇到同名地点，先确认国家、省市或区县。

[查找资料的渠道](references/sources.md) · [坐标与裁剪](references/geodata.md) · [建模说明](references/build.md) · [命令与参数](references/automatic.md)

<a name="resume"></a>

## 保存工程，接着上次的街区做

把整个生成目录保存下来。下次给助手这个目录，再说「回到上次那个路口，保留左边已确认的楼，只查右侧那一栋」。

| 文件 | 用途 |
| --- | --- |
| `index.html` | 离线预览，内嵌城市快照、浏览器脚本和必要许可 |
| `scene.json` | 可编辑的建筑、道路、地标和路线数据 |
| `progress.json` | 交给助手记录要改的位置、已确认的范围和下一步 |
| `SOURCES.txt` | 数据来源、估高方法和使用条件 |
| `CITYFORGE-LICENSES.txt`、`THREE-LICENSE.txt` | 随生成工程保留的代码许可 |

**动手修一处**　让助手先复制工程，再改副本里的 `scene.json`。网页内嵌的是上次生成时的快照，修改数据后要用已装好依赖的 Python 执行 `scripts/rebuild.py`，传入可信的工程副本路径。新网页会出现在独立的 `revision-…` 目录。回到原来的视角，再判断是否保留。

[反馈示例](references/feedback.md) · [局部修正](references/repair.md) · [交付检查](references/delivery.md)

<a name="faq"></a>

## 隐私与常见问题

<details>
<summary><b>只说“南京”，会自动下载全市地图吗？</b></summary>

不会。助手会先问你选哪个片区。默认以地标为中心，边长 1.6 公里，可调至 600 至 2400 米。只有明确说要整座城市，才会切换全城流程。

</details>

<details>
<summary><b>地图请求失败，或者房屋很少怎么办？</b></summary>

先核对地点和坐标顺序，再检查网络、服务限流和地图覆盖。已有缓存时可以复用，必要时换新缓存或提供可信的本地提取文件。失败时仍保留你选的范围。全城最多显示 30,000 条建筑与构件，想看某个路口时建议单独生成片区。

</details>

<details>
<summary><b>下载完能离线看吗？为什么打开后是黑屏？</b></summary>

只下载 Skill 还没有城市数据。第一次运行需联网准备依赖和地图，生成后可断网打开 index.html。不要用聊天软件内的文件预览，改用支持 WebGL 2 的浏览器打开原文件，并确认图形加速可用。

</details>

<details>
<summary><b>哪些数据会发到网络？分享时要注意什么？</b></summary>

片区脚本向 Overpass 请求地理范围，全城脚本按需获取区域包。地名表下载后在本地匹配。AI 客户端可能有自己的数据处理方式，尽量选公共地标，不要提交家庭地址、密钥或未授权照片。分享前检查网页内嵌的坐标、建筑名称及进度记录，保留适用的地图署名和许可。不要上传缓存目录。

</details>

<details>
<summary><b>如何更新或移除？</b></summary>

先保存城市工程。将新包解压到另一个目录，确认可用后再切换。移除时只删除自己安装的 Skill 目录。工作目录下的 .cityforge 可能包含下载缓存和 Python 环境，删除前确认其他工程没有在使用。

</details>

## 作者与支持

由 [小孔的AI奇异点](https://github.com/Xkongai) 维护。欢迎在 [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) 贴出打码后的截图、城市、片区、操作系统和复现步骤。

原创 Skill、代码与文档采用 [Apache License 2.0](LICENSE)，保留 [NOTICE](NOTICE) 和[既有 MIT 声明](LICENSES/legacy.txt)。品牌图片、示例截图、地图和第三方组件见[来源与授权](docs/credits.md)。

[版本记录](https://github.com/Xkongai/cityforge-3d-skill/releases) · [反馈问题](https://github.com/Xkongai/cityforge-3d-skill/issues) · [支持作者](https://afdian.com/a/XkongAi)
