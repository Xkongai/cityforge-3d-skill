<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="220" alt="小孔的AI奇异点">
</picture>
</a>

# CityForge 3D

**CityForge 3D 能把你在意的街區，用 OpenStreetMap 資料做成離線 Three.js 3D 頁面。**

[![Skill v1.3.4](https://img.shields.io/badge/Agent_Skill-v1.3.4-087F70?style=flat-square)](https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![Apache](https://img.shields.io/badge/License-Apache_2.0-B3701B?style=flat-square)](../LICENSE)

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · **繁體中文** · [Español](es.md) · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cover.jpg" width="100%" alt="CityForge 3D · Nanjing">

**[下載 Skill · v1.3.4 ↗](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip)**　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)　·　[SKILL.md](../SKILL.md)　·　[Releases](https://github.com/Xkongai/cityforge-3d-skill/releases)

</div>

## 南京實機畫廊：從全城到街面

![Nanjing](images/nanjing.jpg)

全城屬抽樣概覽，想細看建築外觀更適合街區場景。

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

## 快速開始

1. 完整解壓縮 ZIP 檔。
2. 交給能連網下載、寫入檔案、執行指令與開啟瀏覽器的 Agent，讀取 `SKILL.md` 和 `references/automatic.md`。
3. 選擇城市與片區（只報城市時會先問片區）。

~~~text
請先讀 `SKILL.md` 和 `references/automatic.md` 並檢查本機環境，再以南京新街口為中心建立 1.6km × 1.6km 的 CityForge 3D 場景。僅在我明確要求全城時才用 `--whole-city`。請用 WebGL 2 瀏覽器離線實測 `index.html`，每輪後邀我指出一處想改的地方。
~~~

## 手動執行

在安裝目錄外新建獨立工作資料夾，將 `SKILL_DIR` 換成絕對路徑，用 Python 3.12（Windows 用 `py -3.12`）執行。首次須連網。

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

## 瀏覽與回饋

- 在 WebGL 2 瀏覽器雙擊 `index.html` 離線開啟，點選建築可看來源。
- 支援白模與彩色切換。
- 可用模擬步行從街面逛起。
- 確認回饋時保留舊版，並保存含 `scene.json` 與 `progress.json` 的整個專案。

場景為平地，顏色與部分高度為估算，不可導航。

![Street](images/walk.jpg)

## FAQ

**怎麼換城市？**
預設為 `新街口` 與夫子廟（預設名 `夫子庙`）。其他地點由 Agent 查證 WGS84 座標，傳入 `--area` 與 `--center` 緯度經度。僅明確要求全城才用 `--whole-city`。

**取得地圖失敗怎麼辦？**
檢查首次連網與 `--center` 座標後重試 OpenStreetMap。若 `--whole-city` 下載區域包受阻，先改跑預設街區。

**一定要裝 Blender 嗎？**
不必。Python 會直接產生離線 Three.js 頁面，Node 與 Blender 僅在擴充時選用。

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [Apache 2.0](../LICENSE) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Xkongai](https://github.com/Xkongai)
