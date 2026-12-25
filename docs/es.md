<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
    <img src="images/brand-light.png" width="230" alt="小孔的AI奇异点">
  </picture>
</p>

# CityForge 3D · Crea una ciudad a partir de su nombre

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Français](fr.md) · [Português](pt-BR.md)

**[Descargar Skill · v1.3.3](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip)** · [SHA-256](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt) · [Apache 2.0](../LICENSE)

![Nanjing · Xinjiekou](images/xinjiekou.jpg)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/)

Extrae la carpeta completa y pide al agente que lea SKILL.md. Indica la ciudad. Para hacerlo manualmente usa Python 3.12 desde otra carpeta y sustituye SKILL_DIR por la ruta de instalación.

Elige ciudad y lugar. Se empieza con una zona de 1,6 km de lado. Usa --whole-city solo si se pide expresamente.

~~~sh
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

La primera vez se descargan el mapa y las dependencias. Abre index.html sin conexión en un navegador WebGL 2. Explora los edificios y el recorrido simulado. Algunas alturas son estimaciones. Sin límites municipales se indica la vista parcial.

[SKILL.md](../SKILL.md) · [CLI](../references/automatic.md) · [Credits](credits.md) · [Apache License 2.0](../LICENSE)
