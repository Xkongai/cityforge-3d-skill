import * as T from 'three';
import {OrbitControls} from 'controls';

const $=id=>document.getElementById(id);
const dataText=$('data').textContent;
const D=JSON.parse(dataText), tr=(a,b)=>D.lang==='zh'?a:b;
$('download').href=URL.createObjectURL(new Blob([dataText],{type:'application/json'}));
$('title').textContent=D.title;
document.documentElement.lang=D.lang;
document.title=D.title+' · CityForge 3D';
const scene=new T.Scene(), cam=new T.PerspectiveCamera(42,innerWidth/innerHeight,.5,500000);
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(1.6,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);
const cv=renderer.domElement;$('scene').append(cv);
const ctrl=new OrbitControls(cam,cv);
ctrl.minDistance=45;ctrl.maxPolarAngle=1.48;ctrl.enableDamping=false;ctrl.screenSpacePanning=false;
const [left,top,right,bottom]=D.bbox, span=Math.max(right-left,bottom-top);
const local=D.source==='district';
$('provider').textContent=D.osm?.startsWith('https://overpass-api.de/')?'Overpass':D.osm?.startsWith('https://download.geofabrik.de/')?'Geofabrik':tr('本地提取','Local extract');
const light=new T.DirectionalLight(0xfff3e1,2.52);
const sky=new T.HemisphereLight(0xd9edff,0xdbc9b7,1.43);
const sunVector=new T.Vector3(3.1,7,6.4).normalize().multiplyScalar(3300);
light.position.copy(sunVector);scene.add(light,light.target,sky);
const map=new T.Group(), blocks=new T.Group(), models=new T.Group(), overview=new T.Group();
scene.add(map,blocks,models,overview);
const vec=([x,z],y=0)=>new T.Vector3(x,y,z);
const vertex=(a,x,y,z)=>a.push(x,y,z);
const paint=(hex)=>new T.MeshLambertMaterial({color:hex,side:T.DoubleSide});
const flat=hex=>new T.MeshBasicMaterial({color:hex,side:T.DoubleSide});
function mesh(group,g,m,x=0,y=0,z=0){
 const b=new T.Mesh(g,m);b.position.set(x,y,z);group.add(b);return b;
}
function buffered(p){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));return g;
}
function line(group,pts,color,opacity=1){
 const m=new T.LineBasicMaterial({color,transparent:opacity<1,opacity});
 const g=new T.BufferGeometry().setFromPoints(pts);
 const obj=new T.Line(g,m);group.add(obj);return obj;
}
// Flat cartographic layers are drawn in a fixed back-to-front order to prevent distant depth stripes.
let layer=-28;
function batch(group,p,col){
 if(!p.length)return;
 const m=mesh(group,buffered(p),flat(col));
 m.renderOrder=layer++;m.material.depthWrite=false;
 if(group===map){
  m.material.depthTest=false;
  if(!local&&pairs.has(col))atlas.push([m.material,col,pairs.get(col)]);
 }
 return m;
}
function roof(rings,y,p){
 const pts=rings.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
 const faces=T.ShapeUtils.triangulateShape(pts[0],pts.slice(1));
 const xy=pts.flat();
 for(const face of faces)for(const i of face)vertex(p,xy[i].x,y,xy[i].y);
}
// Distinct regional palette for readability. Preserve street colors when zooming in.
const atlas=[],pairs=new Map([[0x348c88,0x28637b],[0xa4b690,0x23505c],[0xbdbbb3,0x53707b],
 [0x72976a,0x217366],[0x579fad,0x60d6de],[0xccc8bd,0x7c9a9a],[0x646a6d,0xe7dcac],[0x777b7b,0x88a8ad]]);
