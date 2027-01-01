# 楼资料表

地图里大多数楼没有颜色。用户在意高楼像不像时，先查资料填这张表，再生成。换任何城市都一样，不用改程序。

~~~sh
python3 SKILL_DIR/scripts/city.py 城市 --area 片区 --buildings buildings.json
~~~

## 怎么做

1. 先不带表生成一次。看哪些楼最显眼，从 `scene.json` 的 `buildings` 里取编号（第 6 项，如 `w187714512`）、名称和坐标。
2. 每个片区挑最显眼的 10 到 30 栋。用户点名的楼排在最前。
3. 高度和层数查建筑库、百科或政府网页。颜色和外墙看公开照片。记下网址。
4. 一栋楼在地图上可能分成几块，把编号都写进 `ids`。裙楼颜色不同就另写一条。
5. 带表重新生成，摆到和照片相近的角度核对，再给用户看。

~~~json
{"items":[
 {"ids":["w780464497"],"name":"金陵饭店主楼","height":110,"floors":37,
  "wall":"#efece3","roof":"#c9c6bd","facade":"grid","top":"crown",
  "basis":"110 米、37 层按维基百科。照片为白色外墙、深凹方窗。",
  "sources":["https://en.wikipedia.org/wiki/Jinling_Hotel"]}
]}
~~~

| 字段 | 说明 |
| --- | --- |
| `ids` `name` `basis` `sources` | 必填。依据写清楚哪些查到了，哪些是照片判断 |
| `height` `floors` | 米和层数。没查到就不写 |
| `wall` `roof` | `#RRGGBB`。取照片里受光墙面的颜色，不取阴影和天空反光 |
| `facade` | `curtain` 玻璃幕墙，`bands` 横向条带，`ribs` 竖向石材，`grid` 深凹方窗，`weave` 逐层错开的窗，`mall` 商场大面石材，`flats` 高层住宅，`plain` 无窗 |
| `top` | `crown` 为顶部实墙加深色开口。默认 `plain` |

## 说明和限制

- 照片里认不准是哪栋，就不要填。来源互相矛盾时，写明采用了哪个。
- 照片只用来核对颜色和外墙，不下载、不贴到模型上。
- 地图已经写了颜色、材质或屋顶的楼会自动照着画，不用重复填。
- 没有资料的楼按用途和高度选外墙，颜色为示意。点开楼能看到颜色来自地图、公开照片还是示意。
- 逐栋造型、店招和真实贴图不在范围内。

## 不重新下载地图，直接改已有网页

在 Skill 外的工程目录运行。将 SKILL_DIR 换成解压目录，PROJECT 换成含 scene.json 的原工程。以下示例只用于南京新街口。

~~~sh
python3 SKILL_DIR/scripts/rebuild.py PROJECT --buildings SKILL_DIR/assets/xinjiekou.json
~~~

输出在原工程下新的 revision-* 子目录。核对 matched 数量和未命中名称。全部落空时不会写修订，先核对范围和地图编号。单栋表覆盖填写的字段，未填写项继承原画面，旧版本可回退。首次搭建可以直接使用 city.py 南京 --area 新街口 --buildings SKILL_DIR/assets/xinjiekou.json。更换城市时从该城的 scene.json 重新取编号。脚本不联网查照片，查证与填表由有联网能力的助手完成。
