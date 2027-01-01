<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="212" alt="小孔的AI奇异点">
</picture>
</a>

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · **한국어** · [繁體中文](zh-Hant.md) · [Español](es.md) · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cityforge.png" width="100%" alt="CityForge 3D · 걸어 볼 수 있는 나의 고향 · 브랜드 일러스트">

**한 구역부터 시작해 도시 전체나 지정한 장소 주변까지 둘러보세요.**

**[↓ Skill 받기](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)** · **[시작하기](#start)** · **[갤러리](#gallery)** · **[이용 조건](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**

[![Skill v2.0.1](https://img.shields.io/badge/Agent_Skill-v2.0.1-087F70?style=flat-square)](../CHANGELOG.md)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![License](https://img.shields.io/badge/License-Mixed_terms-B3701B?style=flat-square)](../LICENSE)
[![Afdian](https://img.shields.io/badge/Afdian-Support-8655C8?style=flat-square)](https://afdian.com/a/XkongAi)

</div>

**난징 전경 · 쉬안우호에서 바라본 양쯔강**

![난징 전경 · 쉬안우호에서 바라본 양쯔강](images/nanjing-panorama.jpg)

위 이미지는 도시 전체 모드에서 본 난징 도심의 실제 3D 화면입니다. 아래 가운데 지도를 열면 시 경계 전체가 보입니다.

| 1　구역 · 추천 | 2　도시 전체 | 3　장소 지정 |
| :---: | :---: | :---: |
| [![구역 · 추천](images/view-district.jpg)](images/view-district.jpg) | [![도시 전체](images/view-city.jpg)](images/view-city.jpg) | [![장소 지정](images/view-place.jpg)](images/view-place.jpg) |
| **난징 신제커우**<br>약 1.6 × 1.6 km 탐색 | **난징 전체**<br>시 경계와 난징의 12개 시점 | **쯔펑타워 주변**<br>지정한 곳 주변의 거리 생성 |

| 진잉 월드 · 스카이브리지 | 난징 올림픽 스포츠 센터 · 쌍아치 |
| :---: | :---: |
| ![진잉 월드 · 스카이브리지](images/golden.jpg) | ![난징 올림픽 스포츠 센터 · 쌍아치](images/olympic.jpg) |

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)　·　[GeoNames](https://www.geonames.org/)　·　[CMAB · Zhang, Zhao & Long](../DATA.md)　·　[Contains modified Copernicus Sentinel data 2025](../DATA.md)

> **[이용 조건 · 1.0](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**　다운로드 전에 제2A조부터 제7조까지 확인하세요. 지정된 추가 부분은 비상업적 용도로 무료로 사용할 수 있습니다. 출처를 유지하고 배포하거나 서비스로 제공할 때 해당 소스도 공유하세요. 무료 공개 동영상의 일반 플랫폼 보상은 제3조에 따라 허용됩니다. 유료 의뢰와 광고는 사전 서면 허가가 필요합니다. 기존 라이선스와 지도 이용 조건은 별도로 적용됩니다. [이용 조건 ↗](../SCOPE.md)

[만든 이유](#why) · [빠른 시작](#start) · [난징 갤러리](#gallery) · [같은 시점에서 수정 전후 비교](#repair) · [그 도시다운 모습으로](#style) · [주요 기능](#features) · [지도와 자료](#maps) · [저장과 재개](#resume) · [개인정보와 FAQ](#faq) · [개발자와 후원](#support)

<a name="start"></a>

## 빠른 시작

**[Skill 받기 · ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)**　·　[체크섬](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/SHA256SUMS.txt)　·　[소스 코드](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1-source.zip)　·　[참여하기](../CONTRIBUTING.md)

난징 신제커우의 약 1.6 × 1.6km 구역부터 시작해 보세요. 처음 만들 때는 인터넷 연결이 필요하고 완성된 페이지는 오프라인에서 열 수 있습니다.

### AI 에이전트에 복사해 보내기

인터넷에서 파일을 내려받고, 로컬 파일을 읽고 쓰며, 명령을 실행하고 브라우저를 열 수 있는 에이전트에 아래 내용을 그대로 보내세요. ZIP 파일은 미리 받을 필요가 없습니다.

~~~text
CityForge 3D Skill을 자동으로 다운로드하고 설치해 주세요.

공식 GitHub 저장소
https://github.com/Xkongai/cityforge-3d-skill

공식 Releases에서 최신 정식 버전의 Skill 설치 파일을 받아 체크섬을 확인한 뒤 설치해 주세요.

SKILL.md와 관련 안내서를 모두 읽고 Skill의 절차에 따라 실행 환경을 점검하고 필요한 패키지를 설치해 주세요. 그런 다음 저만의 3D 도시를 만들 수 있도록 단계별로 안내해 주세요.

현재 클라이언트가 Skill 직접 설치를 지원하지 않으면 로컬 작업 폴더에 압축을 풀고 그 안의 안내를 읽어 실행해 주세요.

지금 바로 다운로드와 설치를 진행해 주세요. 준비가 끝나면 어느 도시를 만들고 싶은지 물어봐 주세요.
~~~

먼저 도시 이름을 알려 주세요. 기본은 한 구역입니다. 도시 전체를 명시해야 광역 지도 용량을 확인하며 장소를 지정하면 그 주변만 만듭니다.

<details>
<summary><b>수동 실행</b></summary>

ZIP 압축을 끝까지 모두 풉니다.

설치 폴더 밖에 별도의 작업 폴더를 만들고, `SKILL_DIR`을 절대 경로로 바꾼 뒤 Python 3.12(Windows는 `py -3.12`)로 실행합니다. 첫 실행에는 인터넷 연결이 필요합니다.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

**구역 · 추천** `--area "新街口"` · **도시 전체** `--whole-city --plan` → `--whole-city` · **장소 지정** `--landmark "紫峰大厦"`

</details>

### 오프라인에서 살펴보기

ZIP의 해시를 SHA256SUMS.txt와 대조하고 압축을 풉니다. 로컬에서 assets/check.html을 열고 시험용 구역을 돌려 보세요. 지도 다운로드 없이 WebGL 2를 확인할 수 있습니다.

<p align="center"><img width="670" src="images/check.jpg" alt="WebGL 2"></p>

[SKILL.md](../SKILL.md) · [WebGL 2](../assets/check.html) · [Python / Blender](../references/setup.md)

<a name="why"></a>

![CityForge 3D · Nanjing](images/nanjing.jpg)

## 만든 이유

익숙한 교차로를 고르고 위에서 본 모습과 걸어가며 본 모습을 비교하세요. 어색한 건물 한 곳을 알려 주면 에이전트가 자료를 확인하고 같은 위치에서 바뀐 모습을 보여 줍니다.

![Nanjing · 新街口](images/skyline.jpg)

| 고민 | 에이전트가 하는 일 | 확인할 부분 |
| --- | --- | --- |
| 지도 자료를 어디서 찾죠? | 도시를 확인하고 랜드마크와 교차로를 지나는 짧은 길 선정 | 출발점과 도착점 |
| 낯선 거리처럼 보여요 | 도로 폭, 출입구 방향, 지붕선, 눈높이 확인 | 같은 모퉁이를 위와 아래에서 비교 |
| 어디가 어색한지 모르겠어요 | 화면에서 한 부분을 짚어 두 가지 방향 제안 | 하나를 고르거나 다른 각도 요청 |
| 지난 수정이 사라질까 걱정돼요 | 확정한 범위와 이전 버전을 저장하고 원래 길을 다시 점검 | 이전 버전을 다시 열 수 있는지 확인 |

<a name="gallery"></a>

## 난징 실기 갤러리: 도시 전역에서 거리까지

### 1. 도시의 뼈대

![Nanjing](images/municipal.jpg)

![양쯔강과 난징 도심의 항공 시점](images/nanjing-river.jpg)

도시 전체 화면은 샘플링된 개요이며, 개별 건물을 자세히 보려면 구역 단위가 알맞습니다.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

난징 전역에는 건물 부재를 포함해 81,997건이 표시됩니다. CMAB 37,000건을 추가하고 Sentinel-2로 지면의 밝기와 식생을 추정합니다. 도시 전체는 명시적으로 요청할 때만 생성합니다.

![Nanjing · Hexi](images/hexi.jpg)

### 2. 거리와 랜드마크

| Jiangsu Grand Theatre · 江苏大剧院 | Fuzimiao · 大成殿 |
| --- | --- |
| ![Jiangsu Grand Theatre · 江苏大剧院](images/theatre.jpg) | ![Fuzimiao · 大成殿](images/temple.jpg) |

| Xuanwu · 玄武湖 | Yangtze · 南京长江大桥 |
| --- | --- |
| ![Xuanwu · 玄武湖](images/lake.jpg) | ![Yangtze · 南京长江大桥](images/bridge.jpg) |

![Zifeng · 紫峰大厦](images/dusk.jpg)

### 3. 보행자 시점

| Xinjiekou · 新街口 | Fuzimiao · 夫子庙 |
| --- | --- |
| ![Xinjiekou · 新街口](images/xinjiekou.jpg) | ![Fuzimiao · 夫子庙](images/fuzimiao.jpg) |

![Street](images/walk.jpg)

<a name="repair"></a>

## 같은 시점에서 수정 전후 비교 · Deji Plaza

| --osm-only | 2.0 · CMAB + Sentinel-2 + Xinjiekou |
| --- | --- |
| ![기본 외벽](images/before.jpg) | ![건물 자료 반영](images/after.jpg) |

난징 신제커우의 더지광장입니다. 같은 지도와 시점에서 비교했습니다. 이번 지도에서는 자료 9건이 모두 일치했습니다. 청록색 유리는 사진을 참고한 추정치입니다. 다른 도시는 해당 건물 ID부터 확인하세요.

PROJECT를 기존 프로젝트 폴더로 바꾸세요. 결과는 별도 revision 폴더에 저장됩니다. ID가 하나도 일치하지 않으면 작업을 중단합니다.

~~~sh
python3 "SKILL_DIR/scripts/rebuild.py" "PROJECT" --buildings "SKILL_DIR/assets/xinjiekou.json"
~~~

[--buildings](../references/buildings.md) · [xinjiekou.json](../assets/xinjiekou.json) · [OpenStreetMap](https://www.openstreetmap.org/copyright)

> 타워는 그대로 두고 저층부의 벽 색을 촬영 날짜가 있는 사진과 대조해 이 각도에서 수정 전후를 보여 줘.

<a name="style"></a>

## 그 도시다운 모습으로

"현지 옛집처럼 해 줘" 또는 "벽은 흰색, 지붕은 짙은 회색"이라고 말하세요. 에이전트가 벽 색, 지붕, 층수를 자료로 확인하고 간단한 [스타일 시트](../references/style.md)를 채워 장면을 다시 만듭니다. 도시마다 코드를 고칠 필요가 없습니다.

| 쑤저우 핑장루 · 기본 색상 | 쑤저우 핑장루 · 스타일 시트 적용 |
| --- | --- |
| ![쑤저우 핑장루 · 기본 색상](images/suzhou-plain.jpg) | ![쑤저우 핑장루 · 스타일 시트 적용](images/suzhou.jpg) |
| **베이징 시쓰 · 회색 단층 안뜰집** | **베이징 시쓰 · 후퉁 걷기** |
| ![베이징 시쓰 · 회색 단층 안뜰집](images/beijing.jpg) | ![베이징 시쓰 · 후퉁 걷기](images/beijing-walk.jpg) |

색, 지붕, 창문, 층수는 도식적 표현이며 집마다 재현한 것이 아닙니다. 제비꼬리 용마루, 아케이드, 개별 사찰은 자동으로 만들지 않습니다. OpenStreetMap에 없는 집은 빈 땅으로 둡니다. 베이징 난뤄구샹처럼 빠진 곳이 많으면 에이전트가 알려 줍니다.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

<a name="features"></a>

## 둘러보기와 피드백

- WebGL 2 브라우저에서 `index.html`을 더블클릭해 오프라인으로 열고, 건물을 클릭해 출처를 확인합니다.
- 화이트 모델과 컬러 보기를 전환할 수 있습니다.
- 가상 보행으로 거리 눈높이에서 둘러볼 수 있습니다.
- 피드백을 반영해 확정할 때는 이전 버전도 남겨 두고, `scene.json`과 `progress.json`이 포함된 프로젝트 폴더 전체를 보관합니다.

지형은 대략적인 근사이며 `--flat`으로 끌 수 있습니다. 12개 명소 시점과 세부 랜드마크는 난징 전용이고 다른 도시는 일반 건물로 표시됩니다. 색상과 일부 높이는 추정값이라 내비게이션 용도로는 쓸 수 없습니다.

| White · 白模 | Color · 彩色 |
| --- | --- |
| ![White · 白模](images/white.jpg) | ![Color · 彩色](images/area.jpg) |

### 단계별로 확인할 수 있는 것

| 단계 | 확인할 내용 |
| --- | --- |
| 장소 선택 | 지도와 지자체 및 설계사 자료를 대조하고 교차로, 물가, 건축 연도 등 확인이 필요한 부분을 표시합니다. |
| 첫 경로 | Three.js로 도시 전경, 구역을 비스듬히 내려다본 모습, 거리에서의 시점을 확인합니다. 선택, 확대, 회전, 초기화를 시험합니다. 정교한 작업에는 Blender를 쓸 수 있습니다. |
| 실제와 비교 | “뭔가 이상해요”라고만 해도 됩니다. 에이전트가 한 가지 차이를 조사하고 이전 버전을 보존한 채 가능한 한 같은 시점에서 비교합니다. |
| 계속 확장 | 시점, 남은 질문, 확인한 건물을 기록합니다. “다리는 그대로 두고 강을 따라 계속해 줘”라고 하면 다리를 유지하면서 다음 구역으로 이어집니다. |

### 환경 확인

- Python 3.12 · [osmium / Shapely / requests / Pillow](../scripts/requirements.txt)
- [WebGL 2 / Three.js](../references/graphics.md) · [Node.js / Blender / GLB](../references/setup.md)
- [--whole-city](../references/automatic.md) · `--quality light` 30 000 + 10 000 · `balanced` 45 000 + 37 000 · `high` 70 000 + 60 000 (OSM + CMAB)

<a name="maps"></a>

## 지도와 자료

[2.0 · Nanjing](../DATA.md) · OpenStreetMap + Terrain Tiles + CMAB + Sentinel-2　/　--osm-only

| 자료 | 용도 | 주의점 |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) · [Geofabrik](https://download.geofabrik.de/) | 도로, 수계, 교량, 건물의 부분 | Overpass와 Geofabrik은 같은 원본을 사용 |
| [CMAB](https://doi.org/10.1038/s41597-025-04730-5) · [Beijing City Lab](https://www.beijingcitylab.org/data/data-049/index.html) | 중국 건물 윤곽과 추정 높이 | 연도, 필드, 제공 범위 확인 |
| [Overture Maps](https://docs.overturemaps.org/guides/buildings/) | 없는 건물의 윤곽 보완 | 출처와 중복 확인 |
| [GHSL · GHS-BUILT-H](https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php) | 지역 단위의 높이 참고 | 100m 격자로 개별 건물 높이를 확정할 수 없음 |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | 능선, 저지대, 물가 지형 | 현관 앞 계단 높이는 별도 확인 |
| [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) | 지표, 녹지, 물 | 식생 지수만으로 나무 한 그루의 위치를 특정하기 어려움 |

고층 건물은 설계사와 CTBUH, 입구와 보수 이력은 시설 기록, 지역 자료와 날짜가 있는 사진을 확인합니다. 지도 갱신일, 촬영일, 준공일을 구분하고 이용 조건과 변경 사항을 남깁니다.

[GeoNames](https://www.geonames.org/) · [sources.csv](../assets/sources.csv) · [출처](credits.md)

<a name="resume"></a>

## 다음에 이어서 하려면

폴더 전체를 저장하세요. index.html로 오프라인에서 보고 scene.json으로 수정합니다. 승인한 변경은 progress.json에 적고 SOURCES.txt와 라이선스도 보관하세요.

### 다음에 보낼 요청

> 타워는 그대로 두고 저층부의 벽 색을 촬영 날짜가 있는 사진과 대조해 이 각도에서 수정 전후를 보여 줘.

> 뭔가 어색해요. 실제 사진을 확인하고 가장 눈에 띄는 부분을 두 각도로 보여 주세요.

[progress.json](../assets/progress.json) · [rebuild.py](../scripts/rebuild.py)

<a name="faq"></a>

## 개인정보와 FAQ

지도 서비스에 선택한 범위가 전달됩니다. 공공장소를 고르고 공유 전에 좌표와 화면, 메모를 확인하세요. 오류 신고에는 운영체제와 브라우저, 재현 순서를 적어 주세요.

<details>
<summary><b>다른 도시로 바꾸려면 어떻게 하나요?</b></summary>

난징에서는 `新街口`, `夫子庙`, `紫峰大厦`를 바로 지정할 수 있습니다. 다른 곳은 에이전트가 WGS84 좌표를 확인하고 `--area` 또는 `--landmark`와 함께 `--center`(위도, 경도)를 사용합니다. 도시 전체를 명시적으로 요청할 때만 `--whole-city`를 씁니다.

</details>

<details>
<summary><b>지도 데이터를 가져오지 못하면 어떻게 하나요?</b></summary>

첫 실행의 네트워크 상태와 `--center` 좌표를 확인한 뒤 OpenStreetMap 재요청을 시도합니다. `--whole-city`는 지역 패키지를 내려받을 수 있으므로 기본 구역부터 시작하는 편이 안정적입니다.

</details>

<details>
<summary><b>Blender를 꼭 설치해야 하나요?</b></summary>

아니요. Python만으로 오프라인 Three.js 페이지를 생성하며, Node와 Blender는 확장할 때만 선택적으로 필요합니다.

</details>

<a name="support"></a>

## 개발자와 후원

**[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [License scope](../SCOPE.md) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [출처](credits.md) · [Afdian](https://afdian.com/a/XkongAi)

[↑ 빠른 시작](#start)

## 项目来源 · Original credits

- 原始项目　**CityForge 3D**
- 原作者 / 抖音昵称　**小孔的Ai奇异点**
- 抖音号　**XkongAi**
- 抖音主页　<https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E?from_tab_name=main&vid=7684213459856264486>
- GitHub 作者　[Xkongai](https://github.com/Xkongai)
- 原始仓库　[Xkongai/cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
- 原仓库链接　https://github.com/Xkongai/cityforge-3d-skill

请保留上述信息。此处的作者署名仅表示原始项目来源，不表示原作者认可衍生项目或为其提供支持。此声明不改变旧版与第三方许可。
