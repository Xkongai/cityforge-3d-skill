// CityForge 3D 2.0 community extensions. All site-specific layers use the scene's metric frame.
function makeLandSurface(tile){
 if(!tile)return null;
 const [x0,z0,dx,dz,n,m]=tile.grid;
 const src=atob(tile.cells);
 if(!Number.isInteger(n)||!Number.isInteger(m)||n<1||m<1||n*m>4194304||src.length!==n*m)throw Error('Invalid land grid');
 const a=new Uint8Array(n*m*2);
 for(let j=0;j<src.length;j++){let t=src.charCodeAt(j);a[j*2]=(t>>4)*17;a[j*2+1]=(t&15)*17}
 const land=new T.DataTexture(a,n,m,T.RGFormat);
 land.magFilter=T.LinearFilter;land.minFilter=T.LinearMipmapLinearFilter;land.generateMipmaps=true;land.needsUpdate=true;
 const on={value:1},bbox=new T.Vector4(x0,z0,1/(dx*n),1/(dz*m));
 function bind(m,weight){
  const old=m.onBeforeCompile,oldKey=m.customProgramCacheKey();
  m.customProgramCacheKey=()=>oldKey+'-nj-'+weight;
  m.onBeforeCompile=function(s,r){
   old.call(this,s,r);
   Object.assign(s.uniforms,{njSurface:{value:land},njBox:{value:bbox},njStrength:on});
   s.vertexShader='varying vec2 njLocal;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n njLocal=position.xz;');
   s.fragmentShader='uniform sampler2D njSurface;uniform vec4 njBox;uniform float njStrength;varying vec2 njLocal;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>`)
    .replace('#include <opaque_fragment>',`
      vec2 gridUV=(njLocal-njBox.xy)*njBox.zw;
      vec2 fac=min(gridUV,vec2(1.)-gridUV);
      float extent=smoothstep(0.,${local?'0.014':'0.09'},min(fac.x,fac.y));
      vec2 cell=texture2D(njSurface,gridUV).rg;
      vec2 low=texture2D(njSurface,gridUV,2.25).rg;
      float vegetation=smoothstep(.30,.92,cell.x*.76+low.x*.24);
      vec3 surfaceStone=mix(vec3(.112,.133,.153),vec3(.545,.505,.442),cell.g);
      vec3 surfaceGreen=mix(vec3(.021,.072,.052),vec3(.276,.391,.149),cell.g);
      vec3 ground=mix(surfaceStone,surfaceGreen,vegetation);
      float grain=fract(52.982*fract(dot(floor(njLocal*.58),vec2(.06711,.005837))));
      float areas=cell.g-low.g;
      ground*=max(.60,1.+.40*areas+.19*(grain-.5)*(1.-smoothstep(.5,3.,length(fwidth(njLocal)))));
      outgoingLight=mix(outgoingLight,ground*(.84+.32*clamp(dot(outgoingLight,vec3(.33)),0.,1.)),extent*njStrength*${weight.toFixed(2)});
      #include <opaque_fragment>`);
  };
 }
 return {bind,on,at(x,z){let i=Math.floor((x-x0)/dx),j=Math.floor((z-z0)/dz);return i<0||j<0||i>=n||j>=m?0:a[(i+j*n)*2]/255}}
}
const landNJ=makeLandSurface(D.nj);
// Soft ground occlusion for distant blocks beyond the detailed shadow frustum.
function ambientBase(){
 if(!landNJ||D.quality==='light')return;
 const p=[],fade=[];
 for(const [x,z,h,lo,poly,id] of D.buildings){
  if(lo>1||h<3||Math.hypot(x-D.center[0],z-D.center[1])>14000)continue;
  const r=poly[0],f=Math.min(8,Math.sqrt(h)*.94),y=groundAt(x,z)+.32;
  function node(a,m){
   let dx=a[0]-x,dz=a[1]-z,d=Math.max(1,Math.hypot(dx,dz));
   p.push(a[0]+dx*m*f/d,y,a[1]+dz*m*f/d);fade.push(m);
  }
  for(let j=0;j<r.length;j++){const a=r[j],b=r[(j+1)%r.length];node(a,0);node(b,0);node(a,1);node(b,0);node(a,1);node(b,1)}
 }
 let g=buffered(p);g.setAttribute('fade',new T.Float32BufferAttribute(fade,1));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,vertexShader:`
 attribute float fade;varying float amt;
 void main(){amt=1.-fade;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float amt;void main(){gl_FragColor=vec4(.019,.041,.072,amt*amt*.38);}`});
 const m=mesh(scene,g,mat);m.renderOrder=-2;return m;
}


// One top-down height field, shared across all curtain walls. Only public, currently
// visible footprints are rasterised. A short march suggests the nearest skyline,
// without rendering the entire city into a cubemap or sampling external imagery.
function makeNeighbourField(){
 if(!D.nj || D.quality==='light')return null;
 const city=!local,edge=city?17152:Math.max(1200,span+32),side=city?2048:1024;
 const x0=(city?-1550:(left+right)/2)-edge/2,z0=(city?1600:(top+bottom)/2)-edge/2;
 const img=document.createElement('canvas');img.width=img.height=side;
 const ctx=img.getContext('2d',{alpha:false});
 const floors=Array.from({length:256},()=>[]);
 for(const b of D.buildings){
  const [x,z,h]=b;
  if(h<5||x<x0-125||x>x0+edge+125||z<z0-125||z>z0+edge+125)continue;
  floors[Math.max(0,Math.min(255,Math.round((h+groundAt(x,z))*.5)))].push(b[4]);
 }
 const k=side/edge;ctx.setTransform(k,0,0,k,-x0*k,-z0*k);
 floors.forEach((group,i)=>{
  if(!group.length)return;
  ctx.fillStyle='rgb('+i+',0,0)';
  for(const rings of group){
   ctx.beginPath();
   for(const r of rings){
    ctx.moveTo(r[0][0],r[0][1]);
    for(let j=1;j<r.length;++j)ctx.lineTo(r[j][0],r[j][1]);
    ctx.closePath()
   }
   ctx.fill('evenodd')
  }
 });
 const tex=new T.CanvasTexture(img);tex.colorSpace=T.NoColorSpace;
 tex.flipY=false;tex.generateMipmaps=false;tex.minFilter=tex.magFilter=T.LinearFilter;
 return {tex,rect:new T.Vector4(x0,z0,1/edge,1/edge)};
}

const sunsetGlass={value:0};

