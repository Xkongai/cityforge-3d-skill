<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
    <img src="images/brand-light.png" width="230" alt="小孔的AI奇异点">
  </picture>
</p>

# CityForge 3D · 都市名から街を作る

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Français](fr.md) · [Português](pt-BR.md)

**[スキルをダウンロード · v1.3.3](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip)** · [SHA-256](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt) · [Apache 2.0](../LICENSE)

![Nanjing · Xinjiekou](images/xinjiekou.jpg)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/)

フォルダー全体を展開し、AI に SKILL.md を読ませて都市名を伝えてください。手動の場合は別の作業フォルダーで Python 3.12 を使います。SKILL_DIR を展開先の絶対パスに置き換えてください。

都市と目印を選び、まずは一辺 1.6 km の範囲を作成します。市全域は明示的に依頼された場合のみ --whole-city を使います。

~~~sh
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

初回は依存パッケージと地図を取得します。index.html を WebGL 2 対応ブラウザーで開くと、全景や建物を見たり、選んだ道を歩いたりできます。高さは一部推定で、境界がないときは一部の範囲だけを表示します。

[SKILL.md](../SKILL.md) · [CLI](../references/automatic.md) · [Credits](credits.md) · [Apache License 2.0](../LICENSE)
