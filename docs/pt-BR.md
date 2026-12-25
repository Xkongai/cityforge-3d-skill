<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
    <img src="images/brand-light.png" width="230" alt="小孔的AI奇异点">
  </picture>
</p>

# CityForge 3D · Monte uma cidade pelo nome

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Français](fr.md) · [Português](pt-BR.md)

**[Baixar o Skill · v1.3.3](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip)** · [SHA-256](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt) · [Apache 2.0](../LICENSE)

![Nanjing · Xinjiekou](images/xinjiekou.jpg)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/)

Extraia a pasta inteira e peça ao agente para ler SKILL.md. Diga o nome da cidade. Para rodar manualmente, use Python 3.12 em outra pasta e substitua SKILL_DIR pelo caminho completo.

Escolha a cidade e um ponto de referência. Comece com uma área de 1,6 km de lado. Use --whole-city apenas se solicitado explicitamente.

~~~sh
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

O primeiro uso baixa o mapa e as dependências. Abra index.html offline em um navegador WebGL 2. Explore a cidade, os marcos e a caminhada simulada. Algumas alturas são estimadas. Sem limite municipal, a vista parcial fica identificada.

[SKILL.md](../SKILL.md) · [CLI](../references/automatic.md) · [Credits](credits.md) · [Apache License 2.0](../LICENSE)
