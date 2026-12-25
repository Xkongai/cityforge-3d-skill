<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="220" alt="小孔的AI奇异点">
</picture>
</a>

# CityForge 3D

**CityForge 3D は、気になる街区を OpenStreetMap からオフラインの Three.js 3D ページに仕立てます。**

[![Skill v1.3.4](https://img.shields.io/badge/Agent_Skill-v1.3.4-087F70?style=flat-square)](https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![Apache](https://img.shields.io/badge/License-Apache_2.0-B3701B?style=flat-square)](../LICENSE)

[简体中文](../README.md) · [English](en.md) · **日本語** · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cover.jpg" width="100%" alt="CityForge 3D · Nanjing">

**[Skill をダウンロード · v1.3.4 ↗](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip)**　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)　·　[SKILL.md](../SKILL.md)　·　[Releases](https://github.com/Xkongai/cityforge-3d-skill/releases)

</div>

## 南京の実機ギャラリー：市域から街面まで

![Nanjing](images/nanjing.jpg)

市域全体は抽出された概観で、建物の細部を見るなら街区シーンが向いています。

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

## クイックスタート

1. ZIP をすべて展開します。
2. ネット取得・ファイル作成・コマンド実行・ブラウザ起動が可能なエージェントに渡し、`SKILL.md` と `references/automatic.md` を読ませます。
3. 都市と地区を選びます（都市名のみの場合は先に地区を確認されます）。

~~~text
`SKILL.md` と `references/automatic.md` を読み、まず環境を確認してください。次に南京・新街口（シンジエコウ）周辺 1.6km × 1.6km の CityForge 3D シーンを作成してください。`--whole-city` は市域全体を明示したときだけ使ってください。`index.html` を WebGL 2 ブラウザでオフライン実測し、各ラウンド後に直したい箇所を1つ聞いてください。
~~~

## 手動実行

インストール先とは別の作業フォルダを作り、`SKILL_DIR` を絶対パスに置換して Python 3.12（Windows は `py -3.12`）で実行します。初回はネット接続が必要です。

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

## 閲覧とフィードバック

- WebGL 2 ブラウザで `index.html` をダブルクリックするとオフラインで開け、建物をクリックすると出典を確認できます。
- 白モデルとカラー表示を切り替えられます。
- 擬似歩行で街路目線を歩けます。
- 修正確認時は旧版も残し、`scene.json` と `progress.json` を含むプロジェクト一式を保存してください。

地面は平坦で、色と一部の高さは推定値のため、ナビゲーションには使えません。

![Street](images/walk.jpg)

## FAQ

**別の都市に変えるには？**
プリセットは `新街口` と `夫子庙`（夫子廟）です。他の場所はエージェントが WGS84 座標を調べ、`--area` と `--center` の緯度・経度を指定します。市域全体は明示した場合のみ `--whole-city` を使います。

**地図の取得に失敗したら？**
初回の通信と `--center` 座標を確認して OpenStreetMap を再取得してください。`--whole-city` は地域パッケージのダウンロードが入るため、まずは街区単位で試すと安定します。

**Blender は必須ですか？**
不要です。Python だけでオフライン Three.js ページを生成でき、Node と Blender は拡張時のみ任意です。

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [Apache 2.0](../LICENSE) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Xkongai](https://github.com/Xkongai)
