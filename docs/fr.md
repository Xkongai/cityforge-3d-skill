<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="220" alt="小孔的AI奇异点">
</picture>
</a>

# CityForge 3D

**CityForge 3D transforme un quartier qui vous parle en page 3D Three.js hors ligne issue d'OpenStreetMap.**

[![Skill v1.3.4](https://img.shields.io/badge/Agent_Skill-v1.3.4-087F70?style=flat-square)](https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![Apache](https://img.shields.io/badge/License-Apache_2.0-B3701B?style=flat-square)](../LICENSE)

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Português](pt-BR.md) · **Français**

<img src="images/cover.jpg" width="100%" alt="CityForge 3D · Nanjing">

**[Télécharger le Skill · v1.3.4 ↗](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip)**　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)　·　[SKILL.md](../SKILL.md)　·　[Releases](https://github.com/Xkongai/cityforge-3d-skill/releases)

</div>

## Captures de Nankin : de la ville aux rues

![Nanjing](images/nanjing.jpg)

La vue globale offre un aperçu échantillonné ; une scène de quartier montre mieux chaque bâtiment.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

## Démarrage rapide

1. Décompressez entièrement le ZIP.
2. Confiez-le à un agent pouvant télécharger en ligne, écrire des fichiers, exécuter des commandes et ouvrir un navigateur pour lire `SKILL.md` et `references/automatic.md`.
3. Choisissez ville et quartier (une ville seule demande d'abord un quartier).

~~~text
Lisez `SKILL.md` et `references/automatic.md`. Vérifiez mon environnement, puis créez une scène CityForge 3D 1,6 km × 1,6 km autour de Xinjiekou (新街口), Nankin. N'utilisez `--whole-city` que si je demande explicitement toute la ville. Testez `index.html` hors ligne dans un navigateur WebGL 2, et invitez-moi après chaque tour à signaler un point à modifier.
~~~

## Exécution manuelle

Créez un dossier de travail hors du dossier d'installation. Remplacez `SKILL_DIR` par son chemin absolu et lancez Python 3.12 (`py -3.12` sous Windows). Internet est requis au premier lancement.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

## Exploration et retours

- Double-cliquez sur `index.html` hors ligne (navigateur WebGL 2) ; cliquez sur un bâtiment pour voir sa source.
- Alternez modèle blanc et mode couleur.
- Essayez la marche simulée à hauteur de rue.
- Conservez les anciennes versions après validation des retours et gardez tout le projet (`scene.json`, `progress.json`).

Sol plat, couleurs et certaines hauteurs estimées ; impropre à la navigation.

![Street](images/walk.jpg)

## FAQ

**Comment changer de ville ?**
Préréglages : `新街口` (Xinjiekou) et `夫子庙` (Fuzimiao). Ailleurs, l'agent vérifie WGS84 et passe `--area` et `--center` (latitude, longitude). Utilisez `--whole-city` uniquement sur demande explicite d'une ville entière.

**Échec de récupération de carte ?**
Vérifiez la connexion initiale et `--center`, puis réessayez OpenStreetMap. Si `--whole-city` bloque au téléchargement d'un paquet régional, commencez par un quartier.

**Blender est-il requis ?**
Non. Python génère la page Three.js hors ligne ; Node et Blender sont optionnels pour les extensions.

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [Apache 2.0](../LICENSE) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Xkongai](https://github.com/Xkongai)
