<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="212" alt="小孔的AI奇异点">
</picture>
</a>

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Português](pt-BR.md) · **Français**

<img src="images/cityforge.png" width="100%" alt="CityForge 3D · Construisez une ville à explorer · Illustration de la marque">

**Commencez par un quartier, explorez la ville entière ou choisissez un lieu précis.**

**[↓ Skill](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)** · **[Démarrer](#start)** · **[Galerie](#gallery)** · **[Licence](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**

[![Skill v2.0.1](https://img.shields.io/badge/Agent_Skill-v2.0.1-087F70?style=flat-square)](../CHANGELOG.md)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![License](https://img.shields.io/badge/License-Mixed_terms-B3701B?style=flat-square)](../LICENSE)
[![Afdian](https://img.shields.io/badge/Afdian-Support-8655C8?style=flat-square)](https://afdian.com/a/XkongAi)

</div>

**Nankin · Du lac Xuanwu au Yangtsé**

![Nankin · Du lac Xuanwu au Yangtsé](images/nanjing-panorama.jpg)

Cette vue aérienne montre le centre de Nankin en mode ville entière. Ouvrez la carte du milieu ci-dessous pour voir les limites de la ville.

| 1　Quartier · Conseillé | 2　Ville entière | 3　Lieu précis |
| :---: | :---: | :---: |
| [![Quartier · Conseillé](images/view-district.jpg)](images/view-district.jpg) | [![Ville entière](images/view-city.jpg)](images/view-city.jpg) | [![Lieu précis](images/view-place.jpg)](images/view-place.jpg) |
| **Xinjiekou à Nankin**<br>Parcourez une zone de 1,6 × 1,6 km | **Tout Nankin**<br>Limites et 12 vues de Nankin | **Autour de la tour Zifeng**<br>Rues autour du lieu choisi |

| Golden Eagle World · Passerelle | Centre olympique de Nankin · Arches |
| :---: | :---: |
| ![Golden Eagle World · Passerelle](images/golden.jpg) | ![Centre olympique de Nankin · Arches](images/olympic.jpg) |

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)　·　[GeoNames](https://www.geonames.org/)　·　[CMAB · Zhang, Zhao & Long](../DATA.md)　·　[Contains modified Copernicus Sentinel data 2025](../DATA.md)

> **[Licence · 1.0](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**　Lisez les articles 2A à 7 avant le téléchargement. Les ajouts désignés sont gratuits pour les usages non commerciaux. Conservez les mentions d’origine et partagez le code correspondant lors de la distribution ou de la mise à disposition en ligne. L’article 3 autorise les rémunérations ordinaires des plateformes pour les vidéos publiques gratuites éligibles. Les commandes payantes et la publicité exigent une autorisation écrite préalable. Les licences antérieures et celles des cartes restent distinctes. [Licence ↗](../SCOPE.md)

[Pourquoi CityForge 3D ?](#why) · [Démarrage](#start) · [Galerie de Nankin](#gallery) · [Un bâtiment avant et après](#repair) · [Aux couleurs de la ville](#style) · [Fonctions](#features) · [Cartes et sources](#maps) · [Sauvegarde et reprise](#resume) · [Confidentialité et FAQ](#faq) · [Soutien](#support)

<a name="start"></a>

## Démarrage rapide

**[Skill · ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)**　·　[Sommes de contrôle](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/SHA256SUMS.txt)　·　[Code source](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1-source.zip)　·　[Contribuer](../CONTRIBUTING.md)

Essayez le quartier de Xinjiekou à Nankin sur 1,6 × 1,6 km. La première génération nécessite une connexion. La page fonctionne ensuite hors ligne.

### Copiez ce message dans votre agent IA

Choisissez un agent capable de télécharger et d’enregistrer des fichiers sur votre ordinateur, d’exécuter des commandes et d’ouvrir un navigateur. Il téléchargera le ZIP pour vous.

~~~text
Télécharge et installe la Skill CityForge 3D pour moi.

Dépôt GitHub officiel
https://github.com/Xkongai/cityforge-3d-skill

Dans la rubrique Releases, récupère le paquet de la dernière version stable de la Skill. Vérifie sa somme de contrôle avant de l’installer.

Lis intégralement SKILL.md et les guides associés. Suis les étapes prévues par la Skill pour vérifier mon environnement, installer les dépendances manquantes et me guider dans la création de ma propre ville en 3D.

Si ce client ne permet pas d’installer la Skill directement, décompresse le paquet dans un dossier de travail local et suis les instructions qu’il contient.

Commence maintenant et prends en charge le téléchargement et l’installation. Quand tout est prêt, demande-moi quelle ville je souhaite construire.
~~~

Indiquez la ville. Commencez par un quartier. La taille de la carte régionale est vérifiée uniquement sur demande de la ville entière. Un lieu précis couvre seulement les environs.

<details>
<summary><b>Exécution manuelle</b></summary>

Décompressez entièrement le ZIP.

Créez un dossier de travail hors du dossier d'installation. Remplacez `SKILL_DIR` par son chemin absolu et lancez Python 3.12 (`py -3.12` sous Windows). Internet est requis au premier lancement.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

**Quartier · Conseillé** `--area "新街口"` · **Ville entière** `--whole-city --plan` → `--whole-city` · **Lieu précis** `--landmark "紫峰大厦"`

</details>

### Essayer un quartier hors ligne

Vérifiez le ZIP avec `SHA256SUMS.txt` avant de le décompresser. Ouvrez `assets/check.html` en local et faites tourner la maquette pour tester WebGL 2 sans télécharger de carte.

<p align="center"><img width="670" src="images/check.jpg" alt="WebGL 2"></p>

[SKILL.md](../SKILL.md) · [WebGL 2](../assets/check.html) · [Python / Blender](../references/setup.md)

<a name="why"></a>

![CityForge 3D · Nanjing](images/nanjing.jpg)

## Pourquoi CityForge 3D ?

Choisissez un carrefour familier. Observez-le du ciel puis à hauteur de piéton. Si un bâtiment vous semble étrange, demandez à l’assistant de vérifier les sources et de montrer les deux versions sous le même angle.

![Nanjing · 新街口](images/skyline.jpg)

| Votre question | Travail de l’agent | Ce que vous pouvez vérifier |
| --- | --- | --- |
| Où trouver les cartes ? | Délimite la zone et choisit un trajet avec un carrefour et un repère | Le départ et l’arrivée |
| Pourquoi la rue est-elle méconnaissable ? | Vérifie sa largeur, les entrées, les toits et la hauteur de la caméra | Le même angle de rue vu du ciel et à pied |
| Comment décrire le problème ? | Montre un détail visible et propose deux pistes | Choisissez ou demandez un autre angle |
| Vais-je perdre les corrections ? | Conserve les versions, note les zones validées et refait le trajet | Rouvrez une version fonctionnelle |

<a name="gallery"></a>

## Captures de Nankin : de la ville aux rues

### 1. Structure de la ville

![Nanjing](images/municipal.jpg)

![Le Yangtsé et le centre de Nankin](images/nanjing-river.jpg)

La vue globale offre un aperçu échantillonné ; une scène de quartier montre mieux chaque bâtiment.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

Nankin affiche 81 997 éléments de bâtiments, dont 37 000 ajoutés via CMAB. Sentinel-2 guide les teintes et la végétation. La ville entière nécessite une demande explicite.

![Nanjing · Hexi](images/hexi.jpg)

### 2. Îlots et monuments

| Jiangsu Grand Theatre · 江苏大剧院 | Fuzimiao · 大成殿 |
| --- | --- |
| ![Jiangsu Grand Theatre · 江苏大剧院](images/theatre.jpg) | ![Fuzimiao · 大成殿](images/temple.jpg) |

| Xuanwu · 玄武湖 | Yangtze · 南京长江大桥 |
| --- | --- |
| ![Xuanwu · 玄武湖](images/lake.jpg) | ![Yangtze · 南京长江大桥](images/bridge.jpg) |

![Zifeng · 紫峰大厦](images/dusk.jpg)

### 3. À pied

| Xinjiekou · 新街口 | Fuzimiao · 夫子庙 |
| --- | --- |
| ![Xinjiekou · 新街口](images/xinjiekou.jpg) | ![Fuzimiao · 夫子庙](images/fuzimiao.jpg) |

![Street](images/walk.jpg)

<a name="repair"></a>

## Un bâtiment avant et après · Deji Plaza

| --osm-only | 2.0 · CMAB + Sentinel-2 + Xinjiekou |
| --- | --- |
| ![Façade par défaut](images/before.jpg) | ![Avec la fiche du bâtiment](images/after.jpg) |

Pour Deji Plaza à Xinjiekou, la carte et la caméra restent identiques. Les neuf fiches correspondent aux données de cet essai. La couleur bleu-vert du verre est estimée à partir de photos. Vérifiez les identifiants locaux si vous changez de ville.

Remplacez `PROJECT` par le dossier d’origine. La nouvelle page va dans un dossier de révision distinct. Si aucun identifiant ne correspond, le programme s’arrête.

~~~sh
python3 "SKILL_DIR/scripts/rebuild.py" "PROJECT" --buildings "SKILL_DIR/assets/xinjiekou.json"
~~~

[--buildings](../references/buildings.md) · [xinjiekou.json](../assets/xinjiekou.json) · [OpenStreetMap](https://www.openstreetmap.org/copyright)

> Gardez la tour telle quelle. Vérifiez la couleur du socle sur une photo datée et montrez-moi les deux versions sous cet angle.

<a name="style"></a>

## Aux couleurs de la ville

Dites à l’agent « comme les maisons anciennes du quartier » ou « murs blancs, toits gris foncé ». Il vérifie dans des sources les couleurs, les toits et le nombre d’étages, remplit une petite [feuille de style](../references/style.md) et régénère la scène. Aucun code à modifier pour chaque ville.

| Suzhou, rue Pingjiang · couleurs par défaut | Suzhou, rue Pingjiang · avec feuille de style |
| --- | --- |
| ![Suzhou, rue Pingjiang · couleurs par défaut](images/suzhou-plain.jpg) | ![Suzhou, rue Pingjiang · avec feuille de style](images/suzhou.jpg) |
| **Pékin, Xisi · maisons grises de plain-pied à cour** | **Pékin, Xisi · promenade dans un hutong** |
| ![Pékin, Xisi · maisons grises de plain-pied à cour](images/beijing.jpg) | ![Pékin, Xisi · promenade dans un hutong](images/beijing-walk.jpg) |

Couleurs, toits, fenêtres et étages sont schématiques, et non une copie de chaque maison. Les faîtages en queue d’hirondelle, les arcades et les temples particuliers ne sont pas générés. Les maisons absentes d’OpenStreetMap restent vides. L’agent vous prévient si un quartier présente de nombreuses lacunes, comme Nanluoguxiang à Pékin.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

<a name="features"></a>

## Exploration et retours

- Double-cliquez sur `index.html` hors ligne (navigateur WebGL 2) ; cliquez sur un bâtiment pour voir sa source.
- Alternez modèle blanc et mode couleur.
- Essayez la marche simulée à hauteur de rue.
- Conservez les anciennes versions après validation des retours et gardez tout le projet (`scene.json`, `progress.json`).

Le relief est approximatif (`--flat` pour le désactiver). Les 12 vues et les monuments détaillés sont propres à Nankin ; les autres villes utilisent des bâtiments génériques. Couleurs et certaines hauteurs estimées ; impropre à la navigation.

| White · 白模 | Color · 彩色 |
| --- | --- |
| ![White · 白模](images/white.jpg) | ![Color · 彩色](images/area.jpg) |

### Que vérifier à chaque étape ?

| Étape | Résultat |
| --- | --- |
| Choisir le lieu | L’agent compare les cartes aux documents de la ville et des architectes. Il signale les incertitudes sur les dates, les carrefours et les rives. |
| Créer le parcours | Examinez la vue aérienne, le quartier en perspective et la rue dans Three.js. Essayez la sélection, le zoom, la rotation et le retour au départ. Blender reste facultatif pour les finitions. |
| Comparer | « Quelque chose cloche » suffit. L’agent enquête sur un détail, conserve la version précédente et compare les vues sous le même angle si possible. |
| Poursuivre | Conservez le point de vue, les questions et les bâtiments validés. « Ne touche pas au pont et continue le long de la rivière » permet d’étendre le quartier en préservant le pont. |

### Configuration

- Python 3.12 · [osmium / Shapely / requests / Pillow](../scripts/requirements.txt)
- [WebGL 2 / Three.js](../references/graphics.md) · [Node.js / Blender / GLB](../references/setup.md)
- [--whole-city](../references/automatic.md) · `--quality light` 30 000 + 10 000 · `balanced` 45 000 + 37 000 · `high` 70 000 + 60 000 (OSM + CMAB)

<a name="maps"></a>

## Cartes et sources

[2.0 · Nanjing](../DATA.md) · OpenStreetMap + Terrain Tiles + CMAB + Sentinel-2　/　--osm-only

| Source | Usage | Limite |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) · [Geofabrik](https://download.geofabrik.de/) | Voies, cours d’eau, ponts et parties de bâtiments | Overpass et Geofabrik ont la même source |
| [CMAB](https://doi.org/10.1038/s41597-025-04730-5) · [Beijing City Lab](https://www.beijingcitylab.org/data/data-049/index.html) | Emprises et hauteurs estimées en Chine | Vérifier année, champs et couverture |
| [Overture Maps](https://docs.overturemaps.org/guides/buildings/) | Compléter les emprises manquantes | Vérifier provenance et doublons |
| [GHSL · GHS-BUILT-H](https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php) | Hauteurs de référence par secteur | Une maille de 100 m ne donne pas la hauteur exacte d’un bâtiment |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Crêtes, vallées et rives | Les marches nécessitent une source distincte |
| [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) | Sols, végétation et eau | Les indices de végétation indiquent des zones sans localiser chaque arbre |

Pour les tours, consultez les architectes et le CTBUH. Pour les entrées et rénovations, utilisez archives, dossiers du site et photos datées. Distinguez dates de carte, de prise de vue et de livraison. Consignez licences et transformations.

[GeoNames](https://www.geonames.org/) · [sources.csv](../assets/sources.csv) · [Crédits](credits.md)

<a name="resume"></a>

## Que conserver ?

Conservez tout le dossier. Consultez `index.html` hors ligne, modifiez `scene.json` et notez les choix validés dans `progress.json`. Gardez `SOURCES.txt` et les licences.

### Demandes à essayer

> Gardez la tour telle quelle. Vérifiez la couleur du socle sur une photo datée et montrez-moi les deux versions sous cet angle.

> Quelque chose cloche. Vérifie une photo récente et montre le détail principal sous deux angles.

[progress.json](../assets/progress.json) · [rebuild.py](../scripts/rebuild.py)

<a name="faq"></a>

## Confidentialité et FAQ

Le service cartographique reçoit la zone choisie. Préférez un lieu public et vérifiez coordonnées, images et notes avant de les partager. En cas de problème, indiquez le système, le navigateur et les étapes à reproduire.

<details>
<summary><b>Comment changer de ville ?</b></summary>

À Nankin, `新街口`, `夫子庙` et `紫峰大厦` (tour Zifeng) sont prédéfinis. Ailleurs, l’agent vérifie les coordonnées WGS84 et utilise `--area` ou `--landmark` avec `--center` (latitude, longitude). Réservez `--whole-city` aux demandes explicites.

</details>

<details>
<summary><b>Échec de récupération de carte ?</b></summary>

Vérifiez la connexion initiale et `--center`, puis réessayez OpenStreetMap. Si `--whole-city` bloque au téléchargement d'un paquet régional, commencez par un quartier.

</details>

<details>
<summary><b>Blender est-il requis ?</b></summary>

Non. Python génère la page Three.js hors ligne . Node et Blender sont optionnels pour les extensions.

</details>

<a name="support"></a>

## Soutien

**[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [License scope](../SCOPE.md) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Crédits](credits.md) · [Afdian](https://afdian.com/a/XkongAi)

[↑ Démarrage rapide](#start)

## 项目来源 · Original credits

- 原始项目　**CityForge 3D**
- 原作者 / 抖音昵称　**小孔的Ai奇异点**
- 抖音号　**XkongAi**
- 抖音主页　<https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E?from_tab_name=main&vid=7684213459856264486>
- GitHub 作者　[Xkongai](https://github.com/Xkongai)
- 原始仓库　[Xkongai/cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
- 原仓库链接　https://github.com/Xkongai/cityforge-3d-skill

请保留上述信息。此处的作者署名仅表示原始项目来源，不表示原作者认可衍生项目或为其提供支持。此声明不改变旧版与第三方许可。
