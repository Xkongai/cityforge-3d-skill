<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="220" alt="小孔的AI奇异点">
</picture>
</a>

# CityForge 3D

**CityForge 3D convierte un barrio que te importa en una página 3D de Three.js sin conexión con datos de OpenStreetMap.**

[![Skill v1.3.4](https://img.shields.io/badge/Agent_Skill-v1.3.4-087F70?style=flat-square)](https://github.com/Xkongai/cityforge-3d-skill/releases/tag/v1.3.4)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![Apache](https://img.shields.io/badge/License-Apache_2.0-B3701B?style=flat-square)](../LICENSE)

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · **Español** · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cover.jpg" width="100%" alt="CityForge 3D · Nanjing">

**[Descargar Skill · v1.3.4 ↗](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/CityForge-3D-v1.3.4.zip)**　·　[SHA-256](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v1.3.4/SHA256SUMS.txt)　·　[SKILL.md](../SKILL.md)　·　[Releases](https://github.com/Xkongai/cityforge-3d-skill/releases)

</div>

## Capturas de Nankín: de la ciudad a la calle

![Nanjing](images/nanjing.jpg)

La vista de ciudad completa es un resumen muestreado; las escenas de distrito muestran mejor cada edificio.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

## Inicio rápido

1. Descomprime el ZIP por completo.
2. Entrégalo a un agente que pueda descargar en línea, escribir archivos, ejecutar comandos y abrir el navegador; pídele leer `SKILL.md` y `references/automatic.md`.
3. Elige ciudad y distrito (si solo indicas la ciudad, pedirá un distrito primero).

~~~text
Lee `SKILL.md` y `references/automatic.md`. Revisa primero mi entorno y genera una escena CityForge 3D de 1.6km × 1.6km en torno a Xinjiekou (新街口), Nankín. Usa `--whole-city` solo si pido explícitamente toda la ciudad. Prueba `index.html` sin conexión en un navegador WebGL 2 y, tras cada ronda, invítame a señalar algo que cambiar.
~~~

## Ejecución manual

Crea una carpeta aparte fuera del directorio de instalación. Sustituye `SKILL_DIR` por su ruta absoluta y ejecuta con Python 3.12 (`py -3.12` en Windows). Primera ejecución con Internet.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

## Exploración y comentarios

- Abre `index.html` sin conexión con doble clic en un navegador WebGL 2; pulsa un edificio para ver su fuente.
- Alterna entre maqueta blanca y color.
- Prueba la caminata simulada a nivel de calle.
- Conserva versiones previas al confirmar cambios y guarda todo el proyecto (`scene.json` y `progress.json`).

Terreno plano, colores y algunas alturas estimados; no apto para navegación.

![Street](images/walk.jpg)

## FAQ

**¿Cómo cambiar de ciudad?**
Preajustes: `新街口` (Xinjiekou) y `夫子庙` (Fuzimiao). Para otros lugares, el agente verifica WGS84 y pasa `--area` y `--center` (latitud, longitud). Usa `--whole-city` solo al pedir explícitamente la ciudad entera.

**¿Si falla la obtención del mapa?**
Revisa tu conexión inicial y `--center`, y reintenta OpenStreetMap. Si `--whole-city` falla al bajar un paquete regional, prueba primero un distrito.

**¿Es obligatorio Blender?**
No. Python genera la página Three.js sin conexión; Node y Blender son opcionales solo al extender.

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [Apache 2.0](../LICENSE) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Xkongai](https://github.com/Xkongai)
