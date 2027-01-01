# 来源和授权范围

[返回介绍](../README.md) · [完整渠道表](../references/sources.md)

[社区共建许可 1.0](../LICENSES/CITYFORGE-COMMUNITY-1.0.md) 仅针对[清单](../SCOPE.md)明确指定的可授权增量。原有 [Apache](../LICENSES/Apache-2.0.txt)、[MIT](../LICENSES/legacy.txt) 及 [NOTICE](../NOTICE) 继续保留。品牌和示例截图不在软件授权范围内。

顶部沿用 CityForge 3D 初版品牌横幅。横幅由 OpenAI ImageGen 生成，属于概念插画。下方的南京全景和建造示例均取自本版实机场景。

片区图为新街口，指定地点图采用[紫峰大厦建筑轮廓](https://www.openstreetmap.org/way/1567789358)的中心点。市域图与两幅高空全景来自同一个南京全城工程，后两幅取景聚焦主城。

本轮南京截图由 2.0.1 南京场景实际渲染，基于江苏 OSM、CMAB 和卫星地表统计。详见[独立数据层与许可](../DATA.md)。© OpenStreetMap contributors · ODbL，CMAB · Zhang, Zhao & Long · CC BY 4.0，Contains modified Copernicus Sentinel data 2025。封面取自南京全城紫峰黄昏机位，使用同一模型重新构图，加上标题与文字衬底。金鹰世界、奥体和紫峰画面为同版全城近景。苏州和北京示例保留早期演示。

- 地名和坐标采用 [GeoNames cities15000](https://download.geonames.org/export/dump/)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本地进行别名匹配和筛选。
- 地图和衍生场景数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。[Geofabrik 区域数据](https://download.geofabrik.de/)经过投影、裁剪、简化、采样及部分高度估算。保留页面内的署名、下载数据入口和 SOURCES.txt。外部提供衍生数据库时遵守适用许可。
- 网页内嵌的 Three.js r170 与 OrbitControls 来自 [three npm 包](https://www.npmjs.com/package/three/v/0.170.0)。生成器保留其完整 MIT 许可。软件通过 PyPI 取得 osmium、Shapely、requests 及其运行依赖。
- [南京紫峰大厦](https://www.skyscraper.org/supertall/building/zifeng-tower/) 的公开高度用于简化体块。[南京奥体](https://newtown.nanjing.gov.cn/xcyx/pzxc/wtpt/201703/t20170317_2110458.html)参考体育场两道红色斜拱。[苏州北寺塔](https://dfzb.suzhou.gov.cn/dfzb/szdq/201811/aa0d8f93533a4ff993a6f6f6db284f88.shtml)参考八角塔身和层檐。其余尺寸与色彩均为示意。本包不分发资料原图。
- 其他来源仅供手动补查，生成工程所用的实际数据以工程记录为准。

## 怎样复现画廊

| 画面 | 取数与操作 |
| --- | --- |
| 南京全域、城区、黄昏和 12 个机位 | 南京全城，balanced 档，市界 r2131524。用「城区」「街区」或机位按钮切换 |
| 新街口德基广场 | 新街口 1.6 公里片区，用 --osm-only 与自动启用南京数据和[楼宇资料表](../assets/xinjiekou.json)各生成一次，选同一地标。9 条记录均命中这次地图，编号和资料链接见 JSON。颜色只作示意 |
| 夫子庙步行 | 夫子庙 1.6 公里片区，载入 4 张地形瓦片，选择步行并向前 20 米 |
| 苏州、北京 | 平江路 1.6 公里、西四 1.2 公里，使用[片区风格](../references/style.md)示意。苏州两图比较同一份数据 |
| 检测街区 | [本地检测页](../assets/check.html)生成的虚构街区，仅用于检查 WebGL 2 |

高程参考 [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，按范围采样、平滑并夸大部分起伏，未作测绘校准。地形、建筑配色、窗格、路面、树木与黄昏效果均作可视化表达。实际使用的数据来源和适用署名以各工程内的 SOURCES.txt 为准。

[CityForge 3D](https://github.com/Xkongai/cityforge-3d-skill) · **[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
