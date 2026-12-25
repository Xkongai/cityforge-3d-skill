<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
    <img src="images/brand-light.png" width="230" alt="小孔的AI奇异点">
  </picture>
</p>

# CityForge 3D · Une ville en 3D à partir de son nom

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Français](fr.md) · [Português](pt-BR.md)

**[Télécharger le Skill · v1.3.3](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip)** · [SHA-256](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt) · [Apache 2.0](../LICENSE)

![Nanjing · Xinjiekou](images/xinjiekou.jpg)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/)

Décompressez le dossier entier, demandez à l’agent de lire SKILL.md et indiquez la ville. Pour une exécution manuelle, utilisez Python 3.12 depuis un autre dossier et remplacez SKILL_DIR par le chemin complet.

Choisissez une ville et un lieu. Commencez par un carré de 1,6 km de côté. Réservez --whole-city aux demandes explicites.

~~~sh
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

Le premier lancement télécharge la carte et les dépendances. Ouvrez index.html hors ligne dans un navigateur WebGL 2 pour explorer la ville et les repères à pied. Les hauteurs sont parfois estimées. Sans limite administrative, une vue partielle est signalée.

[SKILL.md](../SKILL.md) · [CLI](../references/automatic.md) · [Credits](credits.md) · [Apache License 2.0](../LICENSE)