const terrain=[],edge=[];
for(const r of D.boundary){
 roof(r,0,terrain);
 for(const ring of r){
  const high=ring.map(p=>vec(p,.08));high.push(high[0]);line(overview,high,0x8be8d3);
  for(let i=0;i<ring.length;i++){
   const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length], y=-span*.017;
   edge.push(x,0,z,X,0,Z,x,y,z, X,0,Z,X,y,Z,x,y,z);
  }
 }
}
batch(map,edge,0x348c88);batch(map,terrain,0xa4b690);
const grid=new T.GridHelper(span*3,72,0x244452,0x193846);
grid.renderOrder=-30;grid.material.depthWrite=false;grid.position.y=-span*.018;overview.add(grid);
const water=0x579fad;
for(const [kind,color,alt] of [['u',0xbdbbb3,.07],['g',0x72976a,.11],['w',water,.16]]){
 const p=[];for(const [k,,r] of D.areas)if(k===kind)roof(r,alt,p);
 batch(map,p,color);
}
// Keep the road footprint at street level. A separate single-pixel network stays readable at the city scale.
function strip(out,a,b,w,y){
 const [x,z]=a,[X,Z]=b,l=Math.hypot(X-x,Z-z);
 if(!l)return;
 const u=(Z-z)*w/l*.5,v=(x-X)*w/l*.5;
 out.push(x-u,y,z-v,x+u,y,z+v,X-u,y,Z-v,X-u,y,Z-v,x+u,y,z+v,X+u,y,Z+v);
}
const pavement=[],axes=[],river=[],highways=[],trails=[],minor=[];
for(const [k,w,path,bridge] of D.roads)for(let j=1;j<path.length;j++){
 const a=path[j-1],b=path[j],y=k===7?.19:.26+(6-k)*.012+bridge*.10;
 if(k!==7 && k<5)strip(pavement,a,b,w+3.6,y-.09);
 strip(k===7?river:k===5?trails:k<3?axes:minor,a,b,w,y);
 if(k<3||k===7)highways.push(a[0],y+.1,a[1],b[0],y+.1,b[1]);
}
batch(map,river,water);batch(map,pavement,0xccc8bd);batch(map,minor,0x777b7b);
batch(map,axes,0x646a6d);batch(map,trails,0xebe1cb);
overview.add(new T.LineSegments(buffered(highways),new T.LineBasicMaterial({color:local?0x516675:0xf7d99e,transparent:true,opacity:local ? .55 : .54})));
// Points at mapped centroids make urban clusters legible at municipal scale.
if(!local){
 const positions=[];
 for(const b of D.buildings)positions.push(b[0],b[2]+1,b[1]);
 const dots=new T.Points(buffered(positions),new T.PointsMaterial({color:0xffe2ae,size:1.38,
  sizeAttenuation:false,transparent:true,opacity:.74,depthWrite:false}));
 overview.add(dots);
}
function facade(style) {
  const METER = 1; // 假设：1 世界单位 = 1 米；若 1 单位 = 10 米则填 10
  const CFG = {
    // cols：每 UV 单位的窗格数；f0：正视反射率（偏艺术化）；curtain：浅色窗帘强度
    glass:  { cols: 4, f0: 0.31, curtain: 0.22, tint: [0.040, 0.117, 0.188] },
    home:   { cols: 2, f0: 0.20, curtain: 0.48, tint: [0.115, 0.13, 0.135] },
    public: { cols: 3, f0: 0.27, curtain: 0.35, tint: [0.10, 0.135, 0.15] }
  };
  const cfg = CFG[style];
  if (!cfg) throw new Error('facade: 未知 style ' + style);

  // ---------- 1. 遮罩纹理：横向 4 单元 × 纵向 2 层 ----------
  // R = 玻璃覆盖率；G = 墙面明暗（204 为中性 1.0）；B = 窗洞内遮挡
  const S = 256, NX = 4, NY = 2;
  const canvas = document.createElement('canvas');
  canvas.width = S * NX;
  canvas.height = S * NY;
  const ctx = canvas.getContext('2d');
  const rect = (x, y, w, h, fill) => {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
  };
  const wall = g => `rgb(0,${g},225)`;
  const pane = b => `rgb(255,204,${b})`;

  // 玻璃：顶部与左侧较暗，表现凹入
  const glassPane = (x, y, w, h, side) => {
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, pane(100));
    grad.addColorStop(0.16, pane(205));
    grad.addColorStop(0.45, pane(245));
    grad.addColorStop(1, pane(255));
    rect(x, y, w, h, grad);
    if (side) rect(x, y, side, h, pane(125));
  };

  // 带窗洞、窗框、竖梃和窗台的窗
  const windowUnit = (x, y, w, h, bars, frame) => {
    rect(x - 5, y - 6, w + 10, h + 9, wall(132));         // 窗洞侧壁
    rect(x - 5, y + h + 3, w + 10, 5, wall(232));         // 窗台受光
    rect(x - 3, y + h + 8, w + 6, 4, wall(168));          // 窗台落影
    rect(x - 2, y - 2, w + 4, h + 4, wall(frame));        // 窗框
    glassPane(x, y, w, h, 5);
    for (let i = 1; i <= bars; i++) {
      rect(Math.round(x + w * i / (bars + 1)) - 2, y, 4, h, wall(frame));
    }
  };

  const drawGlass = (x, y, k) => {
    for (let i = 0; i < 4; i++) {
      const sx = x + i * 64;
      glassPane(sx + 3, y + 8, 58, 197, 2);
      rect(sx, y, 2, S, wall(170));                       // 幕墙竖缝
      rect(sx + 2, y + 8, 1, 197, wall(238));             // 竖梃亮边
      if ((i + k) % 4 === 1) rect(sx + 3, y + 66, 58, 3, wall(165));
    }
    rect(x, y + 205, S, 3, wall(150));                    // 层间板上沿
    rect(x, y + 208, S, 3, wall(228));
  };

  const drawHome = (x, y, k, floor) => {
    const flip = k % 2;                                   // 相邻单元镜像
    const big = x + (flip ? 128 : 0);
    const small = x + (flip ? 0 : 128);
    windowUnit(big + 15, y + 48, 98, 150, 2, 218);
    rect(big + 9, y + 168, 110, 42, wall(222));           // 阳台栏板
    rect(big + 9, y + 168, 110, 3, wall(244));
    rect(big + 9, y + 210, 110, 7, wall(148));
    windowUnit(small + 28, y + 70, 64, 112, 1, 218);
    if ((k + floor) % 3 !== 0) {                          // 空调室外机
      rect(small + 97, y + 204, 25, 20, wall(226));
      rect(small + 101, y + 208, 12, 12, wall(158));
      rect(small + 97, y + 224, 25, 4, wall(160));
    }
    rect(x, y + 253, S, 3, wall(180));                    // 楼板线
  };

  const drawPublic = (x, y, k) => {
    for (let i = 0; i < 3; i++) {
      const sx = x + Math.round(i * S / 3);
      const top = k === 3 ? 92 : 48;                      // 第 4 单元为矮窗
      windowUnit(sx + 17, y + top, 51, 204 - top, k === 1 ? 1 : 0, 158);
    }
    rect(x, y + 18, S, 9, wall(228));                     // 水平线脚
    rect(x, y + 27, S, 4, wall(166));
  };

  rect(0, 0, canvas.width, canvas.height, wall(204));
  for (let floor = 0; floor < NY; floor++) {
    for (let k = 0; k < NX; k++) {
      const x = k * S, y = floor * S;
      if (style === 'glass') drawGlass(x, y, k);
      else if (style === 'home') drawHome(x, y, k, floor);
      else drawPublic(x, y, k);
    }
  }

  const mask = new T.CanvasTexture(canvas);
  mask.name = 'facade-mask-' + style;
  mask.colorSpace = T.NoColorSpace;                       // 数据纹理，不做 sRGB 解码
  mask.wrapS = mask.wrapT = T.RepeatWrapping;
  mask.repeat.set(1, 1);                                  // 实际缩放在 shader 中完成
  mask.minFilter = T.LinearMipmapLinearFilter;
  mask.magFilter = T.LinearFilter;
  mask.generateMipmaps = true;
  mask.anisotropy = Math.min(2, renderer.capabilities.getMaxAnisotropy());

  // ---------- 2. 材质与 shader ----------
  const material = new T.MeshLambertMaterial({
    color: 0xffffff,
    vertexColors: true,
    side: T.DoubleSide
  });
  material.name = 'facade-' + style;

  const uniforms = {
    uFacadeMask: { value: mask },
    uFacadeCfg: { value: new T.Vector3(cfg.cols, cfg.f0, cfg.curtain) },
    uFacadeTint: { value: new T.Vector3(...cfg.tint) },
    uFacadeMeter: { value: METER }
  };

  const inject = (source, chunk, code) => {
    const anchor = `#include <${chunk}>`;
    if (!source.includes(anchor)) {
      throw new Error('Missing Three.js shader chunk '+chunk);
    }
    return source.replace(anchor, () => anchor + '\n' + code);
  };

  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, uniforms);

    shader.vertexShader = inject(shader.vertexShader, 'common', /* glsl */`
      varying vec2 vFacadeUv;
      varying vec3 vFacadePos;
      varying float vFacadePlain;
    `);
    shader.vertexShader = inject(shader.vertexShader, 'project_vertex', /* glsl */`
      vFacadeUv = uv;
      // 屋顶、檐口、无窗墙的三个顶点都为 1；普通墙角 UV 为整数，故恒为 0
      vFacadePlain = 1.0 - step(0.001, distance(uv, vec2(0.015, 0.03)));
      vec4 facadeWorld = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
        facadeWorld = instanceMatrix * facadeWorld;
      #endif
      vFacadePos = (modelMatrix * facadeWorld).xyz;
    `);

    shader.fragmentShader = inject(shader.fragmentShader, 'common', /* glsl */`
      uniform sampler2D uFacadeMask;
      uniform vec3 uFacadeCfg;
      uniform vec3 uFacadeTint;
      uniform float uFacadeMeter;
      varying vec2 vFacadeUv;
      varying vec3 vFacadePos;
      varying float vFacadePlain;

      float facadeHash(vec2 p) {
        vec3 q = fract(vec3(p.xyx) * 0.1031);
        q += dot(q, q.yzx + 33.33);
        return fract((q.x + q.y) * q.z);
      }
      float facadeNoise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(facadeHash(i), facadeHash(i + vec2(1.0, 0.0)), f.x),
          mix(facadeHash(i + vec2(0.0, 1.0)), facadeHash(i + vec2(1.0)), f.x),
          f.y
        );
      }
    `);

    // 此处已有 normal，且尚未计算光照：可同时修改漫反射与自发光项
    shader.fragmentShader = inject(shader.fragmentShader, 'normal_fragment_maps', /* glsl */`
      {
        float onWall = 1.0 - step(0.5, vFacadePlain);
        vec3 tx = texture2D(uFacadeMask, vFacadeUv * vec2(0.25, 0.5)).rgb;
        float glassMask = tx.r * onWall;
        vec3 pos = vFacadePos * uFacadeMeter;

        // 窗格接近像素尺寸时，随机差异淡出为均值，抑制闪烁
        vec2 grid = vFacadeUv * vec2(uFacadeCfg.x, 1.0);
        vec2 footprint = fwidth(grid);
        float keep = 1.0 - smoothstep(0.3, 0.9, max(footprint.x, footprint.y));
        vec2 id = floor(grid);

        // zone 在世界空间连续变化；三角波避免窗内出现硬跳变
        float zone = facadeNoise(pos.xz * 0.018 + pos.y * 0.007);
        float rnd = abs(fract(facadeHash(id) + zone * 2.0) * 2.0 - 1.0);
        float level = mix(1.0, 0.84 + 0.32 * facadeHash(vec2(id.y, 17.0)), keep);

        // 墙面：保留顶点色，只叠加轻微冷暖和构造明暗
        vec3 wallTint = mix(vec3(0.95, 0.985, 1.02), vec3(1.045, 1.01, 0.96), zone);
        vec3 wallColor = diffuseColor.rgb
          * mix(vec3(1.0), wallTint * (tx.g / 0.8), onWall);

        // 室内：深色底加部分浅色窗帘；0.29 为窗帘阈值函数的均值
        float curtain = mix(0.29, smoothstep(0.62, 0.80, rnd), keep) * uFacadeCfg.z;
        vec3 inside = mix(uFacadeTint, vec3(0.44, 0.42, 0.39), curtain);
        inside *= level * tx.b * mix(0.88, 1.12, zone);

        // 视角相关反射
        vec3 V = isOrthographic ? vec3(0.0, 0.0, 1.0) : normalize(vViewPosition);
        vec3 N = dot(normal, V) < 0.0 ? -normal : normal;
        float edge = 1.0 - clamp(dot(N, V), 0.0, 1.0);
        float edge2 = edge * edge;
        float fresnel = uFacadeCfg.y
          + (1.0 - uFacadeCfg.y) * 0.75 * edge2 * edge2 * edge;
        vec3 Rv = reflect(-V, N);
        vec3 Rw = inverseTransformDirection(Rv, viewMatrix);

        // 沙盘多为俯视，反射向量朝下；抬高地平线以保留可读的天空反射
        float h = Rw.y * 0.48 + 0.34
          + clamp(vFacadeUv.y, 0.0, 40.0) * 0.005
          + (rnd - 0.5) * 0.12 * keep;
        float skyline = 0.18 + 0.26 * facadeNoise(Rw.xz * 4.0 + pos.xz * 0.02);
        float city = 1.0 - smoothstep(-0.05, 0.09, h - skyline);
        vec3 sky = mix(vec3(0.54, 0.68, 0.79), vec3(0.30, 0.46, 0.62),
          smoothstep(0.15, 0.90, h));
        vec3 reflection = mix(sky, vec3(0.05, 0.102, 0.17), city * 0.9);
        float vertical = clamp(pos.y / 190.0,0.0,1.0);
        reflection *= mix(vec3(0.52,0.63,0.72), vec3(1.09,1.15,1.18),vertical);

        #if NUM_DIR_LIGHTS > 0
          float sun = pow(max(dot(Rv, directionalLights[0].direction), 0.0), 40.0);
          reflection += directionalLights[0].color * sun * 0.25;
        #endif
        reflection *= mix(vec3(1.0),diffuseColor.rgb,0.44) * level * mix(0.55, 1.0, tx.b);

        diffuseColor.rgb = mix(wallColor, inside * (1.0 - fresnel), glassMask);
        totalEmissiveRadiance += reflection * fresnel * glassMask;
      }
    `);
  };
  material.customProgramCacheKey = () => 'facade-r170-v1'; // 三种 style 共用程序
  material.addEventListener('dispose', () => mask.dispose());
  return material;
}
const walls={home:facade('home'),glass:facade('glass'),public:facade('public')};
const white=paint(0xfffdf3);
const colors=hex=>hex.map(h=>new T.Color(h));
const lime=colors([0xf2ede1,0xeae6dc,0xe6e2da,0xeadfce,0xf3efe6]);
const stone=colors([0xe6d6bd,0xd6c4ad,0xdbcdbb,0xd7d8d4,0xe8e2d5,0xcab6a6]);
const metal=colors([0xc4d3d9,0xc5cac9,0x96b4c6,0xc4c7c7,0xabbfc2,0xabc6d4]);
const tile=colors([0x697076,0x59646d,0x767e82,0x827973,0x666f74,0x7d7f7d]);
const concrete=colors([0xaca99f,0xa6a7a3,0xb7b5ac,0x9a9e9c,0xb6b2aa]);
const steel=colors([0x8b9aa3,0x87999d,0xa7abae,0x9b9fa0,0x8b9398]);
const brick=new T.Color(0xa07462);
const homes=new Set(['residential','apartments','house','detached','terrace']);
function appearance(b){
 const [x,z,h,lo,r,id,,,,use]=b;
 // A common neighborhood tone plus small variations for individual buildings.
 const cell=(Math.imul(Math.floor(x/185),137)^Math.imul(Math.floor(z/185),419))>>>0;
 let n=0;for(const ch of String(id))n=(Math.imul(n,31)+ch.charCodeAt(0))>>>0;
 n=Math.imul(n^(n>>>8),0x9e3779b1)>>>0;
 const pick=arr=>arr[(((n>>>10)%4?cell:n)>>>0)%arr.length];
 const factory=['industrial','warehouse','factory'].includes(use);
 const office=use==='office'||(use==='commercial'&&h>=26)||(!use&&(h>=112||(h>=52&&n%10<4)));
 const home=homes.has(use)||(!use&&!office);
 const style=office?'glass':home?'home':'public';
 const low=home&&h<=15;
 const shell=pick(office?metal:(low||home&&n%4===0)?lime:stone);
 const roofTone=office||factory?pick(steel):low?(cell%17===6?brick:pick(tile)):pick(concrete);
 return {style,shell,roofTone,low,gain:.91+(n%101)*.00145};
}
// A modest pitched silhouette on small rectangular houses only. Keep mapped peak height.
function houseRoof(r,h,lo,p,y){
 if(r.length!==1||r[0].length!==4||lo>0||h<4)return 0;
 let [a,b,c,d]=r[0];
 const len=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
 if(len(a,b)<len(b,c))[a,b,c,d]=[b,c,d,a];
 const w=len(a,b),s=len(b,c);
 if(s<3.5||s>20||w>72||w/s>6||Math.abs(len(c,d)-w)>.09*w||Math.abs(len(a,d)-s)>.09*s)return 0;
 if(Math.abs((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))>.12*w*s)return 0;
 const rise=Math.min(2.6,s*.24,h*.27);
 const base=v=>[v[0],y-rise,v[1]];
 const mid=(u,v)=>[(u[0]+v[0])/2,y,(u[1]+v[1])/2];
 const A=base(a),B=base(b),C=base(c),D=base(d),L=mid(a,d),R=mid(b,c);
 p.push(...A,...B,...R,...A,...R,...L, ...D,...L,...R,...D,...R,...C,...A,...L,...D,...B,...C,...R);
 return rise;
}
const ids=new Map(D.buildings.map((b,i)=>[b[5],i]));
const bins=new Map();
for(const [i,b] of D.buildings.entries()){
 const [x,z,h,lo,r,id,name,src,mark]=b;
 if(['arches','spire','pagoda9','gate','pagoda','stadium'].includes(mark)){landmark(b,i);continue}
 const finish=appearance(b);
 const k=finish.style+'/'+Math.floor(x/2000)+'/'+Math.floor(z/2000);
 if(!bins.has(k))bins.set(k,[]);
 bins.get(k).push([i,finish]);
}
function makeBlock(entries){
 const p=[],c=[],uv=[],ix=[];
 for(const [i,finish] of entries){
  const [cx,cz,h,lo,r]=D.buildings[i];
  const {style,shell,roofTone,low,gain}=finish;
  const start=p.length,peak=h;
  const rise=low?houseRoof(r,h,lo,p,peak):0;
  if(!rise)roof(r,peak,p);
  const top=peak-rise;
  for(let a=start;a<p.length;a+=3){
   // The last two triangles close the gable ends with the same finish as the walls.
   const color=rise&&a>=p.length-18?shell:roofTone;
   c.push(color.r*gain,color.g*gain,color.b*gain);
   uv.push(.015,.03);
  }
  const near=Math.hypot(cx-D.center[0],cz-D.center[1])<1900;
  const band=near&&top-lo>12&&!rise?Math.min(1.6,(top-lo)*.047):0;
  function side(x,z,X,Z,base,end,fill,scale,windows){
   p.push(x,base,z,x,end,z,X,base,Z,X,base,Z,x,end,z,X,end,Z);
   const length=Math.hypot(X-x,Z-z);
   const glass=style==='glass';
   if(windows&&length>2.1&&end-base>2.65){
    const width=Math.max(1,Math.round(length/(glass?6:7.1)));
    const floors=Math.max(1,Math.round((end-base)/(glass?4:3.2)));
    uv.push(0,0,0,floors,width,0,width,0,0,floors,width,floors);
   }else for(let t=0;t<6;t++)uv.push(.015,.03);
   for(let t=0;t<6;t++){
    const f=scale*((t===0||t===2||t===3)&&windows ? .76 : 1);
    c.push(fill.r*f,fill.g*f,fill.b*f);
   }
  }
  for(const ring of r){
   for(let j=0;j<ring.length;j++){
    const [x,z]=ring[j],[X,Z]=ring[(j+1)%ring.length];
    side(x,z,X,Z,lo,top-band,shell,gain,true);
    if(band){
     side(x,z,X,Z,top-band,top-band*.26,roofTone,gain*.8,false);
     side(x,z,X,Z,top-band*.26,top,shell,gain*1.08,false);
    }
   }
  }
  for(let a=start;a<p.length;a+=9)ix.push(i);
 }
 const g=buffered(p);g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 const m=mesh(blocks,g,walls[entries[0][1].style]);m.userData.original=m.material;m.userData.ids=new Uint32Array(ix);
}
const remainder={home:[],glass:[],public:[]};
for(const group of bins.values()){
 if(group.length>60)makeBlock(group);
 else remainder[group[0][1].style].push(...group);
}
for(const group of Object.values(remainder))if(group.length)makeBlock(group);
function landmark(b,i){
 const [x,z,h,lo,r,id,name,src,mark]=b;
 const ring=r[0],X=ring.map(q=>q[0]),Z=ring.map(q=>q[1]);
 const w=Math.max(4,Math.max(...X)-Math.min(...X)),d=Math.max(4,Math.max(...Z)-Math.min(...Z));
 const group=new T.Group();group.position.set(x,.5,z);models.add(group);
 const cube=(w,h,d,dx,y,dz,c)=>mesh(group,new T.BoxGeometry(w,h,d),paint(c),dx,y+h/2,dz);
 if(mark==='arches'||mark==='stadium'){
  const turf=mesh(group,new T.CylinderGeometry(.38,.38,2,50),paint(0x58a675),0,1,0);turf.scale.set(w,1,d);
  for(let j=0;j<3;j++){
   const band=mesh(group,new T.TorusGeometry(.405+j*.015,.043,8,70),paint([0x386375,0xa1c4c4,0xf9f3df][j]),0,(.21+j*.3)*h,0);
   band.rotation.x=Math.PI/2;band.scale.set(w,d,h*4);
  }
  const canopy=mesh(group,new T.RingGeometry(.326,.466,64),paint(0xd9e3e1),0,h*.94,0);
  canopy.rotation.x=-Math.PI/2;canopy.scale.set(w,d,1);
  for(let j=0;j<9;j++)cube(w*.048,.4,d*.42,(j-4)*w*.048,2,0,j%2?0x5f9e63:0x50945a);
  const midfield=mesh(group,new T.RingGeometry(w*.032,w*.035,32),paint(0xe0e9d5),0,2.65,0);
  midfield.rotation.x=-Math.PI/2;
  for(const k of [-1,1]){
   cube(w*.004,.2,d*.42,k*w*.22,2.45,0,0xd8ead8);
   cube(w*.44,.2,d*.004,0,2.45,k*d*.21,0xd8ead8);
  }
  cube(w*.44,.2,d*.004,0,2.45,0,0xd8ead8);
  if(mark==='arches')for(const sign of [-1,1]){
   const arc=Array.from({length:25},(_,n)=>{const t=Math.PI*n/24;
    return new T.Vector3(Math.cos(t)*w*.47,Math.sin(t)*w*.26+1,sign*(d*.16+Math.sin(t)*d*.25))});
   mesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(arc),42,w*.011,8,false),paint(0xe44835));
  }
 }else if(mark==='spire'){
  cube(w*.87,26,d*.9,0,0,0,0xcac4af);
  cube(w*.88,2,d*.91,0,25,0,0xf3eee2);
  for(const [y,dh,f,off] of [[26,128,.53,0],[154,126,.47,3],[280,74,.38,6],[354,36,.29,9]]){
   cube(w*f,dh,d*f,off,y,0,0x47667e);
   // Simple bands suggest the scale of the floors, not surveyed cladding.
   const bands=Math.floor(dh/5);
   for(let j=1;j<bands;j++)cube(w*f+.45,.82,d*f+.45,off,y+j*dh/bands,0,0x91aaba);
   for(const side of [-1,1])cube(1.8,dh,d*f+1.1,off+side*(w*f*.5-.75),y,0,0x8fa6ae);
   cube(w*f+1,3,d*f+1,off,y+dh-3,0,0xc4d4ce);
  }
  mesh(group,new T.CylinderGeometry(.48,2.4,h-390,8),paint(0xe3dfcc),9,(h+390)/2,0);
 }else if(mark.startsWith('pagoda')){
  const levels=mark==='pagoda9'?9:5;
  for(let j=0;j<levels;j++){
   const R=Math.min(w,d)*.45*(1-.52*j/levels),unit=h*.92/levels;
   mesh(group,new T.CylinderGeometry(R*.65,R*.68,unit,8),paint(0xb75135),0,unit*(j+.5),0);
   mesh(group,new T.CylinderGeometry(R*.5,R,unit*.44,8),paint(0x394c50),0,unit*(j+.88),0);
  }
  mesh(group,new T.ConeGeometry(1,h*.09,8),paint(0xb58a48),0,h*.955,0);
 }else{
  if(d>w)group.rotation.y=Math.PI/2;
  const a=Math.max(w,d),l=Math.min(w,d);
  for(const sign of [-1,1])cube(a*.37,h*.57,l,sign*a*.315,0,0,0x786f62);
  cube(a,h*.18,l,0,h*.57,0,0x92836f);cube(a*.64,h*.21,l*.72,0,h*.75,0,0xa64e39);
  cube(a*.74,h*.07,l*.84,0,h*.93,0,0x334644);
 }
 group.traverse(m=>{if(m.isMesh){m.userData.id=i;m.userData.original=m.material}});
}
const labels=local?[tr('片区','Area'),tr('楼群','Skyline'),tr('近景','Close'),tr('步行','Walk')]:
 [tr('全域','Region'),tr('城区','City'),tr('街区','Blocks'),tr('步行','Walk')];
