<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
    <img src="images/brand-light.png" width="230" alt="小孔的AI奇异点">
  </picture>
</p>

# CityForge 3D · 도시 이름으로 만드는 3D 지도

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · [Français](fr.md) · [Português](pt-BR.md)

**[스킬 다운로드 · v1.3.3](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/CityForge-3D-Standard-v1.3.3.zip)** · [SHA-256](https://github.com/Xkongai/cityforge-3d-standard/releases/download/v1.3.3/SHA256SUMS.txt) · [Apache 2.0](../LICENSE)

![Nanjing · Xinjiekou](images/xinjiekou.jpg)

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/)

전체 압축을 풀고 에이전트에게 SKILL.md를 읽게 한 뒤 도시 이름을 입력하세요. 직접 실행할 때는 별도 작업 폴더에서 Python 3.12를 사용하고 SKILL_DIR을 실제 설치 경로로 바꾸세요.

도시와 명소를 선택하면 한 변이 1.6km인 구역부터 만듭니다. 도시 전체를 명시적으로 요청할 때만 --whole-city 를 사용합니다.

~~~sh
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

처음에는 지도와 패키지를 받습니다. WebGL 2 브라우저에서 index.html을 열어 전경과 랜드마크를 보고 거리를 걸어 보세요. 일부 높이는 추정치이며 행정 경계가 없으면 일부 구역만 표시합니다.

[SKILL.md](../SKILL.md) · [CLI](../references/automatic.md) · [Credits](credits.md) · [Apache License 2.0](../LICENSE)
