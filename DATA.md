# 南京数据与模型说明 · Nanjing data credits

## 内置的两个独立数据层

- 建筑源自 Yecheng Zhang, Huimin Zhao, Ying Long (2025). CMAB, version 7. [数据 DOI](https://doi.org/10.6084/m9.figshare.27992417.v7) · [DataCite 授权记录](https://api.datacite.org/dois/10.6084/m9.figshare.27992417.v7) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [论文](https://doi.org/10.1038/s41597-025-04730-5)。jiangsu.zip，Figshare 文件 53778023，processed_nanjing_20201231_all。选择南京主城一带、转投影、简化并量化到半米，保留估高和用途类别，独立保存为 assets/nanjing.cmab.gz。年代和当前街区可能不同。仅作城市外观示意。
- **Contains modified Copernicus Sentinel data 2025.** [Sentinel-2 L2A](https://registry.opendata.aws/sentinel-2-l2a-cogs/) · [TCI 源影像](https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/50/S/PA/2025/10/S2A_50SPA_20251009_1_L2A/TCI.tif) · [使用条件](https://dataspace.copernicus.eu/terms-and-conditions)。2025-10-09，50SPA。assets/nanjing.land.gz 为 2048 × 2048 单元的压缩统计，单元约 14 米。高四位记录可见光超绿指数的量化值，低四位记录亮度。不含原始影像，不能据此定位单株树木。
- 上述数据分开存储，均不受软件的非商业条款约束。源码包的 tools/prepare_nanjing.py 可从公开源重制，参数依次为 SHP 和 TCI.tif，须保留同名 DBF、SHX 等配套文件。仅维护者重制时需要 pyshp、numpy、pyproj、Shapely、rasterio。请在新的副本中运行，工具会覆盖两份随包图层。

## 运行时获取与输出

- © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。基于地图裁剪、简化和选择展示记录。南京全城使用 [江苏区域包](https://download.geofabrik.de/asia/china/jiangsu.html) 和 [行政边界](https://www.openstreetmap.org/relation/2131524)。片区只请求相应范围。生成的地理数据库中受 ODbL 约束的部分继续按 ODbL 提供。分发时保留署名、许可和可机读的衍生数据库下载；网页底栏 Data 提供 scene.json，外部展示也需履行相关义务。
- [GeoNames](https://www.geonames.org/) CC BY 4.0。按城市名称查找地点和中心。[Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) 地形按需取样并简化，见 [Tilezen 来源清单](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。
- WebGL 预览使用 Three.js r170 和 OrbitControls。单独附 THREE-LICENSE.txt。每次生成保留 SOURCES.txt 和 CITYFORGE-LICENSES.txt。软件许可不能覆盖独立地图数据，原始数据提供者未对模型精度作背书。
- 外观依据包括 [紫峰大厦](https://www.somchina.cn/projects/紫峰大厦/)、[奥体中心](https://newtown.nanjing.gov.cn/xcyx/pzxc/wtpt/201703/t20170317_2110458.html)、[金鹰世界](https://www.jinyinghotels.com/Home/MeetIntro?HotelId=1) 及 assets/xinjiekou.json 的逐楼参考。塔冠、幕墙、拱架、屋顶和树木都是程序化近似。未使用现场照片贴图。

## 外观依据与局限

- [紫峰设计说明](https://bbs.co188.com/thread-10392736-1-1.html)用于判断塔身转角、退台、玻璃分区与塔冠。幕墙色彩及窗格密度是近似值。
- [金鹰连廊工程介绍](https://en.strongled.com/ec99/rwd1804/news_alien.asp?newsno=27)用于判断连廊与塔楼的组合。[南京奥体中心](https://www.njaoti.com/fit/venue/?id=4&type=detail)和[南京市政府场馆介绍](https://newtown.nanjing.gov.cn/xcyx/pzxc/wtpt/201703/t20170317_2110458.html)用于区分主场、体育馆和游泳馆的造型。构件数量、局部尺寸和屋面分缝仅作视觉示意。
- 南京普通建筑按用途、楼高和街区分配色系，已有单楼记录优先。幕墙用当前场景局部楼高估算反射，无法逐窗复原真实倒影。轻量画质和邻楼纹理覆盖范围外保留天空与环境近似。增强样式不改变地图坐标或建筑记录数。
