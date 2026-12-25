<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
    <img src="images/brand-light.png" width="230" alt="小孔的AI奇异点">
  </picture>
</p>

# CityForge 3D · 輸入城市名稱，建立立體城市

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Français](fr.md) · [Português](pt-BR.md)

**[下載技能 · v1.3.3](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip)** · [SHA-256](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt) · [Apache 2.0](../LICENSE)

![Nanjing · Xinjiekou](images/xinjiekou.jpg)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/)

解壓縮整個資料夾，讓助理先讀 SKILL.md，再給它城市名稱。手動執行請另選工作目錄，使用 Python 3.12，將 SKILL_DIR 換成實際解壓縮路徑。

先選城市和地標，預設建造邊長 1.6 公里的街區。僅在明確要求全市時使用 --whole-city。

~~~sh
python3 "SKILL_DIR/scripts/city.py" "南京" --area "新街口"
~~~

第一次會下載相依套件和地圖。用支援 WebGL 2 的瀏覽器離線開啟 index.html，可看全景、地標和模擬步行。部分樓高為估算，找不到行政邊界時只顯示局部。

[SKILL.md](../SKILL.md) · [CLI](../references/automatic.md) · [Credits](credits.md) · [Apache License 2.0](../LICENSE)
