<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="220" alt="小孔的AI奇异点">
</picture>
</a>

# CityForge 3D

**O CityForge 3D transforma um bairro importante para você em página 3D Three.js offline com dados do OpenStreetMap.**

[![Skill v1.3.4](https://img.shields.io/badge/Agent_Skill-v1.3.4-087F70?style=flat-square)](https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![Apache](https://img.shields.io/badge/License-Apache_2.0-B3701B?style=flat-square)](../LICENSE)

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · **Português** · [Français](fr.md)

<img src="images/cover.jpg" width="100%" alt="CityForge 3D · Nanjing">

**[Baixar Skill · v1.3.4 ↗](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip)**　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)　·　[SKILL.md](../SKILL.md)　·　[Releases](https://github.com/Xkongai/cityforge-3d-skill/releases)

</div>

## Capturas de Nanquim: da cidade inteira à rua

![Nanjing](images/nanjing.jpg)

A visão da cidade inteira é um resumo amostrado; cenas de bairro mostram melhor cada edifício.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

## Início rápido

1. Extraia o ZIP por completo.
2. Entregue a um agente capaz de baixar online, gravar arquivos, rodar comandos e abrir navegador para ler `SKILL.md` e `references/automatic.md`.
3. Escolha cidade e bairro (informar só a cidade faz pedir um bairro antes).

~~~text
Leia `SKILL.md` e `references/automatic.md`. Verifique meu ambiente primeiro e crie uma cena CityForge 3D de 1.6km × 1.6km em torno de Xinjiekou (新街口), Nanquim. Só use `--whole-city` se eu pedir explicitamente a cidade inteira. Teste `index.html` offline em um navegador WebGL 2 e, a cada rodada, convide-me a apontar um ponto para mudar.
~~~

## Execução manual

Crie uma pasta de trabalho fora do diretório de instalação. Substitua `SKILL_DIR` pelo caminho absoluto e rode com Python 3.12 (`py -3.12` no Windows). Primeira execução exige internet.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

## Exploração e feedback

- Dê duplo clique em `index.html` offline em navegador WebGL 2 e clique em um prédio para ver a fonte.
- Alterne entre modelo branco e colorido.
- Experimente a caminhada simulada ao nível da rua.
- Guarde versões anteriores ao confirmar ajustes e salve todo o projeto (`scene.json` e `progress.json`).

Terreno plano, cores e parte das alturas estimadas; impróprio para navegação.

![Street](images/walk.jpg)

## FAQ

**Como trocar de cidade?**
Os presets são `新街口` (Xinjiekou) e `夫子庙` (Fuzimiao). Em outros locais, o agente verifica WGS84 e passa `--area` e `--center` (latitude, longitude). Use `--whole-city` só para pedido explícito de cidade inteira.

**E se a busca do mapa falhar?**
Cheque a conexão inicial e `--center`, e tente de novo no OpenStreetMap. Se `--whole-city` travar baixando um pacote regional, comece por um bairro.

**Preciso instalar o Blender?**
Não. O Python gera a página Three.js offline; Node e Blender são opcionais só para extensões.

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [Apache 2.0](../LICENSE) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Xkongai](https://github.com/Xkongai)
