<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="220" alt="小孔的AI奇异点">
</picture>
</a>

# CityForge 3D

**CityForge 3D는 마음이 가는 동네를 OpenStreetMap 데이터로 오프라인 Three.js 3D 페이지에 담아냅니다.**

[![Skill v1.3.4](https://img.shields.io/badge/Agent_Skill-v1.3.4-087F70?style=flat-square)](https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![Apache](https://img.shields.io/badge/License-Apache_2.0-B3701B?style=flat-square)](../LICENSE)

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · **한국어** · [繁體中文](zh-Hant.md) · [Español](es.md) · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cover.jpg" width="100%" alt="CityForge 3D · Nanjing">

**[Skill 다운로드 · v1.3.4 ↗](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip)**　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)　·　[SKILL.md](../SKILL.md)　·　[Releases](https://github.com/Xkongai/cityforge-3d-skill/releases)

</div>

## 난징 실기 갤러리: 도시 전역에서 거리까지

![Nanjing](images/nanjing.jpg)

도시 전체 화면은 샘플링된 개요이며, 개별 건물을 자세히 보려면 구역 단위가 알맞습니다.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

## 빠른 시작

1. ZIP 압축을 끝까지 모두 풉니다.
2. 온라인 다운로드·파일 작성·명령 실행·브라우저 열기가 가능한 에이전트에게 넘겨 `SKILL.md`와 `references/automatic.md`를 읽게 합니다.
3. 도시와 구역을 고릅니다(도시 이름만 말하면 먼저 구역을 묻습니다).

~~~text
`SKILL.md`와 `references/automatic.md`를 읽고 먼저 로컬 환경을 점검해 주세요. 그다음 난징 신제커우(新街口) 중심으로 1.6km × 1.6km CityForge 3D 장면을 만들어 주세요. `--whole-city`는 도시 전체를 명시적으로 요청할 때만 사용해 주세요. 생성된 `index.html`을 WebGL 2 브라우저에서 오프라인으로 직접 테스트하고, 매 라운드마다 바꾸고 싶은 곳 한 가지를 물어봐 주세요.
~~~

## 수동 실행

설치 폴더 밖에 별도의 작업 폴더를 만들고, `SKILL_DIR`을 절대 경로로 바꾼 뒤 Python 3.12(Windows는 `py -3.12`)로 실행합니다. 첫 실행에는 인터넷 연결이 필요합니다.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

## 둘러보기와 피드백

- WebGL 2 브라우저에서 `index.html`을 더블클릭해 오프라인으로 열고, 건물을 클릭해 출처를 확인합니다.
- 화이트 모델과 컬러 보기를 전환할 수 있습니다.
- 가상 보행으로 거리 눈높이에서 둘러볼 수 있습니다.
- 피드백을 반영해 확정할 때는 이전 버전도 남겨 두고, `scene.json`과 `progress.json`이 포함된 프로젝트 폴더 전체를 보관합니다.

지형은 평지로 처리되며 색상과 일부 높이는 추정값이라 내비게이션 용도로는 쓸 수 없습니다.

![Street](images/walk.jpg)

## FAQ

**다른 도시로 바꾸려면 어떻게 하나요?**
프리셋은 `新街口`(신제커우)와 `夫子庙`(푸쯔먀오)입니다. 다른 지역은 에이전트가 WGS84 좌표를 확인해 `--area`와 `--center` 위도·경도를 전달합니다. 도시 전체를 명시적으로 원할 때만 `--whole-city`를 씁니다.

**지도 데이터를 가져오지 못하면 어떻게 하나요?**
첫 실행의 네트워크 상태와 `--center` 좌표를 확인한 뒤 OpenStreetMap 재요청을 시도합니다. `--whole-city`는 지역 패키지를 내려받을 수 있으므로 기본 구역부터 시작하는 편이 안정적입니다.

**Blender를 꼭 설치해야 하나요?**
아니요. Python만으로 오프라인 Three.js 페이지를 생성하며, Node와 Blender는 확장할 때만 선택적으로 필요합니다.

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [Apache 2.0](../LICENSE) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Xkongai](https://github.com/Xkongai)
