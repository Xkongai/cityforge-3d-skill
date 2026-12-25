<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
    <img src="images/brand-light.png" width="230" alt="小孔的AI奇异点">
  </picture>
</p>

# CityForge 3D · Build a city from its name

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Français](fr.md) · [Português](pt-BR.md)

**[Download Skill · v1.3.3](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip)** · [SHA-256](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt) · [Apache 2.0](../LICENSE)

![Nanjing · Xinjiekou](images/xinjiekou.jpg)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/)

Unzip the full folder, ask your agent to read SKILL.md and give it a city name. For a manual run, use Python 3.12 from a separate working folder. Replace SKILL_DIR with the full path to the extracted folder.

Choose a city and a landmark. Start with one 1.6 km square. Use --whole-city only on explicit request.

~~~sh
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

The first run prepares local dependencies and an open map extract. Open index.html offline in a WebGL 2 browser. Explore the city, zoom to a landmark or take a simulated walk. Some heights are estimates. A local window is labelled when no administrative boundary is available.

[SKILL.md](../SKILL.md) · [CLI](../references/automatic.md) · [Credits](credits.md) · [Apache License 2.0](../LICENSE)
