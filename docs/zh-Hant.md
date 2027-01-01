<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="212" alt="小孔的AI奇异点">
</picture>
</a>

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · **繁體中文** · [Español](es.md) · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cityforge.png" width="100%" alt="CityForge 3D · 把家鄉建成一座能逛的城市 · 品牌插畫">

**從一個街區開始，也能建整座城市，或只逛地標周邊。**

**[↓ 下載 Skill](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)** · **[提示詞](#start)** · **[實機藝廊](#gallery)** · **[使用授權](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**

[![Skill v2.0.1](https://img.shields.io/badge/Agent_Skill-v2.0.1-087F70?style=flat-square)](../CHANGELOG.md)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![License](https://img.shields.io/badge/License-Mixed_terms-B3701B?style=flat-square)](../LICENSE)
[![Afdian](https://img.shields.io/badge/Afdian-Support-8655C8?style=flat-square)](https://afdian.com/a/XkongAi)

</div>

**南京全城 · 從玄武湖望向長江**

![南京全城 · 從玄武湖望向長江](images/nanjing-panorama.jpg)

上圖是全城模式下的南京主城實機鳥瞰。點選下方中間的市域圖，可查看南京完整邊界。

| 1　街區 · 推薦 | 2　全城 | 3　指定地點 |
| :---: | :---: | :---: |
| [![街區 · 推薦](images/view-district.jpg)](images/view-district.jpg) | [![全城](images/view-city.jpg)](images/view-city.jpg) | [![指定地點](images/view-place.jpg)](images/view-place.jpg) |
| **南京新街口**<br>先逛約 1.6 公里見方的街區 | **整個南京**<br>看市域全景與南京 12 個視角 | **紫峰大廈周邊**<br>以地標為中心建立周邊街道 |

| 金鷹世界 · 三塔空中連廊 | 南京奧體中心 · 雙拱與看臺 |
| :---: | :---: |
| ![金鷹世界 · 三塔空中連廊](images/golden.jpg) | ![南京奧體中心 · 雙拱與看臺](images/olympic.jpg) |

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)　·　[GeoNames](https://www.geonames.org/)　·　[CMAB · Zhang, Zhao & Long](../DATA.md)　·　[Contains modified Copernicus Sentinel data 2025](../DATA.md)

> **[使用授權 · 1.0](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**　下載前請先閱讀第 2A 至 7 條。 指定新增部分可免費用於非商業用途。須保留署名，對外提供時須分享對應原始碼。個人免費公開影片的一般平台分潤適用第 3 條例外，商業委託與廣告須事先取得書面授權。既有授權及地圖條款各自適用。 [使用授權 ↗](../SCOPE.md)

[為什麼做 CityForge 3D](#why) · [快速開始](#start) · [實機畫面](#gallery) · [同一機位看一棟樓的修改](#repair) · [換個城市，也換成當地的樣子](#style) · [功能詳解](#features) · [地圖與建築資料](#maps) · [保存與續建](#resume) · [隱私與常見問題](#faq) · [作者與支持](#support)

<a name="start"></a>

## 快速開始

**[下載 Skill · ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)**　·　[校驗值](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/SHA256SUMS.txt)　·　[原始碼](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1-source.zip)　·　[參與共建](../CONTRIBUTING.md)

建議先試南京新街口，範圍約 1.6 × 1.6 公里。首次執行需要連網，完成後可離線開啟。

### 複製給你的 AI 助手

請使用能連網下載、讀寫本機檔案、執行指令和開啟瀏覽器的助手。直接貼上整段提示詞即可，無須先下載 ZIP。

~~~text
請幫我自動下載並安裝 CityForge 3D Skill。

官方 GitHub 儲存庫
https://github.com/Xkongai/cityforge-3d-skill

請從官方 Releases 下載最新正式版的 Skill 安裝包，核對檢查碼後自動安裝。

安裝完成後，請完整閱讀 SKILL.md 和相關指南，按照 Skill 內建的流程自動檢查環境、補齊必要的相依套件，再一步步帶我打造自己的 3D 城市。

如果目前的用戶端不支援直接安裝 Skill，請將安裝包解壓縮到本機工作資料夾，直接讀取並執行其中的流程。

請直接開始執行，下載和安裝都由你處理。準備好後，請問我想打造哪座城市。
~~~

先告訴助手城市。優先推薦街區，明確選全城才檢查區域地圖大小。指定地點只建立周邊。

<details>
<summary><b>手動執行</b></summary>

完整解壓縮 ZIP 檔。

在安裝目錄外新建獨立工作資料夾，將 `SKILL_DIR` 換成絕對路徑，用 Python 3.12（Windows 用 `py -3.12`）執行。首次須連網。

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

**街區 · 推薦** `--area "新街口"` · **全城** `--whole-city --plan` → `--whole-city` · **指定地點** `--landmark "紫峰大厦"`

</details>

### 離線試用街區

先用 `SHA256SUMS.txt` 核對 ZIP，解壓縮後在本機打開 `assets/check.html`，試著旋轉小街區。不用下載地圖就能檢查 WebGL 2。

<p align="center"><img width="670" src="images/check.jpg" alt="WebGL 2"></p>

[SKILL.md](../SKILL.md) · [WebGL 2](../assets/check.html) · [Python / Blender](../references/setup.md)

<a name="why"></a>

![CityForge 3D · Nanjing](images/nanjing.jpg)

## 為什麼做 CityForge 3D

選一個你熟悉的路口，先從空中看，再站到街邊。告訴助理哪一棟樓看起來不對，讓它核對資料，回到相同位置比較修改前後。

![Nanjing · 新街口](images/skyline.jpg)

| 你遇到的困難 | 助理會做什麼 | 你能檢查什麼 |
| --- | --- | --- |
| 只知道城市名，不會找地圖 | 確認城市和範圍，找一條有地標、有路口的短路線 | 從哪裡出發，能走到哪裡 |
| 樓都建了，站在街邊卻認不出來 | 先校准路寬、入口朝向、屋頂輪廓和相機高度 | 在同一位置對照遠景與街面 |
| 說不清是哪兒不對 | 標出目前畫面里一個具體部位，給出兩個可比較的方向 | 可以選一項，也可以說「換個角度」 |
| 擔心下一輪改壞上一輪 | 記錄確認範圍，新版本單獨保存，重走老路線 | 隨時回到上一次能開啟的版本 |

<a name="gallery"></a>

## 南京實機畫廊：從全城到街面

### 1. 城市骨架

![Nanjing](images/municipal.jpg)

![長江與主城 · 南京全城模式的鳥瞰](images/nanjing-river.jpg)

全城屬抽樣概覽，想細看建築外觀更適合街區場景。

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

南京全城顯示 81,997 筆建築與構件資料，其中 CMAB 補充 37,000 筆。透過 Sentinel-2 估計地面明暗和植被。預設從一個街區開始，明確要求才做全城。

![Nanjing · Hexi](images/hexi.jpg)

### 2. 街區與地標

| Jiangsu Grand Theatre · 江苏大剧院 | Fuzimiao · 大成殿 |
| --- | --- |
| ![Jiangsu Grand Theatre · 江苏大剧院](images/theatre.jpg) | ![Fuzimiao · 大成殿](images/temple.jpg) |

| Xuanwu · 玄武湖 | Yangtze · 南京长江大桥 |
| --- | --- |
| ![Xuanwu · 玄武湖](images/lake.jpg) | ![Yangtze · 南京长江大桥](images/bridge.jpg) |

![Zifeng · 紫峰大厦](images/dusk.jpg)

### 3. 行人視角

| Xinjiekou · 新街口 | Fuzimiao · 夫子庙 |
| --- | --- |
| ![Xinjiekou · 新街口](images/xinjiekou.jpg) | ![Fuzimiao · 夫子庙](images/fuzimiao.jpg) |

![Street](images/walk.jpg)

<a name="repair"></a>

## 同一機位看一棟樓的修改 · Deji Plaza

| --osm-only | 2.0 · CMAB + Sentinel-2 + Xinjiekou |
| --- | --- |
| ![預設外牆](images/before.jpg) | ![套用樓宇資料表](images/after.jpg) |

南京新街口德基廣場使用相同的地圖與機位。本次地圖對上全部 9 筆資料，藍綠色玻璃是依照片估計。換城市時要重新核對當地建築編號。

將 `PROJECT` 換成原工程目錄。新網頁會存在獨立的 revision 目錄，沒有任何編號符合時會停止。保留原目錄就能回頭比較。

~~~sh
python3 "SKILL_DIR/scripts/rebuild.py" "PROJECT" --buildings "SKILL_DIR/assets/xinjiekou.json"
~~~

[--buildings](../references/buildings.md) · [xinjiekou.json](../assets/xinjiekou.json) · [OpenStreetMap](https://www.openstreetmap.org/copyright)

> 塔樓先別動，請找有拍攝日期的照片核對裙樓的牆色，再從這個位置給我看改前改後。

<a name="style"></a>

## 換個城市，也換成當地的樣子

告訴助手「按當地老房子的樣子來」，或直接說「牆要白的，屋頂要深灰」。它會查證當地的牆色、屋頂和層數，填好一張[風格表](../references/style.md)再重新產生畫面，不必為每座城市改程式。

| 蘇州平江路 · 預設配色 | 蘇州平江路 · 填好風格表以後 |
| --- | --- |
| ![蘇州平江路 · 預設配色](images/suzhou-plain.jpg) | ![蘇州平江路 · 填好風格表以後](images/suzhou.jpg) |
| **北京西四 · 青灰牆、灰瓦、單層院落** | **北京西四 · 走進胡同** |
| ![北京西四 · 青灰牆、灰瓦、單層院落](images/beijing.jpg) | ![北京西四 · 走進胡同](images/beijing-walk.jpg) |

顏色、屋頂、門窗和層數為風格示意，不是逐棟還原。燕尾脊、騎樓和個別寺廟不會自動出現。OpenStreetMap 沒有畫的房屋會留空。像北京南鑼鼓巷這樣缺漏較多的片區，助手會先提醒你。

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

<a name="features"></a>

## 瀏覽與回饋

- 在 WebGL 2 瀏覽器雙擊 `index.html` 離線開啟，點選建築可看來源。
- 支援白模與彩色切換。
- 可用模擬步行從街面逛起。
- 確認回饋時保留舊版，並保存含 `scene.json` 與 `progress.json` 的整個專案。

地形為粗略示意，可用 `--flat` 關閉。12 個景點機位與精細地標僅限南京，其他城市使用通用樓體。顏色與部分高度為估算，不可導航。

| White · 白模 | Color · 彩色 |
| --- | --- |
| ![White · 白模](images/white.jpg) | ![Color · 彩色](images/area.jpg) |

### 每一步都可以檢查什麼

| 階段 | 你可以看到的成果 |
| --- | --- |
| 選地點 | 助理查詢當地機關和建築師的資料，對照地圖核對路口、水岸和年代，標出缺少證據的地方。 |
| 建第一版 | 在 Three.js 中查看城市全景、街區斜視和街道視角，測試點選、縮放、旋轉及重設。細部建模可再用 Blender。 |
| 比對實景 | 說「看起來怪怪的」就夠了。助理會挑一處查證，保留舊版，盡量用同一個角度比對。 |
| 繼續擴建 | 記下已確認的地標、待解決的問題和上次的視角。說「橋別動，沿河繼續」，就能保留橋並延伸街區。 |

### 環境檢查

- Python 3.12 · [osmium / Shapely / requests / Pillow](../scripts/requirements.txt)
- [WebGL 2 / Three.js](../references/graphics.md) · [Node.js / Blender / GLB](../references/setup.md)
- [--whole-city](../references/automatic.md) · `--quality light` 30 000 + 10 000 · `balanced` 45 000 + 37 000 · `high` 70 000 + 60 000 (OSM + CMAB)

<a name="maps"></a>

## 地圖與建築資料

[2.0 · Nanjing](../DATA.md) · OpenStreetMap + Terrain Tiles + CMAB + Sentinel-2　/　--osm-only

| 資料入口 | 在專案中怎麼用 | 要注意什麼 |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) · [Geofabrik](https://download.geofabrik.de/) | 行政界、道路、水系、橋梁和建築分體 | Overpass 與 Geofabrik 取自同一上游 |
| [CMAB](https://doi.org/10.1038/s41597-025-04730-5) · [Beijing City Lab](https://www.beijingcitylab.org/data/data-049/index.html) | 中國建築輪廓和估算樓高 | 先核年份、字段和覆蓋區 |
| [Overture Maps](https://docs.overturemaps.org/guides/buildings/) | 補缺失街區的建築輪廓 | 檢查來源重疊和重復體塊 |
| [GHSL · GHS-BUILT-H](https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php) | 為缺少高度的街區提供統計參考 | 100 公尺網格無法確定單棟樓的高度 |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | 還原山脊、低地和水岸起伏 | 大範圍高程不能推斷門前台階 |
| [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) | 輔助辨認地表、綠地和水體 | 植被指數給出候選區域，不能定位每棵樹 |

找高樓查設計方和 CTBUH，核對門頭、屋檐和修繕年代優先看場館、當地檔案和竣工實拍。地圖更新日期、影像拍攝日期與建成日期要分開記。用到哪個來源，就在專案里記下對應版本、許可和改動。

[GeoNames](https://www.geonames.org/) · [sources.csv](../assets/sources.csv) · [資料與署名](credits.md)

<a name="resume"></a>

## 這次建好的東西，下次怎麼找回來？

保留整個資料夾。`index.html` 可離線瀏覽，`scene.json` 可編輯，`progress.json` 用來記錄已確認的範圍，`SOURCES.txt` 和授權檔案也要一起保留。

### 可直接複製給助理的下一句話

> 塔樓先別動，請找有拍攝日期的照片核對裙樓的牆色，再從這個位置給我看改前改後。

> 看著不太像，請你挑出最影響辨認的一處，先查實景，再把兩個視角給我比較。

[progress.json](../assets/progress.json) · [rebuild.py](../scripts/rebuild.py)

<a name="faq"></a>

## 隱私與常見問題

地圖服務會收到所選範圍。請用公共地標，分享前檢查座標、截圖與筆記。回報問題時請附上作業系統、瀏覽器和重現步驟。

<details>
<summary><b>怎麼換城市？</b></summary>

南京已預設 `新街口`、`夫子庙` 和 `紫峰大厦`。其他地點由助手核對 WGS84 座標，再以 `--area` 或 `--landmark` 搭配 `--center`（緯度、經度）。明確要求全城才使用 `--whole-city`。

</details>

<details>
<summary><b>取得地圖失敗怎麼辦？</b></summary>

檢查首次連網與 `--center` 座標後重試 OpenStreetMap。若 `--whole-city` 下載區域包受阻，先改跑預設街區。

</details>

<details>
<summary><b>一定要裝 Blender 嗎？</b></summary>

不必。Python 會直接產生離線 Three.js 頁面，Node 與 Blender 僅在擴充時選用。

</details>

<a name="support"></a>

## 作者與支持

**[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [License scope](../SCOPE.md) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [資料與署名](credits.md) · [Afdian](https://afdian.com/a/XkongAi)

[↑ 快速開始](#start)

## 项目来源 · Original credits

- 原始项目　**CityForge 3D**
- 原作者 / 抖音昵称　**小孔的Ai奇异点**
- 抖音号　**XkongAi**
- 抖音主页　<https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E?from_tab_name=main&vid=7684213459856264486>
- GitHub 作者　[Xkongai](https://github.com/Xkongai)
- 原始仓库　[Xkongai/cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
- 原仓库链接　https://github.com/Xkongai/cityforge-3d-skill

请保留上述信息。此处的作者署名仅表示原始项目来源，不表示原作者认可衍生项目或为其提供支持。此声明不改变旧版与第三方许可。
