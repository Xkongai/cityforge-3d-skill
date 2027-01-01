<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="212" alt="小孔的AI奇异点">
</picture>
</a>

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · **Español** · [Português](pt-BR.md) · [Français](fr.md)

<img src="images/cityforge.png" width="100%" alt="CityForge 3D · Construye una ciudad que puedas recorrer · Ilustración de marca">

**Empieza por un barrio, recorre toda la ciudad o elige un lugar concreto.**

**[↓ Skill](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)** · **[Inicio](#start)** · **[Galería](#gallery)** · **[Licencia](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**

[![Skill v2.0.1](https://img.shields.io/badge/Agent_Skill-v2.0.1-087F70?style=flat-square)](../CHANGELOG.md)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![License](https://img.shields.io/badge/License-Mixed_terms-B3701B?style=flat-square)](../LICENSE)
[![Afdian](https://img.shields.io/badge/Afdian-Support-8655C8?style=flat-square)](https://afdian.com/a/XkongAi)

</div>

**Nankín · Del lago Xuanwu al Yangtsé**

![Nankín · Del lago Xuanwu al Yangtsé](images/nanjing-panorama.jpg)

La vista aérea muestra el centro de Nankín en el modo de ciudad completa. Abre el mapa central de abajo para ver los límites municipales.

| 1　Barrio · Recomendado | 2　Ciudad completa | 3　Lugar concreto |
| :---: | :---: | :---: |
| [![Barrio · Recomendado](images/view-district.jpg)](images/view-district.jpg) | [![Ciudad completa](images/view-city.jpg)](images/view-city.jpg) | [![Lugar concreto](images/view-place.jpg)](images/view-place.jpg) |
| **Xinjiekou, Nankín**<br>Explora una zona de 1,6 × 1,6 km | **Todo Nankín**<br>Límites y 12 vistas de Nankín | **Torre Zifeng y alrededores**<br>Calles alrededor de un lugar |

| Golden Eagle World · Pasarela | Centro Olímpico de Nankín · Arcos |
| :---: | :---: |
| ![Golden Eagle World · Pasarela](images/golden.jpg) | ![Centro Olímpico de Nankín · Arcos](images/olympic.jpg) |

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)　·　[GeoNames](https://www.geonames.org/)　·　[CMAB · Zhang, Zhao & Long](../DATA.md)　·　[Contains modified Copernicus Sentinel data 2025](../DATA.md)

> **[Licencia · 1.0](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**　Lee los artículos 2A a 7 antes de descargar. Las adiciones indicadas son gratuitas para uso no comercial. Conserva la atribución y comparte el código correspondiente al distribuirlas o alojarlas como servicio. El artículo 3 permite los incentivos habituales de la plataforma para vídeos públicos gratuitos que cumplan sus condiciones. Los encargos remunerados y la publicidad requieren permiso previo por escrito. Las licencias anteriores y las de los mapas se mantienen por separado. [Licencia ↗](../SCOPE.md)

[Por qué CityForge 3D](#why) · [Primeros pasos](#start) · [Galería de Nankín](#gallery) · [Un edificio antes y después](#repair) · [Que parezca de la ciudad](#style) · [Funciones](#features) · [Mapas y fuentes](#maps) · [Guardar y retomar](#resume) · [Privacidad y dudas](#faq) · [Apoyo](#support)

<a name="start"></a>

## Inicio rápido

**[Skill · ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)**　·　[Sumas de verificación](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/SHA256SUMS.txt)　·　[Código fuente](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1-source.zip)　·　[Contribuir](../CONTRIBUTING.md)

Prueba con Xinjiekou, en Nankín, una zona de 1,6 × 1,6 km. La primera ejecución requiere conexión. La página generada funciona sin internet.

### Copia este mensaje y envíaselo a tu agente

Usa un agente que pueda descargar archivos, escribir en tu equipo, ejecutar comandos y abrir el navegador. El agente descargará el ZIP por ti.

~~~text
Descarga e instala la Skill CityForge 3D por mí.

Repositorio oficial de GitHub
https://github.com/Xkongai/cityforge-3d-skill

Descarga el paquete de la Skill desde la última versión estable de la sección Releases, verifica la suma de comprobación e instálalo.

Lee SKILL.md y las guías relacionadas de principio a fin. Sigue el procedimiento de la Skill para comprobar mi entorno, instalar las dependencias que falten y guiarme paso a paso en la creación de mi propia ciudad en 3D.

Si este cliente no permite instalar la Skill, descomprime el paquete en una carpeta de trabajo local y sigue las instrucciones que contiene.

Empieza ahora y encárgate de la descarga y la instalación. Cuando esté todo listo, pregúntame qué ciudad quiero construir.
~~~

Indica la ciudad. Empieza por un barrio. Solo se comprueba el tamaño del mapa regional si pides la ciudad completa. Un lugar concreto abarca solo los alrededores.

<details>
<summary><b>Ejecución manual</b></summary>

Descomprime el ZIP por completo.

Crea una carpeta aparte fuera del directorio de instalación. Sustituye `SKILL_DIR` por su ruta absoluta y ejecuta con Python 3.12 (`py -3.12` en Windows). Primera ejecución con Internet.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

**Barrio · Recomendado** `--area "新街口"` · **Ciudad completa** `--whole-city --plan` → `--whole-city` · **Lugar concreto** `--landmark "紫峰大厦"`

</details>

### Prueba una manzana sin conexión

Verifica el ZIP con `SHA256SUMS.txt` antes de extraerlo. Abre `assets/check.html` en tu equipo y gira la maqueta para probar WebGL 2 sin descargar mapas.

<p align="center"><img width="670" src="images/check.jpg" alt="WebGL 2"></p>

[SKILL.md](../SKILL.md) · [WebGL 2](../assets/check.html) · [Python / Blender](../references/setup.md)

<a name="why"></a>

![CityForge 3D · Nanjing](images/nanjing.jpg)

## Por qué CityForge 3D

Elige un cruce que conozcas. Míralo desde arriba y a pie. Si un edificio te resulta extraño, pide al agente que compruebe las fuentes y te enseñe el cambio desde el mismo punto.

![Nanjing · 新街口](images/skyline.jpg)

| Tu duda | Qué hace el agente | Qué puedes comprobar |
| --- | --- | --- |
| ¿Dónde encuentro mapas? | Delimita la zona y elige un paseo con un cruce y un punto de referencia | Dónde empieza y termina |
| ¿Por qué no reconozco la calle? | Comprueba anchura, accesos, tejados y altura de la cámara | La misma esquina desde arriba y a pie |
| No sé explicar qué falla | Señala un detalle visible y propone dos opciones | Puedes elegir o pedir otro ángulo |
| ¿Perderé los cambios? | Guarda versiones, anota lo aprobado y repite la ruta | Puedes volver a la última versión que funcionaba |

<a name="gallery"></a>

## Capturas de Nankín: de la ciudad a la calle

### 1. Estructura urbana

![Nanjing](images/municipal.jpg)

![El Yangtsé y el centro de Nankín](images/nanjing-river.jpg)

La vista de ciudad completa es un resumen muestreado; las escenas de distrito muestran mejor cada edificio.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

Nankín muestra 81 997 registros de edificios y componentes, con 37 000 de CMAB. Sentinel-2 orienta los tonos y la vegetación. La ciudad completa requiere una petición explícita.

![Nanjing · Hexi](images/hexi.jpg)

### 2. Manzanas y monumentos

| Jiangsu Grand Theatre · 江苏大剧院 | Fuzimiao · 大成殿 |
| --- | --- |
| ![Jiangsu Grand Theatre · 江苏大剧院](images/theatre.jpg) | ![Fuzimiao · 大成殿](images/temple.jpg) |

| Xuanwu · 玄武湖 | Yangtze · 南京长江大桥 |
| --- | --- |
| ![Xuanwu · 玄武湖](images/lake.jpg) | ![Yangtze · 南京长江大桥](images/bridge.jpg) |

![Zifeng · 紫峰大厦](images/dusk.jpg)

### 3. A pie

| Xinjiekou · 新街口 | Fuzimiao · 夫子庙 |
| --- | --- |
| ![Xinjiekou · 新街口](images/xinjiekou.jpg) | ![Fuzimiao · 夫子庙](images/fuzimiao.jpg) |

![Street](images/walk.jpg)

<a name="repair"></a>

## Un edificio antes y después · Deji Plaza

| --osm-only | 2.0 · CMAB + Sentinel-2 + Xinjiekou |
| --- | --- |
| ![Fachada inicial](images/before.jpg) | ![Con la ficha del edificio](images/after.jpg) |

En Deji Plaza, Xinjiekou, mantuvimos el mapa y la cámara. Coincidieron las nueve fichas. El vidrio azul verdoso es una estimación basada en fotos. En otra ciudad comprueba primero los identificadores locales.

Sustituye `PROJECT` por la carpeta original. La revisión se guarda en otra carpeta. Si no coincide ningún identificador, el proceso se detiene.

~~~sh
python3 "SKILL_DIR/scripts/rebuild.py" "PROJECT" --buildings "SKILL_DIR/assets/xinjiekou.json"
~~~

[--buildings](../references/buildings.md) · [xinjiekou.json](../assets/xinjiekou.json) · [OpenStreetMap](https://www.openstreetmap.org/copyright)

> Conserva la torre. Comprueba el color de la base con una foto fechada y enséñame ambas versiones desde este ángulo.

<a name="style"></a>

## Que parezca de la ciudad

Di al agente «hazlo como las casas antiguas del lugar» o «paredes blancas y tejados gris oscuro». El agente consulta fuentes sobre colores, tejados y número de plantas, rellena una pequeña [hoja de estilo](../references/style.md) y vuelve a generar la escena. No hay que cambiar el código para cada ciudad.

| Suzhou, calle Pingjiang · colores por defecto | Suzhou, calle Pingjiang · con hoja de estilo |
| --- | --- |
| ![Suzhou, calle Pingjiang · colores por defecto](images/suzhou-plain.jpg) | ![Suzhou, calle Pingjiang · con hoja de estilo](images/suzhou.jpg) |
| **Pekín, Xisi · casas grises de una planta con patio** | **Pekín, Xisi · paseo por un hutong** |
| ![Pekín, Xisi · casas grises de una planta con patio](images/beijing.jpg) | ![Pekín, Xisi · paseo por un hutong](images/beijing-walk.jpg) |

Los colores, tejados, ventanas y plantas son esquemáticos, no una réplica de cada casa. No se generan cumbreras de cola de golondrina, soportales ni templos concretos. Las casas que faltan en OpenStreetMap quedan vacías. El agente avisa si una zona tiene muchos huecos, como Nanluoguxiang en Pekín.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

<a name="features"></a>

## Exploración y comentarios

- Abre `index.html` sin conexión con doble clic en un navegador WebGL 2; pulsa un edificio para ver su fuente.
- Alterna entre maqueta blanca y color.
- Prueba la caminata simulada a nivel de calle.
- Conserva versiones previas al confirmar cambios y guarda todo el proyecto (`scene.json` y `progress.json`).

El relieve es aproximado (`--flat` lo omite). Las 12 vistas y los monumentos detallados son exclusivos de Nankín; las demás ciudades usan edificios genéricos. Colores y algunas alturas estimados; no apto para navegación.

| White · 白模 | Color · 彩色 |
| --- | --- |
| ![White · 白模](images/white.jpg) | ![Color · 彩色](images/area.jpg) |

### Qué puedes comprobar en cada paso

| Etapa | Resultado |
| --- | --- |
| Elegir el lugar | El agente contrasta mapas con documentos municipales y de arquitectos. Señala dudas sobre fechas, cruces y orillas. |
| Crear el recorrido | En Three.js tendrás una panorámica, una vista oblicua y otra desde la calle. Prueba a seleccionar, acercar, girar y volver al inicio. Blender es opcional para los detalles. |
| Comparar | Basta con decir «Algo no encaja». El agente investiga un detalle, conserva la versión anterior y compara desde el mismo punto cuando es posible. |
| Ampliar | Guarda la vista, las dudas y los lugares aprobados. «Deja el puente como está y sigue por el río» conserva el puente al ampliar el barrio. |

### Entorno

- Python 3.12 · [osmium / Shapely / requests / Pillow](../scripts/requirements.txt)
- [WebGL 2 / Three.js](../references/graphics.md) · [Node.js / Blender / GLB](../references/setup.md)
- [--whole-city](../references/automatic.md) · `--quality light` 30 000 + 10 000 · `balanced` 45 000 + 37 000 · `high` 70 000 + 60 000 (OSM + CMAB)

<a name="maps"></a>

## Mapas y fuentes

[2.0 · Nanjing](../DATA.md) · OpenStreetMap + Terrain Tiles + CMAB + Sentinel-2　/　--osm-only

| Fuente | Uso | Precaución |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) · [Geofabrik](https://download.geofabrik.de/) | Calles, agua, puentes y partes de edificios | Overpass y Geofabrik comparten el origen |
| [CMAB](https://doi.org/10.1038/s41597-025-04730-5) · [Beijing City Lab](https://www.beijingcitylab.org/data/data-049/index.html) | Plantas de edificios y alturas estimadas en China | Verifica año, campos y cobertura |
| [Overture Maps](https://docs.overturemaps.org/guides/buildings/) | Completar huellas de edificios | Comprueba procedencia y duplicados |
| [GHSL · GHS-BUILT-H](https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php) | Referencia de alturas por zona | Una celda de 100 m no fija la altura de un edificio |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Crestas, valles y orillas | Los escalones exigen otra fuente |
| [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) | Suelo, vegetación y agua | Los índices de vegetación delimitan zonas sin identificar cada árbol |

Consulta a los arquitectos y a CTBUH para torres. Para entradas y reformas, usa archivos, fotos fechadas y registros del edificio. Separa fechas de mapa, foto y obra. Registra licencias y cambios.

[GeoNames](https://www.geonames.org/) · [sources.csv](../assets/sources.csv) · [Créditos](credits.md)

<a name="resume"></a>

## Qué guardar

Guarda la carpeta completa. Abre `index.html` sin conexión, edita `scene.json`, anota los cambios aceptados en `progress.json` y conserva `SOURCES.txt` y las licencias.

### Prueba estas peticiones

> Conserva la torre. Comprueba el color de la base con una foto fechada y enséñame ambas versiones desde este ángulo.

> Hay algo raro. Busca una foto actual y enséñame el detalle más importante desde dos ángulos.

[progress.json](../assets/progress.json) · [rebuild.py](../scripts/rebuild.py)

<a name="faq"></a>

## Privacidad y dudas

El servicio de mapas recibe la zona elegida. Elige un lugar público y revisa coordenadas, imágenes y notas antes de compartirlas. Para informar de un fallo incluye sistema, navegador y pasos.

<details>
<summary><b>¿Cómo cambiar de ciudad?</b></summary>

Nankín incluye `新街口`, `夫子庙` y `紫峰大厦` (Torre Zifeng). Para otros lugares, el agente verifica las coordenadas WGS84 y usa `--area` o `--landmark` con `--center` (latitud, longitud). Utiliza `--whole-city` solo bajo petición expresa.

</details>

<details>
<summary><b>¿Si falla la obtención del mapa?</b></summary>

Revisa tu conexión inicial y `--center`, y reintenta OpenStreetMap. Si `--whole-city` falla al bajar un paquete regional, prueba primero un distrito.

</details>

<details>
<summary><b>¿Es obligatorio Blender?</b></summary>

No. Python genera la página Three.js sin conexión. Node y Blender son opcionales solo al extender.

</details>

<a name="support"></a>

## Apoyo

**[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [License scope](../SCOPE.md) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Créditos](credits.md) · [Afdian](https://afdian.com/a/XkongAi)

[↑ Inicio rápido](#start)

## 项目来源 · Original credits

- 原始项目　**CityForge 3D**
- 原作者 / 抖音昵称　**小孔的Ai奇异点**
- 抖音号　**XkongAi**
- 抖音主页　<https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E?from_tab_name=main&vid=7684213459856264486>
- GitHub 作者　[Xkongai](https://github.com/Xkongai)
- 原始仓库　[Xkongai/cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
- 原仓库链接　https://github.com/Xkongai/cityforge-3d-skill

请保留上述信息。此处的作者署名仅表示原始项目来源，不表示原作者认可衍生项目或为其提供支持。此声明不改变旧版与第三方许可。
