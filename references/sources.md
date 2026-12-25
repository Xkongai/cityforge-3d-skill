# 城市资料渠道

自动路线先下载 [GeoNames 城市表](https://download.geonames.org/export/dump/) 和 [Geofabrik 地区索引](https://download.geofabrik.de/index-v1.json)，从包含城市中心的区域读取 OSM PBF。使用方法及限制见[自动建城](automatic.md)。下面列出可补查的来源，未使用的来源请勿列为实际数据。

以下是找资料的起点。实际使用前检查可达性、版本、覆盖、接口规则、用途及署名要求。在来源表中保存实际打开的原始页面或数据记录。入口失效时从发布机构主页按数据集名或 DOI 回查。没有使用的来源不要列为工程贡献。

1. 道路、边界、水系和建筑
- OpenStreetMap 与署名说明　https://www.openstreetmap.org/copyright
- OpenStreetMap 小范围查询　https://overpass-turbo.eu/
- Geofabrik 区域下载　https://download.geofabrik.de/
- OSM 建筑部件说明　https://wiki.openstreetmap.org/wiki/Simple_3D_Buildings
- Overture 建筑与构件　https://docs.overturemaps.org/guides/buildings/
- 使用 OSM 的页面保留可见的 © OpenStreetMap contributors 和许可链接。逐项核对数据、衍生数据库、图片、字体和模型的署名与再分发条件。共享代码和共享原始数据分别处理。

2. 中国建筑资料
- 清华大学团队 CMAB 项目与说明　https://www.beijingcitylab.org/data/data-049/index.html
- Zhang、Zhao、Long 的 CMAB 数据论文　https://doi.org/10.1038/s41597-025-04730-5
- CMAB 处理版数据入口　https://doi.org/10.6084/m9.figshare.27992417
- CMAB 原始版说明与文件　https://data.mendeley.com/datasets/b4t2wxhn2y/5
- 先读对应版本的 README 和字段定义。不要把原始版与处理版当两套独立建筑重复加入。若论文或数据页需要浏览器验证，先用项目页和原始版说明核对来源，再尝试可访问的开放数据。未拿到文件不得声称已导入。

3. 高程、卫星影像与建筑高度参考
- Terrain Tiles 高程数据　https://registry.opendata.aws/terrain-tiles/
- Copernicus 数据空间　https://dataspace.copernicus.eu/
- Sentinel-2 产品说明　https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2
- 植被指数示例　https://documentation.dataspace.copernicus.eu/notebook-samples/openeo/NDVI_Timeseries.html
- 欧盟联合研究中心 GHSL 产品目录　https://human-settlement.emergency.copernicus.eu/datasets.php
- GHS-BUILT-H R2023A　https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php

4. 南京起步线索，换城时换成当地对应机构和实例
- 南京市政府　https://www.nanjing.gov.cn/
- 江苏 OSM 离线包　https://download.geofabrik.de/asia/china/jiangsu/
- 南京博物院　https://www.njmuseum.org.cn/
- 南京市交通运输局过江通道资料　https://jtj.nanjing.gov.cn/bmdt/202402/t20240226_4174172.html
- 紫峰大厦高度口径　https://www.skyscrapercenter.com/building/zifeng-tower/165
- 青奥中心双塔设计方　https://www.zha.com/projects/architecture/jumeirah-nanjing-hotel-international-youth-cultural-centre
- 先查城市地理格局和路网，再查地标名、主楼数量、总高和外轮廓。示例检索词可用“南京 玄武湖 景区导览”“南京长江大桥 桥型”“紫峰大厦 高度”。

5. 开发与示例
- Node.js　https://nodejs.org/en/download
- Python　https://www.python.org/downloads/
- Three.js 安装与附加模块　https://threejs.org/manual/pages/installation.html
- WebGLRenderer　https://threejs.org/docs/pages/WebGLRenderer.html
- Blender 导出 glTF / GLB　https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html
- Playwright 浏览器配置　https://playwright.dev/docs/browsers
- Lemo-Opuscar 可选白模示例　https://github.com/lemomo-ai/lemo-opuscar
- 不把仓库本身当作城市数据。引用代码时查清来源、版本和许可，保留必要说明。优先使用可在本地运行的资源，避免交付后依赖临时链接。

6. 深入获取数据
- OSM 在线查询工作台　https://overpass-turbo.eu/
- 实例清单与用量说明　https://wiki.openstreetmap.org/wiki/Overpass_API
- 小范围查询接口　https://overpass-api.de/api/interpreter
- 备用实例　https://overpass.private.coffee/api/interpreter
- overpass.kumi.systems 是上述备用实例的历史名称，旧资料也可能写作 https://overpass.kumi.systems/api/interpreter 。先查服务现状，不用多个域名规避配额。接口需要附查询，不是直接打开就有城市数据的网页。
- 南京市行政关系线索　https://www.openstreetmap.org/relation/2131524
- Geofabrik 江苏下载索引　https://download.geofabrik.de/asia/china/jiangsu/index.html
- OSM 离线解析　https://osmcode.org/osmium-tool/
- Overture 获取方法　https://docs.overturemaps.org/getting-data/
- Overture 主题与上游署名　https://docs.overturemaps.org/attribution/
- GHS-BUILT-H R2023A 数据记录　https://doi.org/10.2905/85005901-3A49-48DD-9D19-6261354F56FE
- Tilezen Joerd 格式说明　https://github.com/tilezen/joerd/blob/master/docs/formats.md
- Tilezen Joerd 署名说明　https://github.com/tilezen/joerd/blob/master/docs/attribution.md
- Terrarium XYZ 瓦片模板　https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png
- Copernicus 选景浏览器　https://browser.dataspace.copernicus.eu/
- Copernicus 波段与组合　https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/UserGuides/Sentinel2BandsComposites.html
- Copernicus 使用条件及产品许可线索　https://dataspace.copernicus.eu/terms-and-conditions
- 分源记录版本和许可。南京历史数据记录中的 CMAB、GHSL 以 CC BY 4.0 为核对线索，OSM 与 Overture 建筑主题以 ODbL-1.0 为核对线索。以当前实际采用的产品、来源组成与原始授权为准，核对署名、改动说明、数据库衍生与再分发条件。只拿到页面不等于拿到数据。

7. 南京资料查找顺序
- 城市概况与行政沿革从市政府官网按标题与年份查原页，统计口径再查南京统计年鉴　https://tjj.nanjing.gov.cn/bmfw/njtjnj/
- 老地名、街道变迁与重建年代查南京地方志　https://dfz.nanjing.gov.cn/
- 历史照片、图册与城市旧貌查南京市档案馆　https://dag.nanjing.gov.cn/
- 道路红线、总平面、批前公示与竣工现状区分查南京市规划和自然资源局　https://ghj.nanjing.gov.cn/
- 景区、文保与建筑修缮查南京市文化和旅游局　https://wlj.nanjing.gov.cn/
- 过江通道、桥型和通车时间查交通运输局　https://jtj.nanjing.gov.cn/
- 立项、审批和工程背景查南京市发改委　https://fgw.nanjing.gov.cn/
- 区域政策和批复原文查国家发展改革委　https://www.ndrc.gov.cn/
- 牛首山总平面、入口与佛顶宫线索　https://www.niushoushan.net/Notify/3172.html
- 牛首山景点目录　https://tchinese.niushoushan.net/Scenic.html
- 比较规划图与竣工实拍，只有规划的建筑不放进当代现状层。场馆地图可能为了导览变形，定位应回到有坐标的底图。

8. 高楼、设计机构与外形参考
- CTBUH / The Skyscraper Center 南京索引　https://www.skyscrapercenter.com/city/nanjing
- 以城市、地标中英文名和塔号检索。确认资料属于目标地点和当前年代。同名建筑先区分所在区和路口。
- 东南大学建筑学院组织与研究机构　https://arch.seu.edu.cn/OrganizationalStructure/list.htm
- 齐康相关线索从东南大学院士资料及项目名查起　https://www.seu.edu.cn/28450/list.htm
- 何镜堂相关线索从华南理工大学团队资料查起　https://www2.scut.edu.cn/sklsbs/2021/1214/c31744a593870/page.htm
- 设计项目介绍与建筑实拍可查谷德设计网　https://www.gooood.cn/
- 青奥中心可查 ZHA 的项目页。外形参照场馆、建筑师或有明确地点与时间的公开照片，识别主轮廓和大致颜色。仅作比照，不将受限照片用作贴图。
- 南京早期技术验证参考固定白模机制　https://github.com/lemomo-ai/lemo-opuscar/tree/b5e8ef93930b6d828f352055a689320f138237b1/styles/white-model
- 鹿特丹示例只用于早期白模机制验证，不作为南京数据。城市变更后保留检索类别并换成当地对应机构和开放数据。
