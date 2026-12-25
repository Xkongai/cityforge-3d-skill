# 来源和授权范围

[返回介绍](../README.md) · [完整渠道表](../references/sources.md)

CityForge 3D 原创 Skill、脚本、模板、测试与文档采用 [Apache License 2.0](../LICENSE)。分发时保留适用的 [NOTICE](../NOTICE) 与[既有 MIT 声明](../LICENSES/legacy.txt)。品牌标识和示例截图不在软件授权范围内。第三方软件、地图与衍生地理数据仍适用各自的条款。

南京全域、城区与地标使用 [Geofabrik 江苏提取包](https://download.geofabrik.de/asia/china/jiangsu.html) 和 [OSM 南京市界](https://www.openstreetmap.org/relation/2131524)。封面使用同一全城场景调整视角与标题排版，亮点代表采样建筑的位置，不代表真实夜间灯光。新街口和夫子庙图片来自单独的片区取图。复现时按[操作说明](../references/automatic.md)选择南京全城、新街口或夫子庙命令。片区范围见 [district.py](../scripts/district.py)，投影、简化和估高见 [geo.py](../scripts/geo.py)。地图数据更新可能改变结果。生成的网页内嵌代码许可，目录附 CITYFORGE-LICENSES.txt、THREE-LICENSE.txt 和 SOURCES.txt。

- 地名和坐标采用 [GeoNames cities15000](https://download.geonames.org/export/dump/)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本地进行别名匹配和筛选。
- 地图和衍生场景数据 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，[ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。[Geofabrik 区域数据](https://download.geofabrik.de/)经过投影、裁剪、简化、采样及部分高度估算。保留页面内的署名、下载数据入口和 SOURCES.txt。外部提供衍生数据库时遵守适用许可。
- 网页内嵌的 Three.js r170 与 OrbitControls 来自 [three npm 包](https://www.npmjs.com/package/three/v/0.170.0)。生成器保留其完整 MIT 许可。软件通过 PyPI 取得 osmium、Shapely、requests 及其运行依赖。
- [南京紫峰大厦](https://www.skyscraper.org/supertall/building/zifeng-tower/) 的公开高度用于简化体块。[南京奥体](https://newtown.nanjing.gov.cn/xcyx/pzxc/wtpt/201703/t20170317_2110458.html)参考体育场两道红色斜拱。[苏州北寺塔](https://dfzb.suzhou.gov.cn/dfzb/szdq/201811/aa0d8f93533a4ff993a6f6f6db284f88.shtml)参考八角塔身和层檐。其余尺寸与色彩均为示意。本包不分发资料原图。
- 其他来源仅供手动补查，生成工程所用的实际数据以工程记录为准。
