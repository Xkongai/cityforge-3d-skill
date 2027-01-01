<div align="center">

<a href="https://github.com/Xkongai">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/brand-dark.png">
  <img src="images/brand-light.png" width="212" alt="小孔的AI奇异点">
</picture>
</a>

[简体中文](../README.md) · [English](en.md) · [日本語](ja.md) · [한국어](ko.md) · [繁體中文](zh-Hant.md) · [Español](es.md) · **Português** · [Français](fr.md)

<img src="images/cityforge.png" width="100%" alt="CityForge 3D · Crie uma cidade que você possa explorar · Ilustração da marca">

**Comece por um bairro, explore a cidade inteira ou escolha um local específico.**

**[↓ Skill](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)** · **[Início](#start)** · **[Galeria](#gallery)** · **[Licença](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**

[![Skill v2.0.1](https://img.shields.io/badge/Agent_Skill-v2.0.1-087F70?style=flat-square)](../CHANGELOG.md)
[![Python](https://img.shields.io/badge/Python-3.12-306998?style=flat-square)](../references/automatic.md)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_2-214353?style=flat-square)](../references/graphics.md)
[![License](https://img.shields.io/badge/License-Mixed_terms-B3701B?style=flat-square)](../LICENSE)
[![Afdian](https://img.shields.io/badge/Afdian-Support-8655C8?style=flat-square)](https://afdian.com/a/XkongAi)

</div>

**Nanquim · Do lago Xuanwu ao rio Yangtzé**

![Nanquim · Do lago Xuanwu ao rio Yangtzé](images/nanjing-panorama.jpg)

Esta vista aérea mostra o centro de Nanquim no modo de cidade inteira. Abra o mapa central abaixo para ver os limites do município.

| 1　Bairro · Recomendado | 2　Cidade inteira | 3　Local específico |
| :---: | :---: | :---: |
| [![Bairro · Recomendado](images/view-district.jpg)](images/view-district.jpg) | [![Cidade inteira](images/view-city.jpg)](images/view-city.jpg) | [![Local específico](images/view-place.jpg)](images/view-place.jpg) |
| **Xinjiekou, Nanquim**<br>Explore uma área de 1,6 × 1,6 km | **Nanquim inteira**<br>Limites e 12 vistas de Nanquim | **Entorno da Torre Zifeng**<br>Ruas ao redor do local |

| Golden Eagle World · Passarela | Centro Olímpico de Nanquim · Arcos |
| :---: | :---: |
| ![Golden Eagle World · Passarela](images/golden.jpg) | ![Centro Olímpico de Nanquim · Arcos](images/olympic.jpg) |

[© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)　·　[GeoNames](https://www.geonames.org/)　·　[CMAB · Zhang, Zhao & Long](../DATA.md)　·　[Contains modified Copernicus Sentinel data 2025](../DATA.md)

> **[Licença · 1.0](../LICENSES/CITYFORGE-COMMUNITY-1.0.md)**　Leia as seções 2A a 7 antes de baixar. Os acréscimos indicados são gratuitos para uso não comercial. Mantenha a atribuição e compartilhe o código correspondente ao distribuir ou hospedar o conteúdo. A seção 3 permite os incentivos comuns da plataforma para vídeos públicos gratuitos elegíveis. Trabalhos pagos e publicidade exigem autorização prévia por escrito. As licenças anteriores e as dos mapas continuam independentes. [Licença ↗](../SCOPE.md)

[Por que o CityForge 3D?](#why) · [Início rápido](#start) · [Galeria de Nanquim](#gallery) · [Um edifício antes e depois](#repair) · [Com a cara da cidade](#style) · [Recursos](#features) · [Mapas e fontes](#maps) · [Salvar e retomar](#resume) · [Privacidade e dúvidas](#faq) · [Apoio](#support)

<a name="start"></a>

## Início rápido

**[Skill · ZIP](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1.zip)**　·　[Somas de verificação](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/SHA256SUMS.txt)　·　[Código-fonte](https://github.com/Xkongai/cityforge-3d-skill/releases/download/v2.0.1/CityForge-3D-v2.0.1-source.zip)　·　[Contribuir](../CONTRIBUTING.md)

Experimente Xinjiekou, em Nanquim, em uma área de 1,6 × 1,6 km. A primeira geração exige internet. A página pronta funciona offline.

### Copie esta mensagem e envie ao seu agente

Use um agente que possa baixar arquivos, gravá-los no computador, executar comandos e abrir o navegador. O próprio agente baixa o ZIP.

~~~text
Baixe e instale a Skill CityForge 3D para mim.

Repositório oficial no GitHub
https://github.com/Xkongai/cityforge-3d-skill

Na seção Releases, baixe o pacote da versão estável mais recente da Skill, confira a soma de verificação e instale o pacote.

Leia todo o arquivo SKILL.md e os guias relacionados. Siga o fluxo da Skill para verificar meu ambiente, instalar as dependências que faltam e me orientar passo a passo na criação da minha própria cidade em 3D.

Se este aplicativo não permitir a instalação direta da Skill, descompacte o pacote em uma pasta de trabalho local e siga as instruções que estão nela.

Comece agora e cuide do download e da instalação. Quando tudo estiver pronto, pergunte qual cidade quero construir.
~~~

Informe a cidade. Comece por um bairro. O tamanho do mapa regional só é verificado se você pedir a cidade inteira. Um local específico inclui apenas os arredores.

<details>
<summary><b>Execução manual</b></summary>

Extraia o ZIP por completo.

Crie uma pasta de trabalho fora do diretório de instalação. Substitua `SKILL_DIR` pelo caminho absoluto e rode com Python 3.12 (`py -3.12` no Windows). Primeira execução exige internet.

~~~sh
python3 "SKILL_DIR/scripts/city.py" --check
python3 "SKILL_DIR/scripts/city.py" "Nanjing" --area "新街口"
~~~

**Bairro · Recomendado** `--area "新街口"` · **Cidade inteira** `--whole-city --plan` → `--whole-city` · **Local específico** `--landmark "紫峰大厦"`

</details>

### Experimente um quarteirão offline

Confira o ZIP com `SHA256SUMS.txt` antes de extrair. Abra `assets/check.html` no computador e gire a maquete para testar o WebGL 2 sem baixar mapas.

<p align="center"><img width="670" src="images/check.jpg" alt="WebGL 2"></p>

[SKILL.md](../SKILL.md) · [WebGL 2](../assets/check.html) · [Python / Blender](../references/setup.md)

<a name="why"></a>

![CityForge 3D · Nanjing](images/nanjing.jpg)

## Por que o CityForge 3D?

Escolha um cruzamento conhecido. Veja de cima e depois caminhe pela rua. Se algum prédio parecer estranho, peça ao agente que confira as fontes e mostre a mudança do mesmo ponto.

![Nanjing · 新街口](images/skyline.jpg)

| Sua dúvida | O que o agente faz | O que conferir |
| --- | --- | --- |
| Onde encontro mapas? | Delimita a área e escolhe um trajeto com um cruzamento e um ponto de referência | Onde começa e termina o passeio |
| Por que não reconheço a rua? | Confere a largura, as entradas, os telhados e a altura da câmera | A mesma esquina vista do alto e a pé |
| Não sei explicar o problema | Aponta um detalhe visível e sugere duas opções | Escolha uma ou peça outro ângulo |
| Vou perder os ajustes? | Salva versões, registra o que você aprovou e refaz o trajeto | Reabra a última versão que funcionava |

<a name="gallery"></a>

## Capturas de Nanquim: da cidade inteira à rua

### 1. Estrutura da cidade

![Nanjing](images/municipal.jpg)

![O Yangtzé e o centro de Nanquim](images/nanjing-river.jpg)

A visão da cidade inteira é um resumo amostrado; cenas de bairro mostram melhor cada edifício.

| Nanjing · 南京 | Xinjiekou · 新街口 |
| --- | --- |
| ![City](images/core.jpg) | ![Xinjiekou](images/xinjiekou.jpg) |
| **Zifeng Tower · 紫峰大厦** | **Olympic Sports Center · 南京奥体中心** |
| ![Zifeng Tower](images/zifeng.jpg) | ![Nanjing Olympic Sports Center](images/stadium.jpg) |

Nanquim exibe 81.997 registros de edifícios e componentes, incluindo 37.000 do CMAB. O Sentinel-2 orienta os tons e a vegetação. A cidade inteira exige um pedido explícito.

![Nanjing · Hexi](images/hexi.jpg)

### 2. Quarteirões e marcos

| Jiangsu Grand Theatre · 江苏大剧院 | Fuzimiao · 大成殿 |
| --- | --- |
| ![Jiangsu Grand Theatre · 江苏大剧院](images/theatre.jpg) | ![Fuzimiao · 大成殿](images/temple.jpg) |

| Xuanwu · 玄武湖 | Yangtze · 南京长江大桥 |
| --- | --- |
| ![Xuanwu · 玄武湖](images/lake.jpg) | ![Yangtze · 南京长江大桥](images/bridge.jpg) |

![Zifeng · 紫峰大厦](images/dusk.jpg)

### 3. A pé

| Xinjiekou · 新街口 | Fuzimiao · 夫子庙 |
| --- | --- |
| ![Xinjiekou · 新街口](images/xinjiekou.jpg) | ![Fuzimiao · 夫子庙](images/fuzimiao.jpg) |

![Street](images/walk.jpg)

<a name="repair"></a>

## Um edifício antes e depois · Deji Plaza

| --osm-only | 2.0 · CMAB + Sentinel-2 + Xinjiekou |
| --- | --- |
| ![Fachada padrão](images/before.jpg) | ![Com a ficha do edifício](images/after.jpg) |

Na Deji Plaza, em Xinjiekou, o mapa e a câmera são os mesmos. As nove fichas corresponderam aos dados deste teste. O vidro azul-esverdeado foi estimado a partir de fotos. Ao trocar de cidade, confira os identificadores locais.

Substitua `PROJECT` pela pasta do projeto original. A nova página fica em uma pasta de revisão separada. Se nenhum identificador corresponder, a operação é interrompida.

~~~sh
python3 "SKILL_DIR/scripts/rebuild.py" "PROJECT" --buildings "SKILL_DIR/assets/xinjiekou.json"
~~~

[--buildings](../references/buildings.md) · [xinjiekou.json](../assets/xinjiekou.json) · [OpenStreetMap](https://www.openstreetmap.org/copyright)

> Mantenha a torre. Confira a cor da base em uma foto com data e mostre as duas versões deste ângulo.

<a name="style"></a>

## Com a cara da cidade

Diga ao agente “faça como as casas antigas do lugar” ou “paredes brancas e telhados cinza-escuros”. Ele consulta fontes sobre cores, telhados e número de andares, preenche uma pequena [folha de estilo](../references/style.md) e gera a cena de novo. Não é preciso mudar o código para cada cidade.

| Suzhou, rua Pingjiang · cores padrão | Suzhou, rua Pingjiang · com folha de estilo |
| --- | --- |
| ![Suzhou, rua Pingjiang · cores padrão](images/suzhou-plain.jpg) | ![Suzhou, rua Pingjiang · com folha de estilo](images/suzhou.jpg) |
| **Pequim, Xisi · casas térreas cinza com pátio** | **Pequim, Xisi · caminhada em um hutong** |
| ![Pequim, Xisi · casas térreas cinza com pátio](images/beijing.jpg) | ![Pequim, Xisi · caminhada em um hutong](images/beijing-walk.jpg) |

Cores, telhados, janelas e andares são esquemáticos, não uma réplica de cada casa. Cumeeiras em cauda de andorinha, arcadas e templos específicos não são gerados. Casas ausentes no OpenStreetMap ficam vazias. O agente avisa quando faltam muitas casas em uma área, como em Nanluoguxiang, em Pequim.

© [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) · [GeoNames](https://www.geonames.org/) · [Credits](credits.md)

<a name="features"></a>

## Exploração e feedback

- Dê duplo clique em `index.html` offline em navegador WebGL 2 e clique em um prédio para ver a fonte.
- Alterne entre modelo branco e colorido.
- Experimente a caminhada simulada ao nível da rua.
- Guarde versões anteriores ao confirmar ajustes e salve todo o projeto (`scene.json` e `progress.json`).

O relevo é aproximado (`--flat` o desativa). As 12 vistas e os marcos detalhados são exclusivos de Nanquim; as demais cidades usam edifícios genéricos. Cores e parte das alturas estimadas; impróprio para navegação.

| White · 白模 | Color · 彩色 |
| --- | --- |
| ![White · 白模](images/white.jpg) | ![Color · 彩色](images/area.jpg) |

### O que conferir em cada etapa

| Etapa | Resultado |
| --- | --- |
| Escolher o lugar | O agente cruza mapas com dados da prefeitura e dos arquitetos e aponta lacunas nas datas, nos cruzamentos e nas margens. |
| Criar o percurso | Veja a cidade do alto, o quarteirão em perspectiva e a rua no Three.js. Teste seleção, zoom, rotação e retorno ao início. O Blender é opcional para o acabamento. |
| Comparar | Basta dizer “Algo está estranho”. O agente pesquisa um detalhe, preserva a versão anterior e compara do mesmo ponto sempre que possível. |
| Continuar | Salve a vista, as dúvidas e os prédios aprovados. “Não mexa na ponte e siga pelo rio” mantém a ponte enquanto o bairro cresce. |

### Ambiente

- Python 3.12 · [osmium / Shapely / requests / Pillow](../scripts/requirements.txt)
- [WebGL 2 / Three.js](../references/graphics.md) · [Node.js / Blender / GLB](../references/setup.md)
- [--whole-city](../references/automatic.md) · `--quality light` 30 000 + 10 000 · `balanced` 45 000 + 37 000 · `high` 70 000 + 60 000 (OSM + CMAB)

<a name="maps"></a>

## Mapas e fontes

[2.0 · Nanjing](../DATA.md) · OpenStreetMap + Terrain Tiles + CMAB + Sentinel-2　/　--osm-only

| Fonte | Uso | Atenção |
| --- | --- | --- |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) · [Overpass](https://wiki.openstreetmap.org/wiki/Overpass_API) · [Geofabrik](https://download.geofabrik.de/) | Vias, água, pontes e partes dos edifícios | Overpass e Geofabrik têm a mesma origem |
| [CMAB](https://doi.org/10.1038/s41597-025-04730-5) · [Beijing City Lab](https://www.beijingcitylab.org/data/data-049/index.html) | Contornos e alturas estimadas na China | Confira ano, campos e cobertura |
| [Overture Maps](https://docs.overturemaps.org/guides/buildings/) | Completar contornos ausentes | Verifique a procedência e remova duplicatas |
| [GHSL · GHS-BUILT-H](https://human-settlement.emergency.copernicus.eu/ghs_buH2023.php) | Referência de altura por área | Uma célula de 100 m não define a altura de um prédio |
| [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) | Cristas, baixadas e margens | Degraus exigem outra fonte |
| [Copernicus Sentinel-2](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2) | Superfície, vegetação e água | Índices de vegetação indicam áreas sem identificar cada árvore |

Consulte projetistas e CTBUH para torres. Para entradas e reformas, use registros dos locais, arquivos e fotos datadas. Separe as datas do mapa, da foto e da obra. Registre licenças e mudanças.

[GeoNames](https://www.geonames.org/) · [sources.csv](../assets/sources.csv) · [Créditos](credits.md)

<a name="resume"></a>

## O que guardar

Guarde a pasta inteira. Abra `index.html` offline, edite `scene.json`, registre as decisões em `progress.json` e mantenha `SOURCES.txt` junto com as licenças.

### Próximos pedidos

> Mantenha a torre. Confira a cor da base em uma foto com data e mostre as duas versões deste ângulo.

> Algo está estranho. Busque uma foto atual e mostre o detalhe principal de dois ângulos.

[progress.json](../assets/progress.json) · [rebuild.py](../scripts/rebuild.py)

<a name="faq"></a>

## Privacidade e dúvidas

O serviço de mapas recebe a área escolhida. Prefira locais públicos e confira as coordenadas, as imagens e as notas antes de compartilhar. Ao relatar um erro, inclua sistema, navegador e etapas.

<details>
<summary><b>Como trocar de cidade?</b></summary>

Nanquim inclui `新街口`, `夫子庙` e `紫峰大厦` (Torre Zifeng). Para outros lugares, o agente verifica as coordenadas WGS84 e usa `--area` ou `--landmark` com `--center` (latitude, longitude). Use `--whole-city` apenas mediante pedido explícito.

</details>

<details>
<summary><b>E se a busca do mapa falhar?</b></summary>

Cheque a conexão inicial e `--center`, e tente de novo no OpenStreetMap. Se `--whole-city` travar baixando um pacote regional, comece por um bairro.

</details>

<details>
<summary><b>Preciso instalar o Blender?</b></summary>

Não. O Python gera a página Three.js offline. Node e Blender são opcionais só para extensões.

</details>

<a name="support"></a>

## Apoio

**[小孔的Ai奇异点](https://github.com/Xkongai)**　·　[Douyin @XkongAi](https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E)　·　[GitHub @Xkongai / cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)

[CLI](../references/automatic.md) · [Issues](https://github.com/Xkongai/cityforge-3d-skill/issues) · [License scope](../SCOPE.md) · [NOTICE](../NOTICE) · [MIT](../LICENSES/legacy.txt) · [Créditos](credits.md) · [Afdian](https://afdian.com/a/XkongAi)

[↑ Início rápido](#start)

## 项目来源 · Original credits

- 原始项目　**CityForge 3D**
- 原作者 / 抖音昵称　**小孔的Ai奇异点**
- 抖音号　**XkongAi**
- 抖音主页　<https://www.douyin.com/user/MS4wLjABAAAAg4TxIVNxxII8A0bZKQDCtD07MaCDpBP433E4fM92D2GzgWVLxCS_w7FoOmxnHq6E?from_tab_name=main&vid=7684213459856264486>
- GitHub 作者　[Xkongai](https://github.com/Xkongai)
- 原始仓库　[Xkongai/cityforge-3d-skill](https://github.com/Xkongai/cityforge-3d-skill)
- 原仓库链接　https://github.com/Xkongai/cityforge-3d-skill

请保留上述信息。此处的作者署名仅表示原始项目来源，不表示原作者认可衍生项目或为其提供支持。此声明不改变旧版与第三方许可。
