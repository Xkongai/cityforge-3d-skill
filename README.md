<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/images/brand-dark.png">
    <img src="docs/images/brand-light.png" width="230" alt="小孔的AI奇异点">
  </picture>
</p>

# CityForge 3D · 免费标准版

[English](docs/en.md) · [日本語](docs/ja.md) · [한국어](docs/ko.md) · [繁體中文](docs/zh-Hant.md) · [Español](docs/es.md) · [Português](docs/pt-BR.md) · [Français](docs/fr.md)

把「南京，新街口」告诉你的 AI 助手。它会获取街区地图，搭建彩色楼群，生成一个双击就能打开的 3D 网页。你可以从楼顶俯瞰街区，也可以沿着一条路走到地面，点选建筑查看高度来源。

**[下载 Skill · v1.3.3](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip)**　·　[发布说明](https://github.com/Xkongai/cityforge-3d-standard/releases/tag/v1.3.3)　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt)　·　[Apache 2.0](LICENSE)

![南京新街口，标准版近景实测](docs/images/xinjiekou.jpg)

*南京新街口 · 标准版实测。地图 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，地名来自 [GeoNames](https://www.geonames.org/)。建筑颜色为示意。*

## 复制给你的 Agent

需要能够下载文件、运行 Python 并打开浏览器的助手。将下面这段发给它，最后一行可以换成你熟悉的地点。

~~~text
请下载 CityForge 3D 免费标准版 v1.3.3 和同一版本的校验文件。
https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip
https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt
核对 SHA-256 后解压到独立目录，读取 cityforge-3d/SKILL.md 和 references/automatic.md。
检查环境，在安装目录以外创建新的工作目录。缺少权限时说明原因，不覆盖已有工程。
先确认城市和片区，没选地点时给我两三个当地地标选项。只有我明确要求才做全城。
生成后请打开网页，实测彩色和白模切换、缩放及可用的步行路线，给我预览入口。
每轮主动问我一处哪里不像，查证后在副本上修改。
这次我想做南京新街口。
~~~

助手无法直接下载时，手动下载上方 ZIP，完整解压后让它读取 [SKILL.md](SKILL.md)。如果客户端支持安装本地 Skill，选择包含 SKILL.md 的整个 `cityforge-3d` 目录。只支持聊天的客户端可以用[独立提示词](assets/city-prompt.txt)准备步骤，实际建模需要运行环境。

## 用命令行运行

推荐 Python 3.12 和支持 WebGL 2 的浏览器。在安装目录外新建工作文件夹，进入后运行以下命令。将 SKILL_DIR 换成解压后 cityforge-3d 的绝对路径。

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "南京" --area "新街口"
~~~

Windows 可用 py -3.12。完整步骤见[自动建城说明](references/automatic.md)。脚本打印 Preview 后，双击生成的 index.html。普通流程不依赖 Node.js 或 Blender，首次需网络准备 Python 依赖和地图。再次打开网页可断网使用。

## 看什么

| 视角 | 能看到什么 |
| --- | --- |
| 片区 | 以选定地标为中心，默认边长 1.6 公里。 |
| 全域（仅明确要求后启用 --whole-city） | 从真实行政范围查看形状、水面、道路和绿地。没有匹配边界时降级为标注的中心区。 |
| 城区 | 看楼群高低和城市空间分布，远处抽样显示。 |
| 街区 | 默认彩色，住宅用浅墙、灰色屋面和分格窗，写字楼用低饱和蓝灰玻璃窗。单击楼体看高度和来源。右上角可切白模，再点彩色恢复。配色为示意。 |
| 地标 | 跳转到有名称的建筑。按地图类别做简化塔楼、门楼、体育场和塔。 |
| 步行 | 在可用时沿地图路段前进或后退，拖动转头。仅作模拟，不作导航。 |

## 南京实测

| 夫子庙周边 | 沿路漫步 |
| --- | --- |
| ![夫子庙街区与水系](docs/images/fuzimiao.jpg) | ![从地面看夫子庙街区](docs/images/walk.jpg) |

地图 © [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [数据处理与来源](docs/credits.md)

本次在 Mac 上用 Chrome 离线打开两个片区。新街口包含 904 条建筑与构件记录，模拟路线 305 米。夫子庙包含 988 条，模拟路线 271 米。地图更新后结果可能变化。


- 新街口查看德基广场、南京中心、幕墙和住宅楼。
- 夫子庙查看大成殿周边街区、水系和步行路线。

## 数据与局限

地名来自 [GeoNames](https://www.geonames.org/)，地图来自 [OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)，片区经 [Overpass](https://overpass-api.de/) 获取，全城可用 [Geofabrik](https://download.geofabrik.de/)，页面内嵌 [Three.js](https://threejs.org/)。按[来源说明](docs/credits.md)保留署名与适用许可。范围与数据稀疏度因城市而异。简化地面为平地，颜色、树木和缺失楼高有估算。每城最多显示三万条建筑与构件，同一建筑可能包含多条记录。

## 继续修改

说出你认识的楼、河岸或路口，Agent 按[核验与修正流程](references/repair.md)在新副本上改。scene.json 保存当前场景，progress.json 由 Agent 记录意见。保留原版即可随时对照。查看[反馈方法](references/feedback.md)及[其他资料渠道](references/sources.md)。

## 自检

使用已准备好依赖的 Python 在源码根目录运行 python -m unittest discover -s tests。安装 ZIP 不含开发测试、南京数据或成品画面。


## 常见问题

**只输入城市名会下载全城吗？** 不会。默认先选择一个片区，边长约 1.6 公里。只在明确要求全城后使用 `--whole-city`，下载前先用 `--plan` 查看预计规模。

**其他城市怎么做？** 让 Agent 查证地标所在城市和公开 WGS84 坐标，再传入 `--area` 和 `--center 纬度 经度`。新街口与夫子庙已经内置中心点。重名城市需要先确认。

**取图失败怎么办？** 检查网络、公共服务限流及地图覆盖。可以换新缓存重试，或使用可信的本地 OSM 提取文件。详见[命令选项](references/automatic.md)。片区失败不会自动下载全省地图。

**需要 Blender 吗？** 基础版自动建模使用 Python 和 Three.js。环境检查会报告 Node.js 和 Blender，只有扩展工作需要时才考虑安装。详见[环境准备](references/setup.md)。

## 许可

原创 Skill、脚本、模板和文档采用 [Apache License 2.0](LICENSE)，随附 [NOTICE](NOTICE)。既有 [MIT 声明](LICENSES/legacy.txt) 保留。品牌图、示例截图、地图数据及第三方组件的授权范围见[来源说明](docs/credits.md)。
