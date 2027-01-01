<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="212" alt="小孔的AI奇异点">
</picture>
</a>

[简体中文](../README.md) · [English](en.md) · **日本語** · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cityforge.png" width="100%" alt="CityForge 3D · ふるさとを歩ける街に · ブランドイラスト">

**街区から始めて、街全体や指定した場所の周辺も 3D で歩けます。**

**[↓ Skill](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)** · **[始め方](#start)** · **[作例](#gallery)** · **[利用条件](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**

[![Skill v2.0.1](https://img.shields.io/badge/Agent_Skill-v2.0.1-087F70?style=flat-square)](../CHANGELOG.md)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![License](https://img.shields.io/badge/License-Mixed_terms-B3701B?style=flat-square)](../LICENSE)
[![Afdian](https://img.shields.io/badge/Afdian-Support-8655C8?style=flat-square)](https://afdian.com/a/XkongAi)

</div>

**南京全域 · 玄武湖から長江を望む**

![南京全域 · 玄武湖から長江を望む](images/nanjing-panorama.jpg)

上の画像は市全域モードで表示した南京中心部の鳥瞰図です。下の中央の地図を開くと、市域全体が見えます。

| 1　街区 · おすすめ | 2　市全域 | 3　場所を指定 |
| :---: | :---: | :---: |
| [![街区 · おすすめ](images/view-district.jpg)](images/view-district.jpg) | [![市全域](images/view-city.jpg)](images/view-city.jpg) | [![場所を指定](images/view-place.jpg)](images/view-place.jpg) |
| **南京の新街口**<br>約 1.6 km 四方を散策 | **南京市全域**<br>市境と南京の 12 の視点 | **紫峰大厦の周辺**<br>目印を中心に周辺を作成 |

| 金鷹世界 · 空中回廊 | 南京オリンピックセンター · 双アーチ |
| :---: | :---: |
| ![金鷹世界 · 空中回廊](images/golden.jpg) | ![南京オリンピックセンター · 双アーチ](images/olympic.jpg) |

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)　·　[GeoNames](https://www.geonames.org/)　·　[CMAB · Zhang, Zhao & Long](../DATA.md)　·　[Contains modified Copernicus Sentinel data 2025](../DATA.md)

> **[利用条件 · 1.0](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**　入手前に第 2A～7 条をご確認ください。 指定された追加部分は非商用に限り無償で利用できます。出典を残し、配布やサービス提供時には対応するソースを共有してください。無料公開動画の通常のプラットフォーム報酬は第 3 条の例外に該当します。受託制作や広告には事前の書面許諾が必要です。従来の許諾と地図の利用条件は別途適用されます。 [利用条件 ↗](../SCOPE.md)

[開発の背景](#why) · [はじめ方](#start) · [南京の実例](#gallery) · [同じ視点で修正前後を比較](#repair) · [その街らしい見た目に](#style) · [機能と環境](#features) · [地図と資料](#maps) · [保存と再開](#resume) · [よくある質問](#faq) · [作者とサポート](#support)

<a name="start"></a>

## クイックスタート

**[Skill · ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)**　·　[照合用ハッシュ](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/SHA256SUMS.txt)　·　[ソース](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1-source.zip)　·　[参加方法](../CONTRIBUTING.md)

まずは南京の新街口（約 1.6 km 四方）でお試しください。初回はインターネット接続が必要です。生成後はオフラインで開けます。

### AI エージェントにコピーして送る

ファイルのダウンロードと読み書き、コマンドの実行、ブラウザの操作ができるエージェントに、以下の全文を送ってください。ZIP を事前にダウンロードする必要はありません。

~~~text
CityForge 3D Skill をダウンロードしてインストールしてください。

公式 GitHub リポジトリ
https://github.com/Xkongai/cityforge-3d-skill

公式の Releases から最新の安定版の Skill パッケージを取得し、チェックサムを照合してからインストールしてください。

SKILL.md と関連ガイドをすべて読み、Skill の手順に沿って環境を確認し、不足している依存パッケージをインストールしてください。その後、自分の 3D 都市を作れるように順を追って案内してください。

このクライアントで Skill を直接インストールできない場合は、ローカルの作業フォルダにパッケージを展開し、そこにある手順を読んで実行してください。

ダウンロードからインストールまで、今すぐ進めてください。準備ができたら、どの都市を作りたいか私に聞いてください。
~~~

まず都市名を伝えます。最初は街区がおすすめです。市全域を明示した場合だけ広域地図の容量を確認し、場所を指定した場合は周辺だけを作ります。

<details>
<summary><b>手動実行</b></summary>

ZIP をすべて展開します。

インストール先とは別の作業フォルダを作り、`SKILL_DIR` を絶対パスに置換して Python 3.12（Windows は `py -3.12`）で実行します。初回はネット接続が必要です。

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

**街区 · おすすめ** `--area "新街口"` · **市全域** `--whole-city --plan` → `--whole-city` · **場所を指定** `--landmark "紫峰大厦"`

</details>

### オフラインで街区を試す

ZIP と `SHA256SUMS.txt` を照合してから展開します。手元で `assets/check.html` を開き、街区を回転させてください。地図を取得せずに WebGL 2 を試せます。

<p align="center"><img width="670" src="images/check.jpg" alt="WebGL 2"></p>

[SKILL.md](../SKILL.md) · [WebGL 2](../assets/check.html) · [Python / Blender](../references/setup.md)

<a name="why"></a>

![CityForge 3D · Nanjing](images/nanjing.jpg)

## 開発の背景

見慣れた交差点を一つ選び、上空と歩行者の目線で見比べます。気になる建物を一つ伝えると、エージェントが資料を確認し、同じ位置から変更点を示します。

![Nanjing · 新街口](images/skyline.jpg)

| 困ったこと | エージェントの作業 | 確認すること |
| --- | --- | --- |
| 地図の探し方がわからない | 地名を確認し、目印と交差点を通る短い道を選ぶ | どこからどこまで歩けるか |
| 道が見慣れた景色と違う | 道幅、入口の向き、屋根、目線の高さを確認 | 同じ角を上空と地上から見る |
| どこが違うか言葉にできない | 画面の一か所に注目し、二つの案を提示 | 案を選ぶか、別の角度を頼む |
| 前の修正を失いたくない | 確認済みの範囲と旧版を残し、元の道を再確認 | 前の状態に戻れるか |

<a name="gallery"></a>

## 南京の実機ギャラリー：市域から街面まで

### 1. 街の骨格

![Nanjing](images/municipal.jpg)

![長江と南京中心部の鳥瞰図](images/nanjing-river.jpg)

市域全体は抽出された概観で、建物の細部を見るなら街区シーンが向いています。

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

南京の全市表示は建物の部材を含めて81,997件です。CMAB の37,000件を追加し、Sentinel-2 から地表の明暗と植生を推定します。全市の生成は明示した場合に限ります。

![Nanjing · Hexi](images/hexi.jpg)

### 2. 街区と建物

| Jiangsu Grand Theatre · 江苏大剧院 | Fuzimiao · 大成殿 |
| --- | --- |
| ![Jiangsu Grand Theatre · 江苏大剧院](images/theatre.jpg) | ![Fuzimiao · 大成殿](images/temple.jpg) |

| Xuanwu · 玄武湖 | Yangtze · 南京长江大桥 |
| --- | --- |
| ![Xuanwu · 玄武湖](images/lake.jpg) | ![Yangtze · 南京长江大桥](images/bridge.jpg) |

![Zifeng · 紫峰大厦](images/dusk.jpg)

### 3. 歩行者の視点

| Xinjiekou · 新街口 | Fuzimiao · 夫子庙 |
| --- | --- |
| ![Xinjiekou · 新街口](images/xinjiekou.jpg) | ![Fuzimiao · 夫子庙](images/fuzimiao.jpg) |

![Street](images/walk.jpg)

<a name="repair"></a>

## 同じ視点で修正前後を比較 · Deji Plaza

| --osm-only | 2.0 · CMAB + Sentinel-2 + Xinjiekou |
| --- | --- |
| ![標準の外壁](images/before.jpg) | ![建物資料を反映](images/after.jpg) |

南京・新街口の徳基広場です。地図と視点を固定し、今回の地図では資料の9件がすべて一致しました。青緑色のガラスは写真からの推定です。他の都市では現地の建物 ID を調べ直します。

`PROJECT` を元の作業フォルダーに置き換えます。新しいページは別の revision フォルダーに保存されます。ID が一件も一致しないと処理が止まります。

~~~sh
python3 "SKILL_DIR/scripts/rebuild.py" "PROJECT" --buildings "SKILL_DIR/assets/xinjiekou.json"
~~~

[--buildings](../references/buildings.md) · [xinjiekou.json](../assets/xinjiekou.json) · [OpenStreetMap](https://www.openstreetmap.org/copyright)

> 塔はそのままにして、低層部の壁の色を撮影日のある写真で調べ、この角度から修正前後を見せてください。

<a name="style"></a>

## その街らしい見た目に

「地元の古い家並みのように」「壁は白、屋根は濃い灰色」と伝えてください。エージェントが壁の色、屋根、階数を資料で確かめ、小さな[スタイルシート](../references/style.md)に記入してシーンを作り直します。都市ごとにコードを変える必要はありません。

| 蘇州・平江路 · 既定の配色 | 蘇州・平江路 · スタイルシート適用後 |
| --- | --- |
| ![蘇州・平江路 · 既定の配色](images/suzhou-plain.jpg) | ![蘇州・平江路 · スタイルシート適用後](images/suzhou.jpg) |
| **北京・西四 · 灰色の平屋と中庭** | **北京・西四 · 胡同を歩く** |
| ![北京・西四 · 灰色の平屋と中庭](images/beijing.jpg) | ![北京・西四 · 胡同を歩く](images/beijing-walk.jpg) |

色、屋根、窓、階数は模式的な表現で、一軒ごとの再現ではありません。燕尾脊、アーケード、個別の寺院は自動では作られません。OpenStreetMap にない建物は空き地のまま残します。北京の南鑼鼓巷のように欠けが多い地区では、エージェントが知らせます。

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

<a name="features"></a>

## 閲覧とフィードバック

- WebGL 2 ブラウザで `index.html` をダブルクリックするとオフラインで開け、建物をクリックすると出典を確認できます。
- 白モデルとカラー表示を切り替えられます。
- 擬似歩行で街路目線を歩けます。
- 修正確認時は旧版も残し、`scene.json` と `progress.json` を含むプロジェクト一式を保存してください。

地形は大まかな近似です（`--flat` で省略）。12 か所の名所視点と詳細なランドマークは南京専用で、他の都市は汎用の建物になります。色と一部の高さは推定値のため、ナビゲーションには使えません。

| White · 白模 | Color · 彩色 |
| --- | --- |
| ![White · 白模](images/white.jpg) | ![Color · 彩色](images/area.jpg) |

### 段階ごとの確認ポイント

| 段階 | 確認できること |
| --- | --- |
| 場所を決める | 自治体や設計者の資料と地図を照合し、交差点や水際の位置、建物の年代が不明な箇所を示します。 |
| ルートを作る | Three.js で街全体、街区の斜め上、路上から確認。選択、拡大、回転、視点のリセットを試せます。細部の仕上げには Blender も使えます。 |
| 実景と比べる | 「なんだか違う」だけでも大丈夫。気になる点を一つ選んで調べ直し、旧版を残して、できるだけ同じ視点から比較します。 |
| 街を広げる | 視点、未解決の点、確認済みの建物を保存。「橋はそのままで、川沿いを続けて」と伝えれば、橋を維持しながら先へ進みます。 |

### 環境確認

- Python 3.12 · [osmium / Shapely / requests / Pillow](../scripts/requirements.txt)
- [WebGL 2 / Three.js](../references/graphics.md) · [Node.js / Blender / GLB](../references/setup.md)
- [--whole-city](../references/automatic.md) · `--quality light` 30 000 + 10 000 · `balanced` 45 000 + 37 000 · `high` 70 000 + 60 000 (OSM + CMAB)

<a name="maps"></a>

## 地図と資料

[2.0 · Nanjing](../DATA.md) · OpenStreetMap + Terrain Tiles + CMAB + Sentinel-2　/　--osm-only

| 資料 | 用途 | 注意点 |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) · [Geofabrik](https://download.geofabrik.de/) | 道路、川、橋、建物の部位 | Overpass と Geofabrik は同じ原典を使う |
| [CMAB](https://doi.org/10.1038/s41597-025-04730-5) · [Beijing City Lab](https://www.beijingcitylab.org/data/data-049/index.html) | 中国の建物の輪郭と推定高 | 年、項目、範囲を確認 |
| [Overture Maps](https://docs.overturemaps.org/guides/buildings/) | 建物の輪郭を補完 | 重複と出典を確認 |
| [GHSL · GHS-BUILT-H](https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php) | 地域の建物高の参考 | 100 m メッシュから一棟の高さは確定できない |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | 尾根、低地、水辺の高低差 | 玄関前の段差は別途確認 |
| [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) | 地表、緑地、水面 | 植生指数だけでは個々の木の位置はわからない |

高層建築は設計者と CTBUH、入口や改修は施設、地域の公文書、撮影日がわかる写真を調べます。地図の更新日、撮影日、竣工日を分け、利用条件と加工内容を記録します。

[GeoNames](https://www.geonames.org/) · [sources.csv](../assets/sources.csv) · [出典](credits.md)

<a name="resume"></a>

## 次に作業を再開するには

フォルダー全体を保存します。閲覧は `index.html`、編集は `scene.json`、確認済みの記録は `progress.json` です。`SOURCES.txt` とライセンスも残してください。

### 次に頼めること

> 塔はそのままにして、低層部の壁の色を撮影日のある写真で調べ、この角度から修正前後を見せてください。

> 何か違います。写真を調べ、印象を左右する部分を二つの角度から見せてください。

[progress.json](../assets/progress.json) · [rebuild.py](../scripts/rebuild.py)

<a name="faq"></a>

## よくある質問

地図サービスには選択範囲が伝わります。公共の場所を選び、共有前に座標や画像、メモを確認します。不具合の報告には OS、ブラウザー、再現手順を添えてください。

<details>
<summary><b>別の都市に変えるには？</b></summary>

南京では `新街口`、`夫子庙`、`紫峰大厦` を指定できます。他の場所ではエージェントが WGS84 座標を確認し、`--area` または `--landmark` に `--center`（緯度、経度）を加えます。市全域を明示した場合に限り `--whole-city` を使います。

</details>

<details>
<summary><b>地図の取得に失敗したら？</b></summary>

初回の通信と `--center` 座標を確認して OpenStreetMap を再取得してください。`--whole-city` は地域パッケージのダウンロードが入るため、まずは街区単位で試すと安定します。

</details>

<details>
<summary><b>Blender は必須ですか？</b></summary>

不要です。Python だけでオフライン Three.js ページを生成でき、Node と Blender は拡張時のみ任意です。

</details>

<a name="support"></a>

## 作者とサポート

**[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [License scope](../SCOPE.md) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [出典](credits.md) · [Afdian](https://afdian.com/a/XkongAi)

[↑ クイックスタート](#start)

## 项目来源 · Original credits

- 原始项目　**CityForge 3D**
- 原作者 / 抖音昵称　**小孔的Ai奇异点**
- 抖音号　**XkongAi**
- 抖音主页　<https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E?from_tab_name=main&vid=7684213459856264486>
- GitHub 作者　[Xkongai](https://github.com/Xkongai)
- 原始仓库　[Xkongai/cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
- 原仓库链接　https://github.com/Xkongai/cityforge-3d-skill

请保留上述信息。此处的作者署名仅表示原始项目来源，不表示原作者认可衍生项目或为其提供支持。此声明不改变旧版与第三方许可。