const ray=new T.Raycaster();
let active=0,yaw=0,pitch=.08,metres=0,start=null,selected=-1;
const route=D.route,c=D.center;
const path=new T.CurvePath(),track=new T.Group();scene.add(track);
if(route){
 const p=route.points;
 const lane=[];
 for(let i=1;i<p.length;i++){
  path.add(new T.LineCurve3(vec(p[i-1]),vec(p[i])));
  strip(lane,p[i-1],p[i],.65,.52);
 }
 batch(track,lane,0xd49c56);
 // Stylised street trees. Positions are illustrative, never surveyed.
 const count=Math.floor(route.length/14),tree=new T.InstancedMesh(new T.DodecahedronGeometry(2.15,0),paint(0x57865d),count*2);
 const trunks=new T.InstancedMesh(new T.CylinderGeometry(.19,.23,4,6),paint(0x93684d),count*2);
 for(let j=0;j<count;j++){
  const t=(j+.5)/count,q=path.getPoint(t),dir=path.getPoint(Math.min(1,t+.002)).sub(q).normalize();
  for(const sign of [-1,1]){
   const offset=sign*5.8,X=q.x+dir.z*offset,Z=q.z-dir.x*offset,ix=j*2+(sign===1?1:0);
   const matrix=new T.Matrix4().makeScale(1,1.1+(j%3)*.16,1);
   tree.setMatrixAt(ix,matrix.setPosition(X,5.2,Z));trunks.setMatrixAt(ix,matrix.identity().setPosition(X,2,Z));
  }
 }
 track.add(tree,trunks);
 $('dist').max=route.length;
}
// Cache one small directional shadow map for the active neighborhood.
const size=Math.min(renderer.capabilities.maxTextureSize,innerWidth<680?1024:2048);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
light.castShadow=true;
light.shadow.mapSize.set(size,size);
light.shadow.normalBias=.015;light.shadow.bias=-.00056;
light.shadow.autoUpdate=false;light.shadow.needsUpdate=true;
const groundShade=mesh(scene,new T.PlaneGeometry(1,1),new T.ShadowMaterial({
 color:0x253143,opacity:.34,depthWrite:false
}));
groundShade.rotation.x=-Math.PI/2;groundShade.receiveShadow=true;
for(const group of [blocks,models,track])group.traverse(m=>{
 if(m.isMesh&&m.material.isMeshLambertMaterial){
  m.castShadow=true;m.receiveShadow=true;
 }
});
let lastSun='';
function updateSun(d){
 const close=d<3400;
 groundShade.visible=close;
 const center=active===3?cam.position:ctrl.target;
 const radius=active===3?540:d<550?770:d<1650?1550:2700;
 const x=Math.round(center.x/200)*200,z=Math.round(center.z/200)*200;
 const key=close?[x,z,radius,track.visible].join(','):'off';
 if(key===lastSun)return;
 lastSun=key;
 // Move the cached frustum away from the map in regional views.
 light.target.position.set(close?x:right+8000,0,close?z:bottom+8000);
 light.position.copy(light.target.position).add(sunVector);
 const shadowCam=light.shadow.camera;
 Object.assign(shadowCam,{left:-radius,right:radius,top:radius,bottom:-radius,near:10,far:6800});
 shadowCam.updateProjectionMatrix();
 light.shadow.needsUpdate=true;
 groundShade.position.set(x,.03,z);groundShade.scale.setScalar(3.2*radius);
}
let regionalView=null;
function draw(){
 const d=active===3?100:cam.position.distanceTo(ctrl.target);
 overview.visible=local?active===0||d>span*1.7:d>Math.min(span*.57,32000);

 const regional=overview.visible&&!local;
 if(regional!==regionalView){
  for(const [m,base,alt] of atlas)m.color.set(regional?alt:base);
  regionalView=regional;
 }
 track.visible=active===2||active===3;updateSun(d);
 scene.background=new T.Color(overview.visible?0x102937:0xc6d9e5);
 scene.fog=overview.visible?null:new T.FogExp2(0xc6d9e5,.51/Math.max(active===3?1500:2800,d*1.68));
 cam.near=active===3?.13:Math.max(1,d/430);
 cam.far=active===3?8500:Math.max(18000,d*5);
 cam.updateProjectionMatrix();renderer.render(scene,cam);
}
ctrl.addEventListener('change',draw);
ctrl.maxDistance=Math.max(span*6,4000);
function card(cap,name,desc){
 $('cap').textContent=cap;$('name').textContent=name;$('desc').textContent=desc;
 $('hint').textContent=active===3?tr('拖动转头 · ↑ ↓ 行走 · 仅供模拟','Drag to look · ↑ ↓ to walk · simulation only'):
 tr('拖动旋转 · 滚轮缩放 · 点楼看高度','Drag to rotate · Zoom · Tap a building');
}
const shortName=b=>b[6].replace('南京奥林匹克体育中心体育场','南京奥体中心');
function building(i){
 const b=D.buildings[i];
 const text={p:tr('公开高度','Published height'),h:tr('地图标注','Map tag'),l:tr('楼层推算','From floors'),e:tr('类型估算','Estimated by type')}[b[7]];
 card(b[8]?tr('地标 · 简化外形','Landmark · Simplified'):tr('建筑 · 地图轮廓','Building · Mapped'),shortName(b)||tr('建筑体块','Building'),
     text+' · '+b[2]+' m　/　OSM '+b[5]+(b[8]?tr('。造型与颜色为示意。',' · Form and colors are illustrative.'):''));
}
function walk(n,align){
 metres=Math.max(0,Math.min(route.length,n));
 const t=metres/route.length;
 const pos=path.getPoint(t),dir=path.getPoint(Math.min(1,t+.022)).sub(path.getPoint(Math.max(0,t-.003)));
 if(align)yaw=0;
 cam.position.set(pos.x,2.18,pos.z);
 cam.rotation.order='YXZ';cam.rotation.set(pitch,Math.atan2(-dir.x,-dir.z)+yaw,0);
 $('meter').textContent=metres+' m';$('dist').value=metres;draw();
}
function view(mode,i=-1){
 if(mode===3&&!route)return;
 active=mode;selected=i;ctrl.enabled=mode!==3;
 document.body.classList.toggle('walk',mode===3);
 for(const el of $('nav').children)el.classList.toggle('active',+el.dataset.mode===mode&&i<0);
 for(const el of $('marks').children)el.classList.toggle('active',+el.dataset.id===i);
 $('steps').hidden=mode!==3;
 if(innerWidth<850||mode===3)$('list').open=false;
 else if(mode===0)$('list').open=true;
 const s=D.stats;
 $('scale').textContent=tr('示意配色 · 平地 · 含估高','Illustrative colors · Flat terrain · Estimated heights');
 if(mode===3){
  cam.fov=74;pitch=.105;
  card(tr('地面视角','Ground level'),route.name||tr('模拟步行路线','Sample walk'),
    tr('沿地图路段行走约 ','Follow the mapped line for ')+route.length+tr(' 米。树木为示意，非导航。',' m. Illustrative trees. Not for navigation.'));
  walk(0,true);return;
 }
 cam.fov=42;
 let target=vec(c),off;
 if(i>=0){
  const b=D.buildings[i],r=b[4][0],xs=r.map(a=>a[0]),zs=r.map(a=>a[1]);
  const d=Math.max(150,b[2]*1.89,(Math.max(...xs)-Math.min(...xs))*2.05,(Math.max(...zs)-Math.min(...zs))*2.05)*(innerWidth<640?1.48:1);
  target=vec(b,b[2]*.41);
  off=new T.Vector3(.57,b[2]>120?.46:.72,.79).multiplyScalar(d);
  building(i);
 }else if(mode===0){
  target=new T.Vector3((left+right)/2,0,(top+bottom)/2);
  const ratio=Math.min(1.55,cam.aspect),k=Math.max((right-left)/ratio,(bottom-top)*.86)*1.76;
  target.z+=Math.min(k*.049,(bottom-top)*.10);
  off=new T.Vector3(.17,.86,.49).multiplyScalar(k);
  if(!local&&D.source!=='window'){
   // Fit the real boundary in the available viewport, including long north-south cities.
   const wide=cam.aspect>1.22;
   const turn=wide&&bottom-top>(right-left)*1.25?1.16:.19;
   const forward=new T.Vector3(Math.sin(turn),wide?1.16:2.4,Math.cos(turn)).normalize();
   const across=new T.Vector3(forward.z,0,-forward.x).normalize();
   const up=new T.Vector3().crossVectors(forward,across);
   const tan=Math.tan(cam.fov*Math.PI/360);
   let range=1;
   for(const rings of D.boundary)for(const point of rings[0]){
    const v=vec(point).sub(target);
    range=Math.max(range,v.dot(forward)+Math.max(Math.abs(v.dot(across))/(cam.aspect*.84),
     Math.abs(v.dot(up))/.78)/tan);
   }
   off=forward.multiplyScalar(range);
  }
  if(local){
   card(tr('01　/　片区预览','01　/　District'),D.label,
     tr('边长约 ','Approx. ')+Math.round(span)+tr(' 米 · 仅含选定片区。楼高与材质含估算。',' m across. Heights and finishes include estimates.'));
  }else{
  const bounded=D.source!=='window';
  card(bounded?tr('01　/　市域概览','01　/　Regional overview'):tr('01　/　局部预览','01　/　Local preview'),
     bounded?(D.label||D.title):tr('仅中心约 14 公里见方','14 km central window only'),
     tr('显示 ','Showing ')+s.drawnBuildings.toLocaleString()+tr(' 条建筑与构件。亮点表示建筑分布，青色表示水系。',' building parts. Dots mark buildings, cyan shows water.'));
  }
 }else if(mode===1){
  off=new T.Vector3(-2800,7000,8400).multiplyScalar(Math.min(1,Math.max(.2,span/22000))*(innerWidth<640?1.33:1));
  if(local){target=vec([0,0],28);off=new T.Vector3(-.28,.46,.53).multiplyScalar(span*(innerWidth<640?1.5:1))}
  card(local?tr('02　/　楼群','02　/　Skyline'):tr('02　/　城区','02　/　City'),tr('道路与楼群','Streets and skyline'),
       tr('浅蓝为水系，绿色为植被。选一个地标，查看简化外形。','Blue shows water, green shows parks. Select a landmark.'));
 }else{
  off=local?new T.Vector3(-.22,.185,.315).multiplyScalar(span*(innerWidth<640?1.35:1)):new T.Vector3(-565,496,900);
  if(local)target.y=Math.min(85,Math.max(15,D.buildings.reduce((m,b)=>Math.max(m,b[2]),0)*.235));
  card(local?tr('03　/　近景','03　/　Close'):tr('03　/　街区','03　/　Blocks'),local?D.label:route?.name||tr('建筑密集区','Central blocks'),route?
  tr('橙线是模拟步行路线。点击步行进入地面视角。','The orange line marks a sample walk. Select Walk to start.'):
  tr('未找到适合演示的通行路段。','No suitable route found.'));
 }
 ctrl.target.copy(target);cam.position.copy(target).add(off);ctrl.update();draw();
}
for(let i=0;i<labels.length;i++){
 const btn=document.createElement('button');btn.id=['all','core','area','walk'][i];btn.textContent=labels[i];btn.dataset.mode=i;
 if(i===3&&!route)btn.disabled=true;
 btn.onclick=()=>view(i);$('nav').append(btn);
}
$('dest').textContent=tr('地标','Landmarks')+'　'+D.marks.length;
if(!D.marks.length)$('list').hidden=true;
for(const [n,ref] of D.marks.entries()){
 const i=ids.get(ref),b=D.buildings[i];
 const el=document.createElement('button');el.dataset.id=i;el.title=b[6];
 const num=document.createElement('b'),text=document.createElement('span');
 num.textContent=String(n+1).padStart(2,'0');text.textContent=shortName(b);
 el.append(num,text);el.onclick=()=>view(2,i);$('marks').append(el);
}
function toggle(x){
 $('white').setAttribute('aria-pressed',String(x));
 $('color').setAttribute('aria-pressed',String(!x));
 light.intensity=x?2.08:2.52;sky.intensity=x?1.83:1.43;
 blocks.children.forEach(m=>m.material=x?white:m.userData.original);
 models.traverse(m=>{if(m.isMesh)m.material=x?white:m.userData.original});draw();
}
$('color').textContent=tr('彩色','Color');$('color').onclick=()=>toggle(false);
$('white').textContent=tr('白模','White');$('white').onclick=()=>toggle(true);
$('reset').textContent=tr('复位','Reset');$('reset').onclick=()=>{toggle(false);view(0)};
$('dist').oninput=e=>walk(+e.target.value);
$('next').onclick=()=>walk(metres+20);$('back').onclick=()=>walk(metres-20);
window.addEventListener('keydown',e=>{
 if(e.key==='Escape')view(0);
 if(active===3&&['ArrowUp','ArrowDown','w','s'].includes(e.key)){
  e.preventDefault();walk(metres+(['w','ArrowUp'].includes(e.key)?6:-6));
 }
});
cv.addEventListener('pointerdown',e=>{start=[e.clientX,e.clientY,yaw,pitch];if(active===3)cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{
 if(start&&active===3){
  yaw=start[2]-(e.clientX-start[0])*.004;pitch=T.MathUtils.clamp(start[3]+(e.clientY-start[1])*.004,-1.2,1.3);walk(metres);
 }
});
cv.addEventListener('pointerup',e=>{
 if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<5){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-2*e.clientY/innerHeight},cam);
  const hit=ray.intersectObjects([blocks,models],true)[0];
  if(hit)building(hit.object.userData.id??hit.object.userData.ids[hit.faceIndex]);
 }
 start=null;
});
cv.addEventListener('pointercancel',()=>start=null);
window.addEventListener('resize',()=>{
 cam.aspect=innerWidth/innerHeight;renderer.setSize(innerWidth,innerHeight);
 if(active===0)view(0);else draw();
});
cv.addEventListener('webglcontextlost',fail);
view(location.hash==='#blocks'?2:location.hash==='#skyline'?1:0);
$('status').hidden=true;
document.body.dataset.ready='true';
