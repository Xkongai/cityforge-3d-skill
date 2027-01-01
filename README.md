<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/brand-dark.png">
  <img src="docs/images/brand-light.png" width="212" alt="小孔的AI奇异点">
</picture>
</a>

**简体中文** · [English](docs/en.md) · [日本語](docs/ja.md) · [한국어](docs/ko.md) · [繁體中文](docs/zh-Hant.md) · [Español](docs/es.md) · [Português](docs/pt-BR.md) · [Français](docs/fr.md)

<img src="docs/images/cityforge.png" width="100%" alt="CityForge 3D · 把家乡建成一座能逛的城市 · 品牌插画">

**从一个片区开始，也能做整座城市，或只逛一个地标周边。**

**[↓ 下载 Skill](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)** · **[建城提示词](#start)** · **[实机画廊](#gallery)** · **[使用许可](LICENSES/CITYFORGE-COMMUNITY-1.0.md)**

[![Skill v2.0.1](https://img.shields.io/badge/Agent_Skill-v2.0.1-087F70?style=flat-square)](CHANGELOG.md)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](references/graphics.md)
[![License](https://img.shields.io/badge/License-Mixed_terms-B3701B?style=flat-square)](LICENSE)
[![Afdian](https://img.shields.io/badge/Afdian-Support-8655C8?style=flat-square)](https://afdian.com/a/XkongAi)

</div>

**南京全城 · 从玄武湖望向长江**

![南京全城 · 从玄武湖望向长江](docs/images/nanjing-panorama.jpg)

上图是全城模式下的南京主城实机鸟瞰。点击下方中间的市域图，可查看南京完整边界。

| 1　片区 · 推荐 | 2　全城 | 3　指定地点 |
| :---: | :---: | :---: |
| [![片区 · 推荐](docs/images/view-district.jpg)](docs/images/view-district.jpg) | [![全城](docs/images/view-city.jpg)](docs/images/view-city.jpg) | [![指定地点](docs/images/view-place.jpg)](docs/images/view-place.jpg) |
| **南京新街口**<br>先试约 1.6 公里见方的街区 | **整个南京**<br>看市域全貌和 12 个南京机位 | **紫峰大厦周边**<br>以建筑为中心，逛附近街道 |

只说「南京」，助手会先推荐片区，等你选好再取图。选全城会先检查地图下载量。指定地点只建周边。

| 金鹰世界 · 空中连廊 | 南京奥体 · 双拱看台 |
| :---: | :---: |
| ![金鹰世界 · 空中连廊](docs/images/golden.jpg) | ![南京奥体 · 双拱看台](docs/images/olympic.jpg) |

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)　·　[GeoNames](https://www.geonames.org/)　·　[CMAB · Zhang, Zhao & Long](DATA.md)　·　[Contains modified Copernicus Sentinel data 2025](DATA.md)

> **[使用许可 · 1.0](LICENSES/CITYFORGE-COMMUNITY-1.0.md)**　下载前请阅读第 2A 至 7 条。 对指定新增部分，非商业使用免费。请保留署名，对外提供时共享对应源码。个人免费公开视频的普通平台分成按第 3 条豁免，商业委托和推广须另获书面授权。已有许可和地图条款独立适用。 [使用许可 ↗](SCOPE.md)

[为什么做 CityForge 3D](#why) · [快速开始](#start) · [实机画廊](#gallery) · [修一栋楼](#repair) · [换个城市](#style) · [功能详解](#features) · [地图与建筑资料](#maps) · [保存与续建](#resume) · [隐私与常见问题](#faq) · [作者与支持](#support)

<a name="start"></a>

## 快速开始

**[下载 Skill · ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)**　·　[校验值](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/SHA256SUMS.txt)　·　[源码包](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1-source.zip)　·　[共建](CONTRIBUTING.md)

第一次建议选南京新街口，范围约 1.6 × 1.6 公里。首次运行需要联网，生成后可以离线打开。

**准备环境**　使用能下载文件、运行本地命令和打开浏览器的 AI 助手。建议 Python 3.12（64 位）和支持 WebGL 2 的浏览器。普通建城无需预装 Node.js、Blender 或 Three.js。

### 复制给你的 Agent

~~~text
请使用 CityForge 3D v2.0.1 帮我建一座能漫游的 3D 城市。
如果我已提供 ZIP 和 SHA256SUMS.txt，请直接用附件。否则从官方版本页获取这两个文件。
https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v2.0.1
用 SHA256SUMS.txt 核对 CityForge-3D-v2.0.1.zip 的 SHA-256，再解压到独立目录。
先给我看授权范围与社区共建许可第 2A 至 7 条。读取这份包里的 SKILL.md 和 references/automatic.md。
检查 Python 和浏览器，在安装目录外新建工作目录。保留原工程，不上传。
首次告诉我可以选 1 片区（推荐）、2 全城、3 指定地点周边。用中文列出三项和例子。
只说城市时，推荐当地片区并等我选。已经给定地点或范围就直接按要求做。只有明确选择全城才检查区域包与下载量，随后再下载。指定地点只取周边，主动查证重点建筑的形状与颜色。
生成后在浏览器实测缩放、点楼、步行和昼夜切换，交付本机入口、截图以及哪些内容是估计的。
每轮问我一处具体的修改意见。按反馈查证，另存新版，给我看同机位对比。
请先问我想做哪个城市、哪种范围。
~~~

**已有目标？**　把最后一句换成「南京新街口」「我要做整个南京市，先看市域和主城，再切到紫峰大厦黄昏机位」或「南京紫峰大厦周边」。换城市可以说「成都宽窄巷子附近」。鸟瞰图在实机场景中手动取景，初始视角可能不同。

### 选一种用法就够了

<details>
<summary><b>手动下载 ZIP，交给助手</b></summary>

1. 下载上方的 ZIP 和校验值。macOS 使用 `shasum -a 256 CityForge-3D-v2.0.1.zip`，Windows PowerShell 使用 `Get-FileHash .\CityForge-3D-v2.0.1.zip -Algorithm SHA256`。比对同名文件的整行摘要，匹配后完整解压，保留 cityforge-3d 目录。
2. 客户端支持本地 Skill 时，将该文件夹放入客户端指定的技能目录，按需刷新。其他客户端可以直接打开该目录，要求助手读取 [SKILL.md](SKILL.md)。
3. 告诉助手城市与想看的范围。首次运行要联网，等待终端出现 `Preview:`，用浏览器打开它后面的文件。

仅能对话的客户端可先使用[完整建城提示词](assets/city-prompt.txt)整理需求，再转到能运行本地命令的环境。客户端是否会自动识别 Skill 取决于它的设置。

</details>

<details>
<summary><b>在命令行自己搭建</b></summary>

在一个新的父目录执行以下命令。让解压后的 Skill 与生成的城市工作目录并排存放。

~~~sh
# 先完整解压，在包含 cityforge-3d 的父目录中运行
mkdir my-city
cd my-city
python3 ../cityforge-3d/scripts/city.py --check
python3 ../cityforge-3d/scripts/city.py "南京" --area "新街口"
~~~

想看指定地点，把上条命令的 `--area "新街口"` 换成 `--landmark "紫峰大厦"`。在其他地点，由助手查证当地 WGS84 坐标并传入 `--center 纬度 经度`，无需用户自己查坐标。只输入 `南京` 会列出三种选择，等待你决定。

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

### 首次安装时会发生什么

首次建城会在工作目录的 `.cityforge` 中准备缺失的 Python 依赖和地图缓存。依赖已齐时直接使用现有环境。第一次需要联网获取地名索引、片区数据和 Three.js。看见终端输出 `Preview:` 后，双击对应目录的 `index.html`，后续查看无需联网。

如果外层 Python 显示缺包，请在原工作目录重跑 `--check`。当 `active_environment` 为 `project` 且 `pins_match` 为 `true` 时，项目环境已有匹配版本，无需向系统重复安装。若地图服务限流，保留同一工作目录稍后重试，不要改成下载全城。

### 建城之前，先检查浏览器

解压后双击 [assets/check.html](assets/check.html)。出现下图的小街区，试着拖动、复位，再看页面的检测结果。这一步不下载地图。终端里的 `--check` 负责检查本机工具，浏览器能否画出 3D 要在这里确认。

<p align="center"><img width="680" src="docs/images/check.jpg" alt="浏览器 WebGL 2 检测示例，测试街区为虚构场景"></p>

[Skill 入口](SKILL.md) · [完整提示词](assets/city-prompt.txt) · [安装与复检](references/setup.md) · [全部命令](references/automatic.md)

<a name="why"></a>

## 从一个路口开始

「我想看看南京新街口的德基广场。」用这句话就可以开始。Agent 会检查环境、下载附近的地图、搭起楼群，把能旋转、缩放和步行的网页交给你。打开后点一下塔楼，看看高度来自地图还是估算。

![南京新街口 · 片区模式](docs/images/xinjiekou.jpg)

| 你可以这样说 | Agent 接下来做什么 |
| --- | --- |
| 帮我搭南京 | 推荐新街口或夫子庙，同时介绍全城与指定地点，等你选择后才取图 |
| 先看新街口 | 生成约 1.6 × 1.6 公里的彩色街区，核对地图和楼宇资料表 |
| 我想看整个南京 | 核对市界和下载量，再生成全城，提供 12 个地标机位 |
| 只做紫峰大厦周边 | 从已核对的建筑轮廓中心向四周取图，只做附近街区 |
| 这栋楼的玻璃太蓝 | 找到建筑编号，核对资料，保留原版并给出同角度的修改对比 |

<a name="gallery"></a>

## 南京实机漫游

![南京全城 · 紫峰大厦与鼓楼](docs/images/nanjing.jpg)

**试试这条路线**　打开「机位」，先看紫峰大厦，再切到金鹰世界和奥体中心。拖动视角观察楼体反光，点「黄昏」查看亮起的窗灯。想认路时切回「全域」。

同一座城市，拉远和走近时，你想看的东西并不一样。先看长江怎样穿过南京，再找紫峰大厦和奥体中心。认出熟悉的地标之后，选一条你走过的路，从地面看看两边的房子。

![南京全域 · 市界、长江、湖泊和主干路](docs/images/municipal.jpg)

![长江与主城 · 南京全城模式下的高空视角](docs/images/nanjing-river.jpg)

### 01　城市骨架

按[南京市域边界](https://www.openstreetmap.org/relation/2131524)裁切。这次全城默认档显示 **81,997** 条建筑及构件记录。OSM 从 73,314 条中选取 45,000 条，排除 3 条与当前江面冲突的记录，再加入 37,000 条经过空间筛选的 CMAB 轮廓。一个建筑可以有多个构件，远处经过抽样。

**楼高从哪里来？** 本次记录中，16,502 条来自地图高度，2,449 条由楼层推算，1 条来自公开参考，26,045 条按周边或用途估计，37,000 条采用 CMAB 模型估高。资料来自不同年份，不能当作当前实测。

| 02　城区 · 路网与水系 | 03　街区 · 建筑的高低关系 |
| --- | --- |
| ![南京城区斜视](docs/images/core.jpg) | ![南京街区近景](docs/images/area.jpg) |

### 04　街区与地标

打开左上角的「机位」菜单。南京全城有 12 个景点，分成现代地标、老城古迹、山水桥梁三组。片区和其他城市会显示程序按地图自动找到的机位，还可以从地标列表找楼。点选楼体，信息卡会显示高度来自地图、楼层推算、公开资料还是类型估计。

![金鹰世界与奥体方向的河西街区](docs/images/hexi.jpg)

| 紫峰大厦 · 看塔身的退台和塔尖 | 南京奥体中心 · 看看台与双拱 |
| --- | --- |
| ![紫峰大厦 · 玻璃幕墙与塔冠](docs/images/zifeng.jpg) | ![奥体中心 · 斜拱、看台与游泳馆](docs/images/stadium.jpg) |

| 江苏大剧院 · 四个厅体 | 夫子庙 · 大成殿与院落 |
| --- | --- |
| ![江苏大剧院 · 四个厅体](docs/images/theatre.jpg) | ![夫子庙 · 大成殿与院落](docs/images/temple.jpg) |

| 玄武湖与紫金山 · 看湖岸 | 南京长江大桥 · 看引桥 |
| --- | --- |
| ![玄武湖与紫金山 · 看湖岸](docs/images/lake.jpg) | ![南京长江大桥 · 看引桥](docs/images/bridge.jpg) |

### 同一座城，换到黄昏

点「黄昏」，在原机位观察紫峰大厦与远处的天际线。再点一次，回到白天。

![黄昏 · 紫峰大厦](docs/images/dusk.jpg)

> **先在南京认路。** 12 个景点机位和一组单独设计的地标造型供南京使用。国内其他城市沿用通用的楼体、道路、水系和绿地，也可[定制颜色和屋顶](#style)。2.0 本轮验收范围为南京全城、新街口与夫子庙。下文苏州、北京保留上个版本的示例。

### 05　行人视角

想看得更近，可以只取地标周边的地图。下面是两次独立的片区生成。新街口适合看高楼间距，夫子庙适合看屋顶和河岸。步行时拖动画面转头，点「+20 m」向前，或者拖动进度条。全城页面在哪个机位点「步行」，就从那附近的路开始走。步行中换机位会直接到新地点，再点一次「步行」回到空中。

| 新街口 · 1,210 条建筑与构件 | 夫子庙 · 1,273 条建筑与构件 |
| --- | --- |
| ![新街口的彩色楼群](docs/images/skyline.jpg) | ![夫子庙片区](docs/images/fuzimiao.jpg) |

![模拟步行 · 夫子庙片区](docs/images/walk.jpg)

> 本节实机图均来自 CityForge 3D 生成的场景。地图 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [数据处理与署名](docs/credits.md)。地形为粗采样示意，本次夫子庙片区采用 4 张高程瓦片。外观、树木和部分高度为示意。步行是沿选定线段的模拟，不能用作导航。

<a name="repair"></a>

## 一轮修改 · 新街口德基广场

「中间那栋塔楼看起来像住宅，玻璃幕墙的感觉不对。」先别给所有楼统一换颜色。把机位留在新街口，找到德基广场二期塔楼，核对公开照片里外墙的颜色和分格。

| 关闭南京增补 · --osm-only | 2.0 默认 · 加入资料表及补充轮廓 |
| --- | --- |
| ![默认米色窗墙](docs/images/before.jpg) | ![德基塔楼调整为蓝绿色幕墙](docs/images/after.jpg) |

两图使用相同机位和同一 OSM 快照。右图自动加上 CMAB 轮廓、地表明暗和新街口楼宇表。**9 条外观记录**全部命中。中间塔楼的蓝绿色幕墙与邻楼的浅色石材按公开照片示意。

### 听到「不像」后，助手先查什么？

1. **找对楼。** 点选楼体，用名称、轮廓和临街位置核对地图编号，先分清商场裙楼和塔楼。
2. **查依据。** 对照[建筑资料](https://www.skyscrapercenter.com/nanjing/deji-plaza/433/)和[有出处的照片](https://commons.wikimedia.org/wiki/Category:Deji_Plaza)，把可确认的外观与估计值分开记录。
3. **保留原画面。** 读取工程里的 `scene.json`，应用[示例资料表](assets/xinjiekou.json)，核对命中清单。编号全部不匹配时会停下，不写入空修订。
4. **主动问一个具体问题。** 「现在中间的塔楼更像了吗？下一轮想先看玻璃偏蓝，还是旁边裙楼偏亮？」你也可以说「这栋先别动，换个角度」。

<details>
<summary><b>复现对照并单独试一次外观修改</b></summary>

将 `SKILL_DIR` 换成解压后的 cityforge-3d 绝对路径，`PROJECT` 换成第一条命令生成的工程目录。保留路径两侧引号。

~~~sh
python3 "SKILL_DIR/scripts/city.py" 南京 --area 新街口 --osm-only
python3 "SKILL_DIR/scripts/city.py" 南京 --area 新街口
python3 "SKILL_DIR/scripts/rebuild.py" "PROJECT" --buildings "SKILL_DIR/assets/xinjiekou.json"
~~~

前两条命令分别生成左右两图对应的工程，打开网页选择「德基广场二期」。第三条命令从第一份工程另建 revision 目录，只试楼宇表，适合单独核对立面。编号可能随地图更新变化。

[楼宇资料表格式](references/buildings.md) · [核对反馈](references/feedback.md)

</details>

<a name="style"></a>

## 换个城市，也换成当地的样子

不用等我们一座座城市去做。告诉助手「按当地老房子的样子来」，它会先查当地的墙色、屋顶和层数，填一张风格表，再生成画面。你也可以直接说「墙要白的，屋顶要深灰」。

| 苏州平江路 · 默认配色 | 苏州平江路 · 填好风格表以后 |
| --- | --- |
| ![平江路默认配色](docs/images/suzhou-plain.jpg) | ![平江路白墙灰瓦](docs/images/suzhou.jpg) |

同一份地图，程序没有改动。约 1,200 处低矮老房子换成了白墙、灰瓦坡顶，少量带马头墙。

| 北京西四 · 青灰墙、灰瓦、单层院落 | 北京西四 · 走进大拐棒胡同 |
| --- | --- |
| ![西四胡同片区](docs/images/beijing.jpg) | ![大拐棒胡同步行](docs/images/beijing-walk.jpg) |

**照着说就行**

- 「做苏州平江路，要像当地的老街。」
- 「墙再白一点，屋顶再深一点。」只换颜色时不用重新下载地图。
- 「这片不要坡屋顶，换成土黄色平顶房。」

**先知道这几点**

- 颜色、屋顶、门窗和层数是风格示意，不是逐栋还原。助手会说明哪些查到了依据。
- 燕尾脊、骑楼、飞檐和具体寺庙或塔楼需要另做，个别示例地标除外。
- 公开地图没画的房子会留空，不会编造。北京南锣鼓巷就缺了大部分房屋，助手会提醒你换一片画得更全的街区。

[风格表怎么填](references/style.md)

<a name="features"></a>

## 功能详解

### 每一轮能拿到什么

| 阶段 | 交付内容 | 怎样检查 |
| --- | --- | --- |
| 选点 | 城市、片区、地标与范围 | 在下载前纠正同名地点 |
| 建造 | 可离线查看的网页、场景数据和出处 | 拉远看骨架，再靠近看屋顶 |
| 验收 | 助手实测的截图、估计项、尚未核对的地方 | 无法打开浏览器时明确标为待测 |
| 返修 | 独立修订、修改依据和同机位对照 | 只保留自己认可的变化 |

### 在浏览器里试一次

| 你想看的内容 | 可以这样操作 |
| --- | --- |
| 换个方向看天际线 | 在画面上拖动旋转，滚轮缩放。点「复位」回到初始概览。 |
| 让老街更像当地，或换成喜欢的颜色 | 直接说「墙要白的，屋顶要深灰」，或「按当地老房子的样子来」。见[换个城市](#style)。 |
| 比较两幢楼的高度 | 点选楼体看高度来源。切到「白模」排除窗墙颜色的干扰，再点「彩色」回到原机位。 |
| 找熟悉的地标 | 从列表跳转，核对它在道路哪一边。地标取决于数据中的名称和类别。 |
| 看黄昏 | 点左上角的「黄昏」，再点一次回到白天。 |
| 走一段路 | 先选机位，再点「步行」，用方向键或滑块前后移动。再点「步行」回到空中。附近没有合适的路时改走默认路线，片区里没有路线时该入口会停用。 |
| 让助手修改一处 | 圈出画面，告诉它「右边的楼好像偏高」。助手核对地图和公开资料，保留原版并交付对照。 |

### 同一机位，看轮廓还是看颜色

| 白模 · 比较楼体和间距 | 彩色 · 区分屋面和立面 |
| --- | --- |
| ![白模](docs/images/white.jpg) | ![彩色](docs/images/area.jpg) |

### 电脑需要准备什么

| 项目 | 作用 | 什么时候需要 |
| --- | --- | --- |
| Python 3.12、venv、pip | 创建局部环境，处理地名和地图 | 推荐先准备好 64 位 Python 3.12 |
| osmium、Shapely、requests、Pillow | 读取地图和高程、处理几何、获取公开数据 | 首次运行按[固定版本](scripts/requirements.txt)准备 |
| WebGL 2、Three.js | 浏览器内绘制和点选建筑 | 生成器获取 Three.js 并嵌入本地网页 |
| Node.js、Blender | 扩展开发、另建简化模型 | 先检查。基础流程不需要安装 |
| 可操作的浏览器 | 验证交互、记录实际画面 | 可手动操作或用 Playwright |

解压后打开 [assets/check.html](assets/check.html) 测试 WebGL 2。这个小场景只验证浏览器绘制能力。命令行 `--check` 负责检查本机工具，不代表显卡已通过测试。详见[环境与安装](references/setup.md)。

**Blender 自检**　只有需要独立模型时再安装。使用 [Blender 检测脚本](scripts/check_blender.py) 在后台导出一个测试 GLB，重新导入核对尺寸。普通建城直接生成 Three.js 网页。详见[安装与测试步骤](references/setup.md)。

### 全城画质怎么选

| 参数 | OSM 上限 ＋ 南京补充轮廓上限 | 适合 |
| --- | ---: | --- |
| `--quality light` | 30,000 ＋ 10,000 | 先看全城分布，或设备较慢 |
| `--quality balanced` | 45,000 ＋ 37,000 | 默认档，浏览城区与地标 |
| `--quality high` | 70,000 ＋ 60,000 | 尽量保留更多地图记录，内存占用更高 |

上限按记录计。南京内置层主要覆盖主城，不会自动给全市远郊补齐建筑。设备较慢时先试片区或 light 档。用 --osm-only 可关闭南京自动补充，地形用 --flat 单独关闭。

<a name="maps"></a>

## 地图与建筑资料

### 从地图到可以走的街区

| 步骤 | 用什么 | 在画面中能看到什么 |
| --- | --- | --- |
| 选地点 | [GeoNames](https://www.geonames.org/) 与地标中心 | 核对同名城市，在目标附近建立局部坐标。 |
| 定范围 | 片区用 [Overpass](https://overpass-api.de/)，全城用 [Geofabrik](https://download.geofabrik.de/) | 片区按矩形裁切，全城优先匹配行政边界。 |
| 建骨架 | [OpenStreetMap](https://www.openstreetmap.org/) | 水系、绿地、道路和楼体轮廓。地图缺失的地方可能留空。 |
| 加高度 | 地图高度、公开资料、楼层和建筑类别 | 用轮廓生成楼体，未测高度保留来源标记。 |
| 区分材质 | 屋面、墙面和窗格的程序化配色 | 住宅与办公楼有不同的窗墙比例。颜色只供辨认。 |
| 验证场景 | [Three.js](https://threejs.org/) 和浏览器 | 从总览走到街面，查看可用地标和路线。 |

换城市时，告诉助手一个公共地标即可。南京新街口、夫子庙和紫峰大厦有内置中心点。其他地点让助手核对城市与 WGS84 坐标，使用 `--area` 或 `--landmark` 配合 `--center 纬度 经度`。遇到同名地点，先确认国家、省市或区县。

[查找资料的渠道](references/sources.md) · [坐标与裁剪](references/geodata.md) · [建模说明](references/build.md) · [命令与参数](references/automatic.md)

### 哪些资料会自动下载？

默认片区使用 GeoNames、OpenStreetMap 和可选的 Terrain Tiles。南京另有随包 CMAB 建筑和 Sentinel-2 明暗及绿度图层。只有全城会下载区域地图包。Overture 和 GHSL 供按需核查。详细覆盖与许可见[数据说明](DATA.md)。

| 资料入口 | 在项目中怎么用 | 要注意什么 |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) · [Geofabrik](https://download.geofabrik.de/) | 行政界、道路、水系、桥梁和建筑分体 | Overpass 与 Geofabrik 取自同一上游 |
| [CMAB](https://doi.org/10.1038/s41597-025-04730-5) · [Beijing City Lab](https://www.beijingcitylab.org/data/data-049/index.html) | 中国建筑轮廓和估算楼高 | 先核年份、字段和覆盖区 |
| [Overture Maps](https://docs.overturemaps.org/guides/buildings/) | 补缺失街区的建筑轮廓 | 检查来源重叠和重复体块 |
| [GHSL · GHS-BUILT-H](https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php) | 为缺少高度的街区提供统计参考 | 100 米栅格无法确定单栋楼的高度 |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | 还原山脊、低地和水岸起伏 | 大范围高程不能推断门前台阶 |
| [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) | 辅助辨认地表、绿地和水体 | 植被指数给出候选区域，不能定位每棵树 |

查高楼先看设计机构、建设单位、CTBUH。查历史街区先看地方志、场馆资料和注明拍摄日期的照片。不同年份的资料分开记录，别把改建前后的外观拼到同一栋楼上。

[资料记录表](assets/sources.csv) · [地形来源](https://registry.opendata.aws/terrain-tiles/) · [数据与署名](docs/credits.md)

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

**动手修一处**　让助手先复制工程，再改副本里的 `scene.json`。网页内嵌的是上次生成时的快照，修改数据后要用 Python 执行 `scripts/rebuild.py`，传入可信的工程副本路径。新网页会出现在独立的 `revision-…` 目录。回到原来的视角，再判断是否保留。

[反馈示例](references/feedback.md) · [局部修正](references/repair.md) · [交付检查](references/delivery.md)

### 可以接着这样说

> 「回到上次新街口的角度。已经认可的楼先别动，查一下右边裙楼的墙色。」

> 「夫子庙这条路我认不出来。请先检查路线和朝向，再回到原机位对比。」

> 「把今天选中的版本记进进度。下次先带我回到这个街口，别重新下载全城地图。」

<a name="faq"></a>

## 隐私与常见问题

<details>
<summary><b>只说“南京”，会自动下载全市地图吗？</b></summary>

不会。助手会同时介绍片区、全城和指定地点，优先推荐片区，等你选好再取图。片区和指定地点默认边长 1.6 公里，可调至 600 至 2400 米。只有明确说要整座城市，才会切换全城流程。

</details>

<details>
<summary><b>地图请求失败，或者房屋很少怎么办？</b></summary>

公开地图由志愿者绘制，有些街区只有路、没有房屋。终端出现「地图缺房提示」时，换附近一片画得更全的街区通常最有效。

先核对地点和坐标顺序，再检查网络、服务限流和地图覆盖。已有缓存时可以复用，必要时换新缓存或提供可信的本地提取文件。失败时仍保留你选的范围。全城默认 OSM 上限 45,000 条，在南京可另补最多 37,000 条，想看某个路口时建议单独生成片区。

</details>

<details>
<summary><b>提示 Python 版本太旧，或者依赖没有装好？</b></summary>

macOS 自带的 `python3` 可能是 3.9，程序不支持。从 [python.org](https://www.python.org/downloads/) 安装 64 位 Python 3.12，把命令开头换成 `python3.12`，Windows 用 `py -3.12`。依赖安装中途断网时，程序会清理未完成的环境，联网后重新运行同一条命令即可。

</details>

<details>
<summary><b>整座城市打开慢，或者转动时卡？</b></summary>

全城页面比旧版更重。先试 `--quality light`，或者只做一个片区。目前只在 Apple M3 Max 上做过本项目的性能测试，Windows、手机、集成显卡、Safari 和 Firefox 尚未测试。

</details>

<details>
<summary><b>下载完能离线看吗？为什么打开后是黑屏？</b></summary>

只下载 Skill 还没有城市数据。第一次运行需联网准备依赖和地图，生成后可断网打开 index.html。不要用聊天软件内的文件预览，改用支持 WebGL 2 的浏览器打开原文件，并确认图形加速可用。

</details>

<details>
<summary><b>哪些数据会发到网络？分享时要注意什么？</b></summary>

片区脚本向 Overpass 请求地理范围，地形从 AWS Terrain Tiles 按范围获取，可用 `--flat` 关闭，全城脚本按需获取区域包。地名表下载后在本地匹配。AI 客户端可能有自己的数据处理方式，尽量选公共地标，不要提交家庭地址、密钥或未授权照片。分享前检查网页内嵌的坐标、建筑名称及进度记录，保留适用的地图署名和许可。不要上传缓存目录。

</details>

<details>
<summary><b>如何更新或移除？</b></summary>

先保存城市工程。将新包解压到另一个目录，确认可用后再切换。移除时只删除自己安装的 Skill 目录。工作目录下的 .cityforge 可能包含下载缓存和 Python 环境，删除前确认其他工程没有在使用。

</details>

<details>
<summary><b>楼宇资料表和街区风格表有什么区别？</b></summary>

要指定一栋塔楼，选[楼宇资料表](references/buildings.md)，通过地图编号指定。想让一片老街换成当地常见的屋顶和墙色，选[街区风格表](references/style.md)。一张表只适用于已经核对过的地点。脚本不会自动识别街景照片。

</details>

<a name="support"></a>

## 作者与支持

**[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)

由 [小孔的AI奇异点](https://github.com/Xkongai) 维护。欢迎在 [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) 贴出打码后的截图、城市、片区、操作系统和复现步骤。

[授权范围](SCOPE.md)　·　[社区共建条款](LICENSES/CITYFORGE-COMMUNITY-1.0.md)　·　[NOTICE](NOTICE)　·　[数据与示例来源](docs/credits.md)　·　[如何贡献](CONTRIBUTING.md)

## 项目来源 · Original credits

- 原始项目　**CityForge 3D**
- 原作者 / 抖音昵称　**小孔的Ai奇异点**
- 抖音号　**XkongAi**
- 抖音主页　<https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E?from_tab_name=main&vid=7684213459856264486>
- GitHub 作者　[Xkongai](https://github.com/Xkongai)
- 原始仓库　[Xkongai/cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
- 原仓库链接　https://github.com/Xkongai/cityforge-3d-skill

请保留上述信息。此处的作者署名仅表示原始项目来源，不表示原作者认可衍生项目或为其提供支持。此声明不改变旧版与第三方许可。


[更新日志](CHANGELOG.md) · [反馈问题](https://github.com/Xkongai/cityforge-3d-skill/issues) · [支持作者](https://afdian.com/a/XkongAi)

[回到快速开始 ↑](#start)
