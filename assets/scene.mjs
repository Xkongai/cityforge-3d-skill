// Modified for CityForge 3D 2.0.1. See NOTICE and SCOPE.md.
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
renderer.setPixelRatio(Math.min(D.quality==="light"?1:1.6,devicePixelRatio));renderer.setSize(innerWidth,innerHeight);
const cv=renderer.domElement;$('scene').append(cv);
const ctrl=new OrbitControls(cam,cv);
ctrl.minDistance=D.source==='district'?24:45;ctrl.maxPolarAngle=1.48;ctrl.enableDamping=false;ctrl.screenSpacePanning=false;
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
const mottle=(m,amount)=>{m.onBeforeCompile=q=>{
 q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vLeaf;').replace('#include <begin_vertex>','#include <begin_vertex>\nvLeaf=position;');
 q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 vLeaf;
  float leafHash(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
  float leafNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(leafHash(i),leafHash(i+vec2(1,0)),f.x),mix(leafHash(i+vec2(0,1)),leafHash(i+vec2(1)),f.x),f.y);}`)
 .replace('#include <color_fragment>',`#include <color_fragment>
  float leafWidth=max(fwidth(vLeaf.x),fwidth(vLeaf.z));
  float leaf=leafNoise(vLeaf.xz*.011)*.45+mix(.5,leafNoise(vLeaf.xz*.058),1.-smoothstep(5.,17.,leafWidth))*.55;
  diffuseColor.rgb*=1.+(leaf-.5)*${amount.toFixed(2)};`);
};return m};
// Some mapped green areas are really dense scenic quarters. Draw those as paving and keep trees sparse.
const within=([x,z],r)=>{let hit=false;for(let i=0,j=r.length-1;i<r.length;j=i++)if((r[i][1]>z)!==(r[j][1]>z)&&x<(r[j][0]-r[i][0])*(z-r[i][1])/(r[j][1]-r[i][1])+r[i][0])hit=!hit;return hit};
const ringSize=r=>{let s=0;for(let i=0,j=r.length-1;i<r.length;j=i++)s+=r[j][0]*r[i][1]-r[i][0]*r[j][1];return Math.abs(s)/2};
const builtUp=new Map();
for(const area of D.areas){
 const [k,size,r]=area;if(k!=='g'||size<8000)continue;
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,covered=0;
 for(const [x,z] of r[0]){x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z)}
 for(const b of D.buildings)if(!b[3]&&b[0]>x0&&b[0]<x1&&b[1]>z0&&b[1]<z1&&within(b,r[0]))covered+=ringSize(b[4][0]);
 if(covered>size*.25)builtUp.set(area,[x0,x1,z0,z1]);
}
// Built-up tint from mapped footprint density. It only separates streets from open land and is not a land survey.
const density=(left,right,top,bottom,cell)=>{
 const pad=cell*5,x0=left-pad,z0=top-pad;
 const nx=Math.min(2048,Math.ceil((right-left+pad*2)/cell)),nz=Math.min(2048,Math.ceil((bottom-top+pad*2)/cell));
 let a=new Float32Array(nx*nz);
 for(const b of D.buildings){
  if(b[3]>0)continue;
  const r=b[4][0];let s=0;
  for(let i=0,j=r.length-1;i<r.length;j=i++)s+=r[j][0]*r[i][1]-r[i][0]*r[j][1];
  const ix=Math.floor((b[0]-x0)/cell),iz=Math.floor((b[1]-z0)/cell);
  if(ix>=0&&iz>=0&&ix<nx&&iz<nz)a[iz*nx+ix]+=Math.min(cell*cell,Math.abs(s)/2+cell*3);
 }
 const blur=(src,step,count,other,R)=>{
  const out=new Float32Array(src.length);
  for(let o=0;o<other;o++){
   const base=step===1?o*count:o;let sum=0;
   for(let i=-R;i<count;i++){
    if(i+R<count)sum+=src[base+(i+R)*step];
    if(i-R-1>=0)sum-=src[base+(i-R-1)*step];
    if(i>=0)out[base+i*step]=sum/(2*R+1);
   }
  }
  return out;
 };
 // Streets with no mapped houses are unfinished map, not meadow. Count them as town.
 if(D.gaps)for(const [type,,line] of D.roads){
  if(type===7)continue;
  for(let i=1;i<line.length;i++){
   const [x,z]=line[i-1],[X,Z]=line[i],n=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/12));
   for(let j=0;j<n;j++){
    const ix=Math.floor((x+(X-x)*j/n-x0)/cell),iz=Math.floor((z+(Z-z)*j/n-z0)/cell);
    if(ix>=0&&iz>=0&&ix<nx&&iz<nz)a[iz*nx+ix]+=cell*cell*.24;
   }
  }
 }
 for(let k=0;k<2;k++)a=blur(blur(a,1,nx,nz,2),nx,nz,nx,2);
 const px=new Uint8Array(nx*nz);
 for(let i=0;i<a.length;i++)px[i]=255*Math.min(1,Math.pow(a[i]/(cell*cell*.17),.72));
 const tex=new T.DataTexture(px,nx,nz,T.RedFormat);
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true;
 const at=(x,z)=>{const ix=Math.floor((x-x0)/cell),iz=Math.floor((z-z0)/cell);return ix<0||iz<0||ix>=nx||iz>=nz?0:px[iz*nx+ix]/255};
 return {tex,at,box:new T.Vector4(x0,z0,1/(nx*cell),1/(nz*cell)),on:{value:1}};
};
const urban=density(left,right,top,bottom,local?24:110);
// @CITYFORGE-2-LAND@
function tintGround(m){
 m.onBeforeCompile=q=>{
  Object.assign(q.uniforms,{uTown:{value:urban.tex},uTownBox:{value:urban.box},uTownOn:urban.on});
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vTown;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvTown=position.xz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
   varying vec2 vTown;uniform sampler2D uTown;uniform vec4 uTownBox;uniform float uTownOn;
   float townHash(vec2 p){p=fract(p*vec2(.1031,.11369));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
   float townNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(townHash(i),townHash(i+vec2(1,0)),f.x),mix(townHash(i+vec2(0,1)),townHash(i+vec2(1)),f.x),f.y);}`)
   .replace('#include <color_fragment>',`#include <color_fragment>
   float town=texture2D(uTown,(vTown-uTownBox.xy)*uTownBox.zw).r;
   float field=townNoise(vTown*.0021)*.6+townNoise(vTown*.0087)*.4;
   diffuseColor.rgb*=mix(vec3(1),mix(vec3(.79,.87,.78)+field*.29,vec3(1.22,.98,1.53)*(.87+field*.21+.045*townNoise(vTown*.076)),smoothstep(.04,.62,town)),uTownOn);`);
 };
}

// Overlay relief terrain (snippet inserted into scene.mjs before D.boundary loop).
const reliefGroup=new T.Group();
reliefGroup.name='reliefGroup';
scene.add(reliefGroup);

const {groundAt,installTerrain}=(()=>{
 const dem=D.dem&&typeof D.dem==='object'?D.dem:null;
 const nx=dem?(dem.nx|0):0,nz=dem?(dem.nz|0):0;
 const xs=dem&&Array.isArray(dem.xs)&&dem.xs.length===nx?dem.xs:null;
 const zs=dem&&Array.isArray(dem.zs)&&dem.zs.length===nz?dem.zs:null;
 const rawH=dem&&Array.isArray(dem.h)&&dem.h.length===nx*nz?dem.h:null;
 const scale=dem&&Number.isFinite(dem.scale)&&dem.scale>0?dem.scale:1;
 const hasGrid=!!(nx>=2&&nz>=2&&xs&&zs&&rawH);

 let H=null,maxH=0,polys=null,inMask=null;

 function buildPolys(){
  const out=[];
  for(const poly of (D.boundary||[])){
   if(!poly||!poly.length)continue;
   let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
   const rings=[];
   for(const ring of poly){
    if(!ring||ring.length<3)continue;
    rings.push(ring);
    for(const p of ring){
     if(p[0]<minX)minX=p[0];if(p[0]>maxX)maxX=p[0];
     if(p[1]<minZ)minZ=p[1];if(p[1]>maxZ)maxZ=p[1];
    }
   }
   if(rings.length)out.push({minX,minZ,maxX,maxZ,rings});
  }
  return out;
 }

 function pointInRing(x,z,ring){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const xi=ring[i][0],zi=ring[i][1],xj=ring[j][0],zj=ring[j][1];
   if((zi>z)!==(zj>z)&&x<((xj-xi)*(z-zi))/(zj-zi)+xi)inside=!inside;
  }
  return inside;
 }

 function inBoundary(x,z){
  if(!polys||!polys.length)return true;
  for(let i=0;i<polys.length;i++){
   const p=polys[i];
   if(x<p.minX||x>p.maxX||z<p.minZ||z>p.maxZ)continue;
   let hit=false;
   for(let r=0;r<p.rings.length;r++)if(pointInRing(x,z,p.rings[r]))hit=!hit;
   if(hit)return true;
  }
  return false;
 }

 function lowerBound(arr,val){
  let lo=0,hi=arr.length;
  while(lo<hi){
   const mid=(lo+hi)>>1;
   if(arr[mid]<val)lo=mid+1;else hi=mid;
  }
  return lo;
 }

 function upperBound(arr,val){
  let lo=0,hi=arr.length;
  while(lo<hi){
   const mid=(lo+hi)>>1;
   if(arr[mid]<=val)lo=mid+1;else hi=mid;
  }
  return lo;
 }

 function rasterizeBoundary(){
  const mask=new Uint8Array(nx*nz);
  if(!polys.length){mask.fill(1);return mask;}
  for(let p=0;p<polys.length;p++){
   const poly=polys[p];
   const iz0=lowerBound(zs,poly.minZ),iz1=upperBound(zs,poly.maxZ);
   const ix0=lowerBound(xs,poly.minX),ix1=upperBound(xs,poly.maxX);
   if(iz0>=iz1||ix0>=ix1)continue;
   const rows=Array.from({length:iz1-iz0},()=>[]);
   for(let r=0;r<poly.rings.length;r++){
    const ring=poly.rings[r],m=ring.length;
    let x1=ring[m-1][0],z1=ring[m-1][1];
    for(let k=0;k<m;k++){
     const x2=ring[k][0],z2=ring[k][1];
     if(z1!==z2){
      const za=z1<z2?z1:z2,zb=z1<z2?z2:z1;
      const r0=Math.max(iz0,lowerBound(zs,za));
      const r1=Math.min(iz1,lowerBound(zs,zb));
      const slope=(x2-x1)/(z2-z1);
      for(let iz=r0;iz<r1;iz++)rows[iz-iz0].push(x1+(zs[iz]-z1)*slope);
     }
     x1=x2;z1=z2;
    }
   }
   for(let off=0;off<rows.length;off++){
    const hits=rows[off];
    if(!hits.length)continue;
    hits.sort((a,b)=>a-b);
    const rowBase=(iz0+off)*nx;
    let hi=0,inside=false;
    for(let ix=ix0;ix<ix1;ix++){
     const xv=xs[ix];
     while(hi<hits.length&&hits[hi]<=xv){inside=!inside;hi++;}
     if(inside)mask[rowBase+ix]=1;
    }
   }
  }
  return mask;
 }

 if(hasGrid){
  H=new Float32Array(nx*nz);
  polys=buildPolys();
  inMask=rasterizeBoundary();
  for(let i=0;i<H.length;i++){
   const v=Number.isFinite(rawH[i])&&rawH[i]>0?rawH[i]/scale:0;
   H[i]=v;
   if(inMask[i]&&v>maxH)maxH=v;
  }
 }

 function findCell(arr,val){
  const last=arr.length-1;
  if(val<arr[0]||val>arr[last])return -1;
  let lo=0,hi=last-1;
  while(lo<hi){
   const mid=(lo+hi+1)>>1;
   if(arr[mid]<=val)lo=mid;else hi=mid-1;
  }
  return lo;
 }

 function groundAt(x,z){
  if(!hasGrid||maxH<=0||!Number.isFinite(x)||!Number.isFinite(z))return 0;
  const ix=findCell(xs,x),iz=findCell(zs,z);
  if(ix<0||iz<0)return 0;
  const row0=iz*nx+ix,row1=row0+nx;
  const h00=H[row0],h10=H[row0+1],h01=H[row1],h11=H[row1+1];
  if(h00===0&&h10===0&&h01===0&&h11===0)return 0;
  const insideSum=inMask[row0]+inMask[row0+1]+inMask[row1]+inMask[row1+1];
  if(insideSum===0)return 0;
  if(insideSum<4&&!inBoundary(x,z))return 0;
  const dx=xs[ix+1]-xs[ix],dz=zs[iz+1]-zs[iz];
  const u=dx>0?(x-xs[ix])/dx:0,v=dz>0?(z-zs[iz])/dz:0;
  if(u+v<=1)return h00*(1-u-v)+h10*u+h01*v;
  return h11*(u+v-1)+h01*(1-u)+h10*(1-v);
 }

 function clearGroup(){
  while(reliefGroup.children.length){
   const obj=reliefGroup.children.pop();
   if(obj.geometry)obj.geometry.dispose();
   if(obj.material)obj.material.dispose();
  }
 }

 function installTerrain(){
  clearGroup();
  if(!hasGrid||maxH<=0.4)return reliefGroup;

  // Smooth surface normals from heightfield finite differences.
  const N=new Float32Array(nx*nz*3);
  for(let iz=0;iz<nz;iz++){
   const zu=iz>0?iz-1:iz,zd=iz<nz-1?iz+1:iz;
   const spanZ=zs[zd]-zs[zu];
   const row=iz*nx,rowU=zu*nx,rowD=zd*nx;
   for(let ix=0;ix<nx;ix++){
    const xl=ix>0?ix-1:ix,xr=ix<nx-1?ix+1:ix;
    const spanX=xs[xr]-xs[xl];
    const dhdx=spanX>0?(H[row+xr]-H[row+xl])/spanX:0;
    const dhdz=spanZ>0?(H[rowD+ix]-H[rowU+ix])/spanZ:0;
    const inv=1/Math.hypot(dhdx,1,dhdz);
    const o=(row+ix)*3;
    N[o]=-dhdx*inv;N[o+1]=inv;N[o+2]=-dhdz*inv;
   }
  }

  // Light-green to deep-green elevation ramp harmonized with OSM terrain & parks.
  const stops=[
   new T.Color(0x94af7e),
   new T.Color(0x6c9661),
   new T.Color(0x47744b),
   new T.Color(0x2a5338)
  ];
  const tmp=new T.Color();
  const refH=Math.max(maxH,120);
  const pos=[],norm=[],col=[];

  const paved=new T.Color(0xb4b2a9);
  function pushColor(x,h,z,ny,mul){
   const t=Math.pow(Math.min(1,Math.max(0,h)/refH),0.72);
   const s=t*(stops.length-1);
   const i=Math.min(stops.length-2,Math.floor(s));
   tmp.copy(stops[i]).lerp(stops[i+1],s-i);
   const slope=Math.min(1,Math.max(0,1-ny)*2.2);
   const f=(1-slope*0.14)*mul;
   tmp.lerp(paved,urban.at(x,z)*.82*Math.max(0,1-h/95));
   col.push(tmp.r*f,tmp.g*f,tmp.b*f);
  }

  function pushIdx(idx){
   const iz=(idx/nx)|0,ix=idx-iz*nx,o=idx*3,h=H[idx];
   pos.push(xs[ix],h,zs[iz]);
   norm.push(N[o],N[o+1],N[o+2]);
   pushColor(xs[ix],h,zs[iz],N[o+1],1);
  }

  function pushVert(v){
   pos.push(v[0],v[1],v[2]);
   norm.push(v[3],v[4],v[5]);
   pushColor(v[0],v[1],v[2],v[4],1);
  }

  function vData(idx){
   const iz=(idx/nx)|0,ix=idx-iz*nx,o=idx*3;
   return [xs[ix],H[idx],zs[iz],N[o],N[o+1],N[o+2]];
  }

  function bisectEdge(va,vb){
   let lo=0,hi=1;
   for(let s=0;s<7;s++){
    const m=(lo+hi)*0.5;
    if(inBoundary(va[0]+(vb[0]-va[0])*m,va[2]+(vb[2]-va[2])*m))lo=m;else hi=m;
   }
   const t=lo;
   const nxv=va[3]+(vb[3]-va[3])*t;
   const nyv=va[4]+(vb[4]-va[4])*t;
   const nzv=va[5]+(vb[5]-va[5])*t;
   const len=Math.hypot(nxv,nyv,nzv)||1;
   return [
    va[0]+(vb[0]-va[0])*t,
    va[1]+(vb[1]-va[1])*t,
    va[2]+(vb[2]-va[2])*t,
    nxv/len,nyv/len,nzv/len
   ];
  }

  function emitSkirt(p,q){
   if(p[1]<=0.25&&q[1]<=0.25)return;
   const dx=q[0]-p[0],dz=q[2]-p[2],len=Math.hypot(dx,dz)||1;
   const onx=-dz/len,onz=dx/len;
   const p0=[p[0],0,p[2]],q0=[q[0],0,q[2]];
   const emit=(x,y,z)=>{pos.push(x,y,z);norm.push(onx,0,onz);pushColor(x,y,z,0.85,0.78);};
   emit(p[0],p[1],p[2]);emit(p0[0],0,p0[2]);emit(q[0],q[1],q[2]);
   emit(q[0],q[1],q[2]);emit(p0[0],0,p0[2]);emit(q0[0],0,q0[2]);
  }

  function clipTri(a,b,c){
   const ia=inMask[a],ib=inMask[b],ic=inMask[c],cnt=ia+ib+ic;
   if(cnt===1){
    if(ib){const t=a;a=b;b=c;c=t;}
    else if(ic){const t=c;c=b;b=a;a=t;}
    const va=vData(a),vb=vData(b),vc=vData(c);
    const p=bisectEdge(va,vb),q=bisectEdge(va,vc);
    if(va[1]>0||p[1]>0||q[1]>0){
     pushVert(va);pushVert(p);pushVert(q);
     emitSkirt(p,q);
    }
   }else if(cnt===2){
    if(!ia){const t=a;a=b;b=c;c=t;}
    else if(!ib){const t=c;c=b;b=a;a=t;}
    const va=vData(a),vb=vData(b),vc=vData(c);
    const p=bisectEdge(va,vc),q=bisectEdge(vb,vc);
    if(va[1]>0||vb[1]>0||q[1]>0){pushVert(va);pushVert(vb);pushVert(q);}
    if(va[1]>0||q[1]>0||p[1]>0){pushVert(va);pushVert(q);pushVert(p);}
    emitSkirt(q,p);
   }
  }

  for(let iz=0;iz<nz-1;iz++){
   const row0=iz*nx,row1=row0+nx;
   for(let ix=0;ix<nx-1;ix++){
    const i00=row0+ix,i10=i00+1,i01=row1+ix,i11=i01+1;
    if(H[i00]===0&&H[i10]===0&&H[i01]===0&&H[i11]===0)continue;
    if(!inMask[i00]&&!inMask[i10]&&!inMask[i01]&&!inMask[i11])continue;

    if(H[i00]>0||H[i01]>0||H[i10]>0){
     const s1=inMask[i00]+inMask[i01]+inMask[i10];
     if(s1===3){pushIdx(i00);pushIdx(i01);pushIdx(i10);}
     else if(s1>0)clipTri(i00,i01,i10);
    }
    if(H[i10]>0||H[i01]>0||H[i11]>0){
     const s2=inMask[i10]+inMask[i01]+inMask[i11];
     if(s2===3){pushIdx(i10);pushIdx(i01);pushIdx(i11);}
     else if(s2>0)clipTri(i10,i01,i11);
    }
   }
  }

  if(!pos.length)return reliefGroup;
  const g=buffered(pos);
  g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const mat=new T.MeshLambertMaterial({
   color:0xffffff,
   vertexColors:true,
   side:T.DoubleSide,
   polygonOffset:true,
   polygonOffsetFactor:1,
   polygonOffsetUnits:1
  });
  mat.name='relief-terrain';mottle(mat,.62);
  const m=mesh(reliefGroup,g,mat);
  m.name='relief-mesh';
  m.renderOrder=-5;
  m.castShadow=false;
  m.receiveShadow=false;
  return reliefGroup;
 }

 return {groundAt,installTerrain};
})();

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
batch(map,edge,0x348c88);tintGround(batch(map,terrain,0xa4b690).material);
installTerrain();
if(landNJ){
 for(const g of map.children)if(g.material?.color?.getHex()===0xa4b690)landNJ.bind(g.material,.86);
 reliefGroup.traverse(m=>{if(m.name==='relief-mesh'){landNJ.bind(m.material,.83);m.receiveShadow=true}});
}
const contactShade=ambientBase();
// Flat layers are painted before the relief mesh. Repeat the parts that lie on slopes, following the ground.
const slopes={water:[],river:[],pavement:[],minor:[],axes:[],trails:[]};
const sloped=(...q)=>D.dem&&q.some(([x,z])=>groundAt(x,z)>.12);
function drape(out,a,b,w,lift){
 const [x,z]=a,[X,Z]=b,l=Math.hypot(X-x,Z-z);if(!l)return;
 const n=Math.max(1,Math.ceil(l/45)),u=(Z-z)*w/l*.5,v=(x-X)*w/l*.5;
 const p=(t,s)=>{const q=x+(X-x)*t+u*s,r=z+(Z-z)*t+v*s;return [q,groundAt(q,r)+lift,r]};
 for(let i=0;i<n;i++){const A=p(i/n,-1),B=p(i/n,1),C=p((i+1)/n,-1),E=p((i+1)/n,1);if(Math.max(A[1],B[1],C[1],E[1])<lift+.05)continue;out.push(...A,...B,...C,...C,...B,...E)}
}
function drapeArea(rings,out,lift){
 const start=out.length;roof(rings,0,out);
 // Split long triangles so they do not cut through the coarse relief.
 let q=out.splice(start);
 for(let pass=0;pass<4;pass++){
  const next=[];
  for(let i=0;i<q.length;i+=9){
   const t=[[q[i],q[i+2]],[q[i+3],q[i+5]],[q[i+6],q[i+8]]];
   const e=[0,1,2].map(k=>Math.hypot(t[k][0]-t[(k+1)%3][0],t[k][1]-t[(k+1)%3][1])),k=e.indexOf(Math.max(...e));
   if(e[k]<210){next.push(...q.slice(i,i+9));continue}
   const a=t[k],b=t[(k+1)%3],c=t[(k+2)%3],m=[(a[0]+b[0])/2,(a[1]+b[1])/2];
   for(const r of [[a,m,c],[m,b,c]])for(const v of r)next.push(v[0],0,v[1]);
  }
  q=next;
 }
 for(let i=0;i<q.length;i+=9){
  const y=[0,3,6].map(j=>groundAt(q[i+j],q[i+j+2]));if(Math.max(...y)<.12)continue;
  for(let j=0;j<3;j++)out.push(q[i+j*3],y[j]+lift,q[i+j*3+2]);
 }
}
if(D.dem)$('terrainCredit').textContent=' · Mapzen Terrain';
const grid=new T.GridHelper(span*3,72,0x244452,0x193846);
grid.renderOrder=-30;grid.material.depthWrite=false;grid.position.y=-span*.018;overview.add(grid);
const water=0x579fad;
for(const [kind,color,alt] of [['u',0xbdbbb3,.07],['g',0x72976a,.11],['w',water,.16]]){
 const p=[];for(const a of D.areas)if(a[0]===kind&&!builtUp.has(a)){
  const [k,,r]=a;roof(r,alt,p);if(k==='w'&&sloped(...r[0]))drapeArea(r,slopes.water,.6)}
 const area=batch(map,p,color);if(kind==='g'&&area)mottle(area.material,.66);if(landNJ&&area&&kind!=='w')landNJ.bind(area.material,kind==='g'?.55:.78);
}
// Paving fades to planting where such a quarter has no buildings.
for(const [a,box] of builtUp){
 const p=[],town=density(...box,24);roof(a[2],.11,p);builtUp.set(a,town);
 const area=batch(map,p,0xc6bfb1);if(!area)continue;
 area.material.onBeforeCompile=q=>{
  Object.assign(q.uniforms,{uTown:{value:town.tex},uTownBox:{value:town.box},uLawn:{value:new T.Color(0x72976a)}});
  q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vTown;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nvTown=position.xz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vTown;uniform sampler2D uTown;uniform vec4 uTownBox;uniform vec3 uLawn;')
   .replace('#include <color_fragment>',`#include <color_fragment>
    diffuseColor.rgb=mix(uLawn,diffuseColor.rgb,smoothstep(.34,.62,texture2D(uTown,(vTown-uTownBox.xy)*uTownBox.zw).r));`);
 };
}
// Keep the road footprint at street level. A separate single-pixel network stays readable at the city scale.
function strip(out,a,b,w,y){
 const [x,z]=a,[X,Z]=b,l=Math.hypot(X-x,Z-z);
 if(!l)return;
 const u=(Z-z)*w/l*.5,v=(x-X)*w/l*.5;
 const y0=y+groundAt(x,z),y1=y+groundAt(X,Z);
 out.push(x-u,y0,z-v,x+u,y0,z+v,X-u,y1,Z-v,X-u,y1,Z-v,x+u,y0,z+v,X+u,y1,Z+v);
}
const pavement=[],axes=[],river=[],highways=[],trails=[],minor=[];
// The named Nanjing Yangtze River Bridge is modelled above the water, so its flat road strip is not repeated.
const greatBridge=!local&&+D.id===1799962?(D.context?.bridges||[]).find(b=>b.name==='南京长江大桥'&&b.over_water):null;
const greatDecks=(greatBridge?.decks||[]).filter(d=>d.mode==='road'&&d.w>=20).map(d=>d.pts);
function onGreatBridge(a,b){
 const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
 return greatDecks.some(p=>p.some((q,i)=>{
  if(!i)return false;
  const o=p[i-1],dx=q[0]-o[0],dz=q[1]-o[1],t=T.MathUtils.clamp(((x-o[0])*dx+(z-o[1])*dz)/(dx*dx+dz*dz||1),0,1);
  return Math.hypot(o[0]+dx*t-x,o[1]+dz*t-z)<16;
 }));
}
for(const [k,w,path,bridge] of D.roads)for(let j=1;j<path.length;j++){
 const a=path[j-1],b=path[j],y=k===7?.19:.26+(6-k)*.012+bridge*.10;
 if(!(bridge&&k<5&&greatDecks.length&&onGreatBridge(a,b))){
  if(k!==7 && k<5)strip(pavement,a,b,w+3.6,y-.09);
  strip(k===7?river:k===5?trails:k<3?axes:minor,a,b,w,y);
  if(sloped(a,b,[(a[0]+b[0])/2,(a[1]+b[1])/2])){
   if(k!==7 && k<5)drape(slopes.pavement,a,b,w+3.6,.75);
   drape(k===7?slopes.river:k===5?slopes.trails:k<3?slopes.axes:slopes.minor,a,b,w,1);
  }
 }
 if(k<3||k===7)highways.push(a[0],y+.1,a[1],b[0],y+.1,b[1]);
}
// The road ribbons are batched. Derive actual width and length once per segment,
// keeping paint, gutter and joint widths in metres even on narrow streets.
function streetSurface(obj,kind){
 if(!obj)return;
 const g=obj.geometry,a=g.attributes.position.array,st=new Float32Array(a.length);
 for(let j=0;j<a.length;j+=18){
  const half=Math.hypot(a[j+3]-a[j],a[j+5]-a[j+2])*.5;
  const len=Math.hypot(a[j+6]-a[j],a[j+8]-a[j+2]);
  st.set([-half,0,half,half,0,half,-half,len,half,-half,len,half,half,0,half,half,len,half],j);
 }
 g.setAttribute('street',new T.BufferAttribute(st,3));
 obj.material.customProgramCacheKey=()=> 'cf-street-v1-'+kind;
 obj.material.onBeforeCompile=q=>{
  q.vertexShader='attribute vec3 street; varying vec3 vStreet; varying vec2 vPave;\n'+q.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nvStreet=street;vPave=position.xz;');
  q.fragmentShader='varying vec3 vStreet; varying vec2 vPave;\n'+q.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 fw=fwidth(vPave); float px=max(fw.x,fw.y);
   float closeUp=1.0-smoothstep(0.24,2.4,px);
   float across=abs(vStreet.x), edge=vStreet.z-across;
   float grit=fract(52.982*fract(dot(floor(vPave*5.),vec2(.06711,.005837))));
   float mottling=sin(vPave.x*.18+sin(vPave.y*.3))*sin(vPave.y*.24);
   diffuseColor.rgb*=1.+(.035*mottling+.12*(grit-.5)*(1.-smoothstep(.1,.4,px)))*closeUp;
   #if ${kind} == 0
    vec2 slab=abs(fract(vPave*vec2(1.25,.8))-.5);
    float seam=smoothstep(.465,.5,max(slab.x,slab.y))*(1.-smoothstep(.05,.40,px));
    diffuseColor.rgb*=1.-.16*seam-.15*(1.-smoothstep(.0,.5,edge))*closeUp;
   #else
    float aa=max(.025,fwidth(vStreet.x)*.7);
    float rim=1.-smoothstep(.060,.06+aa,abs(edge-.38));
    float middle=1.-smoothstep(.052,.052+aa,across);
    float dash=1.-smoothstep(.20,.26,abs(fract(vStreet.y/7.)-.5));
    float ink=clamp(.12/aa,.0,1.)*closeUp*smoothstep(2.6,4.2,vStreet.z);
    diffuseColor.rgb*=.92-.21*closeUp*(1.-smoothstep(.0,.7,edge));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.75,.68),ink*rim*.68);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.72,.34),ink*middle*dash*.80);
   #endif
  `);
 };
}
batch(map,river,water);
streetSurface(batch(map,pavement,0xccc8bd),0);
streetSurface(batch(map,minor,0x777b7b),1);
streetSurface(batch(map,axes,0x646a6d),1);
batch(map,trails,0xebe1cb);
for(const [key,color] of [['water',water],['river',water],['pavement',0xccc8bd],['trails',0xebe1cb],['minor',0x777b7b],['axes',0x646a6d]]){
 if(!slopes[key].length)continue;
 const m=mesh(reliefGroup,buffered(slopes[key]),flat(color));
 m.renderOrder=-4;m.name='slope-'+key;Object.assign(m.material,{polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
}
overview.add(new T.LineSegments(buffered(highways),new T.LineBasicMaterial({color:local?0x516675:0xf7d99e,transparent:true,opacity:local ? .55 : .54})));
// Points at mapped centroids make urban clusters legible at municipal scale.
if(!local){
 const positions=[];
 for(const b of D.buildings)positions.push(b[0],b[2]+1,b[1]);
 const dots=new T.Points(buffered(positions),new T.PointsMaterial({color:0xffe2ae,size:1.38,
  sizeAttenuation:false,transparent:true,opacity:.74,depthWrite:false}));
 overview.add(dots);
}
const neighbourField=makeNeighbourField();
function facade(style) {
  const METER = 1; // 假设：1 世界单位 = 1 米；若 1 单位 = 10 米则填 10
  const CFG = {
    // cols：每 UV 单位的窗格数；f0：正视反射率（偏艺术化）；curtain：浅色窗帘强度
    glass:  { cols: 4, f0: 0.31, curtain: 0.22, tint: [0.040, 0.117, 0.188] },
    home:   { cols: 2, f0: 0.20, curtain: 0.48, tint: [0.115, 0.13, 0.135] },
    public: { cols: 3, f0: 0.27, curtain: 0.35, tint: [0.10, 0.135, 0.15] },
    old:    { cols: 8, f0: 0.035, curtain: 0.10, tint: [0.150, 0.062, 0.040] },
    lane:   { cols: 6, f0: 0.04, curtain: 0.12, tint: [0.085, 0.060, 0.045] },
    // hue: how strongly the glass takes the recorded wall colour
    curtain:{ cols: 8, f0: 0.34, curtain: 0.10, tint: [0.055, 0.115, 0.150], hue: 0.92 },
    bands:  { cols: 4, f0: 0.24, curtain: 0.24, tint: [0.060, 0.090, 0.110], hue: 0.55 },
    ribs:   { cols: 4, f0: 0.18, curtain: 0.26, tint: [0.065, 0.080, 0.095], hue: 0.35 },
    grid:   { cols: 3, f0: 0.10, curtain: 0.30, tint: [0.060, 0.062, 0.066], hue: 0.15 },
    weave:  { cols: 4, f0: 0.20, curtain: 0.16, tint: [0.055, 0.080, 0.110], hue: 0.15 },
    mall:   { cols: 2, f0: 0.20, curtain: 0.30, tint: [0.100, 0.120, 0.130], hue: 0.20 },
    flats:  { cols: 3, f0: 0.18, curtain: 0.42, tint: [0.100, 0.115, 0.125], hue: 0.15 }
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

  // Whitewashed lane house: mostly blank wall, small timber windows, a plank door now and then, damp grey foot.
  const drawLane = (x, y, k, floor) => {
    const small = (X, Y, w, h) => {
      rect(X - 5, Y - 5, w + 10, h + 10, wall(78));
      for (let i = 0; i < 2; i++) { const a = X + i * w / 2 + 2, l = w / 2 - 4; glassPane(a, Y, l, h, 3); rect(a, Y + h * .5 - 2, l, 4, wall(92)); rect(a + l / 2 - 1, Y, 3, h, wall(92)); }
    };
    if (floor) {                                          // Lower row in UV space
      rect(x, y + 226, S, 30, wall(150)); rect(x, y + 220, S, 6, wall(182));
      if (k % 3 === 1) {
        rect(x + 82, y + 66, 92, 180, wall(66));
        for (let i = 0; i < 4; i++) rect(x + 88 + i * 21, y + 74, 17, 172, wall(i % 2 ? 96 : 88));
        rect(x + 72, y + 54, 112, 10, wall(120));
      } else small(x + 88, y + 96, 80, 66);
    } else {
      rect(x, y, S, 12, wall(120));                       // Eave shadow
      if (k !== 2) small(x + 84, y + 92, 88, 76);
    }
  };

  // Traditional quarter: plaster, timber lattice windows, and a full-width timber shopfront below.
  const drawOld = (x, y, k, floor) => {
    const lattice = (X, Y, w, h, leaves) => {
      rect(X - 6, Y - 6, w + 12, h + 12, wall(62));
      for (let i = 0; i < leaves; i++) {
        const a = X + i * w / leaves + 3, l = w / leaves - 6;
        glassPane(a, Y, l, h, 3);
        for (let j = 1; j < 3; j++) rect(a + l * j / 3 - 1, Y, 3, h * .66, wall(84));
        for (let j = 1; j < 5; j++) rect(a, Y + h * .66 * j / 5, l, 3, wall(84));
        rect(a, Y + h * .66, l, 6, wall(62));
      }
    };
    if (floor) {                                          // Lower row in UV space
      rect(x, y + 34, S, 14, wall(70));
      lattice(x + 14, y + 58, 228, 176, 6);
      rect(x, y + 48, 8, 208, wall(74)); rect(x + S - 8, y + 48, 8, 208, wall(74));
      rect(x, y + 242, S, 14, wall(150));
    } else {
      rect(x, y + 246, S, 7, wall(96));
      if (k % 2) lattice(x + 38, y + 78, 180, 112, 4);
      else { lattice(x + 34, y + 84, 68, 98, 2); lattice(x + 154, y + 84, 68, 98, 2); }
    }
  };

  // ---- Finishes for towers and malls. One unit is one storey high. ----
  const drawCurtain = (x, y, k, floor) => {               // Unitised glass, pale and deep panels alternating
    for (let i = 0; i < 8; i++) {
      const X = x + i * 32, pale = (i * 5 + k * 3 + floor * 3) % 7 < 3;
      rect(X, y, 32, S, `rgb(255,204,${pale ? 255 : 186})`);
      rect(X, y, 2, S, wall(150));
    }
    rect(x, y + 214, S, 40, 'rgb(190,214,206)');          // Spandrel, slightly more solid
    rect(x, y + 212, S, 3, wall(150)); rect(x, y + 253, S, 3, wall(236));
  };
  const drawBands = (x, y, k) => {                        // Ribbon windows between solid bands
    rect(x, y + 66, S, 7, wall(112));
    glassPane(x, y + 73, S, 128, 0);
    for (let i = 0; i < 4; i++) rect(x + i * 64, y + 73, 4, 128, wall(168));
    rect(x, y + 201, S, 7, wall(238)); rect(x, y + 208, S, 4, wall(160));
  };
  const drawRibs = (x, y) => {                            // Continuous stone piers with narrow glazing
    for (let i = 0; i < 4; i++) {
      const X = x + i * 64;
      rect(X + 22, y, 5, S, wall(118));
      glassPane(X + 27, y + 34, 32, 176, 3);
      rect(X + 27, y, 32, 34, wall(138)); rect(X + 27, y + 210, 32, 46, wall(150));
      rect(X + 59, y, 5, S, wall(236));
    }
  };
  const deep = (X, Y, w, h) => {                          // Window set deep in a precast frame
    rect(X - 7, Y - 9, w + 14, h + 14, wall(120));
    rect(X - 7, Y + h + 5, w + 14, 6, wall(240));
    glassPane(X, Y, w, h, 8);
    rect(X + w / 2 - 1, Y, 3, h, wall(110));
  };
  const drawGrid = (x, y) => { for (let i = 0; i < 3; i++) deep(x + 14 + i * 85, y + 66, 58, 122); };
  const drawWeave = (x, y, k, floor) => {                 // Long and short windows shift from floor to floor
    const row = floor ? [[14, 62], [100, 128]] : [[14, 128], [166, 62]];
    for (const [a, w] of row) deep(x + a, y + 76, w, 112);
  };
  const drawMall = (x, y, k, floor) => {                  // Large stone or metal panels, some display glazing
    for (let i = 0; i < 2; i++) rect(x + i * 128, y, 3, S, wall(178));
    rect(x, y + 126, S, 3, wall(182)); rect(x, y + 253, S, 3, wall(172));
    if (k === 1 || k === 2 && floor) { glassPane(x + 8, y + 36, 240, 184, 4); for (let i = 1; i < 5; i++) rect(x + 8 + i * 48, y + 36, 3, 184, wall(150)); }
  };
  const drawFlats = (x, y, k) => {                        // Tall housing: stacked balconies beside plain bays
    const flip = k % 2, B = x + (flip ? 112 : 0), W = x + (flip ? 0 : 144);
    rect(B + 6, y, 132, S, wall(150));                    // Recess
    glassPane(B + 14, y + 42, 116, 132, 6);
    for (let i = 1; i < 3; i++) rect(B + 14 + i * 39, y + 42, 4, 132, wall(196));
    rect(B + 6, y + 164, 132, 60, wall(228)); rect(B + 6, y + 164, 132, 4, wall(250)); rect(B + 6, y + 224, 132, 10, wall(118));
    windowUnit(W + 24, y + 74, 62, 104, 1, 214);
    rect(W + 90, y + 186, 20, 22, wall(150)); rect(W + 90, y + 186, 20, 3, wall(226));
  };
  const towers = { curtain: drawCurtain, bands: drawBands, ribs: drawRibs, grid: drawGrid, weave: drawWeave, mall: drawMall, flats: drawFlats };

  rect(0, 0, canvas.width, canvas.height, wall(style === 'lane' ? 232 : 204));
  for (let floor = 0; floor < NY; floor++) {
    for (let k = 0; k < NX; k++) {
      const x = k * S, y = floor * S;
      if (towers[style]) towers[style](x, y, k, floor);
      else if (style === 'glass') drawGlass(x, y, k);
      else if (style === 'home') drawHome(x, y, k, floor);
      else if (style === 'old') drawOld(x, y, k, floor);
      else if (style === 'lane') drawLane(x, y, k, floor);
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
    uSunset:sunsetGlass,
    uClad:{value:({curtain:1,glass:.98,bands:.69,grid:.43,ribs:.56,weave:.48,mall:.42,flats:.10,home:0,old:0,public:.16})[style]||0},
    uFacadeMask: { value: mask },
    uFacadeCfg: { value: new T.Vector3(cfg.cols, cfg.f0, cfg.curtain) },
    uFacadeTint: { value: new T.Vector3(...cfg.tint) },
    uFacadeMeter: { value: METER },
    uFacadeHue: { value: cfg.hue ?? 0.44 }
  };

  const inject = (source, chunk, code) => {
    const anchor = `#include <${chunk}>`;
    if (!source.includes(anchor)) {
      throw new Error('Missing Three.js shader chunk '+chunk);
    }
    return source.replace(anchor, () => anchor + '\n' + code);
  };

  material.onBeforeCompile = shader => {
    if(neighbourField && uniforms.uClad.value>.30){
      shader.fragmentShader='#define CF_NEAR_FIELD 1\n'+shader.fragmentShader;
      uniforms.uRoofField={value:neighbourField.tex};
      uniforms.uRoofExtent={value:neighbourField.rect};
    }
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

// Read the rendered city, with a coarse approximation of occluding window bays.
// Filter fine bands at distance. Do not bake the initial camera into the material.
uniform float uSunset;
uniform float uClad;
#ifdef CF_NEAR_FIELD
uniform sampler2D uRoofField;
uniform vec4 uRoofExtent;
#endif
vec2 districtSilhouette(vec3 pos,vec3 ray){
 vec2 result=vec2(0.);
 #ifdef CF_NEAR_FIELD
 vec2 flatDir=ray.xz/max(length(ray.xz),.12);
 float t=13.;
 for(int k=0;k<11;k++){
  vec2 cell=(pos.xz+flatDir*t-uRoofExtent.xy)*uRoofExtent.zw;
  float height=texture2D(uRoofField,cell).r*510.;
  float zTest=pos.y+ray.y*t;
  float weight=smoothstep(3.,13.,height)*smoothstep(-22.,33.,height-zTest)
    *smoothstep(-19.,26.,zTest)*(1.-result.x)*(1.-smoothstep(480.,1030.,t));
  weight*=step(0.,min(min(cell.x,cell.y),min(1.-cell.x,1.-cell.y)));
  result+=weight*vec2(1.,.24+.56*clamp(zTest/max(height,1.),0.,1.));
  t=t*1.43+2.;
 }
 #endif
 return result;
}

      uniform sampler2D uFacadeMask;
      uniform vec3 uFacadeCfg;
      uniform vec3 uFacadeTint;
      uniform float uFacadeMeter;
      uniform float uFacadeHue;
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

        // Recorded colours are sRGB averages of a whole facade. Keep the hue and lift the value so glass does not turn black.
        float peak = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
        vec3 pigment = diffuseColor.rgb / max(peak, 0.02) * mix(0.62, 1.12, sqrt(peak));
        pigment = mix(vec3(dot(pigment, vec3(0.30, 0.55, 0.15))), pigment, 0.66);

        // 室内：深色底加部分浅色窗帘；0.29 为窗帘阈值函数的均值
        float curtain = mix(0.29, smoothstep(0.62, 0.80, rnd), keep) * uFacadeCfg.z;
        vec3 inside = mix(mix(uFacadeTint, pigment * 0.40, step(0.5, uFacadeHue) * uFacadeHue), vec3(0.44, 0.42, 0.39), curtain);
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
        reflection *= mix(vec3(1.0),mix(diffuseColor.rgb,pigment,step(0.5,uFacadeHue)),uFacadeHue) * level * mix(0.55, 1.0, tx.b);

        // Soft floor recesses, stone joints and recessed lobby glazing.
        float tier = fract(grid.y);
        float sill = smoothstep(.0,.13,tier)*(1.-smoothstep(.90,1.,tier));
        float ground = (1.-smoothstep(.1,1.2,grid.y))*onWall;
        float occlusion = 1.-.23*(1.-smoothstep(.0,.55,grid.y))*onWall;
        float panels = abs(fract(grid.x*2.)-.5);
        float trim = smoothstep(.43,.49,panels)*keep;
        float masonry = (1.-smoothstep(.2,.32,uFacadeCfg.y))*onWall;
        wallColor *= 1.-keep*masonry*(.085*trim+.10*(1.-sill));
        vec2 roofCell = pos.xz*.32;
        float topView = abs(inverseTransformDirection(N,viewMatrix).y);
        float roofFade = (1.-smoothstep(.22,.75,length(fwidth(roofCell))))*smoothstep(.88,.98,topView);
        wallColor *= 1.+roofFade*(facadeHash(floor(roofCell))-.55)*.095;
        float blinds = keep*step(.79,facadeHash(id+13.))*smoothstep(.34,.42,tier);
        inside = mix(inside,vec3(.30,.28,.24),blinds*.38);
        float paneTilt = (facadeHash(vec2(id.x,5.))-.5)*keep;
        float haze = smoothstep(.39,.85,facadeNoise(Rw.xz*6.+pos.xz*.003+paneTilt*.11));
        reflection += vec3(.115,.129,.139)*haze*(1.-city*.7);
        reflection *= (1.+.18*paneTilt)*(1.-.17*ground);
        // Reduce the cardboard effect at the base of a tower. The apparent horizon varies with altitude.
        float panel = smoothstep(.2,.32,uFacadeCfg.y);
        float horizon = smoothstep(.24,.71,h+.12*zone);
        float glazing = mix(.94,1.19,zone) * (.60+.50*horizon);
        float stair = step(.95,facadeHash(vec2(id.x,10.7)));
        float vFin = 1.-smoothstep(.015,.068,min(fract(grid.x),1.-fract(grid.x)));
        float highRise = smoothstep(12.,50.,pos.y)*panel;
        vec3 fascia = vec3(.36,.40,.42)*(.6+.28*zone);
        inside*=mix(vec3(.83,.91,.95),vec3(.69,.84,.98),panel);
        wallColor=mix(wallColor,fascia,.27*panel*onWall);
        wallColor*=.82+.18*smoothstep(3.,62.,pos.y);
        reflection *= mix(vec3(1.),vec3(.69,.90,1.06)*glazing,panel);
        reflection=mix(reflection,vec3(.81,.93,1.0),highRise*keep*(.09*stair+.38*vFin));
        reflection += .105*panel*smoothstep(.82,.98,facadeNoise(pos.xz*.006+Rw.xz*5.+pos.y*.009));
        ${D.nj?`        // Tonal separation: limestone/plaster, silver mullions and sky-facing glass.
        float skin=uClad;
        float visibleWall=onWall*step(.01,skin);
        vec3 worldN=inverseTransformDirection(N,viewMatrix);
        float exposure=clamp(dot(worldN.xz,vec2(-.48,.76))*.5+.52,.0,1.);
        float floorSeed=facadeHash(vec2(id.y,2.87));
        float storeyWave=mix(.5,facadeNoise(vec2(grid.y*.20,7.83)),1.-smoothstep(.3,1.9,footprint.y));
        float lowDetail=1.-smoothstep(.48,1.75,footprint.y);
        float lamella=.5+.5*cos(6.283185*(grid.y-.14));
        float tileShade=facadeNoise(pos.xz*.038+pos.y*.0014);
        float seamLine=1.-smoothstep(.03,.105,min(tier,1.-tier));
        float bandMark=1.-smoothstep(.08,.24,abs(tier-.82));
        float windowFade=1.-smoothstep(.22,.82,footprint.y);
        vec3 structural=mix(vec3(.57,.54,.49),vec3(.72,.79,.84),skin);
        vec3 cavity=inside*mix(vec3(.68,.77,.85),vec3(.48,.57,.61),skin);
        vec3 reflected=reflection;
        if(visibleWall>.5){
          float canopy=smoothstep(9.,118.,pos.y);
          float k=clamp(.32+Rw.y*.48+canopy*.33+.055*(storeyWave-.5),.0,1.);
          float cloud=facadeNoise(Rw.xz*4.2+pos.xz*.0014+vec2(pos.y*.004,.2));
          vec3 highSky=mix(vec3(.155,.308,.458),vec3(.59,.74,.82),k);
          highSky+=vec3(.30,.28,.235)*smoothstep(.38,.88,cloud);
          highSky*=vec3(.81,.98,1.07)*(.73+exposure*.25);
          highSky=mix(highSky,vec3(.615,.315,.15)*(1.15-k)+vec3(.105,.16,.255),uSunset);
          vec2 neighbour=districtSilhouette(pos,mix(Rw,worldN,.46));
          float sweep=facadeNoise(vec2(dot(pos.xz,vec2(.039,.069)),pos.y*.006));
          vec3 shade=mix(vec3(.04,.067,.085),vec3(.355,.379,.37),sweep)*(.39+neighbour.y);
          shade*=1.-.20*lamella*windowFade;
          float green=smoothstep(.36,.85,pigment.g-pigment.r+.32);
          vec3 pane=mix(vec3(.94,.98,1.01),vec3(.60,.916,.85),green);
          vec3 localEnv=mix(highSky,shade,neighbour.x*.48);
          float down=smoothstep(.25,.83,-Rw.y);
          localEnv=mix(localEnv,vec3(.118,.179,.215)*(.71+zone*.51),down*.69);
          float front=clamp(.35+.39*skin+.24*edge,0.,.97);
          float aspectLight=clamp(.50+.49*dot(worldN.xz,vec2(.91,.46)),.0,1.);
          vec3 coating=pow(clamp(pigment,vec3(.13),vec3(1.2)),vec3(.79));
          coating=mix(coating,coating.bgr,.14);
          reflected=mix(reflected,localEnv*pane,front);
          reflected*=mix(vec3(.66,.73,.80),vec3(1.22,1.16,1.09),aspectLight);
          reflected*=mix(vec3(1.),coating,.67);
          reflected+=vec3(.32,.31,.29)*pow(max(.0,dot(worldN.xz,vec2(.90,.435))),9.)*skin*(.30+.70*k);
          reflected=mix(reflected,vec3(dot(reflected,vec3(.27,.60,.13))),.17);
          reflected+=vec3(.14,.134,.111)*(.35+.65*canopy)*smoothstep(.48,.91,cloud);
          reflected*=mix(vec3(.66,.80,.88),vec3(1.02,1.05,1.04),canopy);
          reflected*=.80+.26*tileShade+.17*storeyWave+.14*(floorSeed-.5)*lowDetail;
          reflected+=vec3(.26,.24,.21)*pow(max(0.,dot(Rw,normalize(vec3(.58,.56,.53)))),30.);
          fresnel=mix(fresnel,clamp(.33+.18*skin+.27*edge2,.2,.84),skin);
          cavity*=.87+.22*tileShade;
          float capShade=1.-.30*bandMark*windowFade;
          reflected*=capShade;
          float verticalFin=keep*(1.-smoothstep(.017,.064,min(fract(grid.x),1.-fract(grid.x))));
          reflected=mix(reflected,structural,skin*(.33*verticalFin+.24*seamLine*windowFade));
          wallColor=mix(wallColor,structural,skin*.12*lowDetail);
        }
        // Broad elevations carry shadows even after individual windows fall below a pixel.
        float upper=clamp(.57+.43*smoothstep(.5,39.,pos.y),.0,1.);
        wallColor*=mix(1.,1.045-.12*seamLine*windowFade,onWall);
        wallColor*=mix(vec3(1.0),vec3(.94,.98,1.04),onWall*(1.-upper));
        wallColor*=mix(1.,.73+.28*upper,onWall);
        float rooftop=smoothstep(.92,.99,topView);
        wallColor*=mix(1.,.77+.24*tileShade+.14*zone,rooftop);
        wallColor*=mix(vec3(1.),vec3(1.045,1.005,.953),onWall*(1.-skin));
        float occupied=step(.74,facadeHash(id+floor(pos.xz*.004)));
        vec3 lamp=uSunset*occupied*glassMask*vec3(.53,.255,.091)*keep;
        diffuseColor.rgb=mix(wallColor,cavity*(1.-fresnel),glassMask)*occlusion;
        diffuseColor.rgb*=.84+.16*upper;
        totalEmissiveRadiance+=reflected*fresnel*glassMask+lamp;
`:`        diffuseColor.rgb = mix(wallColor, inside * (1.0 - fresnel), glassMask)*occlusion;
        diffuseColor.rgb *= .94-.15*(1.-smoothstep(0.,13.,pos.y));
        totalEmissiveRadiance += reflection * fresnel * glassMask;
`}
      }
    `);
  };
  material.customProgramCacheKey = () => 'facade-r170-v3-'+Number(!!neighbourField && uniforms.uClad.value>.30); // 三种 style 共用程序
  material.addEventListener('dispose', () => mask.dispose());
  return material;
}
const walls=new Proxy({},{get:(all,k)=>all[k]||(all[k]=facade(k))}); // Built when first used
const white=paint(0xfffdf3);
const colors=hex=>hex.map(h=>new T.Color(h));
// Optional local style sheet: colours for modern blocks and a look for old lanes. Defaults apply without one.
const lookCity=D.style?.city||{},lookOld=D.style?.old||null;
const lime=colors(lookCity.walls||[0xf4efe3,0xece8de,0xe9e4da,0xeadfcd,0xf6f2ea,0xe3e6e4]);
const stone=colors(lookCity.walls||[0xe9dac2,0xd8c6b0,0xdfd3c2,0xdadcd8,0xece6da,0xcfc6ba,0xbdb6ab,0xd9cdb8]);
const metal=colors(lookCity.glass||[0xc4d8e2,0xd3dad9,0x8fb3c9,0xc9cdcf,0xa5c4c6,0xa9c9da,0xd9d2c3]);
const tile=colors(lookCity.lowRoofs||[0x66717a,0x57646e,0x747d83,0x7f7671,0x66727a,0x7b7f7d]);
const concrete=colors(lookCity.roofs||[0xb4b0a5,0xaaaca8,0xbfbcb2,0x9ea3a2,0xbab5ab]);
const steel=colors(lookCity.roofs||[0x8b9aa3,0x87999d,0xa7abae,0x9b9fa0,0x8b9398]);
const brick=colors(lookCity.lowRoofs||[0xa9654c,0xb5745a,0x9c5b49]);
// Finishes recorded on the map or in a researched sheet. Everything else stays illustrative.
const known=D.finish||{};
const recorded=b=>known[b[5]];
const tower=colors([0x9fb9c4,0x8aa8b5,0xa9bcc0,0x7f9aa8,0xb4c2c4]);
const block=colors([0xf0ede6,0xddd6c9,0xe9e6df,0xc9c9c6,0xdccabd,0xd6cbb6,0xe2dfd8,0xc6b3a6]);
const venue=/体育|游泳馆|网球|会展|博览|博物馆|大剧院|音乐厅|图书馆|Arena|Stadium|Museum|Theat|Performing Arts/i;
const inside=within;
const homes=new Set(['residential','apartments','house','detached','terrace']);
const oldTown=+D.id===1799962&&D.origin?[(118.78397-D.origin[0])*111320*Math.cos(D.origin[1]*Math.PI/180),(D.origin[1]-32.02238)*111195]:null;
const plaster=colors([0xf5f2ea,0xefece4,0xf1ede1]),slate=colors([0x66727b,0x6e7a83,0x616d76]);
const oldZone=oldTown&&D.areas.find(a=>builtUp.has(a)&&inside(oldTown,a[2][0]))?.[2][0];
const oldRise=b=>b[9]==='lane'&&D.style?.old?.roof==='flat'?0:T.MathUtils.clamp(b[2]*.21,1.5,3.1);
const isLane=b=>!!lookOld&&b[9]==='lane'&&!b[8];
const laneWalls=colors(lookOld?.walls||[]),laneRoofs=colors(lookOld?.roofs||[]),lanePitched=lookOld?.roof!=='flat';
const laneKey=b=>{let k=0;for(const ch of String(b[5]))k=(Math.imul(k,31)+ch.charCodeAt(0))>>>0;return k};
const laneWall=b=>laneKey(b)%laneWalls.length,laneRoof=b=>(laneKey(b)>>>4)%laneRoofs.length;
function isOld(b){
 if(isLane(b))return true;
 if(!oldTown||b[3]>0||b[8]||b[2]<3||['apartments','residential','school','university','hospital'].includes(b[9]))return false;
 const d=Math.hypot(b[0]-oldTown[0],b[1]-oldTown[1]);
 const zoned=!!oldZone&&inside(b,oldZone);
 if(venue.test(b[6]||'')&&!zoned)return false;
 return d<270&&b[2]<=14.5||d<430&&b[2]<=20.5&&zoned;
}
const isPavilion=b=>/亭$/.test(b[6]||'')&&b[4].length===1&&ringSize(b[4][0])<120&&isOld(b);
// Axis of the Confucius temple, read from the mapped gate and school footprints.
// The map names the front gate range as the main hall. The hall block behind it matches the published 21.7 m depth.
const temple=(()=>{
 if(!oldTown)return null;
 const near=name=>D.buildings.findIndex(b=>b[6]===name&&Math.hypot(b[0]-oldTown[0],b[1]-oldTown[1])<130);
 const g=near('大成殿'),y=near('学宫');if(g<0||y<0||D.buildings[g][4][0].length!==4)return null;
 const q=D.buildings[g][4][0],school=D.buildings[y][4][0],sub=(a,b)=>[b[0]-a[0],b[1]-a[1]];
 let e=sub(q[0],q[1]),f=sub(q[1],q[2]);if(Math.hypot(...e)<Math.hypot(...f))[e,f]=[f,e];
 const W=Math.hypot(...e),depth=Math.hypot(...f);let ux=e[0]/W,uz=e[1]/W;
 const G=[0,1].map(k=>q.reduce((s,p)=>s+p[k],0)/4);
 const mid=[0,1].map(k=>school.reduce((s,p)=>s+p[k],0)/school.length);
 // Box frames use V=(-uz,ux). Point it away from the school, towards the river.
 if((mid[0]-G[0])*-uz+(mid[1]-G[1])*ux>0){ux=-ux;uz=-uz}
 const at=(l,t)=>[G[0]+ux*l-uz*t,G[1]+uz*l+ux*t],to=(x,z)=>[(x-G[0])*ux+(z-G[1])*uz,-(x-G[0])*uz+(z-G[1])*ux];
 let t1=null,t2=null;
 for(let t=-depth/2-4;t>-95;t-=.25){const hit=inside(at(0,t),school);if(hit&&t1===null)t1=t;if(!hit&&t1!==null){t2=t;break}}
 if(t2===null||t1-t2<14||t1-t2>30)return null;
 const waters=D.areas.filter(a=>a[0]==='w').map(a=>a[2]),wet=(l,t)=>waters.some(r=>inside(at(l,t),r[0])&&!r.slice(1).some(h=>inside(at(l,t),h)));
 const bank=l=>{let a=null;for(let t=depth/2+4;t<150;t+=.5){const w=wet(l,t);if(w&&a===null)a=t;if(!w&&a!==null&&t-a>8)return [a,t]}return null};
 let front=bank(0),edgeAt=bank;
 if(!front){
  // City-wide data keeps small rivers as centre lines only. Use the drawn width of that line as the banks.
  const lines=D.roads.filter(r=>r[0]===7).map(r=>[r[1]/2,r[2].map(p=>to(...p))]);
  edgeAt=l=>{
   let hit=null;
   for(const [w,p] of lines)for(let k=1;k<p.length;k++){
    const [a,b]=[p[k-1],p[k]];if((a[0]-l)*(b[0]-l)>0||a[0]===b[0])continue;
    const t=a[1]+(b[1]-a[1])*(l-a[0])/(b[0]-a[0]),half=w*Math.hypot(b[0]-a[0],b[1]-a[1])/Math.abs(b[0]-a[0]);
    if(t-half>depth/2+25&&t+half<150&&(!hit||t-half<hit[0]))hit=[t-half,t+half];
   }
   return hit;
  };
  front=edgeAt(0);
 }
 const hall=(t1+t2)/2,wide=27;
 const cut=(ring,keep)=>{
  const out=[];
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length],p=keep(...to(...a)),q=keep(...to(...b));
   if(p>=0)out.push(a);
   if(p>=0!==q>=0){const k=p/(p-q);out.push([a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k])}
  }
  return out;
 };
 const edge=15.6,back=hall-12.4;
 const wings=[cut(school,l=>-edge-l),cut(school,l=>l-edge),cut(cut(cut(school,(l,t)=>back-t),l=>l+edge),l=>edge-l)].filter(r=>r.length>2&&ringSize(r)>30);
 // The central bay of the gate range stands open, so the axis can be walked.
 const flanks=[-1,1].map(s=>[[s*W/2,-depth/2],[s*1.95,-depth/2],[s*1.95,depth/2],[s*W/2,depth/2]].map(p=>at(...p)));
 return {gate:g,school:y,ux,uz,W,depth,at,to,bank:edgeAt,front,hall,court:t1,wide,
  wings,flanks,
  inHall:(x,z,pad=0)=>{const [l,t]=to(x,z);return Math.abs(l)<14.05+pad&&Math.abs(t-hall)<10.85+pad},
  clear:(x,z)=>{const [l,t]=to(x,z);return Math.abs(l)<wide+2&&t>t1-24&&t<(front?front[0]:46)||!!front&&Math.abs(l)<58&&t>=front[0]-6&&t<front[1]+7}};
})();
// District walk: down the street east of the temple, across the forecourt, then up the axis to the main hall.
// Every leg must stay clear of mapped walls and water. Otherwise the mapped sample route is kept.
if(temple?.front){
 const {at,hall,front,gate,school}=temple,quay=front[0]-4.5;
 const solid=D.buildings.flatMap((b,i)=>Math.hypot(b[0]-at(0,0)[0],b[1]-at(0,0)[1])>420||b[3]>5||isPavilion(b)?[]:i===gate?temple.flanks:i===school?temple.wings:[b[4][0]]);
 const water=D.areas.filter(a=>a[0]==='w').map(a=>a[2][0]);
 const gap=(p,r)=>{let m=1e9;for(let k=0;k<r.length;k++){const a=r[k],b=r[(k+1)%r.length],X=b[0]-a[0],Z=b[1]-a[1],t=T.MathUtils.clamp(((p[0]-a[0])*X+(p[1]-a[1])*Z)/(X*X+Z*Z||1),0,1);m=Math.min(m,Math.hypot(a[0]+X*t-p[0],a[1]+Z*t-p[1]))}return m};
 const free=p=>solid.every(r=>!inside(p,r)&&gap(p,r)>1.3)&&water.every(r=>!inside(p,r)&&gap(p,r)>1.3);
 const leg=(a,b)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]));for(let k=0;k<=n;k++)if(!free([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]))return false;return true};
 const full=[[94.8,-113.4],[81,-65.5],[61,-4],[56.5,12],[51,36],[43,51],[30,57],[8,quay-3],[2.5,quay-.6],[0,quay-3],[0,hall+26.5]].map(p=>at(...p));
 let from=full.length-1;while(from&&leg(full[from-1],full[from]))from--;
 const points=full.slice(from),length=points.reduce((s,p,k)=>k?s+Math.hypot(p[0]-points[k-1][0],p[1]-points[k-1][1]):0,0);
 if(length>70){
  temple.walk={points,length:Math.round(length),name:tr('夫子庙中轴线','Fuzimiao axis'),axis:true};
  if(local)D.route=temple.walk;
 }
}
const masonry=new Set((D.context?.walls||[]).filter(w=>/wall|gate|fort/.test(w.kind)).flatMap(w=>w.building_ids||[]));
const rampart=colors([0xaaa596,0xa39e90,0xb0ab9d]);
// Unnamed outer shells of a named public venue share its light finish.
const named=D.buildings.filter(b=>venue.test(b[6]||'')&&b[2]<60);
const shellOf=b=>!b[6]&&b[2]<60&&named.some(v=>Math.abs(v[0]-b[0])<90&&Math.abs(v[1]-b[1])<90&&inside(v,b[4][0]));
const estate=colors([0xc2b8a8,0xd9b69c,0xd9cdb4,0xf1e8da,0xe5d5c0,0xe7ddce,0xebebdf,0xc3c6c3,0xc7ada0,0xf4ebe2,0xcfc6b5,0xd6bfac]);
const officeGL=colors([0x5a92a6,0x7ba9b5,0x678990,0x789ea8,0xadc0be,0x828e96,0x608d99,0x8ca6b8,0x7b8ca2,0x95a5ac]);
const officeTrim=colors([0x969b9c,0x87969e,0xa5b2b9,0xb6ac98,0xded4c2,0x968c7d,0x9cabb4,0xc5c5bc]);
const goldenGlass=new T.Color(0x6595a6);
function appearance(b){
 const [x,z,h,lo,r,id,,,,use]=b;
 if(masonry.has(id))return {style:'public',shell:rampart[0],roofTone:rampart[2],low:false,gain:1,solid:true};
 if(isOld(b)){
  let k=0;for(const ch of String(id))k=(Math.imul(k,31)+ch.charCodeAt(0))>>>0;
  const red=temple&&D.buildings[temple.gate]===b;
  if(isLane(b))return {style:lookOld.facade==='shop'?'old':lookOld.facade,shell:laneWalls[laneWall(b)],roofTone:laneRoofs[laneRoof(b)],low:false,old:lanePitched,lane:true,gain:1+(k%7)*.012};
  return {style:'old',shell:red?new T.Color(0x9c4a38):plaster[k%3],roofTone:slate[(k>>>4)%3],low:false,old:true,solid:red,gain:.97+(k%7)*.012};
 }
 // A common neighborhood tone plus small variations for individual buildings.
 const cell=(Math.imul(Math.floor(x/185),137)^Math.imul(Math.floor(z/185),419))>>>0;
 let n=0;for(const ch of String(id))n=(Math.imul(n,31)+ch.charCodeAt(0))>>>0;
 n=Math.imul(n^(n>>>8),0x9e3779b1)>>>0;
 // Neighbours in one estate share a tone. Offices differ from one another.
 const pick=arr=>arr[cell%arr.length],own=arr=>arr[(n>>>10)%arr.length];
 const fact=recorded(b)||{};
 const factory=['industrial','warehouse','factory'].includes(use);
 const hall=h<60&&(venue.test(b[6]||'')||shellOf(b));
 const office=!hall&&(use==='office'||use==='hotel'||(use==='commercial'&&h>=26)||(!use&&(h>=112||(h>=52&&n%10<4))));
  const wide=ringSize(r[0]),shop=!hall&&!office&&h<60&&(['commercial','retail'].includes(use)&&wide>1500||!use&&wide>3000);
 const home=!hall&&(homes.has(use)||(!use&&!office&&!shop));
 const tint=fact.w&&new T.Color(fact.w);
 const bluish=tint&&tint.b>tint.r*1.18;
 let style=hall||factory?'public':shop?'mall':office?['curtain','bands','ribs','curtain','public','grid'][n%6]:home?(h>=30?'flats':'home'):'public';
 if(D.nj&&!fact.k){
  if(office&&h>95)style=['curtain','bands','curtain','ribs','curtain','weave','curtain'][n%7];
  if(office&&h>205)style='curtain';
  if(h>28&&home&&n%7===0)style='bands';
  if(['w948571433','w782590473','w782590472','w957030079'].includes(id))style='curtain'
 }
 if(bluish&&h>=30)style='curtain';
 if(fact.k)style=fact.k==='plain'?'public':fact.k;
 const low=!fact.k&&h<=(D.nj&&home&&cell%4!==2?22:15)&&fact.f!=='flat'&&(home||fact.f==='pitched');
 let shell=tint||(hall?new T.Color(0xf6f2ea):style==='curtain'?own(lookCity.glass?metal:tower):office||shop?own(n%3?stone:lime):h>=30?pick(lookCity.walls?lime:block):pick(lime));
 if(D.nj&&!tint){
  // Sibling towers share a finish. Other blocks draw from related families.
  if(!lookCity.glass&&style==='curtain')shell=own(officeGL);
  else if(!lookCity.walls&&home&&h>16) shell=estate[(cell+(n%6===0?1:0))%estate.length];
  else if(!lookCity.walls&&(office||shop))shell=own(officeTrim);
  if(!lookCity.glass&&['w948571433','w782590473','w782590472','w957030079'].includes(id)) shell=goldenGlass;
 }
 const roofTone=fact.r?new T.Color(fact.r):hall?new T.Color(0xdfe4e5):office||factory?own(steel):low?(D.nj&&!lookCity.lowRoofs&&cell%7===0?pick(brick):pick(tile)):D.nj&&home&&h<24&&!lookCity.roofs&&cell%4===1?pick(tile):pick(concrete);
 return {style,shell,roofTone,low,gain:tint?1:.95+(n%101)*.001,solid:fact.k==='plain',crown:fact.t==='crown',floors:fact.n,told:!!fact.k};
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
// The mapped outline of the TV tower is its podium. Draw a tower on it instead of one 318 m block.
if(+D.id===1799962)for(const b of D.buildings)if(b[6]==='南京广播电视塔'&&b[2]>250)b[8]='mast';
const bins=new Map();
for(const [i,b] of D.buildings.entries()){
 const [x,z,h,lo,r,id,name,src,mark]=b;
 if(['arches','spire','pagoda9','gate','pagoda','stadium','mast'].includes(mark)){landmark(b,i);continue}
 if(D.nj&&['w187714512','w948571433','w782590473','w782590472','w957030079','w1513382606','w780464497','w1301039018'].includes(id))commercialCrown(b,i);
 if(D.nj&&(id==='w94496403'||id==='w94496473'))companionHall(b,i);
 if(isPavilion(b))continue; // Drawn open, on posts, with the old-quarter roofs.
 const finish=appearance(b);
 const k=finish.style+'/'+Math.floor(x/2000)+'/'+Math.floor(z/2000);
 if(!bins.has(k))bins.set(k,[]);
 if(temple&&i===temple.school)for(const ring of temple.wings)bins.get(k).push([i,finish,[ring]]);
 else if(temple&&i===temple.gate)for(const ring of temple.flanks)bins.get(k).push([i,finish,[ring]]);
 else bins.get(k).push([i,finish]);
}
const DARK=new T.Color(0x3b4247),SLOT=new T.Color(0x5d7382);
function makeBlock(entries){
 const p=[],c=[],uv=[],ix=[];
 for(const [i,finish,part] of entries){
  const [cx,cz,h,minH,mapped]=D.buildings[i],r=part||mapped;const grade=groundAt(cx,cz),lo=minH+(grade>0&&!minH?Math.min(grade,...r[0].map(q=>groundAt(q[0],q[1]))):grade);
  const {style,shell,roofTone,low,gain,solid,old,lane,crown,floors:storeys,told}=finish,drop=old?oldRise(D.buildings[i]):0;
  const start=p.length,peak=h+grade;
  const rise=low?houseRoof(r,h,minH,p,peak):0;
  if(!rise)roof(r,peak-drop,p);
  const top=peak-rise-drop;
  for(let a=start;a<p.length;a+=3){
   // The last two triangles close the gable ends with the same finish as the walls.
   const color=rise&&a>=p.length-18?shell:roofTone;
   c.push(color.r*gain,color.g*gain,color.b*gain);
   uv.push(.015,.03);
  }
  const near=Math.hypot(cx-D.center[0],cz-D.center[1])<4200;
  const band=crown?Math.min(16,(top-lo)*.075):near&&top-lo>12&&!rise&&!old&&!lane?Math.min(1.6,(top-lo)*.047):0;
  function side(x,z,X,Z,base,end,fill,scale,windows){
   p.push(x,base,z,x,end,z,X,base,Z,X,base,Z,x,end,z,X,end,Z);
   const length=Math.hypot(X-x,Z-z);
   const glass=style==='glass',wide=glass||style==='curtain'||style==='mall';
   if(windows&&length>2.1&&end-base>2.65){
    const width=Math.max(1,Math.round(length/(wide?8:old?5.2:style==='grid'||style==='weave'?9.6:7.1)));
    const floors=Math.max(1,storeys?Math.round(storeys*(end-base)/(top-lo)):Math.round((end-base)/(wide||old&&!lane||['bands','ribs','grid','weave','public'].includes(style)?4:lane?3.1:3.2)));
    uv.push(0,0,0,floors,width,0,width,0,0,floors,width,floors);
   }else for(let t=0;t<6;t++)uv.push(.015,.03);
   for(let t=0;t<6;t++){
    const f=scale*((t===0||t===2||t===3)&&windows ? .76 : 1);
    c.push(fill.r*f,fill.g*f,fill.b*f);
   }
  }
  const widest=told?Math.max(...r[0].map((q,j)=>{const w=r[0][(j+1)%r[0].length];return Math.hypot(w[0]-q[0],w[1]-q[1])})):0;
  for(const ring of r){
   for(let j=0;j<ring.length;j++){
    const [x,z]=ring[j],[X,Z]=ring[(j+1)%ring.length];
    const span=Math.hypot(X-x,Z-z),pier=told&&(style==='grid'||style==='weave')?Math.min(4.2,span*.13):0;
    if(D.nj&&!rise&&!old&&!lane&&r.length===1&&h>36&&minH===0&&near&&!crown&&style!=='public'&&span>2.4){
     const edgeHeight=h>100?1.3:.85;
     side(x,z,X,Z,peak,peak+edgeHeight,shell,gain*.98,false);
    }
    if(pier&&span>14){ // Solid corner piers frame the windowed bay
     const at=t=>[x+(X-x)*t,z+(Z-z)*t],a=at(pier/span),e=at(1-pier/span);
     side(x,z,...a,lo,top,shell,gain,false);side(...a,...e,lo,top-band,shell,gain,!solid);side(...e,X,Z,lo,top,shell,gain,false);
     side(...a,...e,top-band,top-band*.62,DARK,1,false);side(...a,...e,top-band*.62,top,shell,gain*1.04,false);
     continue;
    }
    // Narrow faces stay solid. On the shifted-window type they are dark glazed corner slots.
    if(pier&&style==='weave'&&span<widest*.4){side(x,z,X,Z,lo,top-band*.5,SLOT,1,false);continue}
    side(x,z,X,Z,lo,top-band,shell,gain,!solid&&!(pier&&span<widest*.6));
    if(crown){side(x,z,X,Z,top-band,top,shell,gain*1.08,false);continue}
    if(band){
     side(x,z,X,Z,top-band,top-band*.26,roofTone,gain*.8,false);
     side(x,z,X,Z,top-band*.26,top,shell,gain*1.08,false);
    }
   }
  }
  if(!rise&&h>=21&&minH===0&&r.length===1&&style!=='public'&&style!=='mall'&&!old&&!crown){
   const [xs,zs]=[0,1].map(k=>r[0].map(q=>q[k])),w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs);
   if(Math.min(w,d)>11&&Math.hypot(cx-D.center[0],cz-D.center[1])<14000){
    // Align with the longest wall and stay well inside the footprint.
    let e=0,ux=1,uz=0;for(let j=0;j<r[0].length;j++){const a=r[0][j],b=r[0][(j+1)%r[0].length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>e){e=l;ux=(b[0]-a[0])/l;uz=(b[1]-a[1])/l}}
    const U=Math.min(8,Math.min(w,d)*.2),V=Math.min(5,Math.min(w,d)*.14),y=top+Math.min(5.4,2.4+h*.028);
    const q=[[-U,-V],[U,-V],[U,V],[-U,V]].map(([s,t])=>[cx+ux*s-uz*t,cz+uz*s+ux*t]);
    if(q.every(v=>inside(v,r[0]))){
     // A recessed louvre below the equipment roof. Keep the mapped footprint.
     if(h>=38&&near){
      const foot=q.map(([a,b])=>[cx+(a-cx)*1.24,cz+(b-cz)*1.24]);
      if(foot.every(v=>inside(v,r[0]))){
       for(let j=0;j<4;j++)side(...foot[j],...foot[(j+1)%4],top,top+.64,roofTone,gain*.59,false);
       const at=p.length;
       roof([foot],top+.64,p);
       for(let j=at;j<p.length;j+=3){uv.push(.015,.03);c.push(roofTone.r*.8,roofTone.g*.8,roofTone.b*.8)}
      }
     }
     for(let j=0;j<4;j++)side(...q[j],...q[(j+1)%4],top,y,shell,gain*.94,false);
     p.push(q[0][0],y,q[0][1],q[1][0],y,q[1][1],q[2][0],y,q[2][1],q[0][0],y,q[0][1],q[2][0],y,q[2][1],q[3][0],y,q[3][1]);
     for(let t=0;t<6;t++){uv.push(.015,.03);c.push(roofTone.r*gain,roofTone.g*gain,roofTone.b*gain)}
    }
   }
  }
  for(let a=start;a<p.length;a+=9)ix.push(i);
 }
 const g=buffered(p);g.setAttribute('color',new T.Float32BufferAttribute(c,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 const m=mesh(blocks,g,walls[entries[0][1].style]);m.userData.original=m.material;m.userData.ids=new Uint32Array(ix);
}
const remainder={};
for(const group of bins.values()){
 if(group.length>60)makeBlock(group);
 else (remainder[group[0][1].style]||=[]).push(...group);
}
for(const group of Object.values(remainder))if(group.length)makeBlock(group);
// @CITYFORGE-2-STRUCTURES@
function landmark(b,i){
 const [x,z,h,lo,r,id,name,src,mark]=b;
 const ring=r[0],X=ring.map(q=>q[0]),Z=ring.map(q=>q[1]);
 let w=Math.max(4,Math.max(...X)-Math.min(...X)),d=Math.max(4,Math.max(...Z)-Math.min(...Z));
 const group=new T.Group();group.position.set(x,.5+groundAt(x,z),z);models.add(group);
 const cube=(w,h,d,dx,y,dz,c)=>mesh(group,new T.BoxGeometry(w,h,d),paint(c),dx,y+h/2,dz);
 if(mark==='arches'||mark==='stadium'){
  if(mark==='arches'){
   if(d>w){[w,d]=[d*.86,w];group.rotation.y=Math.PI/2}
   olympicKit(group,w,d,h);
  }else{
  // Lathe profiles are normalised to the mapped footprint. Seats, roof ribs and paving are schematic.
  const bowl=(pts,c)=>{const m=mesh(group,new T.LatheGeometry(pts.map(([q,y])=>new T.Vector2(q,y)),72),paint(c));m.scale.set(w,1,d);return m};
  bowl([[0,.5],[.60,.5],[.615,0]],0xd6d3c8);
  bowl([[.445,0],[.472,h*.42],[.497,h*.80],[.488,h*.95],[.452,h*1.02],[.315,h*.93],[.312,h*.88]],0xf3f5f4);
  bowl([[.478,h*.84],[.385,h*.52],[.375,h*.46],[.262,2.4]],0x3f79b8);
  bowl([[.445,h*.02],[.449,h*.12],[.462,h*.30]],0x9db1bd);
  bowl([[0,1.7],[.262,1.9]],0xb8563f);bowl([[0,2],[.214,2.05]],0x4f9a5b);
  const ribs=[];
  for(let j=0;j<48;j++){
   const t=j/48*Math.PI*2,e=.0065;
   const q=(R,y,k)=>[Math.cos(t+k*e/R)*R*w,y,Math.sin(t+k*e/R)*R*d];
   const A=q(.322,h*.945,-1),B=q(.322,h*.945,1),C=q(.448,h*1.03,-1),E=q(.448,h*1.03,1);ribs.push(...A,...C,...B,...B,...C,...E);
  }
  const ribGeo=buffered(ribs);ribGeo.computeVertexNormals();mesh(group,ribGeo,paint(0xb9c6cc));
  for(let j=0;j<9;j++)cube(w*.036,.3,d*.225,(j-4)*w*.036,2.1,0,j%2?0x67ad66:0x58a05c);
  const circle=mesh(group,new T.RingGeometry(w*.026,w*.029,32),paint(0xf0f4e8),0,2.6,0);circle.rotation.x=-Math.PI/2;
  for(const k of [-1,1]){cube(w*.003,.15,d*.225,k*w*.161,2.4,0,0xf0f4e8);cube(w*.324,.15,d*.003,0,2.4,k*d*.112,0xf0f4e8)}
  cube(w*.003,.15,d*.225,0,2.4,0,0xf0f4e8);
  }
 }else if(mark==='spire'){
  purpleTower(group,h,w,d,ring,x,z);
 }else if(mark==='mast'){
  // Published: 318.5 m, three legs held close around a hollow core, saucer-shaped decks, six-storey podium. Proportions are schematic.
  const turn=(pts,c,n=40)=>mesh(group,new T.LatheGeometry(pts.map(([q,y])=>new T.Vector2(q,y)),n),paint(c));
  const R=Math.min(w,d)/2,neck=h*.55;
  turn([[R*.98,0],[R*.98,20],[R,20],[R,21.5],[R*.6,22],[0,22]],0xe6e2d8);
  for(let k=0;k<5;k++)turn([[R*.985,3+k*3.5],[R*.985,5.2+k*3.5]],0x5f8299);
  for(let j=0;j<3;j++){
   // Each leg is a tapering wedge leaning in towards the core.
   const a=j*Math.PI*2/3+Math.PI/6,c=Math.cos(a),e=Math.sin(a),p=[];
   const ring=t=>{const q=R*.62*Math.pow(1-t,1.7)+4.6,W=4.6*(1-t)+2.6,V=5*(1-t)+3;return [[-V,-W],[V,-W],[V,W],[-V,W]].map(([u,v])=>[(q+u)*c-v*e,neck*t,(q+u)*e+v*c])};
   let last=ring(0);
   for(let k=1;k<=16;k++){const next=ring(k/16);for(let m=0;m<4;m++){const n=(m+1)%4;p.push(...last[m],...next[m],...last[n],...last[n],...next[m],...next[n])}last=next}
   const g=buffered(p);g.computeVertexNormals();mesh(group,g,new T.MeshLambertMaterial({color:0xdcdad2,side:T.DoubleSide}));
  }
  for(const t of [.24,.5,.76]){const q=R*.62*Math.pow(1-t,1.7)+7;turn([[0,neck*t-1.6],[q,neck*t-1.6],[q,neck*t+1.6],[0,neck*t+1.6]],0xcac8c0,6)}
  turn([[4.6,neck*.2],[4.2,neck],[3.6,h*.78]],0xd3d1c9,16);
  turn([[5,neck-9],[13,neck-3],[19,neck+2]],0xe9e6dd);turn([[19,neck+2],[19.4,neck+7]],0x4f7d9a);turn([[19.4,neck+7],[20.4,neck+7.4],[20.4,neck+9],[17,neck+9.4]],0xe9e6dd);
  turn([[17,neck+9.4],[16.4,neck+14]],0x4f7d9a);turn([[16.4,neck+14],[17,neck+14.5],[11,neck+18],[4,neck+20]],0xe9e6dd);
  turn([[3.8,h*.745],[8,h*.757],[8.4,h*.772],[6,h*.782],[2.6,h*.79]],0xe9e6dd,28);
  for(let k=0;k<6;k++){const y=h*(.785+.215*k/6),l=h*.215/6,q=2.4-k*.33;mesh(group,new T.CylinderGeometry(q-.3,q,l,10),paint(k%2?0xf0ede6:0xc8483a),0,y+l/2,0)}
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
const toSegment=(x,z,a,b)=>{const X=b[0]-a[0],Z=b[1]-a[1],t=T.MathUtils.clamp(((x-a[0])*X+(z-a[1])*Z)/(X*X+Z*Z||1),0,1);return Math.hypot(a[0]+X*t-x,a[1]+Z*t-z)};
let route=D.route;const c=D.center;
let path=new T.CurvePath();const track=new T.Group(),trail=new T.Group(),decks=[],walkStops=[];scene.add(track,trail);
if(route){
 const p=route.points;
 const lane=[];
 for(let i=1;i<p.length;i++){
  path.add(new T.LineCurve3(vec(p[i-1]),vec(p[i])));
  strip(lane,p[i-1],p[i],.65,route.axis?.6:.52);
 }
 const line=batch(track,lane,0xd49c56);
 if(route.axis)line.renderOrder=1; // Drawn over the forecourt paving, still hidden by walls.
 // Stylised street trees. Positions are illustrative, never surveyed.
 const count=route.axis?0:Math.floor(route.length/14),tree=new T.InstancedMesh(new T.DodecahedronGeometry(2.15,0),paint(0x57865d),count*2);
 const trunks=new T.InstancedMesh(new T.CylinderGeometry(.19,.23,4,6),paint(0x93684d),count*2);
 for(let j=0;j<count;j++){
  const t=(j+.5)/count,q=path.getPoint(t),dir=path.getPoint(Math.min(1,t+.002)).sub(q).normalize();
  for(const sign of [-1,1]){
   const offset=sign*5.8,X=q.x+dir.z*offset,Z=q.z-dir.x*offset,ix=j*2+(sign===1?1:0);
   const matrix=new T.Matrix4().makeScale(1,1.1+(j%3)*.16,1);
   tree.setMatrixAt(ix,matrix.setPosition(X,5.2+groundAt(X,Z),Z));trunks.setMatrixAt(ix,matrix.identity().setPosition(X,2+groundAt(X,Z),Z));
  }
 }
 // No street tree stands in water or inside a house.
 const nearby=p.length?D.buildings.filter(b=>b[3]<8&&Math.hypot(b[0]-p[0][0],b[1]-p[0][1])<route.length+160).map(b=>b[4][0]):[];
 const streams=D.roads.filter(r=>r[0]===7),ponds=D.areas.filter(a=>a[0]==='w').map(a=>a[2]),none=new T.Matrix4().makeScale(0,0,0),spot=new T.Matrix4();
 for(let k=0;k<count*2;k++){
  trunks.getMatrixAt(k,spot);const X=spot.elements[12],Z=spot.elements[14];
  if(ponds.some(q=>within([X,Z],q[0])&&!q.slice(1).some(h=>within([X,Z],h)))||nearby.some(q=>within([X,Z],q))||
   streams.some(r=>r[2].some((b,n)=>n&&toSegment(X,Z,r[2][n-1],b)<r[1]/2+.4))){trunks.setMatrixAt(k,none);tree.setMatrixAt(k,none)}
 }
 track.add(tree,trunks);
 $('dist').max=route.length;
}
// Cache one small directional shadow map for the active neighborhood.
const size=Math.min(renderer.capabilities.maxTextureSize,innerWidth<680||D.quality==="light"?1024:2048);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFShadowMap;
light.castShadow=true;
light.shadow.mapSize.set(size,size);
light.shadow.normalBias=.015;light.shadow.bias=-.00056;
light.shadow.autoUpdate=false;light.shadow.needsUpdate=true;
const groundShade=mesh(scene,new T.PlaneGeometry(1,1),new T.ShadowMaterial({
 color:0x253143,opacity:.41,depthWrite:false
}));
groundShade.rotation.x=-Math.PI/2;groundShade.receiveShadow=true;
for(const group of [blocks,models,track])group.traverse(m=>{
 if(m.isMesh&&m.material.isMeshLambertMaterial){
  m.castShadow=true;m.receiveShadow=true;
 }
});
let lastSun='';

function setLandscape(distance, regional, whiteMode) {
  if (setLandscape._apply) setLandscape._apply(distance, regional, whiteMode);
}

(() => {
  'use strict';

  const groundY = (x, z) => {
    if (typeof groundAt !== 'function') return 0;
    const y = groundAt(x, z);
    return Number.isFinite(y) ? y : 0;
  };

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  };

  const bbox = Array.isArray(D && D.bbox) && D.bbox.length >= 4 ? D.bbox : [-500, -500, 500, 500];
  const [boxLeft, boxTop, boxRight, boxBottom] = bbox;
  const mapCenter = Array.isArray(D && D.center) && D.center.length >= 2
    ? D.center
    : [(boxLeft + boxRight) * 0.5, (boxTop + boxBottom) * 0.5];
  const areasRaw = Array.isArray(D && D.areas) ? D.areas : [];
  const roadsRaw = Array.isArray(D && D.roads) ? D.roads : [];
  const buildingsRaw = Array.isArray(D && D.buildings) ? D.buildings : [];
  const waterHex = typeof water === 'number' ? water : 0x579fad;
  const sunDir = (typeof sunVector !== 'undefined' && sunVector && sunVector.isVector3)
    ? sunVector.clone().normalize()
    : new T.Vector3(3.1, 7, 6.4).normalize();

  // ---------------- Deterministic PRNG & 2D Noise ----------------
  function hash32(x) {
    x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
    x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
    return (x ^ (x >>> 16)) >>> 0;
  }

  function hashStr(str, seed) {
    let h = seed >>> 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
    }
    return hash32(h);
  }

  function hash2D(ix, iz, seed) {
    return hash32(Math.imul(ix, 374761393) ^ Math.imul(iz, 668265263) ^ seed);
  }

  function makeRng(seed) {
    let s = (seed >>> 0) || 0x6d2b79f5;
    return () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const baseSeed = hash32(
    hashStr(D && D.title, 0x9e3779b1) ^
    Math.imul(Math.round(boxLeft), 131) ^
    Math.imul(Math.round(boxTop), 419) ^
    Math.imul(areasRaw.length, 1009) ^
    Math.imul(roadsRaw.length, 2719) ^
    Math.imul(buildingsRaw.length, 4999)
  );

  function valueNoise2D(x, z, seed) {
    const ix = Math.floor(x), iz = Math.floor(z);
    const fx = x - ix, fz = z - iz;
    const ux = fx * fx * (3 - 2 * fx);
    const uz = fz * fz * (3 - 2 * fz);
    const n00 = hash2D(ix, iz, seed) / 4294967296;
    const n10 = hash2D(ix + 1, iz, seed) / 4294967296;
    const n01 = hash2D(ix, iz + 1, seed) / 4294967296;
    const n11 = hash2D(ix + 1, iz + 1, seed) / 4294967296;
    const a = n00 + (n10 - n00) * ux;
    const b = n01 + (n11 - n01) * ux;
    return a + (b - a) * uz;
  }

  function fbm2D(x, z, seed) {
    return valueNoise2D(x, z, seed) * 0.65 +
      valueNoise2D(x * 2.13 + 17.3, z * 2.13 - 9.1, seed ^ 0x517cc1b7) * 0.35;
  }

  // ---------------- 2D Geometry & Spatial Index ----------------
  function cleanRing(ring) {
    if (!Array.isArray(ring) || ring.length < 3) return null;
    const out = [];
    for (let i = 0; i < ring.length; i++) {
      const pt = ring[i];
      if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) continue;
      const prev = out.length ? out[out.length - 1] : null;
      if (!prev || Math.hypot(pt[0] - prev[0], pt[1] - prev[1]) > 1e-4) {
        out.push([pt[0], pt[1]]);
      }
    }
    if (out.length > 1 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) <= 1e-4) {
      out.pop();
    }
    return out.length >= 3 ? out : null;
  }

  function cleanRings(rings) {
    if (!Array.isArray(rings) || !rings.length) return null;
    const outer = cleanRing(rings[0]);
    if (!outer) return null;
    const out = [outer];
    for (let i = 1; i < rings.length; i++) {
      const hole = cleanRing(rings[i]);
      if (hole) out.push(hole);
    }
    return out;
  }

  function ringBounds(ring) {
    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < ring.length; i++) {
      const x = ring[i][0], z = ring[i][1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
    }
    return [minX, minZ, maxX, maxZ];
  }

  function ringAbsArea(ring) {
    let a = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
    }
    return Math.abs(a) * 0.5;
  }

  function pointInRing(x, z, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], zi = ring[i][1];
      const xj = ring[j][0], zj = ring[j][1];
      if (((zi > z) !== (zj > z)) && (x < ((xj - xi) * (z - zi)) / (zj - zi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }

  function pointInPoly(x, z, poly) {
    if (x < poly.minX || x > poly.maxX || z < poly.minZ || z > poly.maxZ) return false;
    if (!pointInRing(x, z, poly.rings[0])) return false;
    for (let h = 1; h < poly.rings.length; h++) {
      const hb = poly.ringBoxes[h];
      if (x >= hb[0] && x <= hb[2] && z >= hb[1] && z <= hb[3] && pointInRing(x, z, poly.rings[h])) {
        return false;
      }
    }
    return true;
  }

  function distSqPointToSeg(px, pz, ax, az, bx, bz) {
    const dx = bx - ax, dz = bz - az;
    const lenSq = dx * dx + dz * dz;
    if (lenSq <= 1e-12) {
      const ex = px - ax, ez = pz - az;
      return ex * ex + ez * ez;
    }
    let t = ((px - ax) * dx + (pz - az) * dz) / lenSq;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const cx = ax + dx * t - px, cz = az + dz * t - pz;
    return cx * cx + cz * cz;
  }

  function isNearRings(px, pz, rings, ringBoxes, pad) {
    const padSq = pad * pad;
    for (let r = 0; r < rings.length; r++) {
      const bb = ringBoxes[r];
      if (px < bb[0] - pad || px > bb[2] + pad || pz < bb[1] - pad || pz > bb[3] + pad) continue;
      const ring = rings[r];
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        if (distSqPointToSeg(px, pz, ring[j][0], ring[j][1], ring[i][0], ring[i][1]) < padSq) {
          return true;
        }
      }
    }
    return false;
  }

  function createGrid(cellSize) {
    const cells = new Map();
    let queryStamp = 0;
    const keyOf = (cx, cz) => (cx + 131072) * 262144 + (cz + 131072);
    return {
      cellSize,
      insertBBox(minX, minZ, maxX, maxZ, item) {
        const x0 = Math.floor(minX / cellSize), x1 = Math.floor(maxX / cellSize);
        const z0 = Math.floor(minZ / cellSize), z1 = Math.floor(maxZ / cellSize);
        for (let cx = x0; cx <= x1; cx++) {
          for (let cz = z0; cz <= z1; cz++) {
            const k = keyOf(cx, cz);
            let arr = cells.get(k);
            if (!arr) { arr = []; cells.set(k, arr); }
            arr.push(item);
          }
        }
      },
      insertSeg(ax, az, bx, bz, pad, item) {
        const len = Math.hypot(bx - ax, bz - az);
        const steps = Math.max(1, Math.ceil(len / (cellSize * 1.5)));
        for (let s = 0; s < steps; s++) {
          const t0 = s / steps, t1 = (s + 1) / steps;
          const sx0 = ax + (bx - ax) * t0, sz0 = az + (bz - az) * t0;
          const sx1 = ax + (bx - ax) * t1, sz1 = az + (bz - az) * t1;
          const x0 = Math.floor((Math.min(sx0, sx1) - pad) / cellSize);
          const x1 = Math.floor((Math.max(sx0, sx1) + pad) / cellSize);
          const z0 = Math.floor((Math.min(sz0, sz1) - pad) / cellSize);
          const z1 = Math.floor((Math.max(sz0, sz1) + pad) / cellSize);
          for (let cx = x0; cx <= x1; cx++) {
            for (let cz = z0; cz <= z1; cz++) {
              const k = keyOf(cx, cz);
              let arr = cells.get(k);
              if (!arr) { arr = []; cells.set(k, arr); }
              if (arr.length === 0 || arr[arr.length - 1] !== item) arr.push(item);
            }
          }
        }
      },
      queryPoint(px, pz, pad, visitor) {
        const stamp = ++queryStamp;
        const x0 = Math.floor((px - pad) / cellSize), x1 = Math.floor((px + pad) / cellSize);
        const z0 = Math.floor((pz - pad) / cellSize), z1 = Math.floor((pz + pad) / cellSize);
        for (let cx = x0; cx <= x1; cx++) {
          for (let cz = z0; cz <= z1; cz++) {
            const arr = cells.get(keyOf(cx, cz));
            if (!arr) continue;
            for (let i = 0; i < arr.length; i++) {
              const item = arr[i];
              if (item.stamp === stamp) continue;
              item.stamp = stamp;
              if (visitor(item) === true) return true;
            }
          }
        }
        return false;
      }
    };
  }

  // ---------------- Parse & Index Areas, Roads, Buildings ----------------
  const buildingGrid = createGrid(48);
  for (let i = 0; i < buildingsRaw.length; i++) {
    const b = buildingsRaw[i];
    if (!b || !Array.isArray(b[4])) continue;
    const rings = cleanRings(b[4]);
    if (!rings) continue;
    const ringBoxes = rings.map(ringBounds);
    const [minX, minZ, maxX, maxZ] = ringBoxes[0];
    const item = { minX, minZ, maxX, maxZ, rings, ringBoxes, stamp: 0 };
    buildingGrid.insertBBox(minX, minZ, maxX, maxZ, item);
  }

  const waterPolys = [];
  const largeWaterPolys = [];
  const waterGrid = createGrid(72);
  const waterEdgeGrid = createGrid(64);

  const greenPolys = [];
  const largeGreenPolys = [];
  const greenGrid = createGrid(72);

  function addPolyToGrid(poly, grid, largeList) {
    const nx = Math.ceil((poly.maxX - poly.minX) / grid.cellSize) + 1;
    const nz = Math.ceil((poly.maxZ - poly.minZ) / grid.cellSize) + 1;
    if (nx * nz > 144) largeList.push(poly);
    else grid.insertBBox(poly.minX, poly.minZ, poly.maxX, poly.maxZ, poly);
  }

  for (let i = 0; i < areasRaw.length; i++) {
    const area = areasRaw[i];
    if (!area) continue;
    const kind = area[0];
    if (kind !== 'g' && kind !== 'w') continue;
    const rings = cleanRings(area[2]);
    if (!rings) continue;
    const ringBoxes = rings.map(ringBounds);
    const [minX, minZ, maxX, maxZ] = ringBoxes[0];
    let netArea = ringAbsArea(rings[0]);
    for (let h = 1; h < rings.length; h++) netArea -= ringAbsArea(rings[h]);
    if (netArea < 16) continue;
    const poly = {
      kind,
      tag: typeof area[1] === 'string' ? area[1].toLowerCase() : '',
      precinct: builtUp.get(area),
      rings,
      ringBoxes,
      minX, minZ, maxX, maxZ,
      area: netArea,
      cx: (minX + maxX) * 0.5,
      cz: (minZ + maxZ) * 0.5,
      stamp: 0
    };
    if (kind === 'w') {
      waterPolys.push(poly);
      addPolyToGrid(poly, waterGrid, largeWaterPolys);
      for (let r = 0; r < rings.length; r++) {
        const ring = rings[r];
        for (let p = 0, q = ring.length - 1; p < ring.length; q = p++) {
          const ax = ring[q][0], az = ring[q][1], bx = ring[p][0], bz = ring[p][1];
          const len = Math.hypot(bx - ax, bz - az);
          if (len < 0.5) continue;
          const seg = { ax, az, bx, bz, len, hw: 0, isRiver: false, stamp: 0 };
          waterEdgeGrid.insertSeg(ax, az, bx, bz, 2, seg);
        }
      }
    } else {
      greenPolys.push(poly);
      addPolyToGrid(poly, greenGrid, largeGreenPolys);
    }
  }

  const roadGrid = createGrid(48);
  const riverRoads = [];
  const roadList = [];
  let hasExplicitBridge = false;

  for (let i = 0; i < roadsRaw.length; i++) {
    const rd = roadsRaw[i];
    if (!rd || !Array.isArray(rd[2]) || rd[2].length < 2) continue;
    const k = rd[0];
    const w = Math.max(1.2, Number(rd[1]) || 4);
    const pts = [];
    for (let j = 0; j < rd[2].length; j++) {
      const p = rd[2][j];
      if (!p || !Number.isFinite(p[0]) || !Number.isFinite(p[1])) continue;
      const prev = pts.length ? pts[pts.length - 1] : null;
      if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 0.25) pts.push([p[0], p[1]]);
    }
    if (pts.length < 2) continue;
    const bridge = Number(rd[3]) > 0 ? 1 : 0;
    if (k !== 7 && bridge) hasExplicitBridge = true;
    const entry = { id: i, k, w, pts, bridge };
    if (k === 7) {
      riverRoads.push(entry);
      const hw = w * 0.5;
      for (let j = 1; j < pts.length; j++) {
        const ax = pts[j - 1][0], az = pts[j - 1][1], bx = pts[j][0], bz = pts[j][1];
        const len = Math.hypot(bx - ax, bz - az);
        if (len < 0.5) continue;
        const riverSeg = { type: 'river', ax, az, bx, bz, hw, stamp: 0 };
        waterGrid.insertSeg(ax, az, bx, bz, hw + 2, riverSeg);
        const edgeSeg = { ax, az, bx, bz, len, hw, isRiver: true, stamp: 0 };
        waterEdgeGrid.insertSeg(ax, az, bx, bz, hw + 2, edgeSeg);
      }
    } else {
      roadList.push(entry);
      const hw = k < 5 ? (w * 0.5 + 1.8) : (w * 0.5 + 0.5);
      for (let j = 1; j < pts.length; j++) {
        const ax = pts[j - 1][0], az = pts[j - 1][1], bx = pts[j][0], bz = pts[j][1];
        if (Math.hypot(bx - ax, bz - az) < 0.2) continue;
        const seg = { ax, az, bx, bz, hw, k, bridge, stamp: 0 };
        roadGrid.insertSeg(ax, az, bx, bz, hw, seg);
      }
    }
  }

  const hasWater = waterPolys.length > 0 || riverRoads.length > 0;
  const hasGreen = greenPolys.length > 0;

  // Spatial queries
  function nearBuilding(x, z, margin) {
    return buildingGrid.queryPoint(x, z, margin, b => {
      if (x < b.minX - margin || x > b.maxX + margin || z < b.minZ - margin || z > b.maxZ + margin) return false;
      if (pointInPoly(x, z, b)) return true;
      return isNearRings(x, z, b.rings, b.ringBoxes, margin);
    });
  }

  function nearRoad(x, z, margin) {
    return roadGrid.queryPoint(x, z, margin, s => {
      const r = s.hw + margin;
      return distSqPointToSeg(x, z, s.ax, s.az, s.bx, s.bz) < r * r;
    });
  }

  function isInWater(x, z) {
    if (!hasWater) return false;
    for (let i = 0; i < largeWaterPolys.length; i++) {
      if (pointInPoly(x, z, largeWaterPolys[i])) return true;
    }
    return waterGrid.queryPoint(x, z, 1.0, item => {
      if (item.type === 'river') {
        const r = item.hw;
        return distSqPointToSeg(x, z, item.ax, item.az, item.bx, item.bz) <= r * r;
      }
      return pointInPoly(x, z, item);
    });
  }

  function inOrNearWater(x, z, margin) {
    if (!hasWater) return false;
    if (isInWater(x, z)) return true;
    if (margin <= 0) return false;
    return waterEdgeGrid.queryPoint(x, z, margin, seg => {
      const r = seg.hw + margin;
      return distSqPointToSeg(x, z, seg.ax, seg.az, seg.bx, seg.bz) < r * r;
    });
  }

  function inGreenArea(x, z) {
    if (!hasGreen) return false;
    for (let i = 0; i < largeGreenPolys.length; i++) {
      if (pointInPoly(x, z, largeGreenPolys[i])) return true;
    }
    return greenGrid.queryPoint(x, z, 0.5, poly => pointInPoly(x, z, poly));
  }

  // Avoid existing D.route street trees (placed at +/- 5.8m along D.route)
  const routeTreeGrid = createGrid(24);
  const routeSegGrid = createGrid(36);
  if (D && D.route && Array.isArray(D.route.points) && D.route.points.length >= 2) {
    const rpts = D.route.points;
    let totalRouteLen = 0;
    const cum = [0];
    for (let i = 1; i < rpts.length; i++) {
      const ax = rpts[i - 1][0], az = rpts[i - 1][1], bx = rpts[i][0], bz = rpts[i][1];
      totalRouteLen += Math.hypot(bx - ax, bz - az);
      cum.push(totalRouteLen);
      routeSegGrid.insertSeg(ax, az, bx, bz, 12, { ax, az, bx, bz, stamp: 0 });
    }
    const count = Math.floor((Number(D.route.length) || totalRouteLen) / 14);
    if (count > 0 && totalRouteLen > 1) {
      for (let j = 0; j < count; j++) {
        const dist = ((j + 0.5) / count) * totalRouteLen;
        let lo = 0, hi = cum.length - 2;
        while (lo < hi) {
          const mid = (lo + hi + 1) >> 1;
          if (cum[mid] <= dist) lo = mid; else hi = mid - 1;
        }
        const segLen = cum[lo + 1] - cum[lo] || 1;
        const t = clamp((dist - cum[lo]) / segLen, 0, 1);
        const ax = rpts[lo][0], az = rpts[lo][1], bx = rpts[lo + 1][0], bz = rpts[lo + 1][1];
        const px = ax + (bx - ax) * t, pz = az + (bz - az) * t;
        const dx = (bx - ax) / segLen, dz = (bz - az) / segLen;
        for (const sign of [-1, 1]) {
          const tx = px + dz * sign * 5.8, tz = pz - dx * sign * 5.8;
          routeTreeGrid.insertBBox(tx, tz, tx, tz, { x: tx, z: tz, stamp: 0 });
        }
      }
    }
  }

  function nearTrackTree(x, z, pad) {
    const padSq = pad * pad;
    return routeTreeGrid.queryPoint(x, z, pad, pt => {
      const dx = x - pt.x, dz = z - pt.z;
      return dx * dx + dz * dz < padSq;
    });
  }

  function nearRoutePath(x, z, pad) {
    const padSq = pad * pad;
    return routeSegGrid.queryPoint(x, z, pad, s => distSqPointToSeg(x, z, s.ax, s.az, s.bx, s.bz) < padSq);
  }

  // ---------------- 1. Water Surface Enhancement ----------------
  const waterGroup = new T.Group();
  waterGroup.name = 'landscape-water';
  let waterUniforms = null;

  function boxBlurChannel(src, size, radius) {
    const tmp = new Uint8Array(size * size);
    const dst = new Uint8Array(size * size);
    const diam = radius * 2 + 1;
    // Horizontal pass
    for (let y = 0; y < size; y++) {
      const row = y * size;
      let sum = src[row] * (radius + 1);
      for (let x = 1; x <= radius; x++) sum += src[row + Math.min(size - 1, x)];
      for (let x = 0; x < size; x++) {
        tmp[row + x] = (sum / diam) | 0;
        const rem = Math.max(0, x - radius);
        const add = Math.min(size - 1, x + radius + 1);
        sum += src[row + add] - src[row + rem];
      }
    }
    // Vertical pass
    for (let x = 0; x < size; x++) {
      let sum = tmp[x] * (radius + 1);
      for (let y = 1; y <= radius; y++) sum += tmp[Math.min(size - 1, y) * size + x];
      for (let y = 0; y < size; y++) {
        dst[y * size + x] = (sum / diam) | 0;
        const rem = Math.max(0, y - radius);
        const add = Math.min(size - 1, y + radius + 1);
        sum += tmp[add * size + x] - tmp[rem * size + x];
      }
    }
    return dst;
  }

  function buildWaterTexture() {
    let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
    for (let i = 0; i < waterPolys.length; i++) {
      const p = waterPolys[i];
      if (p.minX < minX) minX = p.minX;
      if (p.maxX > maxX) maxX = p.maxX;
      if (p.minZ < minZ) minZ = p.minZ;
      if (p.maxZ > maxZ) maxZ = p.maxZ;
    }
    for (let i = 0; i < riverRoads.length; i++) {
      const r = riverRoads[i];
      const hw = r.w * 0.5;
      for (let j = 0; j < r.pts.length; j++) {
        const x = r.pts[j][0], z = r.pts[j][1];
        if (x - hw < minX) minX = x - hw;
        if (x + hw > maxX) maxX = x + hw;
        if (z - hw < minZ) minZ = z - hw;
        if (z + hw > maxZ) maxZ = z + hw;
      }
    }
    const rawSpan = Math.max(maxX - minX, maxZ - minZ, 60);
    const pad = Math.max(36, rawSpan * 0.04);
    const wSpan = rawSpan + pad * 2;
    const ox = (minX + maxX) * 0.5 - wSpan * 0.5;
    const oz = (minZ + maxZ) * 0.5 - wSpan * 0.5;
    const S = 384;

    const rgba = new Uint8Array(S * S * 4);
    let rasterized = false;

    if (typeof document !== 'undefined') {
      const canvas = document.createElement('canvas');
      canvas.width = S;
      canvas.height = S;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, S, S);
        ctx.fillStyle = '#fff';
        for (let i = 0; i < waterPolys.length; i++) {
          const rings = waterPolys[i].rings;
          ctx.beginPath();
          for (let r = 0; r < rings.length; r++) {
            const ring = rings[r];
            for (let k = 0; k < ring.length; k++) {
              const px = ((ring[k][0] - ox) / wSpan) * S;
              const py = ((ring[k][1] - oz) / wSpan) * S;
              if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.closePath();
          }
          ctx.fill('evenodd');
        }
        if (riverRoads.length) {
          ctx.strokeStyle = '#fff';
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          for (let i = 0; i < riverRoads.length; i++) {
            const r = riverRoads[i];
            ctx.lineWidth = Math.max(1.35, (r.w / wSpan) * S);
            ctx.beginPath();
            for (let k = 0; k < r.pts.length; k++) {
              const px = ((r.pts[k][0] - ox) / wSpan) * S;
              const py = ((r.pts[k][1] - oz) / wSpan) * S;
              if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            }
            ctx.stroke();
          }
        }
        const img = ctx.getImageData(0, 0, S, S).data;
        const raw = new Uint8Array(S * S);
        for (let i = 0; i < raw.length; i++) raw[i] = img[i * 4];
        const b1 = boxBlurChannel(raw, S, 2);
        const b2 = boxBlurChannel(b1, S, 6);
        const b3 = boxBlurChannel(b2, S, 13);
        for (let i = 0; i < raw.length; i++) {
          const o = i * 4;
          rgba[o] = b1[i];
          rgba[o + 1] = b2[i];
          rgba[o + 2] = b3[i];
          rgba[o + 3] = 255;
        }
        rasterized = true;
      }
    }

    if (!rasterized) {
      for (let i = 0; i < S * S; i++) {
        const o = i * 4;
        rgba[o] = 220; rgba[o + 1] = 175; rgba[o + 2] = 120; rgba[o + 3] = 255;
      }
    }

    const tex = new T.DataTexture(rgba, S, S, T.RGBAFormat);
    tex.colorSpace = T.NoColorSpace;
    tex.flipY = false;
    tex.magFilter = T.LinearFilter;
    tex.minFilter = T.LinearFilter;
    tex.wrapS = T.ClampToEdgeWrapping;
    tex.wrapT = T.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return { tex, ox, oz, invSpan: 1 / wSpan };
  }

  function initWater() {
    if (!hasWater) return;
    const maskInfo = buildWaterTexture();
    waterUniforms = {
      uWaterMask: { value: maskInfo.tex },
      uWaterBounds: { value: new T.Vector4(maskInfo.ox, maskInfo.oz, maskInfo.invSpan, 0) },
      uSunDir: { value: sunDir.clone() },
      uColShallow: { value: new T.Color(0x477772) },
      uColMid: { value: new T.Color(0x376d78) },
      uColDeep: { value: new T.Color(0x235367) },
      uSkyHorizon: { value: new T.Color(0xcde0ec) },
      uSkyZenith: { value: new T.Color(0x7ca6c2) },
      uSunColor: { value: new T.Color(0xfff4e2) },
      uWhite: { value: 0.0 },
      uDist: { value: 1000.0 }
    };
    // Dusk reflections use the same warm horizon as the sky.
    const waterTones = [['uColShallow', 0x477772, 0x7f93ab], ['uColMid', 0x376d78, 0x637f9f], ['uColDeep', 0x235367, 0x415d84],
      ['uSkyHorizon', 0xcde0ec, 0xf2c6a2], ['uSkyZenith', 0x7ca6c2, 0x6d80a8], ['uSunColor', 0xfff4e2, 0xffc48c]];
    scene.userData.setWaterDusk = dusk => {
      for (const [key, day, evening] of waterTones) waterUniforms[key].value.setHex(dusk ? evening : day);
    };

    const mapWaterMeshes = [];
    let maxWaterOrder = -23;
    let minRoadOrder = Infinity;
    const roadColors = new Set([0xccc8bd, 0x777b7b, 0x646a6d, 0xebe1cb]);

    if (typeof map !== 'undefined' && map && Array.isArray(map.children)) {
      for (let i = 0; i < map.children.length; i++) {
        const ch = map.children[i];
        if (!ch || !ch.isMesh || !ch.material || !ch.material.color) continue;
        const hex = ch.material.color.getHex();
        if (hex === waterHex) {
          mapWaterMeshes.push(ch);
          if (ch.renderOrder > maxWaterOrder) maxWaterOrder = ch.renderOrder;
        } else if (roadColors.has(hex)) {
          if (ch.renderOrder < minRoadOrder) minRoadOrder = ch.renderOrder;
        }
      }
    }

    const useDepthTest = mapWaterMeshes.length > 0 ? !!mapWaterMeshes[0].material.depthTest : false;
    const waterMat = new T.MeshBasicMaterial({
      color: 0xffffff,
      side: T.DoubleSide,
      transparent: false,
      depthWrite: false,
      depthTest: useDepthTest,
      polygonOffset: useDepthTest,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -2
    });
    waterMat.name = 'landscape-water-surface';

    const inject = (src, chunk, code) => {
      const anchor = `#include <${chunk}>`;
      return src.includes(anchor) ? src.replace(anchor, () => anchor + '\n' + code) : src;
    };

    waterMat.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, waterUniforms);
      shader.vertexShader = inject(shader.vertexShader, 'common', /* glsl */`
        varying vec3 vWaterPos;
      `);
      shader.vertexShader = inject(shader.vertexShader, 'project_vertex', /* glsl */`
        vWaterPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
      `);
      shader.fragmentShader = inject(shader.fragmentShader, 'common', /* glsl */`
        uniform sampler2D uWaterMask;
        uniform vec4 uWaterBounds;
        uniform vec3 uSunDir;
        uniform vec3 uColShallow;
        uniform vec3 uColMid;
        uniform vec3 uColDeep;
        uniform vec3 uSkyHorizon;
        uniform vec3 uSkyZenith;
        uniform vec3 uSunColor;
        uniform float uWhite;
        uniform float uDist;
        varying vec3 vWaterPos;

        float lwHash(vec2 p) {
          vec3 q = fract(vec3(p.xyx) * 0.1031);
          q += dot(q, q.yzx + 33.33);
          return fract((q.x + q.y) * q.z);
        }
        float lwNoise(vec2 p) {
          vec2 i = floor(p), f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(lwHash(i), lwHash(i + vec2(1.0, 0.0)), f.x),
            mix(lwHash(i + vec2(0.0, 1.0)), lwHash(i + vec2(1.0, 1.0)), f.x),
            f.y
          );
        }
      `);
      shader.fragmentShader = inject(shader.fragmentShader, 'color_fragment', /* glsl */`
        {
          vec2 p = vWaterPos.xz;
          vec2 wuv = clamp((p - uWaterBounds.xy) * uWaterBounds.z, vec2(0.0), vec2(1.0));
          vec3 dm = texture2D(uWaterMask, wuv).rgb;

          float bankEdge = smoothstep(0.45, 0.92, dm.r);
          float shallowToMid = smoothstep(0.32, 0.92, dm.g);
          float midToDeep = smoothstep(0.35, 0.94, dm.b);

          float patchLarge = lwNoise(p * 0.0062 + vec2(3.1, 7.4));
          float patchMed   = lwNoise(p * 0.023  + vec2(-4.7, 2.3));
          float tonal = (patchLarge * 0.65 + patchMed * 0.35) - 0.5;

          vec3 baseCol = mix(uColShallow, uColMid, shallowToMid);
          baseCol = mix(baseCol, uColDeep, midToDeep * 0.85);
          baseCol *= mix(0.89, 1.0, bankEdge);
          baseCol *= (1.0 + tonal * 0.14);

          vec2 fw = fwidth(p);
          float pxSize = max(fw.x, fw.y);
          float detailUltra = 1.0 - smoothstep(0.12, 0.85, pxSize);
          float detailFine  = 1.0 - smoothstep(0.35, 2.2, pxSize);
          float detailMed   = 1.0 - smoothstep(1.6, 9.0, pxSize);
          float detailBroad = 1.0 - smoothstep(8.0, 36.0, pxSize);
          float distFade    = 1.0 - smoothstep(3200.0, 12500.0, uDist);

          vec2 rp1 = vec2(p.x * 0.24 + p.y * 0.11, p.y * 0.36 - p.x * 0.09);
          vec2 rp2 = vec2(p.x * 0.58 - p.y * 0.27, p.y * 0.62 + p.x * 0.22);
          vec2 rp3 = vec2(p.x * 1.48 + p.y * 0.74, p.y * 1.62 - p.x * 0.52);
          float w1 = sin(rp1.x + patchMed * 3.8) * cos(rp1.y * 0.85 - patchLarge * 2.5);
          float w2 = sin(rp2.x * 1.15 - patchLarge * 4.2) * cos(rp2.y * 0.90 + patchMed * 3.1);
          float w3 = sin(rp3.x + patchMed * 5.2) * cos(rp3.y - patchLarge * 3.6);

          float nA = lwNoise(p * 0.092 + vec2(1.7, -2.9));
          float nB = lwNoise(p * 0.092 + vec2(2.05, -2.9));
          float nC = lwNoise(p * 0.092 + vec2(1.7, -2.55));

          vec2 slope = vec2(0.0);
          slope += vec2(nB - nA, nC - nA) * (0.24 * detailBroad);
          slope += vec2(w1, w1 * 0.72) * (0.042 * detailMed);
          slope += vec2(w2 * 0.85, -w2) * (0.028 * detailFine);
          slope += vec2(w3 * 0.75, w3) * (0.020 * detailUltra);
          slope *= mix(0.35, 1.0, distFade);

          vec3 N = normalize(vec3(slope.x, 1.0, slope.y));
          vec3 V = normalize(cameraPosition - vWaterPos);
          float ndv = clamp(dot(N, V), 0.0, 1.0);

          float f1 = 1.0 - ndv;
          float f2 = f1 * f1;
          float fresnel = (0.064 + 0.44 * f2 * f2 * f1) * mix(0.42, 1.0, distFade);

          vec3 R = reflect(-V, N);
          float skyElev = smoothstep(0.0, 0.75, clamp(R.y, 0.0, 1.0));
          vec3 envRefl = mix(uSkyHorizon, uSkyZenith, skyElev);

          vec3 H = normalize(uSunDir + V);
          float ndh = max(dot(N, H), 0.0);
          float sunBroad = pow(ndh, 28.0) * 0.13;
          float sunFine  = pow(ndh, 110.0) * 0.15 * detailMed;
          vec3 sheen = uSunColor * (sunBroad + sunFine) * mix(0.28, 1.0, distFade);

          float rippleTone = 1.0 + (w1 * 0.026 * detailMed + w2 * 0.020 * detailFine + w3 * 0.015 * detailUltra) * mix(0.3, 1.0, distFade);
          vec3 colorWater = mix(baseCol * rippleTone * vec3(.87,.94,.97), envRefl, fresnel) + sheen;
          colorWater += vec3(.025,.030,.030)*smoothstep(.58,.95,w2)*detailFine*distFade;

          vec3 whiteShallow = vec3(0.58, 0.68, 0.73);
          vec3 whiteDeep    = vec3(0.45, 0.56, 0.63);
          vec3 whiteBase = mix(whiteShallow, whiteDeep, shallowToMid * 0.6 + midToDeep * 0.4);
          whiteBase *= mix(0.93, 1.0, bankEdge) * (1.0 + tonal * 0.07) * rippleTone;
          vec3 whiteWater = mix(whiteBase, vec3(0.76, 0.82, 0.86), fresnel * 0.72) + sheen * 0.32;

          diffuseColor.rgb = mix(colorWater, whiteWater, uWhite);
        }
      `);
    };
    waterMat.customProgramCacheKey = () => 'landscape-water-r170-v1';
    waterMat.addEventListener('dispose', () => maskInfo.tex.dispose());

    const orderGap = (Number.isFinite(minRoadOrder) && minRoadOrder > maxWaterOrder)
      ? (minRoadOrder - maxWaterOrder)
      : 1;

    if (mapWaterMeshes.length > 0) {
      for (let i = 0; i < mapWaterMeshes.length; i++) {
        const src = mapWaterMeshes[i];
        const ov = new T.Mesh(src.geometry, waterMat);
        ov.position.copy(src.position);
        ov.renderOrder = maxWaterOrder + orderGap * (0.25 + (i / Math.max(1, mapWaterMeshes.length)) * 0.45);
        ov.frustumCulled = src.frustumCulled;
        waterGroup.add(ov);
      }
      map.add(waterGroup);
    } else {
      // Fallback if map water batches are absent
      const pos = [];
      for (let i = 0; i < waterPolys.length; i++) {
        const rings = waterPolys[i].rings;
        try {
          const pts = rings.map(r => r.map(([x, z]) => new T.Vector2(x, z)));
          const faces = T.ShapeUtils.triangulateShape(pts[0], pts.slice(1));
          const xy = pts.flat();
          for (let f = 0; f < faces.length; f++) {
            const tri = faces[f];
            for (let t = 0; t < 3; t++) {
              const v = xy[tri[t]];
              pos.push(v.x, groundY(v.x, v.y) + 0.16, v.y);
            }
          }
        } catch (_) {}
      }
      for (let i = 0; i < riverRoads.length; i++) {
        const r = riverRoads[i];
        for (let j = 1; j < r.pts.length; j++) {
          const [x, z] = r.pts[j - 1], [X, Z] = r.pts[j];
          const l = Math.hypot(X - x, Z - z);
          if (!l) continue;
          const u = ((Z - z) * r.w) / l * 0.5, v = ((x - X) * r.w) / l * 0.5;
          const y0 = groundY(x, z) + 0.19, y1 = groundY(X, Z) + 0.19;
          pos.push(
            x - u, y0, z - v, x + u, y0, z + v, X - u, y1, Z - v,
            X - u, y1, Z - v, x + u, y0, z + v, X + u, y1, Z + v
          );
        }
      }
      if (pos.length) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        const m = new T.Mesh(g, waterMat);
        m.renderOrder = maxWaterOrder + orderGap * 0.35;
        waterGroup.add(m);
        map.add(waterGroup);
      }
    }
  }

  // ---------------- 2. Water-Crossing Simplified Bridges ----------------
  const bridgeGroup = new T.Group();
  bridgeGroup.name = 'landscape-bridges';
  const bridgeMeshes = [];
  let hasBridges = false;

  const bridgeMatsColor = {
    deck: new T.MeshLambertMaterial({ color: 0x5c646a, side: T.DoubleSide }),
    footDeck: new T.MeshLambertMaterial({ color: 0xc9beaa, side: T.DoubleSide }),
    edge: new T.MeshLambertMaterial({ color: 0xd4d0c6, side: T.DoubleSide }),
    pier: new T.MeshLambertMaterial({ color: 0x999d9c, side: T.DoubleSide })
  };
  const bridgeMatsWhite = {
    deck: new T.MeshLambertMaterial({ color: 0xede9df, side: T.DoubleSide }),
    footDeck: new T.MeshLambertMaterial({ color: 0xf2eee5, side: T.DoubleSide }),
    edge: new T.MeshLambertMaterial({ color: 0xfffdf5, side: T.DoubleSide }),
    pier: new T.MeshLambertMaterial({ color: 0xe0ddd3, side: T.DoubleSide })
  };

  function nearMapEdge(x, z, tol) {
    return (
      Math.abs(x - boxLeft) <= tol ||
      Math.abs(x - boxRight) <= tol ||
      Math.abs(z - boxTop) <= tol ||
      Math.abs(z - boxBottom) <= tol
    );
  }

  function pushQuad(out, a, b, c, d) {
    // Outward normal: (b - a) x (c - a)
    out.push(
      a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2],
      c[0], c[1], c[2], b[0], b[1], b[2], d[0], d[1], d[2]
    );
  }

  function addAlignedBox(out, cx, cz, yBot, yTop, tx, tz, halfLen, halfWid) {
    if (yTop <= yBot + 0.02) return;
    const nx = -tz, nz = tx;
    const p = (s, u, y) => [cx + tx * s + nx * u, y, cz + tz * s + nz * u];
    const b00 = p(-halfLen, -halfWid, yBot);
    const b01 = p(-halfLen,  halfWid, yBot);
    const b10 = p( halfLen, -halfWid, yBot);
    const b11 = p( halfLen,  halfWid, yBot);
    const t00 = p(-halfLen, -halfWid, yTop);
    const t01 = p(-halfLen,  halfWid, yTop);
    const t10 = p( halfLen, -halfWid, yTop);
    const t11 = p( halfLen,  halfWid, yTop);
    // Top (+Y)
    pushQuad(out, t00, t01, t10, t11);
    // Bottom (-Y)
    pushQuad(out, b00, b10, b01, b11);
    // Right (+normal)
    pushQuad(out, b01, b11, t01, t11);
    // Left (-normal)
    pushQuad(out, b10, b00, t10, t00);
    // Front (+tangent)
    pushQuad(out, b11, b10, t11, t10);
    // Back (-tangent)
    pushQuad(out, b00, b01, t00, t01);
  }

  function stitchRoadChains(sourceRoads, allowAllRoads) {
    const candidates = [];
    for (let i = 0; i < sourceRoads.length; i++) {
      const r = sourceRoads[i];
      if (!allowAllRoads && !r.bridge) continue;
      // Quick coarse water check: at least one vertex or midpoint near/in water
      let touchesWater = false;
      for (let j = 0; j < r.pts.length && !touchesWater; j++) {
        if (isInWater(r.pts[j][0], r.pts[j][1])) touchesWater = true;
        if (j > 0 && !touchesWater) {
          const ax = r.pts[j - 1][0], az = r.pts[j - 1][1];
          const bx = r.pts[j][0], bz = r.pts[j][1];
          const segLen = Math.hypot(bx - ax, bz - az);
          const probes = Math.max(1, Math.min(20, Math.ceil(segLen / 10)));
          for (let s = 1; s < probes; s++) {
            const t = s / probes;
            if (isInWater(ax + (bx - ax) * t, az + (bz - az) * t)) {
              touchesWater = true;
              break;
            }
          }
        }
      }
      if (touchesWater) candidates.push(r);
    }
    if (!candidates.length) return [];

    // Index endpoints of bridge candidates for stitching consecutive spans
    const epGrid = createGrid(12);
    const used = new Uint8Array(candidates.length);
    const eps = [];
    for (let i = 0; i < candidates.length; i++) {
      const r = candidates[i];
      const p0 = r.pts[0], p1 = r.pts[r.pts.length - 1];
      const e0 = { idx: i, end: 0, x: p0[0], z: p0[1], stamp: 0 };
      const e1 = { idx: i, end: 1, x: p1[0], z: p1[1], stamp: 0 };
      eps.push(e0, e1);
      epGrid.insertBBox(p0[0], p0[1], p0[0], p0[1], e0);
      epGrid.insertBBox(p1[0], p1[1], p1[0], p1[1], e1);
    }

    // Index ALL non-river road endpoints so over-water bridge ends can extend onto dry land
    const allEpGrid = createGrid(16);
    for (let i = 0; i < sourceRoads.length; i++) {
      const r = sourceRoads[i];
      const p0 = r.pts[0], p1 = r.pts[r.pts.length - 1];
      const a0 = { road: r, end: 0, x: p0[0], z: p0[1], stamp: 0 };
      const a1 = { road: r, end: 1, x: p1[0], z: p1[1], stamp: 0 };
      allEpGrid.insertBBox(p0[0], p0[1], p0[0], p0[1], a0);
      allEpGrid.insertBBox(p1[0], p1[1], p1[0], p1[1], a1);
    }

    const dirOut = (pts, atEnd) => {
      const a = atEnd ? pts[pts.length - 2] : pts[1];
      const b = atEnd ? pts[pts.length - 1] : pts[0];
      const dx = b[0] - a[0], dz = b[1] - a[1];
      const l = Math.hypot(dx, dz) || 1;
      return [dx / l, dz / l];
    };

    const compatible = (rA, rB) => {
      if ((rA.k === 5) !== (rB.k === 5)) return false;
      return Math.abs(rA.w - rB.w) <= Math.max(3.6, Math.min(rA.w, rB.w) * 0.45);
    };

    const chains = [];
    for (let i = 0; i < candidates.length; i++) {
      if (used[i]) continue;
      used[i] = 1;
      const base = candidates[i];
      const chainPts = base.pts.map(p => [p[0], p[1]]);
      let k = base.k, w = base.w, explicit = !!base.bridge;
      const visitedIds = new Set([base.id]);

      // Grow both ends through matching bridge candidates
      for (const side of [1, 0]) {
        let guard = 0;
        while (guard++ < 32) {
          const tip = side === 1 ? chainPts[chainPts.length - 1] : chainPts[0];
          const [dx, dz] = dirOut(chainPts, side === 1);
          let best = null, bestScore = -Infinity;
          epGrid.queryPoint(tip[0], tip[1], 2.2, ep => {
            if (used[ep.idx]) return false;
            const cand = candidates[ep.idx];
            if (!compatible(base, cand)) return false;
            const dist = Math.hypot(ep.x - tip[0], ep.z - tip[1]);
            if (dist > 2.2) return false;
            const cPts = cand.pts;
            const nextPt = ep.end === 0 ? cPts[1] : cPts[cPts.length - 2];
            const ndx = nextPt[0] - ep.x, ndz = nextPt[1] - ep.z;
            const nl = Math.hypot(ndx, ndz) || 1;
            const dot = (dx * ndx + dz * ndz) / nl;
            if (dot < 0.45) return false;
            const score = dot - dist * 0.15;
            if (score > bestScore) { bestScore = score; best = ep; }
            return false;
          });
          if (!best) break;
          used[best.idx] = 1;
          const cand = candidates[best.idx];
          visitedIds.add(cand.id);
          w = Math.max(w, cand.w);
          k = Math.min(k, cand.k);
          explicit = explicit || !!cand.bridge;
          const seg = best.end === 0 ? cand.pts : cand.pts.slice().reverse();
          if (side === 1) {
            for (let m = 1; m < seg.length; m++) chainPts.push([seg[m][0], seg[m][1]]);
          } else {
            const prefix = [];
            for (let m = seg.length - 1; m >= 1; m--) prefix.push([seg[m][0], seg[m][1]]);
            chainPts.unshift(...prefix);
          }
        }
      }

      // If either end is still on water or too close to shore (needs dry abutment), extend via connecting roads
      for (const side of [1, 0]) {
        let extDist = 0;
        let hops = 0;
        while (hops++ < 6 && extDist < 120) {
          const tip = side === 1 ? chainPts[chainPts.length - 1] : chainPts[0];
          const needsLand = isInWater(tip[0], tip[1]) || inOrNearWater(tip[0], tip[1], 8);
          if (!needsLand || nearMapEdge(tip[0], tip[1], 14)) break;
          const [dx, dz] = dirOut(chainPts, side === 1);
          let best = null, bestScore = -Infinity;
          allEpGrid.queryPoint(tip[0], tip[1], 2.4, ep => {
            const r = ep.road;
            if (visitedIds.has(r.id)) return false;
            if ((r.k === 5) !== (k === 5)) return false;
            const dist = Math.hypot(ep.x - tip[0], ep.z - tip[1]);
            if (dist > 2.4) return false;
            const nextPt = ep.end === 0 ? r.pts[1] : r.pts[r.pts.length - 2];
            const ndx = nextPt[0] - ep.x, ndz = nextPt[1] - ep.z;
            const nl = Math.hypot(ndx, ndz) || 1;
            const dot = (dx * ndx + dz * ndz) / nl;
            if (dot < 0.42) return false;
            const wDiff = Math.abs(r.w - w) / Math.max(4, w);
            const score = dot - dist * 0.15 - wDiff * 0.25;
            if (score > bestScore) { bestScore = score; best = ep; }
            return false;
          });
          if (!best) break;
          visitedIds.add(best.road.id);
          const seg = best.end === 0 ? best.road.pts : best.road.pts.slice().reverse();
          let added = 0;
          if (side === 1) {
            for (let m = 1; m < seg.length; m++) {
              const prev = chainPts[chainPts.length - 1];
              const d = Math.hypot(seg[m][0] - prev[0], seg[m][1] - prev[1]);
              chainPts.push([seg[m][0], seg[m][1]]);
              added += d;
              if (!isInWater(seg[m][0], seg[m][1]) && !inOrNearWater(seg[m][0], seg[m][1], 14) && added > 26) break;
            }
          } else {
            const prefix = [];
            let prev = chainPts[0];
            for (let m = 1; m < seg.length; m++) {
              const d = Math.hypot(seg[m][0] - prev[0], seg[m][1] - prev[1]);
              prefix.unshift([seg[m][0], seg[m][1]]);
              prev = seg[m];
              added += d;
              if (!isInWater(seg[m][0], seg[m][1]) && !inOrNearWater(seg[m][0], seg[m][1], 14) && added > 26) break;
            }
            chainPts.unshift(...prefix);
          }
          extDist += added;
        }
      }

      chains.push({ k, w, pts: chainPts, explicit });
    }
    return chains;
  }

  function sampleChain(pts, stepMax) {
    const out = [];
    let acc = 0;
    out.push({ x: pts[0][0], z: pts[0][1], s: 0 });
    for (let i = 1; i < pts.length; i++) {
      const ax = pts[i - 1][0], az = pts[i - 1][1];
      const bx = pts[i][0], bz = pts[i][1];
      const len = Math.hypot(bx - ax, bz - az);
      if (len < 0.05) continue;
      const n = Math.max(1, Math.ceil(len / stepMax));
      for (let j = 1; j <= n; j++) {
        const t = j / n;
        out.push({ x: ax + (bx - ax) * t, z: az + (bz - az) * t, s: acc + len * t });
      }
      acc += len;
    }
    return { samples: out, totalLen: acc };
  }

  function pointAtS(samples, targetS) {
    if (targetS <= samples[0].s) return { x: samples[0].x, z: samples[0].z, s: samples[0].s };
    const last = samples[samples.length - 1];
    if (targetS >= last.s) return { x: last.x, z: last.z, s: last.s };
    let lo = 0, hi = samples.length - 2;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (samples[mid].s <= targetS) lo = mid; else hi = mid - 1;
    }
    const a = samples[lo], b = samples[lo + 1];
    const t = clamp((targetS - a.s) / (b.s - a.s || 1), 0, 1);
    return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), s: targetS };
  }

  function initBridges() {
    if (!hasWater || !roadList.length) return;
    const chains = stitchRoadChains(roadList, !hasExplicitBridge);
    if (!chains.length) return;

    const deckPos = [];
    const footDeckPos = [];
    const edgePos = [];
    const pierPos = [];

    for (let cIdx = 0; cIdx < chains.length; cIdx++) {
      const ch = chains[cIdx];
      const { samples, totalLen } = sampleChain(ch.pts, 4.5);
      if (samples.length < 2 || totalLen < 8) continue;

      const over = new Uint8Array(samples.length);
      for (let i = 0; i < samples.length; i++) {
        over[i] = isInWater(samples[i].x, samples[i].z) ? 1 : 0;
      }

      // Extract contiguous over-water runs
      const rawRuns = [];
      let i = 0;
      while (i < samples.length) {
        if (!over[i]) { i++; continue; }
        let j = i;
        while (j + 1 < samples.length && over[j + 1]) j++;
        const sA = i > 0 ? lerp(samples[i - 1].s, samples[i].s, 0.5) : samples[i].s;
        const sB = j + 1 < samples.length ? lerp(samples[j].s, samples[j + 1].s, 0.5) : samples[j].s;
        rawRuns.push([sA, sB]);
        i = j + 1;
      }
      if (!rawRuns.length) continue;

      // Merge nearby runs separated by tiny dry slivers / islands (< 26m)
      const runs = [rawRuns[0]];
      for (let r = 1; r < rawRuns.length; r++) {
        const prev = runs[runs.length - 1];
        if (rawRuns[r][0] - prev[1] < 26) prev[1] = rawRuns[r][1];
        else runs.push(rawRuns[r]);
      }

      const isFoot = ch.k === 5;
      const roadBaseY = 0.26 + (6 - ch.k) * 0.012 + 0.10;
      let prevBridgeEnd = 0;

      for (let rIdx = 0; rIdx < runs.length; rIdx++) {
        const [sWaterStart, sWaterEnd] = runs[rIdx];
        const waterLen = sWaterEnd - sWaterStart;
        if (waterLen < Math.max(5.5, ch.w * 0.35)) continue;
        if (!ch.explicit && (waterLen < 8 || waterLen > 220)) continue;

        const nextWaterStart = rIdx + 1 < runs.length ? runs[rIdx + 1][0] : totalLen;
        const maxLeftApp = rIdx > 0 ? Math.max(0, (sWaterStart - prevBridgeEnd) * 0.95) : Infinity;
        const maxRightApp = rIdx + 1 < runs.length ? Math.max(0, (nextWaterStart - sWaterEnd) * 0.48) : Infinity;
        const baseApproach = clamp(ch.w * 0.7 + waterLen * 0.09, 7, 26);
        const s0 = Math.max(prevBridgeEnd, Math.max(0, sWaterStart - Math.min(baseApproach, maxLeftApp)));
        const s1 = Math.min(totalLen, sWaterEnd + Math.min(baseApproach, maxRightApp));
        const bridgeLen = s1 - s0;
        if (bridgeLen < 8) continue;
        if (+D.id===1799962 && D.origin && bridgeLen>180) {
          const mid=pointAtS(samples,(s0+s1)/2), lon=D.origin[0]+mid.x/(111320*Math.cos(D.origin[1]*Math.PI/180)), lat=D.origin[1]-mid.z/111195;
          if ((lon>118.725 && lon<118.751 && lat>32.10 && lat<32.13 && scene.userData._cityIconsResult?.summary.yangtzeBridge) ||
              (lon>118.693 && lon<118.701 && lat>31.994 && lat<32.001 && scene.userData._cityIconsResult?.summary.nanjingEye)) continue;
        }

        let pStart = pointAtS(samples, s0);
        let pEnd = pointAtS(samples, s1);
        let startInWater = isInWater(pStart.x, pStart.z);
        let endInWater = isInWater(pEnd.x, pEnd.z);
        const startClipped = startInWater && nearMapEdge(pStart.x, pStart.z, 26);
        const endClipped = endInWater && nearMapEdge(pEnd.x, pEnd.z, 26);

        // Handle minor OSM water-polygon overhang (<= 8m) by anchoring onto immediate dry bank
        let startExt = null, endExt = null;
        if (startInWater && !startClipped) {
          const nxt = pointAtS(samples, Math.min(s1, s0 + 4));
          const dx = pStart.x - nxt.x, dz = pStart.z - nxt.z;
          const dl = Math.hypot(dx, dz) || 1;
          for (let d = 2.5; d <= 8.5; d += 2) {
            const ex = pStart.x + (dx / dl) * d, ez = pStart.z + (dz / dl) * d;
            if (!isInWater(ex, ez) && !nearBuilding(ex, ez, 1.2)) {
              startExt = { x: ex, z: ez, s: s0 - d };
              startInWater = false;
              break;
            }
          }
        }
        if (endInWater && !endClipped) {
          const prv = pointAtS(samples, Math.max(s0, s1 - 4));
          const dx = pEnd.x - prv.x, dz = pEnd.z - prv.z;
          const dl = Math.hypot(dx, dz) || 1;
          for (let d = 2.5; d <= 8.5; d += 2) {
            const ex = pEnd.x + (dx / dl) * d, ez = pEnd.z + (dz / dl) * d;
            if (!isInWater(ex, ez) && !nearBuilding(ex, ez, 1.2)) {
              endExt = { x: ex, z: ez, s: s1 + d };
              endInWater = false;
              break;
            }
          }
        }

        // Hard guard against broken mid-air bridges: reject unclipped spans that terminate over water
        if ((startInWater && !startClipped) || (endInWater && !endClipped)) continue;
        if (startClipped && endClipped) continue;
        prevBridgeEnd = s1;

        const effS0 = startExt ? startExt.s : s0;
        const effS1 = endExt ? endExt.s : s1;
        const effLen = effS1 - effS0;
        if (startExt) pStart = startExt;
        if (endExt) pEnd = endExt;

        // Build clean station list along [effS0, effS1]
        const stationStep = clamp(effLen / 18, 4.5, 13.0);
        const stations = [];
        stations.push(pStart);
        for (let k = 0; k < samples.length; k++) {
          const sp = samples[k];
          if (sp.s > effS0 + 1.0 && sp.s < effS1 - 1.0) {
            const last = stations[stations.length - 1];
            if (sp.s - last.s >= stationStep * 0.65) stations.push(sp);
          }
        }
        if (effS1 - stations[stations.length - 1].s < 1.2 && stations.length > 1) {
          stations[stations.length - 1] = pEnd;
        } else {
          stations.push(pEnd);
        }
        if (stations.length < 2) continue;

        // Measure bank & water elevations via groundAt
        let maxWaterGround = -Infinity;
        let minWaterGround = Infinity;
        for (let k = 0; k < stations.length; k++) {
          const st = stations[k];
          if (st.s >= sWaterStart && st.s <= sWaterEnd) {
            const gy = groundY(st.x, st.z);
            if (gy > maxWaterGround) maxWaterGround = gy;
            if (gy < minWaterGround) minWaterGround = gy;
          }
        }
        if (!Number.isFinite(maxWaterGround)) {
          maxWaterGround = 0;
          minWaterGround = 0;
        }
        const waterY = maxWaterGround + 0.19;
        const bedY = minWaterGround;

        let yStart = groundY(pStart.x, pStart.z) + roadBaseY + 0.04;
        let yEnd = groundY(pEnd.x, pEnd.z) + roadBaseY + 0.04;

        const clearance = isFoot
          ? clamp(0.95 + waterLen * 0.024, 1.0, 2.1)
          : ch.k < 3
            ? clamp(2.1 + waterLen * 0.014, 2.2, 5.8)
            : clamp(1.5 + waterLen * 0.020, 1.6, 3.5);
        const girderH = isFoot
          ? 0.42
          : ch.k < 3
            ? clamp(0.95 + waterLen * 0.0035, 0.95, 1.8)
            : 0.72;
        const parapetH = isFoot ? 0.85 : ch.k < 3 ? 1.02 : 0.92;
        const parapetW = isFoot ? 0.24 : ch.k < 3 ? 0.56 : 0.44;
        const hwRoad = ch.w * 0.5;
        const hwTotal = hwRoad + (isFoot ? 0.36 : 1.48);
        const hwParaIn = Math.max(hwRoad + 0.06, hwTotal - parapetW);
        const curbRaise = isFoot ? 0.06 : 0.18;

        const crownY = Math.max(Math.max(yStart, yEnd) + 0.45, waterY + clearance + girderH);
        if (startClipped) yStart = crownY;
        if (endClipped) yEnd = crownY;

        const riseNeed = Math.max(0.5, crownY - Math.min(yStart, yEnd));
        const ramp = Math.min(effLen * 0.45, Math.max(12, riseNeed * 9.5));

        const stData = [];
        for (let k = 0; k < stations.length; k++) {
          const st = stations[k];
          const u = (st.s - effS0) / effLen;
          const tS = startClipped ? 1 : smoothstep(0, ramp, st.s - effS0);
          const tE = endClipped ? 1 : smoothstep(0, ramp, effS1 - st.s);
          const prof = tS * tE;
          const baseY = lerp(yStart, yEnd, u);
          const deckY = baseY + (crownY - baseY) * prof;
          const gDepth = girderH * (0.28 + 0.72 * Math.min(1, prof * 2.4));
          const pScale = 0.34 + 0.66 * Math.min(1, prof * 3.0);

          // Smoothed tangent + clamped miter normal
          let tx = 0, tz = 0;
          if (k > 0) {
            const dx = st.x - stations[k - 1].x, dz = st.z - stations[k - 1].z;
            const l = Math.hypot(dx, dz) || 1;
            tx += dx / l; tz += dz / l;
          }
          if (k + 1 < stations.length) {
            const dx = stations[k + 1].x - st.x, dz = stations[k + 1].z - st.z;
            const l = Math.hypot(dx, dz) || 1;
            tx += dx / l; tz += dz / l;
          }
          const tl = Math.hypot(tx, tz) || 1;
          tx /= tl; tz /= tl;
          let miter = 1;
          if (k > 0 && k + 1 < stations.length) {
            const dx1 = st.x - stations[k - 1].x, dz1 = st.z - stations[k - 1].z;
            const l1 = Math.hypot(dx1, dz1) || 1;
            const dot = clamp((dx1 / l1) * tx + (dz1 / l1) * tz, 0.7, 1);
            miter = Math.min(1.38, 1 / dot);
          }
          const nx = -tz * miter, nz = tx * miter;
          stData.push({
            x: st.x, z: st.z, s: st.s,
            tx, tz, nx, nz,
            y: deckY,
            yBot: deckY - gDepth,
            pTop: deckY + Math.max(curbRaise + 0.08, parapetH * pScale),
            prof
          });
        }

        const targetDeck = isFoot ? footDeckPos : deckPos;
        const ptAt = (st, lat, y) => [st.x + st.nx * lat, y, st.z + st.nz * lat];

        for (let k = 0; k < stData.length - 1; k++) {
          const A = stData[k], B = stData[k + 1];
          // Roadway deck surface
          pushQuad(
            targetDeck,
            ptAt(A, -hwRoad, A.y), ptAt(A, hwRoad, A.y),
            ptAt(B, -hwRoad, B.y), ptAt(B, hwRoad, B.y)
          );

          // Left & right curbs / sidewalks + tapered parapets + outer girder fascia
          const aCurb = A.y + curbRaise, bCurb = B.y + curbRaise;
          const aPara = A.pTop, bPara = B.pTop;

          // Left curb/sidewalk top & inner step
          pushQuad(edgePos, ptAt(A, -hwParaIn, aCurb), ptAt(A, -hwRoad, aCurb), ptAt(B, -hwParaIn, bCurb), ptAt(B, -hwRoad, bCurb));
          pushQuad(edgePos, ptAt(A, -hwRoad, A.y), ptAt(B, -hwRoad, B.y), ptAt(A, -hwRoad, aCurb), ptAt(B, -hwRoad, bCurb));
          // Right curb/sidewalk top & inner step
          pushQuad(edgePos, ptAt(A, hwRoad, aCurb), ptAt(A, hwParaIn, aCurb), ptAt(B, hwRoad, bCurb), ptAt(B, hwParaIn, bCurb));
          pushQuad(edgePos, ptAt(B, hwRoad, B.y), ptAt(A, hwRoad, A.y), ptAt(B, hwRoad, bCurb), ptAt(A, hwRoad, aCurb));

          // Left parapet (top, inner face, outer face + fascia down to soffit)
          pushQuad(edgePos, ptAt(A, -hwTotal, aPara), ptAt(A, -hwParaIn, aPara), ptAt(B, -hwTotal, bPara), ptAt(B, -hwParaIn, bPara));
          pushQuad(edgePos, ptAt(A, -hwParaIn, aCurb), ptAt(B, -hwParaIn, bCurb), ptAt(A, -hwParaIn, aPara), ptAt(B, -hwParaIn, bPara));
          pushQuad(edgePos, ptAt(B, -hwTotal, B.yBot), ptAt(A, -hwTotal, A.yBot), ptAt(B, -hwTotal, bPara), ptAt(A, -hwTotal, aPara));

          // Right parapet (top, inner face, outer face + fascia down to soffit)
          pushQuad(edgePos, ptAt(A, hwParaIn, aPara), ptAt(A, hwTotal, aPara), ptAt(B, hwParaIn, bPara), ptAt(B, hwTotal, bPara));
          pushQuad(edgePos, ptAt(B, hwParaIn, bCurb), ptAt(A, hwParaIn, aCurb), ptAt(B, hwParaIn, bPara), ptAt(A, hwParaIn, aPara));
          pushQuad(edgePos, ptAt(A, hwTotal, A.yBot), ptAt(B, hwTotal, B.yBot), ptAt(A, hwTotal, aPara), ptAt(B, hwTotal, bPara));

          // Bridge deck underside soffit
          pushQuad(edgePos, ptAt(A, -hwTotal, A.yBot), ptAt(B, -hwTotal, B.yBot), ptAt(A, hwTotal, A.yBot), ptAt(B, hwTotal, B.yBot));
        }

        // End caps for parapets & deck fascia so ends are never open shells
        for (const isEnd of [0, 1]) {
          const st = isEnd ? stData[stData.length - 1] : stData[0];
          const pTop = st.pTop;
          if (isEnd) {
            pushQuad(edgePos, ptAt(st, hwTotal, st.yBot), ptAt(st, -hwTotal, st.yBot), ptAt(st, hwTotal, st.y), ptAt(st, -hwTotal, st.y));
            pushQuad(edgePos, ptAt(st, -hwParaIn, st.y), ptAt(st, -hwTotal, st.y), ptAt(st, -hwParaIn, pTop), ptAt(st, -hwTotal, pTop));
            pushQuad(edgePos, ptAt(st, hwTotal, st.y), ptAt(st, hwParaIn, st.y), ptAt(st, hwTotal, pTop), ptAt(st, hwParaIn, pTop));
          } else {
            pushQuad(edgePos, ptAt(st, -hwTotal, st.yBot), ptAt(st, hwTotal, st.yBot), ptAt(st, -hwTotal, st.y), ptAt(st, hwTotal, st.y));
            pushQuad(edgePos, ptAt(st, -hwTotal, st.y), ptAt(st, -hwParaIn, st.y), ptAt(st, -hwTotal, pTop), ptAt(st, -hwParaIn, pTop));
            pushQuad(edgePos, ptAt(st, hwParaIn, st.y), ptAt(st, hwTotal, st.y), ptAt(st, hwParaIn, pTop), ptAt(st, hwTotal, pTop));
          }
        }

        const evalStation = targetS => {
          let lo = 0, hi = stData.length - 2;
          while (lo < hi) {
            const mid = (lo + hi + 1) >> 1;
            if (stData[mid].s <= targetS) lo = mid; else hi = mid - 1;
          }
          const a = stData[lo], b = stData[lo + 1];
          const t = clamp((targetS - a.s) / (b.s - a.s || 1), 0, 1);
          const tx = lerp(a.tx, b.tx, t), tz = lerp(a.tz, b.tz, t);
          const l = Math.hypot(tx, tz) || 1;
          return {
            x: lerp(a.x, b.x, t),
            z: lerp(a.z, b.z, t),
            tx: tx / l,
            tz: tz / l,
            y: lerp(a.y, b.y, t),
            yBot: lerp(a.yBot, b.yBot, t)
          };
        };

        // Bank abutments at both ends of water crossing (anchors bridge solidly to land)
        const abutHalfL = isFoot ? 1.15 : ch.k < 3 ? 2.2 : 1.7;
        const abutSList = [
          startClipped ? effS0 + abutHalfL : Math.max(effS0 + 1.5, sWaterStart - 1.6),
          endClipped ? effS1 - abutHalfL : Math.min(effS1 - 1.5, sWaterEnd + 1.6)
        ];
        for (let aIdx = 0; aIdx < abutSList.length; aIdx++) {
          const st = evalStation(abutSList[aIdx]);
          const baseBot = Math.min(bedY, groundY(st.x, st.z)) - 2.2;
          if (st.yBot > baseBot + 0.3) {
            addAlignedBox(pierPos, st.x, st.z, baseBot, st.yBot + 0.14, st.tx, st.tz, abutHalfL, hwTotal * 0.94);
          }
        }

        // Water piers for medium & wide river spans
        if (waterLen >= 22) {
          const targetStep = isFoot ? 18 : waterLen < 90 ? 25 : waterLen < 260 ? 36 : 48;
          const nPiers = Math.max(1, Math.min(24, Math.floor(waterLen / targetStep) - 1));
          const inset = Math.min(waterLen * 0.22, Math.max(10, targetStep * 0.55));
          const spanUsable = waterLen - inset * 2;
          const capH = isFoot ? 0.55 : ch.k < 3 ? 1.1 : 0.85;
          const capHalfL = isFoot ? 0.65 : ch.k < 3 ? 1.25 : 0.95;
          const colHalfL = capHalfL * 0.72;
          const totalW = hwTotal * 2;
          const colOffsets = totalW < 8.5
            ? [0]
            : totalW < 19
              ? [-hwTotal * 0.52, hwTotal * 0.52]
              : [-hwTotal * 0.62, 0, hwTotal * 0.62];
          const colHalfW = totalW < 8.5
            ? Math.max(0.75, hwTotal * 0.38)
            : totalW < 19
              ? clamp(hwTotal * 0.20, 0.75, 1.35)
              : clamp(hwTotal * 0.15, 0.85, 1.45);

          for (let p = 0; p < nPiers; p++) {
            const ps = nPiers === 1
              ? (sWaterStart + sWaterEnd) * 0.5
              : (sWaterStart + inset + (spanUsable * p) / (nPiers - 1));
            const st = evalStation(ps);
            if (!isInWater(st.x, st.z) && st.yBot - groundY(st.x, st.z) < 1.6) continue;
            const pierBase = Math.min(bedY, groundY(st.x, st.z)) - 2.4;
            const capBot = Math.max(waterY + 0.15, st.yBot - capH);
            // Pier cap beam directly supporting girder soffit
            addAlignedBox(pierPos, st.x, st.z, capBot, st.yBot + 0.14, st.tx, st.tz, capHalfL, hwTotal * 0.86);
            const nx = -st.tz, nz = st.tx;
            for (let c = 0; c < colOffsets.length; c++) {
              const cx = st.x + nx * colOffsets[c];
              const cz = st.z + nz * colOffsets[c];
              // Pier shaft down into riverbed
              addAlignedBox(pierPos, cx, cz, pierBase, capBot + 0.08, st.tx, st.tz, colHalfL, colHalfW);
              // Subtle waterline cutwater footing plinth
              const plinthTop = Math.min(capBot - 0.1, waterY + 0.42);
              if (plinthTop > waterY - 0.8) {
                addAlignedBox(pierPos, cx, cz, waterY - 1.1, plinthTop, st.tx, st.tz, colHalfL + 0.42, colHalfW + 0.36);
              }
            }
          }
        }
      }
    }

    const addBridgePart = (arr, key) => {
      if (!arr.length) return;
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(arr, 3));
      g.computeVertexNormals();
      const m = new T.Mesh(g, bridgeMatsColor[key]);
      m.castShadow = true;
      m.receiveShadow = true;
      m.userData.bridgeKey = key;
      bridgeGroup.add(m);
      bridgeMeshes.push(m);
      hasBridges = true;
    };

    addBridgePart(deckPos, 'deck');
    addBridgePart(footDeckPos, 'footDeck');
    addBridgePart(edgePos, 'edge');
    addBridgePart(pierPos, 'pier');

    if (hasBridges) scene.add(bridgeGroup);
  }

  // ---------------- 3. Low-Poly Botanical Geometries & Materials ----------------
  function buildCompoundGeometry(parts, jitterAmp, seed, aoMin, aoMax) {
    const pos = [];
    const col = [];
    let minY = Infinity, maxY = -Infinity;

    for (let p = 0; p < parts.length; p++) {
      const part = parts[p];
      const raw = part.geo.index ? part.geo.toNonIndexed() : part.geo;
      const attr = raw.attributes.position;
      const cosR = Math.cos(part.ry || 0), sinR = Math.sin(part.ry || 0);
      const lobeShade = part.shade || 1;
      for (let i = 0; i < attr.count; i++) {
        let vx = attr.getX(i), vy = attr.getY(i), vz = attr.getZ(i);
        // Watertight deterministic jitter keyed by quantized original vertex
        if (jitterAmp > 0 && (!part.keepTip || vy < part.keepTip)) {
          const qx = Math.round(vx * 500), qy = Math.round(vy * 500), qz = Math.round(vz * 500);
          const h = hash32(Math.imul(qx, 73856093) ^ Math.imul(qy, 19349663) ^ Math.imul(qz, 83492791) ^ (seed + p * 97));
          const jx = (((h & 255) / 255) - 0.5) * 2 * jitterAmp;
          const jy = ((((h >>> 8) & 255) / 255) - 0.5) * 1.4 * jitterAmp;
          const jz = ((((h >>> 16) & 255) / 255) - 0.5) * 2 * jitterAmp;
          vx += jx; vy += jy; vz += jz;
        }
        vx *= part.sx; vy *= part.sy; vz *= part.sz;
        const rx = vx * cosR - vz * sinR + part.tx;
        const rz = vx * sinR + vz * cosR + part.tz;
        const ry = vy + part.ty;
        if (ry < minY) minY = ry;
        if (ry > maxY) maxY = ry;
        pos.push(rx, ry, rz);
        col.push(lobeShade, lobeShade, lobeShade);
      }
      if (raw !== part.geo) raw.dispose();
      part.geo.dispose();
    }

    const spanY = Math.max(0.01, maxY - minY);
    for (let i = 0; i < pos.length; i += 3) {
      const t = clamp((pos[i + 1] - minY) / spanY, 0, 1);
      const ao = lerp(aoMin, aoMax, Math.pow(t, 0.85));
      col[i] *= ao;
      col[i + 1] *= ao;
      col[i + 2] *= ao;
    }

    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }

  function makeFoliageMaterial(whiteLoHex, whiteHiHex, cacheKey) {
    const uniforms = {
      uWhite: { value: 0.0 },
      uWhiteLo: { value: new T.Color(whiteLoHex) },
      uWhiteHi: { value: new T.Color(whiteHiHex) }
    };
    const mat = new T.MeshLambertMaterial({
      color: 0xffffff,
      vertexColors: true,
      side: T.FrontSide
    });
    mat.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      // Stable leaf clusters on the mesh, without adding draw calls or per-frame animation.
      shader.vertexShader='varying vec3 bough;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nbough=position;');
      shader.fragmentShader='varying vec3 bough;\n'+shader.fragmentShader;
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        '#include <common>\nuniform float uWhite;\nuniform vec3 uWhiteLo;\nuniform vec3 uWhiteHi;'
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        vec3 cluster = bough*17.;
        float leafy=1.-smoothstep(.45,1.6,length(fwidth(cluster)));
        float spots=fract(dot(floor(cluster),vec3(.327,.473,.693)));
        diffuseColor.rgb *= mix(vec3(.93,.97,.95),vec3(.74,.85,.72)+vec3(.41,.30,.24)*spots,leafy);
        if (uWhite > 0.001) {
          float lwLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
          vec3 lwMono = mix(uWhiteLo, uWhiteHi, smoothstep(0.055, 0.36, lwLuma));
          diffuseColor.rgb = mix(diffuseColor.rgb, lwMono, uWhite);
        }`
      );
    };
    mat.customProgramCacheKey = () => cacheKey;
    return { mat, uniforms };
  }

  // ---------------- 4. Greenery Placement (Park Groves, Waterfront & Optional Boulevards) ----------------
  const greeneryGroup = new T.Group();
  greeneryGroup.name = 'landscape-greenery';

  const { mat: foliageMat, uniforms: foliageUniforms } = makeFoliageMaterial(0xcfd5cc, 0xf5f3ea, 'landscape-foliage-r170-v1');
  const { mat: trunkMat, uniforms: trunkUniforms } = makeFoliageMaterial(0xbeb9af, 0xdcd7cd, 'landscape-trunk-r170-v1');

  const buckets = {
    broadleaf: [],
    conifer: [],
    willow: [],
    shrub: [],
    trunk: [],
    streetCanopy: [],
    streetTrunk: []
  };

  const treeBlocks = [];

  function classifyGreen(poly, elev, slope) {
    const tag = poly.tag;
    if (poly.precinct) return 'precinct';
    if (/pitch|stadium|sports|playground|track|tennis|football|soccer|basketball|baseball|swimming|pool|runway|apron|球场|操场|体育场/.test(tag)) {
      return 'pitch';
    }
    if (/wood|forest|nature_reserve|scrub|orchard|heath|tree|山|森|林/.test(tag) || elev > 8 || slope > 0.12 || (poly.area > 360000 && !/grass|meadow|lawn|farm|wetland|草|坪|田|湿/.test(tag))) {
      return 'wood';
    }
    if (/grass|meadow|lawn|farmland|farm|wetland|marsh|recreation_ground|village_green|cemetery|草|坪|田|湿/.test(tag)) {
      return 'lawn';
    }
    return 'park';
  }

  function polyTouchesWaterNear(poly, margin) {
    if (!hasWater) return false;
    const step = clamp(Math.max(poly.maxX - poly.minX, poly.maxZ - poly.minZ) / 7, 28, 180);
    const outer = poly.rings[0];
    let acc = step;
    for (let i = 0; i < outer.length; i++) {
      const a = outer[i], b = outer[(i + 1) % outer.length];
      if (acc >= step) {
        acc = 0;
        if (inOrNearWater(a[0], a[1], margin)) return true;
      }
      acc += Math.hypot(b[0] - a[0], b[1] - a[1]);
    }
    return false;
  }

  function triangulatePoly(poly) {
    try {
      const pts = poly.rings.map(r => r.map(([x, z]) => new T.Vector2(x, z)));
      const faces = T.ShapeUtils.triangulateShape(pts[0], pts.slice(1));
      if (!faces || !faces.length) return null;
      const xy = pts.flat();
      const tris = [];
      let total = 0;
      for (let i = 0; i < faces.length; i++) {
        const f = faces[i];
        const a = xy[f[0]], b = xy[f[1]], c = xy[f[2]];
        const area = Math.abs((b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y)) * 0.5;
        if (area < 0.5) continue;
        total += area;
        tris.push({ ax: a.x, az: a.y, bx: b.x, bz: b.y, cx: c.x, cz: c.y, cum: total });
      }
      return total > 10 ? { tris, total } : null;
    } catch (_) {
      return null;
    }
  }

  function sampleFromTris(triData, rng) {
    const target = rng() * triData.total;
    const tris = triData.tris;
    let lo = 0, hi = tris.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tris[mid].cum < target) lo = mid + 1; else hi = mid;
    }
    const t = tris[lo];
    let r1 = rng(), r2 = rng();
    if (r1 + r2 > 1) { r1 = 1 - r1; r2 = 1 - r2; }
    return [
      t.ax + (t.bx - t.ax) * r1 + (t.cx - t.ax) * r2,
      t.az + (t.bz - t.az) * r1 + (t.cz - t.az) * r2
    ];
  }

  function initGreenery() {
    const rng = makeRng(baseSeed ^ 0x243f6a88);
    const maxTrees = D.quality==='light' ? 12500 : local ? 8600 : (D.quality==='high'?90000:65000);
    const maxShrubs = local ? 2400 : 3000;
    const treeGrid = createGrid(14);
    const shrubGrid = createGrid(8);
    let totalTrees = 0;
    let totalShrubs = 0;

    // Botanical palettes (harmonized with scene.mjs green 0x72976a & water 0x579fad)
    const palBroadleaf = [0x51775b, 0x608559, 0x497462, 0x678b60, 0x739959, 0x839c61];
    const palConifer   = [0x4f7f5f, 0x588a65, 0x4a775a, 0x61926a, 0x548463];
    const palWillow    = [0x80b06e, 0x8cba76, 0x74a568, 0x97c07a, 0x86b270];
    const palAccent    = [0x9f975f, 0xb2907c];
    const palShrub     = [0x4c764d, 0x598353, 0x678f5c, 0x749763];
    const palBark      = [0x6e5645, 0x7b624f, 0x624d3e, 0x846c58];

    const pickColor = (arr, nVal, jitter) => {
      const c = new T.Color(arr[Math.floor(clamp(nVal, 0, 0.9999) * arr.length)]);
      c.offsetHSL((jitter - 0.5) * 0.025, (jitter - 0.5) * 0.04, (jitter - 0.5) * 0.05);
      return c;
    };

    function nearPlacedTree(x, z, r) {
      return treeGrid.queryPoint(x, z, r + 6.5, item => {
        const minD = (r + item.r) * 0.72;
        const dx = x - item.x, dz = z - item.z;
        return dx * dx + dz * dz < minD * minD;
      });
    }

    function nearPlacedShrub(x, z, minD) {
      const minDSq = minD * minD;
      return shrubGrid.queryPoint(x, z, minD, item => {
        const dx = x - item.x, dz = z - item.z;
        return dx * dx + dz * dz < minDSq;
      });
    }

    // Keep the simplified stadium bowl and its forecourt clear.
    const bowls = D.buildings.filter(b => b[8] === 'arches' || b[8] === 'stadium').map(b => {
      const xs = b[4][0].map(q => q[0]), zs = b[4][0].map(q => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      return [(x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) * 0.63, (z1 - z0) * 0.63];
    });

    function tryAddTree(x, z, species, scaleMul, isStreet) {
      if (totalTrees >= maxTrees) return false;
      if (bowls.some(([cx, cz, rx, rz]) => ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < 1)) return false;
      if (temple?.clear(x, z)) return false;
      const j1 = rng(), j2 = rng(), j3 = rng();
      const baseRadius = species === 'conifer' ? lerp(2.4, 3.9, j1) : species === 'willow' ? lerp(3.0, 4.8, j1) : lerp(3.3, 5.6, j1);
      const radius = baseRadius * scaleMul;
      const roadPad = isStreet ? 0.38 : (radius * 0.42 + 0.9);
      const bldPad = isStreet ? 3.8 : (radius * 0.62 + 1.5);
      const waterPad = isStreet ? 3.0 : (radius * 0.48 + 1.35);

      if (inOrNearWater(x, z, waterPad)) return false;
      if (nearRoad(x, z, roadPad)) return false;
      if (nearBuilding(x, z, bldPad)) return false;
      if (nearTrackTree(x, z, isStreet ? 5.5 : 3.0)) return false;
      if (nearPlacedTree(x, z, isStreet ? Math.max(radius, 5.2) : radius)) return false;

      const gy = groundY(x, z);
      const rotY = rng() * Math.PI * 2;
      const tiltX = (rng() - 0.5) * 0.07;
      const tiltZ = (rng() - 0.5) * 0.07;
      const sx = radius * lerp(0.90, 1.12, j2);
      const sz = radius * lerp(0.90, 1.12, j3);
      const sy = species === 'conifer'
        ? radius * lerp(1.18, 1.55, rng())
        : species === 'willow'
          ? radius * lerp(0.92, 1.24, rng())
          : radius * lerp(0.95, 1.32, rng());
      const trunkH = species === 'conifer'
        ? lerp(2.1, 3.6, j1) * scaleMul
        : species === 'willow'
          ? lerp(2.4, 4.0, j1) * scaleMul
          : lerp(2.9, 5.1, j1) * scaleMul;
      const trunkR = clamp(radius * 0.32, 0.7, 1.85);

      const zone = fbm2D(x * 0.012, z * 0.012, baseSeed ^ 0x1337);
      let color;
      if (species === 'conifer') {
        color = pickColor(palConifer, (zone + rng() * 0.35) % 1, rng());
      } else if (species === 'willow') {
        color = (!isStreet && rng() < 0.055)
          ? pickColor(palAccent, rng(), rng())
          : pickColor(palWillow, (zone + rng() * 0.35) % 1, rng());
      } else {
        color = (!isStreet && rng() < 0.04)
          ? pickColor(palAccent, rng(), rng())
          : pickColor(palBroadleaf, (zone + rng() * 0.4) % 1, rng());
      }
      const bark = pickColor(palBark, rng(), rng());

      const canopyOffset = species === 'conifer' ? trunkH * 0.80 : species === 'willow' ? trunkH * 0.76 : trunkH * 0.72;
      const canopyRec = { x, y: gy + canopyOffset, z, sx, sy, sz, rotY, tiltX, tiltZ, color };
      const trunkRec = { x, y: gy, z, sx: trunkR, sy: trunkH, sz: trunkR, rotY, tiltX: tiltX * 0.5, tiltZ: tiltZ * 0.5, color: bark };

      if (isStreet) {
        buckets.streetCanopy.push(canopyRec);
        buckets.streetTrunk.push(trunkRec);
      } else {
        buckets[species].push(canopyRec);
        buckets.trunk.push(trunkRec);
      }

      treeGrid.insertBBox(x, z, x, z, { x, z, r: radius, stamp: 0 });
      totalTrees++;
      return true;
    }

    function tryAddShrub(x, z, scaleMul, requireGreen) {
      if (totalShrubs >= maxShrubs) return false;
      if (requireGreen && !inGreenArea(x, z)) return false;
      if (temple?.clear(x, z)) return false;
      const radius = lerp(1.25, 2.35, rng()) * scaleMul;
      if (inOrNearWater(x, z, 1.15)) return false;
      if (nearRoad(x, z, 0.85)) return false;
      if (nearBuilding(x, z, 1.5)) return false;
      if (nearPlacedShrub(x, z, radius * 1.15)) return false;

      const gy = groundY(x, z);
      const sx = radius * lerp(0.88, 1.16, rng());
      const sz = radius * lerp(0.88, 1.16, rng());
      const sy = lerp(1.05, 2.15, rng()) * scaleMul;
      const zone = fbm2D(x * 0.02, z * 0.02, baseSeed ^ 0x55aa);
      const color = pickColor(palShrub, (zone + rng() * 0.4) % 1, rng());
      buckets.shrub.push({ x, y: gy - 0.16, z, sx, sy, sz, rotY: rng() * Math.PI * 2, tiltX: 0, tiltZ: 0, color });
      shrubGrid.insertBBox(x, z, x, z, { x, z, stamp: 0 });
      totalShrubs++;
      return true;
    }

    // Cluster around observed patches of green, always checking road, water and footprint masks.
    if(landNJ){
     const cap=Math.floor(maxTrees*(local?.29:.46));
     if(!local){
      // Allocate some of the canopy budget around observed city-centre greens.
      for(const [cx,cz,R] of [[-5475,5686,1170],[-3998,3982,920],[-4440,-6160,1500],[0,0,1520],[530,4400,620]]){
       const bound=totalTrees+Math.floor(maxTrees*.044);
       for(let a=0;a<9600&&totalTrees<bound;a++){
        const x=cx+(rng()-.5)*2*R,z=cz+(rng()-.5)*2*R;
        if(landNJ.at(x,z)<.56||Math.hypot((x+5475)/182,(z-5686)/236)<1)continue;
        tryAddTree(x,z,'broadleaf',1.14+rng()*.72,false);
       }
      }
     }
     const [lx,lz,dx,dz,n,m]=D.nj.grid;
     for(let j=0;j<cap*14&&totalTrees<cap;j++){
      const x=lx+rng()*dx*n,z=lz+rng()*dz*m;
      if(landNJ.at(x,z)<.72||x<left||x>right||z<top||z>bottom)continue;
      if(!local&&Math.hypot(x-D.center[0],z-D.center[1])>12500)continue;
      if(tryAddTree(x,z,'broadleaf',.95+rng()*.68,false)){
       for(let k=0;k<4;k++){
        let X=x+(rng()-.5)*28,Z=z+(rng()-.5)*28;
        if(X>=left&&X<=right&&Z>=top&&Z<=bottom&&landNJ.at(X,Z)>.57)tryAddTree(X,Z,'broadleaf',.92+rng()*.57,false)
       }
      }
     }
    }
    // ---- Pass 1: Waterfront Greenery (strictly grounded in D.areas 'g') ----
    if (hasWater && hasGreen) {
      const shoreTreeCap = Math.min(Math.round(maxTrees * 0.24), 3600);
      const shoreShrubCap = Math.min(Math.round(maxShrubs * 0.30), 800);
      const shoreLines = [];
      let totalPriorityLen = 0;
      const nearScale = Math.max(2600, span * 0.18);

      const pushShorePolyline = (pts, closed, bankOffset) => {
        if (!pts || pts.length < 2) return;
        let len = 0, cx = 0, cz = 0;
        const segCount = closed ? pts.length : pts.length - 1;
        for (let i = 0; i < segCount; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          len += Math.hypot(b[0] - a[0], b[1] - a[1]);
          cx += a[0]; cz += a[1];
        }
        if (len < 4) return;
        cx /= segCount; cz /= segCount;
        const dCenter = Math.hypot(cx - mapCenter[0], cz - mapCenter[1]);
        const wgt = local ? 1 : 1 / (1 + Math.pow(dCenter / nearScale, 1.5));
        if (!local && wgt < 0.025) return;
        shoreLines.push({ pts, closed, bankOffset, len, wgt });
        totalPriorityLen += len;
      };

      for (let i = 0; i < waterPolys.length; i++) {
        const rings = waterPolys[i].rings;
        for (let r = 0; r < rings.length; r++) pushShorePolyline(rings[r], true, 0);
      }
      for (let i = 0; i < riverRoads.length; i++) {
        const rv = riverRoads[i];
        pushShorePolyline(rv.pts, false, rv.w * 0.5);
      }

      if (shoreLines.length) {
        shoreLines.sort((a, b) => b.wgt - a.wgt);
        const shoreStep = clamp(totalPriorityLen / Math.max(1, shoreTreeCap * 1.6), 10.5, 26);
        let shoreTrees = 0, shoreShrubs = 0;

        for (let i = 0; i < shoreLines.length && shoreTrees < shoreTreeCap; i++) {
          const line = shoreLines[i];
          const pts = line.pts;
          const segCount = line.closed ? pts.length : pts.length - 1;
          let carry = rng() * shoreStep;
          for (let j = 0; j < segCount && shoreTrees < shoreTreeCap; j++) {
            const a = pts[j], b = pts[(j + 1) % pts.length];
            const segLen = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (segLen < 0.5) continue;
            if (carry > segLen) {
              carry -= segLen;
              continue;
            }
            const nx = -(b[1] - a[1]) / segLen;
            const nz = (b[0] - a[0]) / segLen;
            for (let d = carry; d <= segLen && shoreTrees < shoreTreeCap; d += shoreStep) {
              const t = d / segLen;
              const sx = a[0] + (b[0] - a[0]) * t;
              const sz = a[1] + (b[1] - a[1]) * t;
              // Rhythmic scenic openings along shoreline
              if (fbm2D(sx * 0.015, sz * 0.015, baseSeed ^ 0x7711) < 0.31) continue;

              for (const sign of [1, -1]) {
                if (shoreTrees >= shoreTreeCap) break;
                const dIn = line.bankOffset + 4.8 + rng() * 14.5;
                const tx = sx + nx * sign * dIn;
                const tz = sz + nz * sign * dIn;
                if (!inGreenArea(tx, tz)) continue;
                const gy = groundY(tx, tz);
                const pick = rng();
                const sp = (gy > 8 && pick < 0.28) ? 'conifer' : (pick < 0.62 ? 'willow' : pick < 0.90 ? 'broadleaf' : 'conifer');
                if (tryAddTree(tx, tz, sp, lerp(0.86, 1.15, rng()), false)) {
                  shoreTrees++;
                  if (shoreShrubs < shoreShrubCap && rng() < 0.58) {
                    const ang = rng() * Math.PI * 2;
                    const rOff = 2.2 + rng() * 3.0;
                    if (tryAddShrub(tx + Math.cos(ang) * rOff, tz + Math.sin(ang) * rOff, lerp(0.85, 1.15, rng()), true)) {
                      shoreShrubs++;
                    }
                  }
                }
              }
            }
            carry = shoreStep - ((segLen - carry) % shoreStep);
          }
        }
      }
    }

    // ---- Pass 2: Park Groves, Pocket Parks & Hill Woodlands (D.areas 'g') ----
    const reserveStreet = Math.round(maxTrees * (local ? 0.24 : 0.36));
    if (hasGreen) {
      const parkTreeLimit = Math.max(0, maxTrees - totalTrees - reserveStreet);
      const parkMeta = [];
      const markSpots = D.buildings.filter(b => b[8]).map(b => [b[0], b[1]]);
      let totalWeight = 0;
      const nearScale = Math.max(2400, span * 0.17);

      for (let i = 0; i < greenPolys.length; i++) {
        const poly = greenPolys[i];
        const gyC = groundY(poly.cx, poly.cz);
        const gx = groundY(poly.cx + 8, poly.cz);
        const gz = groundY(poly.cx, poly.cz + 8);
        const slope = Math.hypot(gx - gyC, gz - gyC) / 8;
        const type = classifyGreen(poly, gyC, slope);
        if (type === 'pitch') continue;
        const dCenter = Math.hypot(poly.cx - mapCenter[0], poly.cz - mapCenter[1]);
        const nearMark = !local && markSpots.some(([x, z]) => x > poly.minX - 900 && x < poly.maxX + 900 && z > poly.minZ - 900 && z < poly.maxZ + 900);
        const prox = local ? 1.0 : Math.max(nearMark ? 1.6 : 0, 1 / (1 + Math.pow(dCenter / nearScale, 1.55)));
        const nearW = polyTouchesWaterNear(poly, 24) ? 1.42 : 1.0;
        const typeW = type === 'wood' ? 1.35 : type === 'lawn' ? 0.55 : 1.0;
        const effArea = Math.pow(poly.area, poly.area > 40000 ? 0.74 : 0.92);
        const weight = effArea * prox * nearW * typeW;
        if (weight <= 0.1) continue;
        parkMeta.push({ poly, type, weight, elev: gyC, slope });
        totalWeight += weight;
      }

      parkMeta.sort((a, b) => b.weight - a.weight);
      let parkPlaced = 0;

      for (let idx = 0; idx < parkMeta.length && parkPlaced < parkTreeLimit; idx++) {
        const info = parkMeta[idx];
        const poly = info.poly;
        const triData = triangulatePoly(poly);
        if (!triData) continue;

        const m2PerTree = info.type === 'precinct' ? 380 : info.type === 'wood' ? 155 : info.type === 'lawn' ? 560 : 255;
        const idealCount = Math.max(poly.area >= 130 ? 1 : 0, Math.round(poly.area / m2PerTree));
        const share = totalWeight > 0 ? Math.round((info.weight / totalWeight) * parkTreeLimit * 1.15) : idealCount;
        const target = Math.min(idealCount, Math.max(poly.area >= 150 ? 1 : 0, share), parkTreeLimit - parkPlaced);
        if (target <= 0) continue;

        const maxAttempts = Math.min(target * 6 + 12, 26000);
        let placedHere = 0;
        let attempts = 0;

        while (placedHere < target && attempts < maxAttempts && parkPlaced < parkTreeLimit) {
          attempts++;
          const [ax, az] = sampleFromTris(triData, rng);
          const groveN = fbm2D(ax * 0.015, az * 0.015, baseSeed ^ 0x3c6ef372);
          const minGrove = info.type === 'wood' ? 0.14 : info.type === 'lawn' ? 0.50 : 0.34;
          if (groveN < minGrove && rng() < 0.78) continue;

          if (info.type === 'precinct' && poly.precinct.at(ax, az) > 0.5 && rng() < 0.62) continue;
          const gy = groundY(ax, az);
          const localSlope = Math.hypot(groundY(ax + 6, az) - gy, groundY(ax, az + 6) - gy) / 6;
          const isHill = gy > 8 || localSlope > 0.13 || info.type === 'wood';
          const patchSp = fbm2D(ax * 0.011 + 41, az * 0.011 - 29, baseSeed ^ 0x9e37);

          const chooseSpecies = () => {
            const u = rng();
            if (info.type === 'precinct') return u < 0.84 ? 'broadleaf' : 'willow';
            if (isHill) return (u < 0.48 + (patchSp - 0.5) * 0.32) ? 'conifer' : (u < 0.93 ? 'broadleaf' : 'willow');
            if (info.type === 'lawn') return u < 0.72 ? 'broadleaf' : u < 0.85 ? 'conifer' : 'willow';
            return u < 0.63 ? 'broadleaf' : u < 0.82 ? 'conifer' : 'willow';
          };

          // Place grove hero tree
          const heroSpecies = chooseSpecies();
          const clump = !local && gy > 14 && poly.area > 1e6 ? 1.75 : 1; // large woods: one crown stands for a clump
          const heroScale = lerp(0.95, 1.28, rng()) * clump * (info.type === 'precinct' ? 0.74 : 1);
          if (!tryAddTree(ax, az, heroSpecies, heroScale, false)) continue;
          placedHere++;
          parkPlaced++;

          if (info.type === 'precinct') continue;

          // Add 1..4 organic companion trees around hero to form layered groves
          const clusterMax = info.type === 'wood' ? 4 : info.type === 'lawn' ? 2 : 3;
          const clusterCount = Math.min(target - placedHere, Math.floor(rng() * clusterMax) + 1);
          for (let c = 0; c < clusterCount && parkPlaced < parkTreeLimit; c++) {
            const ang = rng() * Math.PI * 2;
            const dist = lerp(5.8, 14.5, rng());
            const cx = ax + Math.cos(ang) * dist;
            const cz = az + Math.sin(ang) * dist;
            if (!pointInPoly(cx, cz, poly)) continue;
            const sp = rng() < 0.55 ? heroSpecies : chooseSpecies();
            if (tryAddTree(cx, cz, sp, lerp(0.74, 1.06, rng()) * clump, false)) {
              placedHere++;
              parkPlaced++;
            }
          }

          // Add 1..2 low understory shrubs near grove rim
          if (totalShrubs < maxShrubs && rng() < (info.type === 'wood' ? 0.45 : 0.52)) {
            const nShrub = rng() < 0.45 ? 2 : 1;
            for (let s = 0; s < nShrub && totalShrubs < maxShrubs; s++) {
              const ang = rng() * Math.PI * 2;
              const dist = lerp(2.8, 6.2, rng());
              const sx = ax + Math.cos(ang) * dist;
              const sz = az + Math.sin(ang) * dist;
              if (!pointInPoly(sx, sz, poly)) continue;
              tryAddShrub(sx, sz, lerp(0.82, 1.18, rng()), false);
            }
          }
        }
      }
    }

    // ---- Pass 3: Optional Conservative Boulevard Shade Trees ----
    const streetCap = Math.max(0, Math.min(local ? 2000 : maxTrees * .45, maxTrees - totalTrees));
    if (streetCap > 0 && roadList.length) {
      // Collect road endpoints/junctions so street trees stay well clear of intersections
      const juncGrid = createGrid(24);
      for (let i = 0; i < roadList.length; i++) {
        const r = roadList[i];
        if (r.k >= 5) continue;
        const p0 = r.pts[0], p1 = r.pts[r.pts.length - 1];
        juncGrid.insertBBox(p0[0], p0[1], p0[0], p0[1], { x: p0[0], z: p0[1], stamp: 0 });
        juncGrid.insertBBox(p1[0], p1[1], p1[0], p1[1], { x: p1[0], z: p1[1], stamp: 0 });
      }
      const nearJunction = (x, z, pad) => {
        const padSq = pad * pad;
        return juncGrid.queryPoint(x, z, pad, pt => {
          const dx = x - pt.x, dz = z - pt.z;
          return dx * dx + dz * dz < padSq;
        });
      };

      const boulevards = [];
      const nearScale = Math.max(2000, span * 0.14);
      for (let i = 0; i < roadList.length; i++) {
        const r = roadList[i];
        if (r.bridge || r.k < 1 || r.k > 3 || r.w < 7) continue;
        const mid = r.pts[r.pts.length >> 1];
        const dCenter = Math.hypot(mid[0] - mapCenter[0], mid[1] - mapCenter[1]);
        if (!local && dCenter > 14000) continue;
        boulevards.push({ r, dCenter });
      }
      // Main streets first, then secondary streets, from the centre outwards.
      boulevards.sort((a, b) => a.dCenter * (a.r.k === 3 ? 1.9 : 1) - b.dCenter * (b.r.k === 3 ? 1.9 : 1));

      let streetPlaced = 0;
      const step = landNJ?16:28;
      for (let i = 0; i < boulevards.length && streetPlaced < streetCap; i++) {
        const r = boulevards[i].r;
        const offset = r.w * 0.5 + 2.45;
        let carry = 10 + rng() * 12;
        for (let j = 1; j < r.pts.length && streetPlaced < streetCap; j++) {
          const ax = r.pts[j - 1][0], az = r.pts[j - 1][1];
          const bx = r.pts[j][0], bz = r.pts[j][1];
          const len = Math.hypot(bx - ax, bz - az);
          if (len < 12) continue;
          const nx = -(bz - az) / len, nz = (bx - ax) / len;
          for (let d = carry; d < len - 6 && streetPlaced < streetCap; d += step) {
            const t = d / len;
            const px = ax + (bx - ax) * t, pz = az + (bz - az) * t;
            if (nearJunction(px, pz, 13.5)) continue;
            if (nearRoutePath(px, pz, 11.5)) continue;
            for (const sign of [1, -1]) {
              if (streetPlaced >= streetCap) break;
              const tx = px + nx * sign * offset;
              const tz = pz + nz * sign * offset;
              if (tryAddTree(tx, tz, 'broadleaf', landNJ?lerp(1.2,1.73,rng()):lerp(.84,1.02,rng()), true)) {
                streetPlaced++;
              }
            }
          }
          carry = Math.max(6, step - ((len - carry) % step));
        }
      }
    }

    // ---- Instanced trees by map block. Off-screen blocks are culled, distant blocks use one simple crown. ----
    const blockSize = local ? 420 : 900;
    const buildInst = (list, geo, mat, castShadow, holder) => {
      if (!list?.length) return null;
      const inst = new T.InstancedMesh(geo, mat, list.length);
      const dummy = new T.Object3D();
      for (let i = 0; i < list.length; i++) {
        const r = list[i];
        dummy.position.set(r.x, r.y, r.z);
        dummy.rotation.set(r.tiltX || 0, r.rotY || 0, r.tiltZ || 0);
        dummy.scale.set(r.sx, r.sy * (holder.simple && r.tall ? 1.5 : 1), r.sz);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
        inst.setColorAt(i, r.color);
      }
      inst.computeBoundingSphere();
      inst.castShadow = castShadow;
      inst.receiveShadow = true;
      holder.group.add(inst);
      return inst;
    };

    const geoBroadleaf = buildCompoundGeometry([
      { geo: new T.IcosahedronGeometry(1, local||D.nj&&D.quality!=="light"?1:0), tx: 0.0,   ty: 1.02, tz: 0.0,   sx: 0.90, sy: 0.76, sz: 0.88, ry: 0.2, shade: 1.04 },
      { geo: new T.IcosahedronGeometry(1, 0), tx: -0.46, ty: 0.74, tz: 0.34,  sx: 0.66, sy: 0.56, sz: 0.64, ry: 1.3, shade: 0.96 },
      { geo: new T.IcosahedronGeometry(1, 0), tx: 0.48,  ty: 0.82, tz: -0.26, sx: 0.65, sy: 0.58, sz: 0.62, ry: 2.5, shade: 1.00 },
      { geo: new T.IcosahedronGeometry(1, 0), tx: 0.16,  ty: 0.60, tz: 0.42,  sx: 0.56, sy: 0.45, sz: 0.55, ry: 4.1, shade: 0.92 }
    ], D.nj?.18:.135, baseSeed ^ 101, 0.59, 1.08);

    const geoConifer = buildCompoundGeometry([
      { geo: new T.ConeGeometry(1.02, 1.24, 7, 1), tx: 0, ty: 0.62, tz: 0, sx: 1, sy: 1, sz: 1, ry: 0.0,  shade: 0.93, keepTip: 0.55 },
      { geo: new T.ConeGeometry(0.77, 1.16, 7, 1), tx: 0, ty: 1.40, tz: 0, sx: 1, sy: 1, sz: 1, ry: 0.45, shade: 1.00, keepTip: 0.50 },
      { geo: new T.ConeGeometry(0.49, 1.06, 7, 1), tx: 0, ty: 2.15, tz: 0, sx: 1, sy: 1, sz: 1, ry: 0.92, shade: 1.06, keepTip: 0.42 }
    ], 0.055, baseSeed ^ 202, 0.72, 1.07);

    const geoWillow = buildCompoundGeometry([
      { geo: new T.IcosahedronGeometry(1, local?1:0), tx: 0.0,   ty: 0.98, tz: 0.0,   sx: 0.88, sy: 0.54, sz: 0.88, ry: 0.4, shade: 1.04 },
      { geo: new T.IcosahedronGeometry(1, 0), tx: 0.54,  ty: 0.52, tz: 0.24,  sx: 0.53, sy: 0.62, sz: 0.51, ry: 1.6, shade: 0.95 },
      { geo: new T.IcosahedronGeometry(1, 0), tx: -0.48, ty: 0.50, tz: 0.36,  sx: 0.54, sy: 0.60, sz: 0.49, ry: 2.8, shade: 0.96 },
      { geo: new T.IcosahedronGeometry(1, 0), tx: -0.08, ty: 0.54, tz: -0.52, sx: 0.54, sy: 0.58, sz: 0.52, ry: 4.3, shade: 0.93 }
    ], 0.085, baseSeed ^ 303, 0.76, 1.06);

    const geoShrub = buildCompoundGeometry([
      { geo: new T.IcosahedronGeometry(1, 0), tx: 0.0,   ty: 0.30, tz: 0.0,   sx: 0.84, sy: 0.50, sz: 0.82, ry: 0.3, shade: 1.02 },
      { geo: new T.IcosahedronGeometry(1, 0), tx: 0.52,  ty: 0.22, tz: 0.24,  sx: 0.56, sy: 0.40, sz: 0.54, ry: 1.9, shade: 0.95 },
      { geo: new T.IcosahedronGeometry(1, 0), tx: -0.46, ty: 0.24, tz: -0.26, sx: 0.55, sy: 0.42, sz: 0.56, ry: 3.7, shade: 0.93 }
    ], 0.08, baseSeed ^ 404, 0.72, 1.05);

    const geoTrunk = buildCompoundGeometry([
      { geo: new T.CylinderGeometry(0.10, 0.20, 1.35, 5, 1), tx: 0, ty: 0.50, tz: 0, sx: 1, sy: 1, sz: 1, ry: 0, shade: 1.0 }
    ], 0, baseSeed ^ 505, 0.80, 1.0);

    const geoFar = buildCompoundGeometry([
      { geo: new T.IcosahedronGeometry(1, 0), tx: 0, ty: 0.84, tz: 0, sx: 1.02, sy: 0.92, sz: 1.02, ry: 0.4, shade: 1.0 }
    ], D.nj?.21:0, baseSeed ^ 606, 0.70, 1.04);
    for (const r of buckets.conifer) r.tall = true;
    const byBlock = new Map();
    const place = (kind, list) => {
      for (const r of list) {
        const ix = Math.floor(r.x / blockSize), iz = Math.floor(r.z / blockSize), key = ix + ',' + iz;
        if (!byBlock.has(key)) byBlock.set(key, { x: (ix + .5) * blockSize, z: (iz + .5) * blockSize, y: r.y, kinds: {} });
        const kinds = byBlock.get(key).kinds;
        (kinds[kind] ||= []).push(r);
      }
    };
    place('broadleaf', buckets.broadleaf); place('broadleaf', buckets.streetCanopy);
    place('conifer', buckets.conifer); place('willow', buckets.willow); place('shrub', buckets.shrub);
    place('trunk', buckets.trunk); place('trunk', buckets.streetTrunk);
    for (const block of byBlock.values()) {
      const near = { group: new T.Group() }, far = { group: new T.Group(), simple: true }, q = block.kinds;
      buildInst(q.broadleaf, geoBroadleaf, foliageMat, true, near);
      buildInst(q.conifer, geoConifer, foliageMat, true, near);
      buildInst(q.willow, geoWillow, foliageMat, true, near);
      buildInst(q.shrub, geoShrub, foliageMat, false, near);
      buildInst(q.trunk, geoTrunk, trunkMat, true, near);
      buildInst([...(q.broadleaf || []), ...(q.conifer || []), ...(q.willow || [])], geoFar, foliageMat, true, far);
      near.group.visible = false;
      greeneryGroup.add(near.group, far.group);
      treeBlocks.push({ x: block.x, y: block.y, z: block.z, near: near.group, far: far.group });
    }
    greeneryGroup.userData.count = totalTrees;
    if (greeneryGroup.children.length) scene.add(greeneryGroup);
    // Trees never move. Skip thousands of static nodes in the per-frame matrix walk.
    greeneryGroup.updateMatrixWorld(true);
    greeneryGroup.updateMatrixWorld = () => {};
  }

  // ---------------- Initialize All Landscape Layers ----------------
  initWater();
  addCityIcons();
  initBridges();
  initGreenery();

  // ---------------- Public LOD / Mode Controller ----------------
  let lastWhite = null;
  let lastShadowVisKey = '';

  const applyLandscape = (distance, regional, whiteMode) => {
    const d = Number.isFinite(distance) ? distance : 1000;
    const isRegional = !!regional;
    const isWhite = typeof whiteMode === 'boolean'
      ? whiteMode
      : (typeof document !== 'undefined' && document.getElementById('white')?.getAttribute('aria-pressed') === 'true');

    // Water overlay: active outside regional atlas view
    if (hasWater) {
      waterGroup.visible = !isRegional;
      if (waterUniforms) {
        waterUniforms.uDist.value = d;
        waterUniforms.uWhite.value = isWhite ? 1.0 : 0.0;
      }
    }

    // Distance thresholds (district-friendly in local mode, scaled cleanly for regional cities)
    const canopyMax = local ? Math.max(span * 3.6, 9000) : 12800;
    const bridgeMax = local ? Math.max(span * 3.6, 9500) : 14500;
    const showCanopy = !isRegional && d < canopyMax;
    const showBridges = hasBridges && !isRegional && d < bridgeMax;

    if (hasBridges) bridgeGroup.visible = showBridges;
    greeneryGroup.visible = showCanopy;
    if (showCanopy) {
      const reach = (local ? 560 : 950) * (D.quality === 'light' ? .6 : 1);
      // Beyond this distance fog leaves under 3% contrast.
      const hazy = scene.fog ? 1.9 / scene.fog.density : Infinity;
      for (const b of treeBlocks) {
        const range = Math.hypot(cam.position.x - b.x, cam.position.y - b.y, cam.position.z - b.z);
        b.near.visible = range < reach;
        b.far.visible = range >= reach && range < hazy;
      }
    }

    // White-model material synchronization
    if (isWhite !== lastWhite) {
      lastWhite = isWhite;
      const wVal = isWhite ? 1.0 : 0.0;
      foliageUniforms.uWhite.value = wVal;
      trunkUniforms.uWhite.value = wVal;
      const palette = isWhite ? bridgeMatsWhite : bridgeMatsColor;
      for (let i = 0; i < bridgeMeshes.length; i++) {
        const bm = bridgeMeshes[i];
        bm.material = palette[bm.userData.bridgeKey];
      }
    }

    // Refresh cached directional shadow map only when shadow-casting visibility toggles
    const shadowVisKey = `${showBridges ? 1 : 0}${showCanopy ? 1 : 0}`;
    if (shadowVisKey !== lastShadowVisKey) {
      lastShadowVisKey = shadowVisKey;
      if (typeof light !== 'undefined' && light && light.shadow && d < 3400) {
        light.shadow.needsUpdate = true;
      }
    }
  };

  setLandscape._apply = applyLandscape;
  // Safe initial state before first draw()
  applyLandscape(1000, false, false);
})();


// CityForge 3D v2.0.1 — Second-round Landmark & City-Icon Module
// Embed directly before `function updateSun` inside scene.mjs (no import/export).
// Uses host context: T, D, models, scene, ids, mesh, paint, buffered (optional),
// appearance (optional), houseRoof (optional), groundAt (optional).

function addCityIcons() {
 if (!scene || !D) return null;
 if (scene.userData && scene.userData._cityIconsResult) return scene.userData._cityIconsResult;

 const bldgs = Array.isArray(D.buildings) ? D.buildings : [];
 const roads = Array.isArray(D.roads) ? D.roads : [];
 const areas = Array.isArray(D.areas) ? D.areas : [];
 const cityLines = Array.isArray(D.cityLines) ? [...D.cityLines] : [];
 for(const w of D.context?.walls||[])if(w.kind==='city_wall')
   for(const points of w.lines||[])cityLines.push({kind:'wall',name:w.name,points});
 for(const b of D.context?.bridges||[])
   for(const line of b.decks||[])cityLines.push({kind:'bridge',name:b.name,points:line.pts});
 const bbox = Array.isArray(D.bbox) && D.bbox.length === 4 ? D.bbox : [-1e9, -1e9, 1e9, 1e9];
 const isNanjing = Number(D.id) === 1799962;

 const EXISTING_MARKS = new Set(['arches', 'spire', 'pagoda9', 'gate', 'pagoda', 'stadium', 'mast']);
 const hasGround = typeof groundAt === 'function';
 const groundY = (x, z) => {
  if (!hasGround) return 0;
  const v = Number(groundAt(x, z));
  return Number.isFinite(v) ? v : 0;
 };
 const footprintGroundY = (x, z, r) => {
  const c = groundY(x, z);
  if (!hasGround || !r || r <= 0) return c;
  return Math.min(c, groundY(x + r, z), groundY(x - r, z), groundY(x, z + r), groundY(x, z - r));
 };
 const inBBox = (x, z, pad = 0) =>
  x >= bbox[0] - pad && x <= bbox[2] + pad && z >= bbox[1] - pad && z <= bbox[3] + pad;
 const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
 const dist2D = (ax, az, bx, bz) => Math.hypot(bx - ax, bz - az);

 // Dedicated group for non-building landmarks (walls, bridges, standalone features)
 // Kept outside `models`/`blocks` so pointerup raycasting never hits unlinked meshes.
 const scenery = new T.Group();
 scenery.name = 'cityIconsScenery';
 scene.add(scenery);

 const summary = {
  cityWalls: 0,
  goldenEagle: 0,
  youthOlympic: 0,
  yangtzeBridge: 0,
  nanjingEye: 0,
  zhonghuaGate: 0,
  fuzimiaoRoofs: 0
 };

 // ---------- 1. Geometry Batching & Low-Poly Primitives ----------
 const makeGeom = (posArr) => {
  const g = typeof buffered === 'function' ? buffered(posArr) : new T.BufferGeometry();
  if (!g.getAttribute('position')) g.setAttribute('position', new T.Float32BufferAttribute(posArr, 3));
  g.computeVertexNormals();
  return g;
 };

 const createBatch = (color, trackIds = false, tile = false) => ({ color, p: [], ids: trackIds ? [] : null, tile });

 // Tile rows run down each slope. Coordinates come from the triangle's own fall line.
 const tileCourses = (p) => {
  const out = new Float32Array(p.length / 3 * 2);
  for (let i = 0, o = 0; i < p.length; i += 9) {
   const ax = p[i + 3] - p[i], ay = p[i + 4] - p[i + 1], az = p[i + 5] - p[i + 2];
   const bx = p[i + 6] - p[i], by = p[i + 7] - p[i + 1], bz = p[i + 8] - p[i + 2];
   const nx = ay * bz - az * by, nz = ax * by - ay * bx, ny = az * bx - ax * bz;
   const f = Math.hypot(nx, nz), l = Math.hypot(nx, ny, nz) || 1, flat = f / l < 0.08;
   for (let k = 0; k < 9; k += 3) {
    out[o++] = flat ? 0 : (p[i + k] * nz - p[i + k + 2] * nx) / f;
    out[o++] = flat ? 0 : p[i + k + 1] * l / f;
   }
  }
  return out;
 };
 const tileSkin = (hex) => {
  const m = paint(hex);
  m.onBeforeCompile = (q) => {
   q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 tileUv;varying vec2 vTile;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvTile=tileUv;');
   q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vTile;')
    .replace('#include <color_fragment>', `#include <color_fragment>
     float rib=vTile.x/.62,row=vTile.y/.9;
     float ribs=1.-smoothstep(.25,.8,fwidth(rib)),rows=1.-smoothstep(.25,.8,fwidth(row));
     diffuseColor.rgb*=1.+(abs(fract(rib)*2.-1.)-.5)*.62*ribs-step(.86,fract(row))*.13*rows;
     diffuseColor.rgb*=.95+.10*fract(sin(dot(floor(vTile*vec2(.23,.31)),vec2(12.9898,78.233)))*43758.5453);`);
  };
  m.customProgramCacheKey = () => 'tile-courses-v1';
  return m;
 };

 const commitBatch = (group, b, fixedId = null) => {
  if (!b || !b.p.length) return null;
  if (group === models) {
   if (fixedId !== null && fixedId !== undefined) {
    if (!(fixedId >= 0 && fixedId < bldgs.length)) return null;
   } else if (!b.ids || b.ids.length !== b.p.length / 9) {
    return null;
   }
  }
  const mat = b.tile ? tileSkin(b.color) : paint(b.color);
  const g = makeGeom(b.p);
  if (b.tile) g.setAttribute('tileUv', new T.Float32BufferAttribute(tileCourses(b.p), 2));
  const m = mesh(group, g, mat);
  m.userData.original = mat;
  if (fixedId !== null && fixedId !== undefined) {
   m.userData.id = fixedId;
  } else if (b.ids && b.ids.length) {
   m.userData.ids = new Uint32Array(b.ids);
  }
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
 };

 const pushTri = (b, a, c, d, id = -1) => {
  b.p.push(a[0], a[1], a[2], c[0], c[1], c[2], d[0], d[1], d[2]);
  if (b.ids) b.ids.push(id);
 };

 // CCW when viewed from outside: (c-a) x (d-a) points outward
 const pushQuad = (b, a, c, d, e, id = -1) => {
  pushTri(b, a, c, d, id);
  pushTri(b, a, d, e, id);
 };

 // Box in right-handed horizontal frame: U=(ux,0,uz), Y=(0,1,0), V=(-uz,0,ux)
 const pushBoxFrame = (b, cx, y0, cz, lenU, h, lenV, ux, uz, id = -1) => {
  const hu = lenU * 0.5, hv = lenV * 0.5, y1 = y0 + h;
  const vx = -uz, vz = ux;
  const pt = (su, y, sv) => [
   cx + su * hu * ux + sv * hv * vx,
   y,
   cz + su * hu * uz + sv * hv * vz
  ];
  const a = pt(-1, y0, 1), c = pt(1, y0, 1), d = pt(1, y1, 1), e = pt(-1, y1, 1);
  const f = pt(1, y0, -1), g = pt(-1, y0, -1), k = pt(-1, y1, -1), l = pt(1, y1, -1);
  pushQuad(b, a, c, d, e, id); // +V
  pushQuad(b, f, g, k, l, id); // -V
  pushQuad(b, c, f, l, d, id); // +U
  pushQuad(b, g, a, e, k, id); // -U
  pushQuad(b, e, d, l, k, id); // +Y
  pushQuad(b, g, f, c, a, id); // -Y
 };

 // 3D rectangular beam / cable strut from 3D point A to B
 const pushBeam = (b, A, B, w, h, id = -1, capped = false) => {
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2];
  const len = Math.hypot(dx, dy, dz);
  if (len < 1e-3) return;
  const tx = dx / len, ty = dy / len, tz = dz / len;
  // Side = normalize(T x Ref)
  let rx = 0, ry = 1, rz = 0;
  if (Math.abs(ty) > 0.92) { rx = 1; ry = 0; rz = 0; }
  let sx = ty * rz - tz * ry, sy = tz * rx - tx * rz, sz = tx * ry - ty * rx;
  const sl = Math.hypot(sx, sy, sz) || 1;
  sx /= sl; sy /= sl; sz /= sl;
  // Up = Side x T
  const ux = sy * tz - sz * ty, uy = sz * tx - sx * tz, uz = sx * ty - sy * tx;
  const hw = w * 0.5, hh = h * 0.5;
  const ring = (P) => [
   [P[0] - sx * hw - ux * hh, P[1] - sy * hw - uy * hh, P[2] - sz * hw - uz * hh],
   [P[0] + sx * hw - ux * hh, P[1] + sy * hw - uy * hh, P[2] + sz * hw - uz * hh],
   [P[0] + sx * hw + ux * hh, P[1] + sy * hw + uy * hh, P[2] + sz * hw + uz * hh],
   [P[0] - sx * hw + ux * hh, P[1] - sy * hw + uy * hh, P[2] - sz * hw + uz * hh]
  ];
  const r0 = ring(A), r1 = ring(B);
  for (let i = 0; i < 4; i++) {
   const j = (i + 1) % 4;
   pushQuad(b, r0[j], r0[i], r1[i], r1[j], id);
  }
  if (capped) {
   pushQuad(b, r0[0], r0[1], r0[2], r0[3], id);
   pushQuad(b, r1[3], r1[2], r1[1], r1[0], id);
  }
 };

 // ---------- 2. 2D Polygon, Water & Building Geometry Utilities ----------
 const cleanRing = (ring) => {
  if (!Array.isArray(ring) || ring.length < 3) return [];
  const out = [];
  for (const pt of ring) {
   if (!Array.isArray(pt) || pt.length < 2) continue;
   const x = pt[0], z = pt[1];
   if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
   if (out.length && dist2D(out[out.length - 1][0], out[out.length - 1][1], x, z) < 0.05) continue;
   out.push([x, z]);
  }
  if (out.length > 2 && dist2D(out[0][0], out[0][1], out[out.length - 1][0], out[out.length - 1][1]) < 0.05) {
   out.pop();
  }
  return out;
 };

 const ringSignedArea2 = (pts) => {
  let s = 0;
  for (let i = 0, n = pts.length; i < n; i++) {
   const a = pts[i], b = pts[(i + 1) % n];
   s += a[0] * b[1] - b[0] * a[1];
  }
  return s;
 };

 const ringArea = (pts) => Math.abs(ringSignedArea2(pts)) * 0.5;

 const ringsArea = (rings) => {
  if (!Array.isArray(rings) || !rings.length) return 0;
  let a = ringArea(cleanRing(rings[0]));
  for (let i = 1; i < rings.length; i++) a -= ringArea(cleanRing(rings[i]));
  return Math.max(0, a);
 };

 const ringBBox = (pts) => {
  let minX = Infinity, minZ = Infinity, maxX = -Infinity, maxZ = -Infinity;
  for (const [x, z] of pts) {
   if (x < minX) minX = x; if (x > maxX) maxX = x;
   if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
  }
  return [minX, minZ, maxX, maxZ];
 };

 const pointInRing = (x, z, ring) => {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
   const xi = ring[i][0], zi = ring[i][1], xj = ring[j][0], zj = ring[j][1];
   if (((zi > z) !== (zj > z)) && (x < (xj - xi) * (z - zi) / ((zj - zi) || 1e-12) + xi)) {
    inside = !inside;
   }
  }
  return inside;
 };

 const pointInRings = (x, z, rings) => {
  if (!rings || !rings.length || !pointInRing(x, z, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) {
   if (pointInRing(x, z, rings[i])) return false;
  }
  return true;
 };

 // Pre-index substantial water polygons (with holes preserved, e.g. Jiangxinzhou island)
 const waterPolys = [];
 for (const a of areas) {
  if (!Array.isArray(a) || a[0] !== 'w' || !Array.isArray(a[2]) || !a[2].length) continue;
  const outer = cleanRing(a[2][0]);
  if (outer.length < 3) continue;
  const bb = ringBBox(outer);
  if (Math.max(bb[2] - bb[0], bb[3] - bb[1]) < 30) continue;
  const holes = [];
  for (let i = 1; i < a[2].length; i++) {
   const hr = cleanRing(a[2][i]);
   if (hr.length >= 3) holes.push(hr);
  }
  waterPolys.push({ bb, rings: [outer, ...holes] });
 }

 const isWater = (x, z) => {
  for (const wp of waterPolys) {
   const bb = wp.bb;
   if (x < bb[0] || x > bb[2] || z < bb[1] || z > bb[3]) continue;
   if (pointInRings(x, z, wp.rings)) return true;
  }
  return false;
 };

 // Compute oriented bounding box from dominant edge direction (mod PI/2)
 const computeOBB = (rawRing) => {
  const pts = cleanRing(rawRing);
  if (pts.length < 3) return null;
  let c4 = 0, s4 = 0, bestLen = 0, bestAng = 0;
  for (let i = 0; i < pts.length; i++) {
   const a = pts[i], b = pts[(i + 1) % pts.length];
   const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
   if (l < 0.2) continue;
   const ang = Math.atan2(dz, dx);
   c4 += l * Math.cos(4 * ang);
   s4 += l * Math.sin(4 * ang);
   if (l > bestLen) { bestLen = l; bestAng = ang; }
  }
  const theta = (Math.hypot(c4, s4) > 1e-3) ? Math.atan2(s4, c4) * 0.25 : bestAng;
  let ux = Math.cos(theta), uz = Math.sin(theta);
  let vx = -uz, vz = ux;
  let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
  for (const [x, z] of pts) {
   const u = x * ux + z * uz, v = x * vx + z * vz;
   if (u < minU) minU = u; if (u > maxU) maxU = u;
   if (v < minV) minV = v; if (v > maxV) maxV = v;
  }
  let lenU = maxU - minU, lenV = maxV - minV;
  // Ensure U is the longer axis
  if (lenV > lenU) {
   const tx = ux, tz = uz;
   ux = vx; uz = vz;
   vx = -tx; vz = -tz;
   minU = Infinity; maxU = -Infinity; minV = Infinity; maxV = -Infinity;
   for (const [x, z] of pts) {
    const u = x * ux + z * uz, v = x * vx + z * vz;
    if (u < minU) minU = u; if (u > maxU) maxU = u;
    if (v < minV) minV = v; if (v > maxV) maxV = v;
   }
   lenU = maxU - minU; lenV = maxV - minV;
  }
  const cu = (minU + maxU) * 0.5, cv = (minV + maxV) * 0.5;
  const cx = cu * ux + cv * vx, cz = cu * uz + cv * vz;
  const area = ringArea(pts);
  const fill = (lenU > 0.1 && lenV > 0.1) ? area / (lenU * lenV) : 0;
  return { cx, cz, ux, uz, vx, vz, lenU, lenV, minU, maxU, minV, maxV, area, fill, pts };
 };

 const existingHouseRise = (b) => {
  if (typeof appearance === 'function' && typeof houseRoof === 'function') {
   try {
    if (!appearance(b).low) return 0;
    const dummy = [];
    return houseRoof(b[4], b[2], b[3], dummy, b[2]) || 0;
   } catch (_) { return 0; }
  }
  return 0;
 };

 // ---------- 3. Traditional Chinese Roof Emitters (Low-Poly, Batched) ----------
 // Hip-and-Gable Roof (歇山顶大形): 2-tier sloped eave + gable cheeks + main ridge
 const emitXieshanRoof = (tileB, ridgeB, cx, y0, cz, lenU, lenV, ux, uz, rise, overhang, id) => {
  const vx = -uz, vz = ux;
  const hu = lenU * 0.5, hv = lenV * 0.5;
  const eu = hu + overhang, ev = hv + overhang;
  const gu = Math.max(hu * 0.66, eu - Math.min(ev * 0.62, Math.max(1.6, rise * 0.7)));
  const gv = ev * 0.54;
  const yMid = y0 + rise * 0.42;
  const yTop = y0 + rise;
  const P = (u, y, v) => [cx + u * ux + v * vx, y, cz + u * uz + v * vz];

  // Lower eave corners & mid-break corners
  const e00 = P(-eu, y0, -ev), e10 = P(eu, y0, -ev), e11 = P(eu, y0, ev), e01 = P(-eu, y0, ev);
  const m00 = P(-gu, yMid, -gv), m10 = P(gu, yMid, -gv), m11 = P(gu, yMid, gv), m01 = P(-gu, yMid, gv);
  const r0 = P(-gu, yTop, 0), r1 = P(gu, yTop, 0);

  // Lower 4-sided hipped skirt
  pushQuad(tileB, e01, e11, m11, m01, id); // +V
  pushQuad(tileB, e10, e00, m00, m10, id); // -V
  pushQuad(tileB, e11, e10, m10, m11, id); // +U hip
  pushQuad(tileB, e00, e01, m01, m00, id); // -U hip
  // Upper steeper pitched roof planes
  pushQuad(tileB, m01, m11, r1, r0, id); // +V upper
  pushQuad(tileB, m10, m00, r0, r1, id); // -V upper
  // Soffit underside closure (prevents hollow view from ground level)
  pushQuad(tileB, e00, e10, e11, e01, id);

  // Gable cheeks (山花) & main ridge beam (正脊 + simplified 吻兽 ends)
  pushTri(ridgeB, m11, m10, r1, id);
  pushTri(ridgeB, m00, m01, r0, id);
  const ridgeW = clamp(lenV * 0.04, 0.34, 0.72);
  const ridgeH = clamp(rise * 0.14, 0.34, 0.68);
  pushBoxFrame(ridgeB, cx, yTop - ridgeH * 0.25, cz, gu * 2 + 0.35, ridgeH, ridgeW, ux, uz, id);
  for (const s of [-1, 1]) {
   const fx = cx + s * gu * ux, fz = cz + s * gu * uz;
   pushBoxFrame(ridgeB, fx, yTop + ridgeH * 0.45, fz, ridgeW * 1.25, ridgeH * 0.75, ridgeW * 1.1, ux, uz, id);
  }
 };

 // Double-Eave Hip-and-Gable Roof (重檐歇山顶) for major halls (大成殿, 中华门城楼等)
 const emitDoubleEaveRoof = (tileB, ridgeB, vermB, cx, y0, cz, lenU, lenV, ux, uz, rise, id) => {
  const vx = -uz, vz = ux;
  const hu = lenU * 0.5, hv = lenV * 0.5;
  const ov1 = clamp(Math.min(lenU, lenV) * 0.08, 0.85, 1.45);
  const eu1 = hu + ov1, ev1 = hv + ov1;
  const cu = hu * 0.74, cv = hv * 0.74;
  const y1 = y0 + rise * 0.32;
  const fzH = clamp(rise * 0.24, 1.05, 2.1);
  const y2 = y1 + fzH;
  const P = (u, y, v) => [cx + u * ux + v * vx, y, cz + u * uz + v * vz];

  // Lower skirt roof
  const e00 = P(-eu1, y0, -ev1), e10 = P(eu1, y0, -ev1), e11 = P(eu1, y0, ev1), e01 = P(-eu1, y0, ev1);
  const c00 = P(-cu, y1, -cv), c10 = P(cu, y1, -cv), c11 = P(cu, y1, cv), c01 = P(-cu, y1, cv);
  pushQuad(tileB, e01, e11, c11, c01, id);
  pushQuad(tileB, e10, e00, c00, c10, id);
  pushQuad(tileB, e11, e10, c10, c11, id);
  pushQuad(tileB, e00, e01, c01, c00, id);
  pushQuad(tileB, e00, e10, e11, e01, id);

  // Vermilion clerestory drum
  pushBoxFrame(vermB, cx, y1 - 0.12, cz, cu * 2, fzH + 0.16, cv * 2, ux, uz, id);
  // Upper Xieshan crown
  emitXieshanRoof(tileB, ridgeB, cx, y2, cz, cu * 2, cv * 2, ux, uz, rise * 0.72, ov1 * 0.82, id);
 };

 // Four-Slope Hipped Roof (四坡顶) for courtyard wings
 const emitHippedRoof = (tileB, ridgeB, cx, y0, cz, lenU, lenV, ux, uz, rise, overhang, id) => {
  const vx = -uz, vz = ux;
  const eu = lenU * 0.5 + overhang, ev = lenV * 0.5 + overhang;
  const ru = Math.max(0.15, eu - ev * 0.72);
  const yTop = y0 + rise;
  const P = (u, y, v) => [cx + u * ux + v * vx, y, cz + u * uz + v * vz];
  const e00 = P(-eu, y0, -ev), e10 = P(eu, y0, -ev), e11 = P(eu, y0, ev), e01 = P(-eu, y0, ev);
  const r0 = P(-ru, yTop, 0), r1 = P(ru, yTop, 0);
  pushQuad(tileB, e01, e11, r1, r0, id);
  pushQuad(tileB, e10, e00, r0, r1, id);
  pushTri(tileB, e11, e10, r1, id);
  pushTri(tileB, e00, e01, r0, id);
  pushQuad(tileB, e00, e10, e11, e01, id);
  pushBoxFrame(ridgeB, cx, yTop - 0.1, cz, ru * 2 + 0.25, 0.36, 0.36, ux, uz, id);
 };

 // Square Pyramidal Pavilion Roof (四角攒尖顶)
 const emitPyramidalRoof = (tileB, ridgeB, cx, y0, cz, lenU, lenV, ux, uz, rise, overhang, id) => {
  const vx = -uz, vz = ux;
  const eu = lenU * 0.5 + overhang, ev = lenV * 0.5 + overhang;
  const mu = eu * 0.48, mv = ev * 0.48;
  const yMid = y0 + rise * 0.44, yTop = y0 + rise;
  const P = (u, y, v) => [cx + u * ux + v * vx, y, cz + u * uz + v * vz];
  const e00 = P(-eu, y0, -ev), e10 = P(eu, y0, -ev), e11 = P(eu, y0, ev), e01 = P(-eu, y0, ev);
  const m00 = P(-mu, yMid, -mv), m10 = P(mu, yMid, -mv), m11 = P(mu, yMid, mv), m01 = P(-mu, yMid, mv);
  const apex = P(0, yTop, 0);
  pushQuad(tileB, e01, e11, m11, m01, id);
  pushQuad(tileB, e10, e00, m00, m10, id);
  pushQuad(tileB, e11, e10, m10, m11, id);
  pushQuad(tileB, e00, e01, m01, m00, id);
  pushTri(tileB, m01, m11, apex, id);
  pushTri(tileB, m10, m00, apex, id);
  pushTri(tileB, m11, m10, apex, id);
  pushTri(tileB, m00, m01, apex, id);
  pushQuad(tileB, e00, e10, e11, e01, id);
  pushBoxFrame(ridgeB, cx, yTop - 0.1, cz, 0.65, 0.9, 0.65, ux, uz, id);
 };

 // Decompose L / U / O courtyard footprints into non-overlapping OBB wings (keeps courtyards open!)
 const extractCourtyardWings = (rings, obb) => {
  const { ux, uz, vx, vz } = obb;
  const cleaned = rings.map(cleanRing).filter((r) => r.length >= 3);
  if (!cleaned.length) return null;

  const clusterCoords = (vals, tol) => {
   vals.sort((a, b) => a - b);
   const out = [];
   for (const v of vals) {
    if (!out.length || v - out[out.length - 1] > tol) out.push(v);
    else out[out.length - 1] = (out[out.length - 1] + v) * 0.5;
   }
   return out;
  };

  const uRaw = [], vRaw = [];
  for (const r of cleaned) {
   for (const [x, z] of r) {
    uRaw.push(x * ux + z * uz);
    vRaw.push(x * vx + z * vz);
   }
  }
  const us = clusterCoords(uRaw, 1.7);
  const vs = clusterCoords(vRaw, 1.7);
  if (us.length < 2 || vs.length < 2 || us.length > 13 || vs.length > 13) return null;

  const nu = us.length - 1, nv = vs.length - 1;
  const occ = Array.from({ length: nu }, () => new Uint8Array(nv));
  let filledArea = 0;
  for (let i = 0; i < nu; i++) {
   const mu = (us[i] + us[i + 1]) * 0.5, du = us[i + 1] - us[i];
   if (du < 1.2) continue;
   for (let j = 0; j < nv; j++) {
    const mv = (vs[j] + vs[j + 1]) * 0.5, dv = vs[j + 1] - vs[j];
    if (dv < 1.2) continue;
    const wx = mu * ux + mv * vx, wz = mu * uz + mv * vz;
    if (pointInRings(wx, wz, cleaned)) {
     occ[i][j] = 1;
     filledArea += du * dv;
    }
   }
  }
  const polyArea = ringsArea(cleaned);
  if (polyArea <= 1 || filledArea < polyArea * 0.52 || filledArea > polyArea * 1.45) return null;

  // Merge occupied cells into maximal rectangles (preferring horizontal/vertical long wings)
  const used = Array.from({ length: nu }, () => new Uint8Array(nv));
  const wings = [];
  for (let j = 0; j < nv; j++) {
   for (let i = 0; i < nu; i++) {
    if (!occ[i][j] || used[i][j]) continue;
    // Try expanding along U first vs along V first, pick larger resulting rectangle
    let uEnd = i;
    while (uEnd + 1 < nu && occ[uEnd + 1][j] && !used[uEnd + 1][j]) uEnd++;
    let vEndA = j;
    while (vEndA + 1 < nv) {
     let ok = true;
     for (let k = i; k <= uEnd; k++) if (!occ[k][vEndA + 1] || used[k][vEndA + 1]) { ok = false; break; }
     if (!ok) break;
     vEndA++;
    }
    const areaA = (us[uEnd + 1] - us[i]) * (vs[vEndA + 1] - vs[j]);

    let vEndB = j;
    while (vEndB + 1 < nv && occ[i][vEndB + 1] && !used[i][vEndB + 1]) vEndB++;
    let uEndB = i;
    while (uEndB + 1 < nu) {
     let ok = true;
     for (let k = j; k <= vEndB; k++) if (!occ[uEndB + 1][k] || used[uEndB + 1][k]) { ok = false; break; }
     if (!ok) break;
     uEndB++;
    }
    const areaB = (us[uEndB + 1] - us[i]) * (vs[vEndB + 1] - vs[j]);

    const iu1 = areaA >= areaB ? uEnd : uEndB;
    const iv1 = areaA >= areaB ? vEndA : vEndB;
    for (let ii = i; ii <= iu1; ii++) for (let jj = j; jj <= iv1; jj++) used[ii][jj] = 1;

    const wU = us[iu1 + 1] - us[i], wV = vs[iv1 + 1] - vs[j];
    if (Math.min(wU, wV) < 2.8 || Math.max(wU, wV) < 3.5) continue;
    const mu = (us[i] + us[iu1 + 1]) * 0.5, mv = (vs[j] + vs[iv1 + 1]) * 0.5;
    const cx = mu * ux + mv * vx, cz = mu * uz + mv * vz;
    if (wU >= wV) wings.push({ cx, cz, lenU: wU, lenV: wV, ux, uz });
    else wings.push({ cx, cz, lenU: wV, lenV: wU, ux: vx, uz: vz });
   }
  }
  return wings.length && wings.length <= 12 ? wings : null;
 };

 // ---------- 4. Bridge Centerline Consolidation (Deduplicates Parallel Lines & Segments) ----------
 const consolidateBridgeLines = (polylines, opts = {}) => {
  const step = opts.step || 20;
  const binSize = opts.binSize || 28;
  const maxLateral = opts.maxLateral || 40;
  const maxGap = opts.maxGap || 170;
  const minDot = opts.minDot || 0.78;
  const filterCenter = opts.filterCenter || null;
  const filterRadius = opts.filterRadius || Infinity;

  const samples = [];
  let txx = 0, txz = 0, tzz = 0, wSum = 0, mx = 0, mz = 0;

  for (const pts of polylines) {
   if (!Array.isArray(pts) || pts.length < 2) continue;
   for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i];
    const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz);
    if (len < 0.5) continue;
    const midX = (a[0] + b[0]) * 0.5, midZ = (a[1] + b[1]) * 0.5;
    if (filterCenter && dist2D(midX, midZ, filterCenter[0], filterCenter[1]) > filterRadius) continue;
    const ux = dx / len, uz = dz / len;
    const nSeg = Math.max(1, Math.ceil(len / step));
    const sw = len / nSeg;
    txx += len * ux * ux; txz += len * ux * uz; tzz += len * uz * uz;
    for (let k = 0; k < nSeg; k++) {
     const f = (k + 0.5) / nSeg;
     const sx = a[0] + dx * f, sz = a[1] + dz * f;
     samples.push({ x: sx, z: sz, ux, uz, w: sw });
     mx += sx * sw; mz += sz * sw; wSum += sw;
    }
   }
  }
  if (!samples.length || wSum < 20) return null;
  mx /= wSum; mz /= wSum;

  // Dominant axis via 2x2 orientation tensor
  const ang = 0.5 * Math.atan2(2 * txz, txx - tzz);
  let ax = Math.cos(ang), az = Math.sin(ang);
  // Orient consistently (south->north if primarily N-S, else west->east)
  if (Math.abs(az) >= Math.abs(ax) ? az > 0 : ax < 0) { ax = -ax; az = -az; }
  const px = -az, pz = ax;

  // Filter aligned samples and find weighted median lateral offset t0
  const aligned = [];
  for (const q of samples) {
   if (Math.abs(q.ux * ax + q.uz * az) < minDot) continue;
   const s = (q.x - mx) * ax + (q.z - mz) * az;
   const t = (q.x - mx) * px + (q.z - mz) * pz;
   aligned.push({ x: q.x, z: q.z, s, t, w: q.w });
  }
  if (!aligned.length) return null;

  aligned.sort((a, b) => a.t - b.t);
  let accW = 0, halfW = aligned.reduce((acc, q) => acc + q.w, 0) * 0.5;
  let t0 = aligned[0].t;
  for (const q of aligned) {
   accW += q.w;
   if (accW >= halfW) { t0 = q.t; break; }
  }

  // Bin along longitudinal axis s to merge parallel carriageways/tracks into ONE centerline
  const binsMap = new Map();
  for (const q of aligned) {
   if (Math.abs(q.t - t0) > maxLateral) continue;
   const bk = Math.floor(q.s / binSize);
   let entry = binsMap.get(bk);
   if (!entry) { entry = { sx: 0, sz: 0, ss: 0, w: 0 }; binsMap.set(bk, entry); }
   entry.sx += q.x * q.w; entry.sz += q.z * q.w; entry.ss += q.s * q.w; entry.w += q.w;
  }
  if (binsMap.size < 2) return null;

  const sortedKeys = [...binsMap.keys()].sort((a, b) => a - b);
  const rawPts = sortedKeys.map((k) => {
   const e = binsMap.get(k);
   return { x: e.sx / e.w, z: e.sz / e.w, s: e.ss / e.w };
  });

  // Split on large disconnected gaps and pick the main crossing run
  const runs = [];
  let cur = [rawPts[0]];
  for (let i = 1; i < rawPts.length; i++) {
   if (rawPts[i].s - rawPts[i - 1].s > maxGap) {
    runs.push(cur); cur = [rawPts[i]];
   } else {
    cur.push(rawPts[i]);
   }
  }
  runs.push(cur);

  let bestRun = runs[0], bestScore = -1;
  for (const run of runs) {
   if (run.length < 2) continue;
   const len = run[run.length - 1].s - run[0].s;
   let wCount = 0;
   for (const pt of run) if (isWater(pt.x, pt.z)) wCount++;
   const score = wCount * binSize * 3 + len;
   if (score > bestScore) { bestScore = score; bestRun = run; }
  }
  if (!bestRun || bestRun.length < 2) return null;

  // One light smoothing pass on interior centerline points
  const pts = bestRun.map((p, i) => {
   if (i === 0 || i === bestRun.length - 1) return [p.x, p.z, p.s];
   const a = bestRun[i - 1], c = bestRun[i + 1];
   return [(a.x + p.x * 2 + c.x) * 0.25, (a.z + p.z * 2 + c.z) * 0.25, p.s];
  });

  // Re-parameterize by cumulative arc length along consolidated centerline
  const arc = [0];
  for (let i = 1; i < pts.length; i++) {
   arc.push(arc[i - 1] + dist2D(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]));
  }
  const totalLen = arc[arc.length - 1];
  if (totalLen < 30) return null;

  const sampleAt = (d) => {
   const cd = clamp(d, 0, totalLen);
   let lo = 0, hi = arc.length - 1;
   while (lo + 1 < hi) {
    const mid = (lo + hi) >> 1;
    if (arc[mid] <= cd) lo = mid; else hi = mid;
   }
   const segL = Math.max(1e-6, arc[hi] - arc[lo]);
   const f = (cd - arc[lo]) / segL;
   const a = pts[lo], b = pts[hi];
   const x = a[0] + (b[0] - a[0]) * f;
   const z = a[1] + (b[1] - a[1]) * f;
   let ux = (b[0] - a[0]) / segL, uz = (b[1] - a[1]) / segL;
   const ul = Math.hypot(ux, uz) || 1;
   ux /= ul; uz /= ul;
   return { x, z, ux, uz, vx: -uz, vz: ux, d: cd };
  };

  // Detect longest contiguous water-crossing interval along arc length
  const probeStep = Math.min(20, Math.max(8, totalLen / 80));
  const nProbes = Math.ceil(totalLen / probeStep);
  const wFlags = new Uint8Array(nProbes + 1);
  for (let i = 0; i <= nProbes; i++) {
   const p = sampleAt(i * probeStep);
   if (isWater(p.x, p.z)) wFlags[i] = 1;
  }
  // Fill single-probe pier/islet blips inside water
  for (let i = 1; i < nProbes; i++) if (wFlags[i - 1] && wFlags[i + 1]) wFlags[i] = 1;
  let wBest0 = -1, wBest1 = -1;
  let runStart = -1;
  for (let i = 0; i <= nProbes; i++) {
   if (wFlags[i]) {
    if (runStart < 0) runStart = i;
   } else if (runStart >= 0) {
    if (i - 1 - runStart > wBest1 - wBest0) { wBest0 = runStart; wBest1 = i - 1; }
    runStart = -1;
   }
  }
  if (runStart >= 0 && nProbes - runStart > wBest1 - wBest0) { wBest0 = runStart; wBest1 = nProbes; }
  const waterSpan = (wBest0 >= 0 && wBest1 > wBest0)
   ? [wBest0 * probeStep, Math.min(totalLen, wBest1 * probeStep)]
   : null;

  const projectArc = (wx, wz) => {
   let bestD = 0, bestDist = Infinity;
   for (let i = 0; i <= nProbes; i++) {
    const d = Math.min(totalLen, i * probeStep);
    const p = sampleAt(d);
    const dd = dist2D(wx, wz, p.x, p.z);
    if (dd < bestDist) { bestDist = dd; bestD = d; }
   }
   return { d: bestD, dist: bestDist };
  };

  return { pts, arc, totalLen, ax, az, sampleAt, waterSpan, projectArc };
 };

 // ---------- 5. Nanjing Geo-Anchor Calibration (From Existing Verified Data Only) ----------
 const calibrateNanjingGeo = () => {
  if(!Array.isArray(D.origin))return null;
  const [lon0,lat0]=D.origin;
  return {toXZ:(lat,lon)=>[(lon-lon0)*111320*Math.cos(lat0*Math.PI/180),(lat0-lat)*111195]};
 };
 // ---------- 6. Generic City Walls (`D.cityLines` kind === 'wall') ----------
 const buildCityWalls = (wallLines, fortressZones) => {
  if (!wallLines.length) return;
  const bodyB = createBatch(0x7d7b73, false);  // Weathered Ming grey brick (青砖)
  const topB = createBatch(0xa9a396, false);   // Stone rampart walkway
  const crestB = createBatch(0x686760, false); // Battlements / parapets (垛口女墙)

  // Simplify micro-jitter to keep vertex count clean while preserving corners
  const simplifyLine = (raw) => {
   const pts = [];
   for (const p of raw) {
    if (!Array.isArray(p) || p.length < 2) continue;
    const x = p[0], z = p[1];
    if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
    if (!pts.length || dist2D(pts[pts.length - 1][0], pts[pts.length - 1][1], x, z) >= 2.2) {
     pts.push([x, z]);
    }
   }
   if (pts.length < 2) return [];
   const out = [pts[0]];
   for (let i = 1; i < pts.length - 1; i++) {
    const a = out[out.length - 1], b = pts[i], c = pts[i + 1];
    const l1 = dist2D(a[0], a[1], b[0], b[1]), l2 = dist2D(b[0], b[1], c[0], c[1]);
    const dot = ((b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1])) / ((l1 * l2) || 1);
    if (l1 < 8 && dot > 0.985) continue;
    out.push(b);
   }
   out.push(pts[pts.length - 1]);
   return out;
  };

  // Pre-measure total length to adapt merlon spacing and cap geometry budget
  const cleanedLines = [];
  let totalWallLen = 0;
  for (const item of wallLines) {
   const pts = simplifyLine(item.points);
   if (pts.length < 2) continue;
   if (!pts.some((p) => inBBox(p[0], p[1], 120))) continue;
   let len = 0;
   for (let i = 1; i < pts.length; i++) len += dist2D(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1]);
   if (len < 8) continue;
   cleanedLines.push({ name: String(item.name || ''), pts, len });
   totalWallLen += len;
  }
  if (!cleanedLines.length) return;

  const merlonStep = Math.max(10.5, Math.min(22, totalWallLen / 1100));
  const bastionStep = 230;

  const fortressHeight = (x, z, name) => {
   for (const zf of fortressZones) {
    if (dist2D(x, z, zf.x, zf.z) <= zf.r) return zf.hasExistingGateMark ? 13.4 : 15.8;
   }
   if (/中华门|瓮城|Zhonghua/i.test(name)) return 15.8;
   return 12.2;
  };

  for (const entry of cleanedLines) {
   const pts = entry.pts;
   const n = pts.length;
   const closed = n > 3 && dist2D(pts[0][0], pts[0][1], pts[n - 1][0], pts[n - 1][1]) < 4;
   const count = closed ? n - 1 : n;
   if (count < 2) continue;

   // Segment unit tangents & right-hand normals
   const segCount = closed ? count : count - 1;
   const segN = [];
   const segL = [];
   for (let i = 0; i < segCount; i++) {
    const a = pts[i], b = pts[(i + 1) % count];
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    segN.push([-dz / l, dx / l]);
    segL.push(l);
   }

   // Miter vectors per vertex (clamped to prevent acute corner spikes)
   const miters = [];
   const gys = [];
   const heights = [];
   for (let i = 0; i < count; i++) {
    const [x, z] = pts[i];
    gys.push(groundY(x, z));
    heights.push(fortressHeight(x, z, entry.name));
    if (!closed && i === 0) {
     miters.push([segN[0][0], segN[0][1]]);
    } else if (!closed && i === count - 1) {
     miters.push([segN[segCount - 1][0], segN[segCount - 1][1]]);
    } else {
     const n0 = segN[(i - 1 + segCount) % segCount], n1 = segN[i % segCount];
     const bx = n0[0] + n1[0], bz = n0[1] + n1[1], bl = Math.hypot(bx, bz);
     if (bl < 0.28) {
      miters.push([n1[0], n1[1]]);
     } else {
      const ux = bx / bl, uz = bz / bl;
      const denom = ux * n1[0] + uz * n1[1];
      const scale = Math.min(1.55, 1 / Math.max(0.48, denom));
      miters.push([ux * scale, uz * scale]);
     }
    }
   }

   let runDist = 0, nextBastion = bastionStep * 0.55;
   for (let i = 0; i < segCount; i++) {
    const j = (i + 1) % count;
    const p0 = pts[i], p1 = pts[j];
    const m0 = miters[i], m1 = miters[j];
    const gy0 = gys[i], gy1 = gys[j];
    const h0 = heights[i], h1 = heights[j];
    const fort = h0 > 14 || h1 > 14;
    const botH = fort ? 5.2 : 4.0;
    const topH = fort ? 3.5 : 2.6;
    const paraH = 0.9, paraW = 0.52;

    const lb0 = [p0[0] - m0[0] * botH, gy0, p0[1] - m0[1] * botH];
    const rb0 = [p0[0] + m0[0] * botH, gy0, p0[1] + m0[1] * botH];
    const lt0 = [p0[0] - m0[0] * topH, gy0 + h0, p0[1] - m0[1] * topH];
    const rt0 = [p0[0] + m0[0] * topH, gy0 + h0, p0[1] + m0[1] * topH];

    const lb1 = [p1[0] - m1[0] * botH, gy1, p1[1] - m1[1] * botH];
    const rb1 = [p1[0] + m1[0] * botH, gy1, p1[1] + m1[1] * botH];
    const lt1 = [p1[0] - m1[0] * topH, gy1 + h1, p1[1] - m1[1] * topH];
    const rt1 = [p1[0] + m1[0] * topH, gy1 + h1, p1[1] + m1[1] * topH];

    // Battered masonry sides & flat stone walkway top
    pushQuad(bodyB, rb0, rb1, rt1, rt0);
    pushQuad(bodyB, lb1, lb0, lt0, lt1);
    pushQuad(topB, rt0, rt1, lt1, lt0);
    if (!closed && i === 0) pushQuad(bodyB, lb0, rb0, rt0, lt0);
    if (!closed && i === segCount - 1) pushQuad(bodyB, rb1, lb1, lt1, rt1);

    // Continuous left & right top parapets
    for (const s of [-1, 1]) {
     const o0 = s * topH, i0 = s * (topH - paraW);
     const o1 = s * topH, i1 = s * (topH - paraW);
     const a0 = [p0[0] + m0[0] * o0, gy0 + h0, p0[1] + m0[1] * o0];
     const a1 = [p1[0] + m1[0] * o1, gy1 + h1, p1[1] + m1[1] * o1];
     const b0 = [p0[0] + m0[0] * o0, gy0 + h0 + paraH, p0[1] + m0[1] * o0];
     const b1 = [p1[0] + m1[0] * o1, gy1 + h1 + paraH, p1[1] + m1[1] * o1];
     const c0 = [p0[0] + m0[0] * i0, gy0 + h0 + paraH, p0[1] + m0[1] * i0];
     const c1 = [p1[0] + m1[0] * i1, gy1 + h1 + paraH, p1[1] + m1[1] * i1];
     const d0 = [p0[0] + m0[0] * i0, gy0 + h0, p0[1] + m0[1] * i0];
     const d1 = [p1[0] + m1[0] * i1, gy1 + h1, p1[1] + m1[1] * i1];
     if (s > 0) {
      pushQuad(crestB, a0, a1, b1, b0);
      pushQuad(crestB, d1, d0, c0, c1);
      pushQuad(crestB, b0, b1, c1, c0);
     } else {
      pushQuad(crestB, a1, a0, b0, b1);
      pushQuad(crestB, d0, d1, c1, c0);
      pushQuad(crestB, c0, c1, b1, b0);
     }
    }

    // Rhythmic merlon teeth along top & periodic bastions (马面) on long stretches
    const len = segL[i];
    const tx = (p1[0] - p0[0]) / len, tz = (p1[1] - p0[1]) / len;
    const nx = segN[i][0], nz = segN[i][1];
    if (len >= merlonStep * 0.9) {
     const nM = Math.floor(len / merlonStep);
     for (let k = 0; k < nM; k++) {
      const f = (k + 0.5) / nM;
      const mx = p0[0] + (p1[0] - p0[0]) * f;
      const mz = p0[1] + (p1[1] - p0[1]) * f;
      const my = gy0 + h0 + (gy1 + h1 - gy0 - h0) * f + paraH;
      for (const s of [-1, 1]) {
       const off = s * (topH - paraW * 0.5);
       pushBoxFrame(crestB, mx + nx * off, my - 0.05, mz + nz * off, 2.8, 0.72, paraW * 1.05, tx, tz);
      }
     }
    }
    if (runDist + len >= nextBastion && len >= 24) {
     const f = clamp((nextBastion - runDist) / len, 0.25, 0.75);
     const bx = p0[0] + (p1[0] - p0[0]) * f;
     const bz = p0[1] + (p1[1] - p0[1]) * f;
     const bgy = Math.min(gy0, gy1);
     const bh = (h0 + h1) * 0.5;
     pushBoxFrame(bodyB, bx, bgy, bz, 11.5, bh + 0.5, (botH + 1.9) * 2, tx, tz);
     pushBoxFrame(topB, bx, bgy + bh + 0.5, bz, 10.6, 0.28, (topH + 1.6) * 2, tx, tz);
     nextBastion = runDist + len + bastionStep;
    }
    runDist += len;
   }
   summary.cityWalls++;
  }

  commitBatch(scenery, bodyB);
  commitBatch(scenery, topB);
  commitBatch(scenery, crestB);
 };

 // ---------- 7. Nanjing: Golden Eagle World 3-Tower Skybridge (金鹰世界三塔连廊) ----------
 const buildGoldenEagleWorld = (geo) => {
  const geoTarget = geo ? geo.toXZ(32.0259, 118.73545) : null;
  const named = [];
  for (let i = 0; i < bldgs.length; i++) {
   const b = bldgs[i];
   const name = String(b[6] || '');
   if (!/金鹰世界|Golden\s*Eagle\s*World/i.test(name)) continue;
   if (geoTarget && dist2D(b[0], b[1], geoTarget[0], geoTarget[1]) > 1400) continue;
   named.push({ idx: i, b });
  }

  let seed = null, nameAnchored = false;
  if (named.length) {
   named.sort((a, b) => b.b[2] - a.b[2]);
   const tallNamed = named.filter((n) => n.b[2] >= 120);
   const src = tallNamed.length ? tallNamed : named;
   seed = [
    src.reduce((s, o) => s + o.b[0], 0) / src.length,
    src.reduce((s, o) => s + o.b[1], 0) / src.length
   ];
   nameAnchored = true;
  } else if (geoTarget && inBBox(geoTarget[0], geoTarget[1], 80)) {
   seed = geoTarget;
  } else {
   return;
  }

  // Gather candidate supertall towers around seed & deduplicate overlapping building:part records
  const minTowerH = nameAnchored ? 120 : 170;
  const raw = [];
  for (let i = 0; i < bldgs.length; i++) {
   const b = bldgs[i];
   const [x, z, h, lo, r, , , , mark] = b;
   if (EXISTING_MARKS.has(mark) || lo > 65 || h < minTowerH) continue;
   if (dist2D(x, z, seed[0], seed[1]) > 250) continue;
   const obb = computeOBB(r && r[0]);
   if (!obb || obb.lenU > 125 || obb.lenV < 14) continue;
   raw.push({ idx: i, x, z, h, lo, obb, rad: Math.max(obb.lenU, obb.lenV) * 0.5, minRad: Math.min(obb.lenU, obb.lenV) * 0.5 });
  }
  raw.sort((a, b) => b.h - a.h);

  const towers = [];
  for (const cand of raw) {
   if (towers.some((t) => dist2D(t.x, t.z, cand.x, cand.z) < 38)) continue;
   towers.push(cand);
  }
  if (towers.length < (nameAnchored ? 2 : 3)) return;

  // Pick the tightest triple (or pair if only 2 mapped under name match)
  let picked = null;
  if (towers.length >= 3) {
   let bestScore = Infinity;
   const limit = Math.min(towers.length, 8);
   for (let i = 0; i < limit; i++) {
    for (let j = i + 1; j < limit; j++) {
     const d01 = dist2D(towers[i].x, towers[i].z, towers[j].x, towers[j].z);
     if (d01 < 42 || d01 > 235) continue;
     for (let k = j + 1; k < limit; k++) {
      const d12 = dist2D(towers[j].x, towers[j].z, towers[k].x, towers[k].z);
      const d02 = dist2D(towers[i].x, towers[i].z, towers[k].x, towers[k].z);
      if (d12 < 42 || d12 > 235 || d02 < 42 || d02 > 235) continue;
      const sumD = d01 + d12 + d02;
      const hBonus = (towers[i].h + towers[j].h + towers[k].h) * 0.12;
      const sc = sumD - hBonus;
      if (sc < bestScore) { bestScore = sc; picked = [towers[i], towers[j], towers[k]]; }
     }
    }
   }
  }
  if (!picked && nameAnchored && towers.length >= 2) {
   const d01 = dist2D(towers[0].x, towers[0].z, towers[1].x, towers[1].z);
   if (d01 >= 42 && d01 <= 235) picked = [towers[0], towers[1]];
  }
  if (!picked) return;

  // Extra anti-false-positive check when matched purely via geo calibration
  if (!nameAnchored) {
   const maxH = Math.max(...picked.map((t) => t.h));
   const minH = Math.min(...picked.map((t) => t.h));
   if (picked.length < 3 || maxH < 245 || minH < 170) return;
  }

  // Skip if OSM already includes an elevated skybridge building:part between these towers
  const cxAll = picked.reduce((s, t) => s + t.x, 0) / picked.length;
  const czAll = picked.reduce((s, t) => s + t.z, 0) / picked.length;
  for (const b of bldgs) {
   if (b[3] >= 80 && b[2] - b[3] <= 65 && dist2D(b[0], b[1], cxAll, czAll) < 120) {
    const obb = computeOBB(b[4] && b[4][0]);
    if (obb && obb.lenU >= 45) return;
   }
  }

  // Determine skybridge elevation (~190m for 300m+ towers, scaled gracefully otherwise)
  const minH = Math.min(...picked.map((t) => t.h));
  const avgGy = picked.reduce((s, t) => s + groundY(t.x, t.z), 0) / picked.length;
  const deckThick = clamp(minH * 0.072, 12, 22);
  const deckRelBot = clamp(minH >= 260 ? 188 : minH * 0.60, 75, minH - deckThick - 14);
  if (deckRelBot < 60) return;
  const yBot = avgGy + deckRelBot;

  // Decide connectivity: linear/obtuse-arc (A-B & B-C) vs true triangle (all 3 pairs + hub)
  const pairs = [];
  let addHub = false;
  if (picked.length === 2) {
   pairs.push([picked[0], picked[1]]);
  } else {
   const edges = [
    [0, 1, dist2D(picked[0].x, picked[0].z, picked[1].x, picked[1].z)],
    [1, 2, dist2D(picked[1].x, picked[1].z, picked[2].x, picked[2].z)],
    [0, 2, dist2D(picked[0].x, picked[0].z, picked[2].x, picked[2].z)]
   ].sort((a, b) => a[2] - b[2]);
   const [e0, e1, e2] = edges;
   // Law of cosines for the angle opposite the longest edge
   const cosMid = clamp((e0[2] * e0[2] + e1[2] * e1[2] - e2[2] * e2[2]) / (2 * e0[2] * e1[2]), -1, 1);
   const midAngleDeg = Math.acos(cosMid) * 180 / Math.PI;
   pairs.push([picked[e0[0]], picked[e0[1]]], [picked[e1[0]], picked[e1[1]]]);
   if (midAngleDeg < 138) {
    pairs.push([picked[e2[0]], picked[e2[1]]]);
    addHub = true;
   }
  }

  const anchorId = picked[0].idx;
  const metalB = createBatch(0xd7dfe2, false);  // Architectural silver-white aluminum fascia & deck
  const glassB = createBatch(0x36566e, false);  // Deep glazed sky-lobby band
  const steelB = createBatch(0x6e7d87, false);  // Structural underbelly truss & haunches
  const greenB = createBatch(0x6c8f68, false);  // Rooftop sky-plaza greenery strip

  const soffitH = deckThick * 0.22;
  const glassH = deckThick * 0.56;
  const crownH = deckThick * 0.22;

  for (const [A, B] of pairs) {
   const dx = B.x - A.x, dz = B.z - A.z, d = Math.hypot(dx, dz);
   if (d < 20) continue;
   const ux = dx / d, uz = dz / d, vx = -uz, vz = ux;
   // Embed endpoints partway inside tower shafts (no floating gap, no far-side poke-through)
   const insetA = Math.min(A.minRad * 0.45, d * 0.2);
   const insetB = Math.min(B.minRad * 0.45, d * 0.2);
   const s0 = insetA, s1 = d - insetB;
   const spanL = s1 - s0;
   if (spanL < 16) continue;
   const mx = A.x + ux * (s0 + s1) * 0.5, mz = A.z + uz * (s0 + s1) * 0.5;
   const bridgeW = clamp(Math.min(A.minRad, B.minRad) * 1.08, 14, 23);

   // Lower steel soffit belly
   pushBoxFrame(steelB, mx, yBot, mz, spanL, soffitH, bridgeW * 0.92, ux, uz);
   // Recessed glazed sky-lobby core
   pushBoxFrame(glassB, mx, yBot + soffitH, mz, spanL, glassH, bridgeW * 0.90, ux, uz);
   // Crisp projecting upper & lower aluminum cornice bands
   pushBoxFrame(metalB, mx, yBot + soffitH - 0.5, mz, spanL + 0.6, 1.5, bridgeW + 1.0, ux, uz);
   pushBoxFrame(metalB, mx, yBot + soffitH + glassH, mz, spanL + 0.6, crownH, bridgeW + 1.2, ux, uz);
   // Rooftop parapet & sky-garden terrace strip
   pushBoxFrame(greenB, mx, yBot + deckThick, mz, Math.max(8, spanL - 10), 0.75, bridgeW * 0.48, ux, uz);

   // Vertical mullion pilasters along glazed sky-lobby sides
   const nBay = Math.max(3, Math.round(spanL / 13));
   for (let k = 1; k < nBay; k++) {
    const posS = s0 + (spanL * k) / nBay;
    const px = A.x + ux * posS, pz = A.z + uz * posS;
    for (const side of [-1, 1]) {
     pushBoxFrame(metalB, px + vx * side * (bridgeW * 0.47), yBot + soffitH, pz + vz * side * (bridgeW * 0.47), 0.9, glassH, 0.75, ux, uz);
    }
   }

   // Haunched diagonal support struts where skybridge docks into each tower
   const haunchDrop = Math.min(18, deckRelBot * 0.14);
   const haunchRun = Math.min(18, spanL * 0.24);
   for (const side of [-1, 1]) {
    const lat = side * (bridgeW * 0.36);
    const pA0 = [A.x + ux * (s0 + 1) + vx * lat, yBot - haunchDrop, A.z + uz * (s0 + 1) + vz * lat];
    const pA1 = [A.x + ux * (s0 + haunchRun) + vx * lat, yBot + 1, A.z + uz * (s0 + haunchRun) + vz * lat];
    const pB0 = [A.x + ux * (s1 - 1) + vx * lat, yBot - haunchDrop, A.z + uz * (s1 - 1) + vz * lat];
    const pB1 = [A.x + ux * (s1 - haunchRun) + vx * lat, yBot + 1, A.z + uz * (s1 - haunchRun) + vz * lat];
    pushBeam(steelB, pA0, pA1, 1.5, 1.8, -1, true);
    pushBeam(steelB, pB0, pB1, 1.5, 1.8, -1, true);
   }
  }

  // Optional central triangular sky-plaza deck when the 3 towers form an enclosed triangle
  if (addHub && picked.length === 3) {
   const t0 = picked[0], t1 = picked[1], t2 = picked[2];
   const shrink = (t) => [cxAll + (t.x - cxAll) * 0.52, czAll + (t.z - czAll) * 0.52];
   const h0 = shrink(t0), h1 = shrink(t1), h2 = shrink(t2);
   const y1 = yBot + soffitH, y2 = yBot + deckThick;
   const a = [h0[0], y2, h0[1]], b = [h1[0], y2, h1[1]], c = [h2[0], y2, h2[1]];
   const ab = [h0[0], y1, h0[1]], bb = [h1[0], y1, h1[1]], cb = [h2[0], y1, h2[1]];
   if (ringSignedArea2([h0, h1, h2]) < 0) {
    pushTri(metalB, a, b, c); pushTri(steelB, ab, cb, bb);
   } else {
    pushTri(metalB, a, c, b); pushTri(steelB, ab, bb, cb);
   }
  }

  // Subtle docking collar ring at skybridge level around rectangular towers
  for (const t of picked) {
   const o = t.obb;
   if (o.fill < 0.72) continue;
   pushBoxFrame(metalB, o.cx, yBot + soffitH - 0.8, o.cz, o.lenU + 1.4, 2.0, o.lenV + 1.4, o.ux, o.uz);
   pushBoxFrame(metalB, o.cx, yBot + deckThick - 1.4, o.cz, o.lenU + 1.4, 2.0, o.lenV + 1.4, o.ux, o.uz);
  }

  commitBatch(models, steelB, anchorId);
  commitBatch(models, glassB, anchorId);
  commitBatch(models, metalB, anchorId);
  commitBatch(models, greenB, anchorId);
  summary.goldenEagle = picked.length;
 };

 // ---------- 8. Nanjing: Youth Olympic Center Twin Towers & Fluid Podium (青奥中心) ----------
 const buildYouthOlympicCenter = (geo) => {
  const geoTarget = geo ? geo.toXZ(31.99297, 118.70352) : null;
  const named = [];
  for (let i = 0; i < bldgs.length; i++) {
   const b = bldgs[i];
   const name = String(b[6] || '');
   if (!/青奥中心|国际青年文化中心|青年文化中心|Youth\s*(Olympic|Cultural)|卓美亚|Jumeirah/i.test(name)) continue;
   if (/青奥村|公寓|住宅|小学|中学|幼儿园/i.test(name)) continue;
   if (geoTarget && dist2D(b[0], b[1], geoTarget[0], geoTarget[1]) > 1400) continue;
   named.push({ idx: i, b });
  }

  let seed = null, nameAnchored = false;
  if (named.length) {
   const tallNamed = named.filter((n) => n.b[2] >= 140);
   const src = tallNamed.length ? tallNamed : named;
   seed = [
    src.reduce((s, o) => s + o.b[0], 0) / src.length,
    src.reduce((s, o) => s + o.b[1], 0) / src.length
   ];
   nameAnchored = true;
  } else if (geoTarget && inBBox(geoTarget[0], geoTarget[1], 80)) {
   seed = geoTarget;
  } else {
   return;
  }

  // Find the asymmetric twin towers (~314m & ~255m), deduplicating building:part splits
  const raw = [];
  for (let i = 0; i < bldgs.length; i++) {
   const b = bldgs[i];
   const [x, z, h, lo, r, , , , mark] = b;
   if (EXISTING_MARKS.has(mark) || lo > 60 || h < (nameAnchored ? 140 : 180)) continue;
   if (dist2D(x, z, seed[0], seed[1]) > 270) continue;
   const obb = computeOBB(r && r[0]);
   if (!obb || obb.lenU > 120 || obb.lenV < 14) continue;
   raw.push({ idx: i, x, z, h, obb, rad: Math.max(obb.lenU, obb.lenV) * 0.5 });
  }
  raw.sort((a, b) => b.h - a.h);
  const towers = [];
  for (const cand of raw) {
   if (towers.some((t) => dist2D(t.x, t.z, cand.x, cand.z) < 40)) continue;
   towers.push(cand);
  }
  if (towers.length < 2) return;

  // Pick best twin pair within realistic separation (50m..240m)
  let tA = null, tB = null, bestPair = -Infinity;
  const lim = Math.min(towers.length, 6);
  for (let i = 0; i < lim; i++) {
   for (let j = i + 1; j < lim; j++) {
    const d = dist2D(towers[i].x, towers[i].z, towers[j].x, towers[j].z);
    if (d < 48 || d > 240) continue;
    const sc = towers[i].h + towers[j].h - d * 0.4;
    if (sc > bestPair) { bestPair = sc; tA = towers[i]; tB = towers[j]; }
   }
  }
  if (!tA || !tB) return;
  if (!nameAnchored && (Math.max(tA.h, tB.h) < 235 || Math.min(tA.h, tB.h) < 175)) return;

  const shellB = createBatch(0xe2e7ea, true); // Zaha fluid silvery-white composite shell
  const glassB = createBatch(0x3a5a72, true); // Sculpted dark blue-slate crown & ribbon glazing
  const trimB = createBatch(0xc2ccd1, true);  // Metallic sculptural ribs & podium cap

  const midX = (tA.x + tB.x) * 0.5, midZ = (tA.z + tB.z) * 0.5;
  const towerSet = new Set([tA.idx, tB.idx]);

  // Helper to wrap an actual polygon ring with outward cantilevered Zaha ribbon bands
  const wrapContourRibbon = (ring, y0, bandH, offsetOut, targetBatch, id) => {
   const n = ring.length;
   if (n < 3) return;
   const sgn = ringSignedArea2(ring) >= 0 ? 1 : -1;
   const norms = [];
   for (let i = 0; i < n; i++) {
    const a = ring[i], b = ring[(i + 1) % n];
    const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1;
    norms.push([(sgn * dz) / l, (-sgn * dx) / l]);
   }
   const outPts = [], inPts = [];
   for (let i = 0; i < n; i++) {
    const n0 = norms[(i - 1 + n) % n], n1 = norms[i];
    const bx = n0[0] + n1[0], bz = n0[1] + n1[1], bl = Math.hypot(bx, bz);
    let ox, oz;
    if (bl < 0.25) { ox = n1[0]; oz = n1[1]; }
    else {
     const ux = bx / bl, uz = bz / bl;
     const sc = Math.min(1.5, 1 / Math.max(0.5, ux * n1[0] + uz * n1[1]));
     ox = ux * sc; oz = uz * sc;
    }
    const p = ring[i];
    outPts.push([p[0] + ox * offsetOut, p[1] + oz * offsetOut]);
    inPts.push([p[0] + ox * 0.2, p[1] + oz * 0.2]);
   }
   const y1 = y0 + bandH;
   for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const oA = [outPts[i][0], y0, outPts[i][1]], oB = [outPts[j][0], y0, outPts[j][1]];
    const oC = [outPts[j][0], y1, outPts[j][1]], oD = [outPts[i][0], y1, outPts[i][1]];
    const iA = [inPts[i][0], y0, inPts[i][1]], iB = [inPts[j][0], y0, inPts[j][1]];
    const iC = [inPts[j][0], y1, inPts[j][1]], iD = [inPts[i][0], y1, inPts[i][1]];
    if (sgn > 0) {
     pushQuad(targetBatch, oB, oA, oD, oC, id);
     pushQuad(targetBatch, oD, iD, iC, oC, id);
     pushQuad(targetBatch, iA, oA, oB, iB, id);
    } else {
     pushQuad(targetBatch, oA, oB, oC, oD, id);
     pushQuad(targetBatch, iD, oD, oC, iC, id);
     pushQuad(targetBatch, oA, iA, iB, oB, id);
    }
   }
  };

  // 1) Twin Tower Features: Polygon-conforming slanted sail crowns, cardinal sculptural ribs & fluid belts
  for (const t of [tA, tB]) {
   const o = t.obb;
   const ring = o.pts;
   const n = ring.length;
   const gy = groundY(o.cx, o.cz);
   const yTop = gy + t.h;
   const crownRise = clamp(t.h * 0.068, 12, 22);
   const lowRise = crownRise * 0.20;

   // Orient high prow of the slanted sail crown away from the midpoint between towers
   let ux = o.ux, uz = o.uz;
   if ((o.cx - midX) * ux + (o.cz - midZ) * uz < 0) { ux = -ux; uz = -uz; }
   const vx = -uz, vz = ux;
   const sgn = ringSignedArea2(ring) >= 0 ? 1 : -1;

   let uMin = Infinity, uMax = -Infinity;
   for (const [x, z] of ring) {
    const u = (x - o.cx) * ux + (z - o.cz) * uz;
    if (u < uMin) uMin = u; if (u > uMax) uMax = u;
   }
   const uSpan = Math.max(1, uMax - uMin);

   const botPts = [], topPts = [], top2D = [];
   for (let k = 0; k < n; k++) {
    const [x, z] = ring[k];
    const u = (x - o.cx) * ux + (z - o.cz) * uz;
    const f = clamp((u - uMin) / uSpan, 0, 1);
    const tp = 0.94 - 0.09 * f;
    const yk = yTop + lowRise + (crownRise - lowRise) * Math.pow(f, 1.15);
    botPts.push([o.cx + (x - o.cx) * 1.018, yTop - 0.35, o.cz + (z - o.cz) * 1.018]);
    const tx = o.cx + (x - o.cx) * tp, tz = o.cz + (z - o.cz) * tp;
    topPts.push([tx, yk, tz]);
    top2D.push(new T.Vector2(tx, tz));
   }

   // Crown glazing curtain & sweeping white sculptural rim outline
   for (let k = 0; k < n; k++) {
    const kn = (k + 1) % n;
    if (sgn > 0) pushQuad(glassB, botPts[kn], botPts[k], topPts[k], topPts[kn], t.idx);
    else pushQuad(glassB, botPts[k], botPts[kn], topPts[kn], topPts[k], t.idx);
    pushBeam(shellB, topPts[k], topPts[kn], 1.85, 1.9, t.idx, false);
   }

   // Triangulated slanted crown cap
   const faces = T.ShapeUtils.triangulateShape(top2D, []);
   for (const face of faces) {
    const a = topPts[face[0]], c = topPts[face[1]], d = topPts[face[2]];
    const crossY = (c[0] - a[0]) * (d[2] - a[2]) - (c[2] - a[2]) * (d[0] - a[0]);
    if (crossY <= 0) pushTri(trimB, a, c, d, t.idx);
    else pushTri(trimB, a, d, c, t.idx);
   }

   // Four cardinal vertical sculptural spine ribs anchored directly on real perimeter extreme vertices
   const dirs = [[ux, uz], [-ux, -uz], [vx, vz], [-vx, -vz]];
   const skirtH = Math.min(46, t.h * 0.18);
   const usedVerts = new Set();
   for (const [dx, dz] of dirs) {
    let bestK = 0, bestProj = -Infinity;
    for (let k = 0; k < n; k++) {
     const proj = (ring[k][0] - o.cx) * dx + (ring[k][1] - o.cz) * dz;
     if (proj > bestProj) { bestProj = proj; bestK = k; }
    }
    if (usedVerts.has(bestK)) continue;
    usedVerts.add(bestK);
    const [rx, rz] = ring[bestK];
    const rdx = rx - o.cx, rdz = rz - o.cz, rl = Math.hypot(rdx, rdz) || 1;
    const rux = rdx / rl, ruz = rdz / rl;
    const pBot = [rx + rux * 2.8, gy + 0.4, rz + ruz * 2.8];
    const pMid = [rx + rux * 0.65, gy + skirtH, rz + ruz * 0.65];
    const pTop = topPts[bestK];
    pushBeam(shellB, pBot, pMid, 1.85, 1.85, t.idx, true);
    pushBeam(shellB, pMid, pTop, 1.35, 1.35, t.idx, true);
   }

   // Two contour-hugging horizontal fluid belt ribbons around each tower
   for (const frac of [0.42, 0.74]) {
    wrapContourRibbon(ring, gy + t.h * frac, 2.2, 0.75, shellB, t.idx);
   }
  }

  // 2) Fluid Conference Podium (裙房外形特征): wrap real OSM podium polygons if present
  const podiums = [];
  for (let i = 0; i < bldgs.length; i++) {
   if (towerSet.has(i)) continue;
   const b = bldgs[i];
   const [x, z, h, lo, r, , , , mark] = b;
   if (EXISTING_MARKS.has(mark) || lo > 15 || h < 14 || h > 72) continue;
   if (dist2D(x, z, midX, midZ) > 185) continue;
   const area = ringsArea(r);
   if (area < 750) continue;
   podiums.push({ idx: i, b, ring: cleanRing(r[0]), obb: computeOBB(r[0]) });
  }

  if (podiums.length) {
   for (const p of podiums) {
    const gy = groundY(p.b[0], p.b[1]);
    const ph = p.b[2];
    // Three sweeping horizontal white-silver ribbon bands wrapping the real podium contour
    wrapContourRibbon(p.ring, gy + ph * 0.30, clamp(ph * 0.08, 1.8, 3.0), 1.1, shellB, p.idx);
    wrapContourRibbon(p.ring, gy + ph * 0.62, clamp(ph * 0.085, 2.0, 3.2), 1.45, shellB, p.idx);
    wrapContourRibbon(p.ring, gy + ph - 1.2, clamp(ph * 0.09, 2.2, 3.6), 1.9, shellB, p.idx);
    // Low gently domed/sculpted shell roof ridge inside podium footprint
    if (p.obb && p.obb.fill >= 0.55 && p.obb.lenV >= 18) {
     const o = p.obb;
     const roofH = clamp(o.lenV * 0.08, 2.4, 5.2);
     const hu = o.lenU * 0.36, hv = o.lenV * 0.34;
     const P = (u, y, v) => [o.cx + u * o.ux + v * o.vx, y, o.cz + u * o.uz + v * o.vz];
     const yBase = gy + ph + 0.15, yPk = yBase + roofH;
     const e00 = P(-hu, yBase, -hv), e10 = P(hu, yBase, -hv), e11 = P(hu, yBase, hv), e01 = P(-hu, yBase, hv);
     const r00 = P(-hu * 0.55, yPk, -hv * 0.45), r10 = P(hu * 0.55, yPk, -hv * 0.45);
     const r11 = P(hu * 0.55, yPk, hv * 0.45), r01 = P(-hu * 0.55, yPk, hv * 0.45);
     pushQuad(trimB, e01, e11, r11, r01, p.idx);
     pushQuad(trimB, e10, e00, r00, r10, p.idx);
     pushQuad(trimB, e11, e10, r10, r11, p.idx);
     pushQuad(trimB, e00, e01, r01, r00, p.idx);
     pushQuad(shellB, r01, r11, r10, r00, p.idx);
    }
   }
  } else {
   // Fallback when podium isn't mapped as a separate polygon: restrained streamlined connector strictly between the 2 towers
   const dx = tB.x - tA.x, dz = tB.z - tA.z, d = Math.hypot(dx, dz);
   if (d >= 45 && d <= 200) {
    const ux = dx / d, uz = dz / d;
    const gy = Math.min(groundY(tA.x, tA.z), groundY(tB.x, tB.z));
    const podH = 30, podW = clamp(Math.min(tA.rad, tB.rad) * 1.15, 22, 36);
    pushBoxFrame(glassB, midX, gy + 0.2, midZ, d * 0.84, podH - 2, podW * 0.88, ux, uz, tA.idx);
    for (const [ry, dw] of [[8, 1.4], [18, 2.0], [27.5, 2.8]]) {
     pushBoxFrame(shellB, midX, gy + ry, midZ, d * 0.88 + dw, 2.6, podW + dw, ux, uz, tA.idx);
    }
    pushBoxFrame(trimB, midX, gy + podH, midZ, d * 0.65, 3.2, podW * 0.62, ux, uz, tA.idx);
   }
  }

  commitBatch(models, shellB);
  commitBatch(models, glassB);
  commitBatch(models, trimB);
  summary.youthOlympic = 2 + podiums.length;
 };

 // ---------- 9. Nanjing Yangtze River Bridge: mapped alignment, schematic structure ----------
 // Only the exact mapped name is used. Other Yangtze crossings share similar names.
 const buildYangtzeRiverBridge = () => {
  if (!greatBridge) return;
  const lines = greatDecks.map((p) => p.map((q) => [q[0], q[1]]));
  const lengthOf = (p) => p.reduce((t, q, i) => i ? t + dist2D(q[0], q[1], p[i - 1][0], p[i - 1][1]) : 0, 0);
  lines.sort((a, b) => lengthOf(b) - lengthOf(a));
  if (!lines.length || lengthOf(lines[0]) < 1200) return;
  // Join the longest carriageway with approach pieces that continue from its ends.
  let axis = lines[0].slice();
  for (let pass = 0; pass < 4; pass++) for (const p of lines.slice(1)) {
   for (const q of [p, p.slice().reverse()]) {
    const end = axis[axis.length - 1], tail = q[q.length - 1];
    const far = Math.min(...axis.map((a) => dist2D(a[0], a[1], tail[0], tail[1])));
    if (far < 150) continue;
    if (dist2D(end[0], end[1], q[0][0], q[0][1]) < 45) axis = axis.concat(q);
    else if (dist2D(axis[0][0], axis[0][1], q[0][0], q[0][1]) < 45) axis = q.slice().reverse().concat(axis);
   }
  }
  // Resample and centre between both carriageways.
  const nearest = (x, z, p) => {
   let best = [Infinity, x, z];
   for (let i = 1; i < p.length; i++) {
    const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), qx = ax + dx * t, qz = az + dz * t, l = dist2D(x, z, qx, qz);
    if (l < best[0]) best = [l, qx, qz];
   }
   return best;
  };
  const step = 16;
  let line = [];
  for (let i = 1; i < axis.length; i++) {
   const a = axis[i - 1], b = axis[i], l = dist2D(a[0], a[1], b[0], b[1]), n = Math.max(1, Math.round(l / step));
   for (let j = 0; j < n; j++) line.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]);
  }
  line.push(axis[axis.length - 1]);
  line = line.map(([x, z]) => {
   let X = x, Z = z, n = 1;
   for (const p of lines) { const q = nearest(x, z, p); if (q[0] > 4 && q[0] < 34) { X += q[1]; Z += q[2]; n++; } }
   return [X / n, Z / n];
  });
  for (let pass = 0; pass < 6; pass++) line = line.map((p, i) => i && i < line.length - 1 ? [(line[i - 1][0] + p[0] * 2 + line[i + 1][0]) / 4, (line[i - 1][1] + p[1] * 2 + line[i + 1][1]) / 4] : p);
  line = line.filter((p, i) => !i || dist2D(p[0], p[1], line[i - 1][0], line[i - 1][1]) > 3);
  const arc = [0];
  for (let i = 1; i < line.length; i++) arc.push(arc[i - 1] + dist2D(line[i][0], line[i][1], line[i - 1][0], line[i - 1][1]));
  const total = arc[arc.length - 1];
  const at = (d) => {
   d = clamp(d, 0, total);
   let i = 1; while (i < arc.length - 1 && arc[i] < d) i++;
   const t = (d - arc[i - 1]) / (arc[i] - arc[i - 1] || 1), a = line[i - 1], b = line[i], l = arc[i] - arc[i - 1] || 1;
   return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ux: (b[0] - a[0]) / l, uz: (b[1] - a[1]) / l };
  };
  // Longest water run is the river span. Towers stand on the banks, never in the water.
  let best = null, run = null;
  for (let d = 0; d <= total; d += 8) {
   const p = at(d);
   if (isWater(p.x, p.z)) { run = run && d - run[1] < 90 ? [run[0], d] : [d, d]; if (!best || run[1] - run[0] > best[1] - best[0]) best = run; }
  }
  if (!best || best[1] - best[0] < 900 || best[1] - best[0] > 2600) return;
  const s0 = Math.max(60, best[0] - 26), s1 = Math.min(total - 60, best[1] + 26), H = 38, L = 21;
  const ease = (t) => t * t * (3 - 2 * t) * .35 + t * .65;
  const height = (d) => {
   const t = d < s0 ? ease(clamp(d / Math.min(s0, 1500), 0, 1)) : d > s1 ? ease(clamp((total - d) / Math.min(total - s1, 1700), 0, 1)) : 1;
   const p = at(d); return Math.max(H * t, 0) + groundY(p.x, p.z) + .9;
  };
  const steel = createBatch(0x71838e), deck = createBatch(0xb9b7ae), asphalt = createBatch(0x565c61), stone = createBatch(0xb3ada0),
   tower = createBatch(0xe9ddbf), glass = createBatch(0x5b7383), flag = createBatch(0xd8322b), rail = createBatch(0x83786c), lamp = createBatch(0xf1efe6);
  const P = (d, lat, y) => { const p = at(d); return [p.x - p.uz * lat, y, p.z + p.ux * lat]; };
  // Deck, parapets and lamps over the full mapped alignment.
  const n = Math.ceil(total / 24);
  for (let i = 0; i < n; i++) {
   const a = total * i / n, b = total * (i + 1) / n, ya = height(a), yb = height(b);
   pushBeam(deck, P(a, 0, ya - 1), P(b, 0, yb - 1), 20.5, 1.9);
   pushBeam(asphalt, P(a, 0, ya + .1), P(b, 0, yb + .1), 16.4, .4);
   for (const side of [-1, 1]) {
    pushBeam(tower, P(a, side * 9.9, ya + .7), P(b, side * 9.9, yb + .7), .7, 1.4);
    if (i % 2 === 0 && ya > 4) { pushBeam(lamp, P(a, side * 9.2, ya), P(a, side * 9.2, ya + 8), .45, .45); pushBeam(lamp, P(a, side * 9.2, ya + 8), P(a, side * 9.2, ya + 9.4), 1.7, 1.7); }
   }
  }
  // Approach viaduct: piers with shallow open arches.
  for (const [from, to] of [[0, s0 - 12], [s1 + 12, total]]) {
   const spans = Math.max(1, Math.round((to - from) / 36));
   for (let i = 0; i < spans; i++) {
    const a = from + (to - from) * i / spans, b = from + (to - from) * (i + 1) / spans;
    for (const d of i ? [a] : [a, b]) {
     const p = at(d), g = groundY(p.x, p.z), h = height(d) - 2 - g;
     if (h > 2.2) pushBoxFrame(stone, p.x, g, p.z, 3, h, 15.5, p.ux, p.uz);
    }
    const ya = height(a) - 2, yb = height(b) - 2, g = groundY(at(a).x, at(a).z), drop = Math.min(11, (Math.min(ya, yb) - g) * .55);
    if (drop < 3) continue;
    for (const side of [-1, 1]) {
     let last = null;
     for (let j = 0; j <= 8; j++) {
      const t = j / 8, y = ya + (yb - ya) * t - drop * Math.pow(2 * t - 1, 2) - .6, q = P(a + (b - a) * t, side * 7.6, y);
      if (last) pushBeam(stone, last, q, 1.5, 1.5);
      if (j % 2 === 0 && j && j < 8) pushBeam(stone, q, P(a + (b - a) * t, side * 7.6, ya + (yb - ya) * t), .8, .8);
      last = q;
     }
    }
   }
  }
  // Main double-deck Warren truss.
  const mainY = height((s0 + s1) / 2), top = mainY - 2, low = mainY - H + L, panels = Math.max(20, Math.round((s1 - s0) / 20));
  for (let i = 0; i < panels; i++) {
   const a = s0 + (s1 - s0) * i / panels, b = s0 + (s1 - s0) * (i + 1) / panels, m = (a + b) / 2;
   pushBeam(rail, P(a, 0, low + .4), P(b, 0, low + .4), 13.5, 1.2);
   for (const side of [-1, 1]) {
    const v = side * 8.6;
    pushBeam(steel, P(a, v, low), P(b, v, low), 1.5, 1.7); pushBeam(steel, P(a, v, top), P(b, v, top), 1.5, 1.7);
    pushBeam(steel, P(a, v, low), P(m, v, top), 1.15, 1.15); pushBeam(steel, P(m, v, top), P(b, v, low), 1.15, 1.15);
    pushBeam(steel, P(a, v, low), P(a, v, top), .8, .8);
   }
   if (i % 2 === 0) pushBeam(steel, P(a, -8.6, top), P(a, 8.6, top), .9, .9);
  }
  // Nine river piers, ten spans. Spacing is schematic along the mapped river width.
  for (let k = 1; k <= 9; k++) {
   const p = at(s0 + (s1 - s0) * k / 10);
   pushBoxFrame(stone, p.x, 0, p.z, 15, 6, 27, p.ux, p.uz);
   pushBoxFrame(stone, p.x, 6, p.z, 8.5, low - 8, 19, p.ux, p.uz);
   pushBoxFrame(deck, p.x, low - 2.6, p.z, 11, 1.9, 22, p.ux, p.uz);
  }
  // Paired bridgehead towers on both banks, three-flag crest simplified.
  for (const [d, dir] of [[s0 - 14, 1], [s1 + 14, -1]]) {
   const p = at(d), g = groundY(p.x, p.z);
   pushBoxFrame(stone, p.x, g, p.z, 24, mainY - g - 1.8, 22, p.ux, p.uz);
   for (const side of [-1, 1]) {
    const [x, , z] = P(d, side * 17, 0), box = (b, y, l, h, w) => pushBoxFrame(b, x, y, z, l, h, w, p.ux, p.uz);
    box(stone, g, 19, mainY - g, 14.5); box(tower, mainY, 16.5, 27, 12.5);
    for (let j = 0; j < 4; j++) { box(glass, mainY + 4 + j * 5.4, 12, 3.3, 12.9); box(glass, mainY + 4 + j * 5.4, 16.9, 3.3, 8); }
    box(tower, mainY + 27, 19, 1.8, 15); box(tower, mainY + 28.8, 12, 4, 9.5); box(tower, mainY + 32.8, 14, 1.2, 11.5);
    for (let j = -1; j <= 1; j++) pushBoxFrame(flag, x + p.ux * j * 3.3 * dir, mainY + 34, z + p.uz * j * 3.3 * dir, 2, 11.5 - Math.abs(j) * 2.2, 8.4 - Math.abs(j) * 1.4, p.ux, p.uz);
   }
  }
  for (const b of [stone, deck, asphalt, steel, tower, glass, flag, rail, lamp]) commitBatch(scenery, b);
  // Walk on the roadway beside the kerb, past the south bridgehead towers and out over the river.
  {
   const points = [], south = at(s1).z > at(s0).z;
   for (let k = 0; k <= 60; k++) { const d = south ? s1 + 170 - k * 8 : s0 - 170 + k * 8, y = height(d) + .3, q = P(d, 5.5, y); points.push([q[0], q[2], y]); }
   decks.push({ points, length: 480, name: tr('南京长江大桥 · 桥面', 'Yangtze Bridge · Deck'), deck: true });
  }
  summary.yangtzeBridge = 1;
  summary.yangtzeMetres = Math.round(s1 - s0);
 };

 // ---------- 10. Nanjing: Nanjing Eye Pedestrian Bridge (南京眼 — Twin Inclined Rings & Cable Stays) ----------
 const buildNanjingEyeBridge = (geo, bridgeLines) => {
  const EYE_RE = /南京眼|Nanjing\s*Eye|夹江步行桥|青奥.*步行桥/i;
  const geoEye = geo ? geo.toXZ(31.99755, 118.69665) : null;

  const matchedPolys = [];
  for (const item of bridgeLines) {
   const name = String(item.name || '');
   if (EYE_RE.test(name)) {
    matchedPolys.push(item.points);
   } else if (!name && geoEye && Array.isArray(item.points) && item.points.length >= 2) {
    const mid = item.points[Math.floor(item.points.length / 2)];
    if (dist2D(mid[0], mid[1], geoEye[0], geoEye[1]) < 240) matchedPolys.push(item.points);
   }
  }

  // Fallback to D.roads footway/narrow bridge ONLY near verified geoEye coordinate
  if (!matchedPolys.length && geoEye && inBBox(geoEye[0], geoEye[1], 200)) {
   for (const r of roads) {
    if (!r || !r[3] || (r[0] !== 5 && r[1] > 14) || !Array.isArray(r[2]) || r[2].length < 2) continue;
    const pts = r[2];
    let near = false;
    for (const pt of pts) {
     if (dist2D(pt[0], pt[1], geoEye[0], geoEye[1]) < 340) { near = true; break; }
    }
    if (near) matchedPolys.push(pts);
   }
  }
  if (!matchedPolys.length) return;

  const line = consolidateBridgeLines(matchedPolys, {
   step: 14,
   binSize: 18,
   maxLateral: 26,
   maxGap: 95,
   minDot: 0.72,
   filterCenter: geoEye,
   filterRadius: 950
  });
  if (!line || line.totalLen < 120) return;

  // Locate twin-ring center over Jiajiang water crossing (or geo/midpoint fallback)
  let sMid = line.totalLen * 0.5;
  if (line.waterSpan && (line.waterSpan[1] - line.waterSpan[0]) >= 70) {
   sMid = (line.waterSpan[0] + line.waterSpan[1]) * 0.5;
  } else if (geoEye) {
   const proj = line.projectArc(geoEye[0], geoEye[1]);
   if (proj.dist < 180 && proj.d > 35 && proj.d < line.totalLen - 35) sMid = proj.d;
  }

  const pMid = line.sampleAt(sMid);
  const baseY = Math.max(0.2, groundY(pMid.x, pMid.z));
  const ringHalfSpan = clamp(line.totalLen * 0.22, 38, 66);
  const ringPeakH = ringHalfSpan * 0.80; // ~53m at full scale
  const deckHalfW = 4.6;

  // Gently arched deck elevation profile (smooth rise over water, meets approaches cleanly)
  const deckYAt = (d) => {
   const edgeFade = Math.min(1, d / 35, (line.totalLen - d) / 35);
   const bell = Math.exp(-Math.pow((d - sMid) / Math.max(95, line.totalLen * 0.34), 2));
   return baseY + 1.8 + (2.4 + 8.6 * bell) * edgeFade;
  };
  const deckMidY = deckYAt(sMid);

  const ringB = createBatch(0xf2f5f7, false);  // Bright white inclined twin steel rings
  const deckB = createBatch(0xe3e0d6, false);  // Pedestrian deck & light parapet
  const cableB = createBatch(0xd0dbe2, false); // Fan/harp steel cable stays
  const pierB = createBatch(0xb5b9bc, false);  // Concrete abutments & approach piers

  // 1) Gently arched pedestrian bridge deck & slim guardrails
  const nDeck = Math.max(14, Math.min(54, Math.ceil(line.totalLen / 16)));
  for (let i = 0; i < nDeck; i++) {
   const d0 = (line.totalLen * i) / nDeck, d1 = (line.totalLen * (i + 1)) / nDeck;
   const A = line.sampleAt(d0), B = line.sampleAt(d1);
   const y0 = deckYAt(d0), y1 = deckYAt(d1);
   const aL = [A.x - A.vx * deckHalfW, y0, A.z - A.vz * deckHalfW];
   const aR = [A.x + A.vx * deckHalfW, y0, A.z + A.vz * deckHalfW];
   const bL = [B.x - B.vx * deckHalfW, y1, B.z - B.vz * deckHalfW];
   const bR = [B.x + B.vx * deckHalfW, y1, B.z + B.vz * deckHalfW];
   const th = 1.25;
   const aLb = [aL[0], y0 - th, aL[2]], aRb = [aR[0], y0 - th, aR[2]];
   const bLb = [bL[0], y1 - th, bL[2]], bRb = [bR[0], y1 - th, bR[2]];
   pushQuad(deckB, aR, bR, bL, aL);   // Top walking surface
   pushQuad(pierB, aLb, bLb, bRb, aRb); // Underside
   pushQuad(deckB, aRb, bRb, bR, aR); // Right fascia
   pushQuad(deckB, bLb, aLb, aL, bL); // Left fascia
   // Slim edge guardrails
   pushBeam(cableB, [aL[0], y0 + 1.0, aL[2]], [bL[0], y1 + 1.0, bL[2]], 0.25, 0.35);
   pushBeam(cableB, [aR[0], y0 + 1.0, aR[2]], [bR[0], y1 + 1.0, bR[2]], 0.25, 0.35);
  }

  {
   const east = line.sampleAt(line.totalLen).x > line.sampleAt(0).x, from = east ? line.totalLen - 6 : 6, to = sMid + (east ? -90 : 90), n = Math.max(2, Math.round(Math.abs(to - from) / 8)), points = [];
   for (let k = 0; k <= n; k++) { const d = from + (to - from) * k / n, p = line.sampleAt(d); points.push([p.x, p.z, deckYAt(d)]); }
   decks.push({ points, length: Math.round(Math.abs(to - from)), name: tr('南京眼步行桥 · 桥面', 'Nanjing Eye · Deck'), deck: true });
  }
  // Approach support piers (outside the central cable-stayed clear span)
  const pierStep = 65;
  for (let d = 35; d < line.totalLen - 35; d += pierStep) {
   if (Math.abs(d - sMid) < ringHalfSpan * 0.92) continue;
   const p = line.sampleAt(d);
   const dy = deckYAt(d) - 1.1;
   const gy = Math.max(0.18, groundY(p.x, p.z));
   if (dy - gy > 1.8) pushBoxFrame(pierB, p.x, gy, p.z, 2.2, dy - gy, 4.8, p.ux, p.uz);
  }

  // 2) Twin Outward-Tilted White Elliptical Wing Rings + Cable Stays
  const tilt = 0.48; // ~27.5 degrees outward lean
  const cosT = Math.cos(tilt), sinT = Math.sin(tilt);
  const segs = 28;
  const Ux = pMid.ux, Uz = pMid.uz, Vx = pMid.vx, Vz = pMid.vz;

  // Ring abutment pedestals flanking the deck at both ends of the twin arches
  for (const endS of [-1, 1]) {
   const dEnd = clamp(sMid + endS * ringHalfSpan, 4, line.totalLen - 4);
   const pe = line.sampleAt(dEnd);
   const gy = Math.max(0.18, groundY(pe.x, pe.z));
   const pyTop = deckYAt(dEnd) - 0.5;
   for (const side of [-1, 1]) {
    const px = pe.x + pe.vx * side * (deckHalfW + 0.9);
    const pz = pe.z + pe.vz * side * (deckHalfW + 0.9);
    pushBoxFrame(pierB, px, gy, pz, 5.2, Math.max(3, pyTop - gy + 1.2), 3.6, pe.ux, pe.uz);
   }
  }

  for (const side of [-1, 1]) {
   // Tilted plane basis: P1 = U, P2 = cosT*Y + side*sinT*V, Plane normal B = cosT*V - side*sinT*Y
   const bx = cosT * Vx, by = -side * sinT, bz = cosT * Vz;
   const ringFrames = [];

   for (let i = 0; i <= segs; i++) {
    const a = (Math.PI * i) / segs;
    const ds = -Math.cos(a) * ringHalfSpan;
    const archR = Math.sin(a) * ringPeakH;
    const cx = pMid.x + Ux * ds + Vx * side * (deckHalfW + 0.9 + archR * sinT);
    const cy = deckMidY - 1.4 + archR * cosT;
    const cz = pMid.z + Uz * ds + Vz * side * (deckHalfW + 0.9 + archR * sinT);

    // Analytic tangent along ellipse in ring plane
    const dds = Math.sin(a) * ringHalfSpan;
    const darch = Math.cos(a) * ringPeakH;
    let tx = Ux * dds + Vx * (side * sinT * darch);
    let ty = cosT * darch;
    let tz = Uz * dds + Vz * (side * sinT * darch);
    const tl = Math.hypot(tx, ty, tz) || 1;
    tx /= tl; ty /= tl; tz /= tl;

    // In-plane outward normal = B x T (check: at apex T=U, B=cosT*V - side*sinT*Y => B x U = +P2!)
    const ox = by * tz - bz * ty;
    const oy = bz * tx - bx * tz;
    const oz = bx * ty - by * tx;

    // Cross-section gently thicker at feet, sleek at apex
    const taper = 1.0 - 0.25 * Math.sin(a);
    const hw = 0.95 * taper, hh = 1.45 * taper;
    const corners = [
     [cx - bx * hw - ox * hh, cy - by * hw - oy * hh, cz - bz * hw - oz * hh],
     [cx + bx * hw - ox * hh, cy + by * hw - oy * hh, cz + bz * hw - oz * hh],
     [cx + bx * hw + ox * hh, cy + by * hw + oy * hh, cz + bz * hw + oz * hh],
     [cx - bx * hw + ox * hh, cy - by * hw + oy * hh, cz - bz * hw + oz * hh]
    ];
    ringFrames.push({ center: [cx, cy, cz], corners, a, ds });
   }

   for (let i = 0; i < segs; i++) {
    const r0 = ringFrames[i].corners, r1 = ringFrames[i + 1].corners;
    for (let k = 0; k < 4; k++) {
     const kn = (k + 1) % 4;
     pushQuad(ringB, r0[kn], r0[k], r1[k], r1[kn]);
    }
   }

   // Simplified Fan Cable Stays from upper arch down to bridge deck edge
   const nStays = 13;
   for (let k = 0; k < nStays; k++) {
    const f = 0.13 + (0.74 * k) / (nStays - 1);
    const idx = clamp(Math.round(f * segs), 2, segs - 2);
    const topPt = ringFrames[idx].center;
    const deckArc = clamp(sMid + ringFrames[idx].ds * 1.42, 12, line.totalLen - 12);
    const pd = line.sampleAt(deckArc);
    const dy = deckYAt(deckArc) + 0.2;
    const botPt = [pd.x + pd.vx * side * (deckHalfW - 0.15), dy, pd.z + pd.vz * side * (deckHalfW - 0.15)];
    pushBeam(cableB, topPt, botPt, 0.28, 0.28);
   }
  }

  commitBatch(scenery, pierB);
  commitBatch(scenery, deckB);
  commitBatch(scenery, ringB);
  commitBatch(scenery, cableB);
  summary.nanjingEye = 1;
 };

 // ---------- 11. Nanjing: Zhonghua Gate & Fuzimiao Courtyard Roofs (中华门与夫子庙院落屋面大形) ----------
 const findZhonghuaGateZone = (geo, wallLines) => {
  const geoZh = geo ? geo.toXZ(32.01436, 118.77647) : null;
  const ZH_RE = /中华门|聚宝门|Zhonghua\s*Gate|Gate\s*of\s*China/i;
  const ZH_BAD = /地铁|站|桥|路|饭店|酒店|小学|中学|医院|广场|社区|公寓|大厦|中心|银行|超市/i;

  const matchedBldgs = [];
  let hasExistingGateMark = false;

  for (let i = 0; i < bldgs.length; i++) {
   const b = bldgs[i];
   const name = String(b[6] || '');
   const isNamed = ZH_RE.test(name) && !ZH_BAD.test(name) && b[2] <= 34;
   const isGeoGate = geoZh && b[8] === 'gate' && dist2D(b[0], b[1], geoZh[0], geoZh[1]) < 220;
   if (!isNamed && !isGeoGate) continue;
   if (geoZh && dist2D(b[0], b[1], geoZh[0], geoZh[1]) > 900) continue;
   if (EXISTING_MARKS.has(b[8])) hasExistingGateMark = true;
   matchedBldgs.push({ idx: i, b });
  }

  // Check if cityLines wall segments exist near Zhonghua Gate
  let wallPtsNear = [];
  for (const wl of wallLines) {
   const namedWall = /中华门|瓮城|Zhonghua/i.test(String(wl.name || ''));
   for (const pt of wl.points || []) {
    if (namedWall || (geoZh && dist2D(pt[0], pt[1], geoZh[0], geoZh[1]) < 130)) {
     wallPtsNear.push(pt);
    }
   }
  }

  let center = null;
  if (matchedBldgs.length) {
   center = [
    matchedBldgs.reduce((s, o) => s + o.b[0], 0) / matchedBldgs.length,
    matchedBldgs.reduce((s, o) => s + o.b[1], 0) / matchedBldgs.length
   ];
  } else if (wallPtsNear.length >= 3) {
   center = [
    wallPtsNear.reduce((s, p) => s + p[0], 0) / wallPtsNear.length,
    wallPtsNear.reduce((s, p) => s + p[1], 0) / wallPtsNear.length
   ];
  } else {
   return null;
  }

  return { x: center[0], z: center[1], r: 105, matchedBldgs, hasExistingGateMark, wallPtsNear };
 };

 const buildZhonghuaGateAndFuzimiao = (geo, zhZone, wallLines) => {
  const tileB = createBatch(D.nj?0x536671:0x74818b, true, true);   // Jiangnan blue-grey roof tile (青瓦)
  const ridgeB = createBatch(0xdad4c7, true);  // Pale plaster gables / ridges (马头墙与正脊)
  const vermB = createBatch(D.nj?0xa54632:0x8c3f30, true);   // Muted traditional vermilion clerestory/frieze
  const brickB = createBatch(0x747169, true);  // Fortress masonry parapet accents
  const archB = createBatch(0x2f3438, true);   // Dark arched gateway portal recesses

  const roofedSet = new Set();

  // --- Part A: Zhonghua Gate (中华门) ---
  if (zhZone) {
   const nonMarkMatched = zhZone.matchedBldgs.filter((o) => !EXISTING_MARKS.has(o.b[8]));
   if (nonMarkMatched.length) {
    // Pick largest fortress body for main gatehouse roof & arched portal accents
    nonMarkMatched.sort((a, b) => ringsArea(b.b[4]) - ringsArea(a.b[4]));
    const main = nonMarkMatched[0];
    const obb = computeOBB(main.b[4] && main.b[4][0]);
    if (obb) {
     const gy = groundY(main.b[0], main.b[1]);
     const yTop = gy + main.b[2];
     // Fortress battlement crest around main barbican roof perimeter
     const ring = cleanRing(main.b[4][0]);
     for (let i = 0; i < ring.length; i++) {
      const a = ring[i], c = ring[(i + 1) % ring.length];
      const dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz);
      if (l < 2) continue;
      pushBoxFrame(brickB, (a[0] + c[0]) * 0.5, yTop - 0.1, (a[1] + c[1]) * 0.5, l, 1.5, 0.9, dx / l, dz / l, main.idx);
     }
     // Subtle arched gateway portal hints on the two main opposite faces (protruding 0.45m)
     const portalW = clamp(obb.lenU * 0.18, 5.5, 11.5);
     const portalH = clamp(main.b[2] * 0.46, 5.5, 9.5);
     for (const s of [-1, 1]) {
      const px = obb.cx + obb.vx * s * (obb.lenV * 0.5 + 0.35);
      const pz = obb.cz + obb.vz * s * (obb.lenV * 0.5 + 0.35);
      pushBoxFrame(archB, px, gy + 0.15, pz, portalW, portalH, 0.7, obb.ux, obb.uz, main.idx);
     }
     // Traditional gatehouse roof pavilion (城楼歇山屋面大形) centered on terrace if no existing mark==='gate'
     if (!zhZone.hasExistingGateMark && obb.lenU >= 16 && obb.lenV >= 10) {
      const hallU = clamp(obb.lenU * 0.56, 14, 38);
      const hallV = clamp(obb.lenV * 0.44, 9, 20);
      const hallH = clamp(main.b[2] * 0.28, 3.2, 5.2);
      pushBoxFrame(vermB, obb.cx, yTop, obb.cz, hallU, hallH, hallV, obb.ux, obb.uz, main.idx);
      emitDoubleEaveRoof(tileB, ridgeB, vermB, obb.cx, yTop + hallH, obb.cz, hallU, hallV, obb.ux, obb.uz, clamp(hallV * 0.38, 4.2, 7.0), main.idx);
     }
     roofedSet.add(main.idx);
     summary.zhonghuaGate++;
    }
   } else if (!zhZone.hasExistingGateMark && zhZone.wallPtsNear.length >= 3) {
    // Only wall lines exist at Zhonghua Gate (no building record): add a standalone gate-pavilion crown on the main barbican wall
    let bestSeg = null, bestScore = -1;
    for (const wl of wallLines) {
     const pts = wl.points || [];
     for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], c = pts[i];
      const mx = (a[0] + c[0]) * 0.5, mz = (a[1] + c[1]) * 0.5;
      if (dist2D(mx, mz, zhZone.x, zhZone.z) > 95) continue;
      const l = dist2D(a[0], a[1], c[0], c[1]);
      if (l >= 18 && l > bestScore) { bestScore = l; bestSeg = [a, c, l]; }
     }
    }
    if (bestSeg) {
     const [a, c, l] = bestSeg;
     const mx = (a[0] + c[0]) * 0.5, mz = (a[1] + c[1]) * 0.5;
     const ux = (c[0] - a[0]) / l, uz = (c[1] - a[1]) / l;
     const gy = groundY(mx, mz);
     const sTile = createBatch(0x7a8892, false), sRidge = createBatch(0xdad4c7, false), sVerm = createBatch(0x8c3f30, false);
     const hallU = clamp(l * 0.65, 18, 32), hallV = 11.5, baseTop = gy + 16.0;
     pushBoxFrame(sVerm, mx, baseTop, mz, hallU, 4.4, hallV, ux, uz);
     emitDoubleEaveRoof(sTile, sRidge, sVerm, mx, baseTop + 4.4, mz, hallU, hallV, ux, uz, 5.6);
     commitBatch(scenery, sVerm);
     commitBatch(scenery, sTile);
     commitBatch(scenery, sRidge);
     summary.zhonghuaGate++;
    }
   }

   // Give surrounding non-mark barbican wing halls traditional pitched roofs too
   for (let i = 0; i < bldgs.length; i++) {
    if (roofedSet.has(i)) continue;
    const b = bldgs[i];
    if (EXISTING_MARKS.has(b[8]) || b[3] > 0.5 || b[2] < 4 || b[2] > 22) continue;
    if (dist2D(b[0], b[1], zhZone.x, zhZone.z) > 105) continue;
    const obb = computeOBB(b[4] && b[4][0]);
    if (!obb || obb.area < 45 || obb.area > 3500 || obb.fill < 0.68) continue;
    const riseExist = existingHouseRise(b);
    if (riseExist > 0) continue;
    const gy = groundY(b[0], b[1]);
    emitXieshanRoof(tileB, ridgeB, obb.cx, gy + b[2] - 0.1, obb.cz, obb.lenU, obb.lenV, obb.ux, obb.uz, clamp(obb.lenV * 0.24, 1.8, 3.8), 0.7, i);
    roofedSet.add(i);
    summary.zhonghuaGate++;
   }
  }

  // --- Part B: Fuzimiao quarter. Footprints and heights are mapped, roof forms and details are schematic. ---
  const capB = createBatch(0x59656e, true);     // Dark coping on stepped gables, temple ridges
  const gableB = createBatch(0xf1ede3, true);   // Plastered stepped gables (马头墙)
  const woodB = createBatch(0x5b3527, true);    // Eave timber
  const redB = createBatch(0x9a3f2e, true);     // Columns and doors
  const beamB = createBatch(0x4c726c, true);    // Painted lintels
  const stoneB = createBatch(0xebe6da, true);   // Terrace and balustrades
  const tileT = createBatch(0x5d6a74, true, true);

  // Hipped skirt with a concave slope and lifted corners
  const emitSkirt = (B, f, eu, ev, y0, iu, iv, y1, lift, id, ns = 10, nt = 3) => {
   const at = (u, y, v) => [f.x + u * f.ux - v * f.uz, y, f.z + u * f.uz + v * f.ux];
   const sides = [
    (s, t) => [s * (eu + (iu - eu) * t), ev + (iv - ev) * t],
    (s, t) => [eu + (iu - eu) * t, -s * (ev + (iv - ev) * t)],
    (s, t) => [-s * (eu + (iu - eu) * t), -ev - (iv - ev) * t],
    (s, t) => [-eu - (iu - eu) * t, s * (ev + (iv - ev) * t)]
   ];
   for (const side of sides) {
    const P = (i, j) => {
     const s = i / ns * 2 - 1, t = j / nt, [u, v] = side(s, t);
     return at(u, y0 + (y1 - y0) * Math.pow(t, 1.35) + lift * Math.pow(Math.abs(s), 5) * (1 - t) * (1 - t), v);
    };
    for (let i = 0; i < ns; i++) {
     for (let j = 0; j < nt; j++) pushQuad(B.tile, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), id);
     const a = P(i, 0), c = P(i + 1, 0);
     pushQuad(B.wood, [a[0], a[1] - 0.34, a[2]], [c[0], c[1] - 0.34, c[2]], c, a, id);
    }
    // Corner ridge
    for (let j = 0; j < nt; j++) {
     const a = P(ns, j), c = P(ns, j + 1);
     pushBeam(B.cap, [a[0], a[1] + 0.12, a[2]], [c[0], c[1] + 0.12, c[2]], 0.34, 0.42, id, true);
    }
   }
  };
  // Hip-and-gable roof with curved planes
  const emitGrandRoof = (B, f, eu, ev, y0, rise, lift, id) => {
   const gu = eu - ev * 0.46, gv = ev * 0.56, ym = y0 + rise * 0.4, yt = y0 + rise;
   const at = (u, y, v) => [f.x + u * f.ux - v * f.uz, y, f.z + u * f.uz + v * f.ux];
   emitSkirt(B, f, eu, ev, y0, gu, gv, ym, lift, id);
   const n = 3, h = (t) => ym + (yt - ym) * Math.pow(t, 1.2);
   for (let j = 0; j < n; j++) {
    const t = j / n, T1 = (j + 1) / n, v = gv * (1 - t), w = gv * (1 - T1), e = gu + 0.35;
    pushQuad(B.tile, at(-e, h(t), v), at(e, h(t), v), at(e, h(T1), w), at(-e, h(T1), w), id);
    pushQuad(B.tile, at(e, h(t), -v), at(-e, h(t), -v), at(-e, h(T1), -w), at(e, h(T1), -w), id);
    for (const s of [-1, 1]) {
     pushQuad(B.red, at(s * (gu + 0.02), h(t), v), at(s * (gu + 0.02), h(t), -v), at(s * (gu + 0.02), h(T1), -w), at(s * (gu + 0.02), h(T1), w), id);
     for (const d of [-1, 1]) pushBeam(B.cap, at(s * e, h(t) + 0.1, d * v), at(s * e, h(T1) + 0.1, d * w), 0.32, 0.36, id, true);
    }
   }
   pushBoxFrame(B.cap, f.x, yt - 0.1, f.z, gu * 2 + 0.7, clamp(rise * 0.12, 0.35, 0.75), 0.42, f.ux, f.uz, id);
   for (const s of [-1, 1]) {
    const [x, , z] = at(s * (gu + 0.05), 0, 0);
    pushBoxFrame(B.cap, x, yt + 0.2, z, 0.75, clamp(rise * 0.22, 0.6, 1.25), 0.46, f.ux, f.uz, id);
   }
  };
  const emitColumn = (B, x, y, z, r, h, id) => {
   for (let k = 0; k < 8; k++) {
    const a = k * Math.PI / 4, c = a + Math.PI / 4;
    const p = [x + r * Math.cos(a), z + r * Math.sin(a)], q = [x + r * Math.cos(c), z + r * Math.sin(c)];
    pushQuad(B, [q[0], y, q[1]], [p[0], y, p[1]], [p[0], y + h, p[1]], [q[0], y + h, q[1]], id);
   }
  };
  const kit = { tile: tileT, cap: capB, red: redB, wood: woodB };

  // Stepped gable wall across a roof strip. U runs along the ridge.
  const emitSteppedGable = (f, u, half, y, rise, id, wallB = gableB, copeB = capB) => {
   const put = (v0, v1, h) => {
    const v = (v0 + v1) / 2, x = f.x + u * f.ux - v * f.uz, z = f.z + u * f.uz + v * f.ux;
    pushBoxFrame(wallB, x, y - 0.4, z, 0.42, h + 0.4, v1 - v0, f.ux, f.uz, id);
    pushBoxFrame(copeB, x, y + h, z, 0.86, 0.26, v1 - v0 + 0.3, f.ux, f.uz, id);
   };
   const top = rise + 0.75, e = half + 0.25;
   if (half < 2.6) { put(-e, e, top); return; }
   put(-half * 0.3, half * 0.3, top);
   for (const s of [-1, 1]) {
    const a = s * half * 0.3, b = s * half * 0.66;
    put(Math.min(a, b), Math.max(a, b), top * 0.7 + 0.12);
    put(Math.min(b, s * e), Math.max(b, s * e), top * 0.36 + 0.2);
   }
  };

  // Plain gable end: the wall simply rises to the roof line.
  // Old lanes take wall, roof and coping colours from the style sheet.
  const laneRoofB = laneRoofs.map((c) => createBatch(c.getHex(), true, true)), laneWallB = laneWalls.map((c) => createBatch(c.getHex(), true));
  const laneCapB = createBatch(lookOld ? new T.Color(lookOld.trim).getHex() : 0x59656e, true);
  const emitPlainGable = (f, u, half, y, rise, id, gableB) => {
   const at = (v, h) => [f.x + u * f.ux - v * f.uz, y + h, f.z + u * f.uz + v * f.ux];
   const low = [at(-half, -0.1), at(half, -0.1), at(half * 0.5, rise * 0.42), at(-half * 0.5, rise * 0.42)], tip = at(0, rise);
   if (u < 0) { pushQuad(gableB, low[0], low[3], low[2], low[1], id); pushTri(gableB, low[3], tip, low[2], id); }
   else { pushQuad(gableB, low[0], low[1], low[2], low[3], id); pushTri(gableB, low[3], low[2], tip, id); }
  };

  // Deep footprints get several parallel ridges, as linked halls do. Strips follow the mapped outline and leave courts open.
  const roofStrips = (b, i, outline) => {
   const obb = computeOBB(outline[0]);
   if (!obb) return;
   const lane = isLane(b), roofB = lane ? laneRoofB[laneRoof(b)] : tileB, wallB = lane ? laneWallB[laneWall(b)] : gableB, copeB = lane ? laneCapB : capB;
   const rings = outline.map(cleanRing).filter((r) => r.length >= 3), y = groundY(b[0], b[1]) + b[2] - oldRise(b);
   const plan = (ux, uz) => {
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (const [x, z] of rings[0]) {
     const u = x * ux + z * uz, v = -x * uz + z * ux;
     u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
    }
    const n = Math.max(1, Math.round((v1 - v0) / 10.5)), out = [];
    const open = (u, v) => pointInRings(u * ux - v * uz, u * uz + v * ux, rings);
    // Where a full strip does not fit, try two narrower ones before leaving a flat piece.
    const fill = (a, w, from, to) => {
     let p = null, last = from;
     const gap = (c, d) => { if (d - c > 4 && w > 5.5) { fill(a, w / 2, c, d); fill(a + w / 2, w / 2, c, d); } };
     for (let u = from + 0.2; u <= to + 0.6; u += 0.5) {
      const ok = u <= to - 0.1 && [0.05, 0.35, 0.65, 0.95].every((q) => open(u, a + w * q));
      if (ok && p === null) p = u;
      if (!ok && p !== null) {
       if (u - p > 4) { gap(last, p - 0.2); out.push([p - 0.2, u - 0.3, a, w]); last = u - 0.3; }
       p = null;
      }
     }
     gap(last, to);
    };
    for (let k = 0; k < n; k++) fill(v0 + k * (v1 - v0) / n, (v1 - v0) / n, u0, u1);
    return { ux, uz, n, out, area: out.reduce((t, [p, q, , w]) => t + (q - p) * w, 0) };
   };
   const A = plan(obb.ux, obb.uz), B = obb.lenU < obb.lenV * 1.8 ? plan(-obb.uz, obb.ux) : A;
   const { ux, uz, n, out } = B.area > A.area * 1.08 ? B : A;
   for (const [p, q, a, w] of out) {
    const u = (p + q) / 2, v = a + w / 2, x = u * ux - v * uz, z = u * uz + v * ux;
    const half = w / 2, rise = Math.min(oldRise(b), half * 0.62), len = q - p, L = len / 2;
    const f = { x, z, ux, uz }, at = (e, h, d) => [x + e * ux - d * uz, h, z + e * uz + d * ux];
    const eave = half + (n === 1 && w > 6 ? 0.55 : 0.05);
    for (const s of [-1, 1]) {
     const P = at(-L, y - 0.08, s * eave), Q = at(L, y - 0.08, s * eave), C = at(L, y + rise * 0.42, s * half * 0.5), K = at(-L, y + rise * 0.42, s * half * 0.5);
     const E = at(L, y + rise, 0), F = at(-L, y + rise, 0);
     if (s > 0) { pushQuad(roofB, P, Q, C, K, i); pushQuad(roofB, K, C, E, F, i); } else { pushQuad(roofB, Q, P, K, C, i); pushQuad(roofB, C, K, F, E, i); }
    }
    pushBoxFrame(copeB, x, y + rise - 0.08, z, len, 0.34, 0.36, ux, uz, i);
    if (D.nj && n === 1 && w > 6 && D.quality !== 'light') {
     for (const side of [-1, 1]) {
      const [ex, , ez] = at(0, y, side * (eave - .18));
      pushBoxFrame(woodB, ex, y - .34, ez, len, .27, .3, ux, uz, i);
      pushBoxFrame(copeB, ex, y - .12, ez, len + .12, .15, .5, ux, uz, i);
      const bays = Math.max(2, Math.ceil(len / 3.6));
      for (let j=0;j<bays;j++) {
       const [dx, , dz] = at((j+.5)*len/bays-L,y,side*(half+.14));
       pushBoxFrame(woodB, dx, y-.59, dz, .21, .29, .52, ux, uz, i);
      }
     }
    }
    if (lane && (lookOld.gables === 'plain' || lookOld.gables === 'mixed' && (i * 7 + n) % 5)) { for (const s of [-1, 1]) emitPlainGable(f, s * L, half, y, rise, i, wallB); continue; }
    const parts = Math.max(1, Math.round(len / 19));
    for (let g = 0; g <= parts; g++) emitSteppedGable(f, clamp(-L + len * g / parts, -L + 0.1, L - 0.1), half, y, rise, i, wallB, copeB);
   }
   if (out.length) roofedSet.add(i);
   return out.length;
  };

  for (let i = 0; i < bldgs.length; i++) {
   const b = bldgs[i];
   if (roofedSet.has(i) || !isOld(b) || (temple && i === temple.gate) || (isLane(b) && !lanePitched)) continue;
   const y = groundY(b[0], b[1]) + b[2] - oldRise(b);
   const obb = computeOBB(b[4][0]);
   if (isPavilion(b) && obb) {
    const f = { x: obb.cx, z: obb.cz, ux: obb.ux, uz: obb.uz };
    const base = groundY(b[0], b[1]), pu = obb.lenU / 2 - 0.45, pv = obb.lenV / 2 - 0.45;
    pushBoxFrame(stoneB, f.x, base, f.z, obb.lenU + 0.8, 0.6, obb.lenV + 0.8, f.ux, f.uz, i);
    for (const s of [-1, 1]) {
     for (const [u, v] of [[-pu, pv], [0, pv], [pu, pv], [pu, 0]]) emitColumn(redB, f.x + s * (u * f.ux - v * f.uz), base + 0.6, f.z + s * (u * f.uz + v * f.ux), 0.19, y - base - 0.6, i);
     pushBoxFrame(beamB, f.x - s * pv * f.uz, y - 0.55, f.z + s * pv * f.ux, pu * 2, 0.42, 0.24, f.ux, f.uz, i);
     pushBoxFrame(beamB, f.x + s * pu * f.ux, y - 0.55, f.z + s * pu * f.uz, 0.24, 0.42, pv * 2, f.ux, f.uz, i);
     pushBoxFrame(woodB, f.x + s * pu * f.ux, base + 0.95, f.z + s * pu * f.uz, 0.4, 0.14, pv * 2, f.ux, f.uz, i);
    }
    emitSkirt(kit, f, obb.lenU / 2 + 1, obb.lenV / 2 + 1, y, 0.25, 0.25, y + 3.4, 0.7, i, 6);
    pushBoxFrame(capB, f.x, y + 3.2, f.z, 0.5, 1, 0.5, f.ux, f.uz, i);
    summary.fuzimiaoRoofs++;
    continue;
   }
   const outlines = temple && i === temple.school ? temple.wings.map((r) => [r]) : [b[4]];
   if (outlines.map((r) => roofStrips(b, i, r)).some(Boolean)) summary.fuzimiaoRoofs++;
  }

  if (temple) {
   const { gate, school, ux, uz, W, depth, at, hall, court, front, wide, bank } = temple;
   const frame = (l, t) => { const [x, z] = at(l, t); return { x, z, ux, uz }; };
   const box = (B, l, t, y, w, h, d, id) => { const f = frame(l, t); pushBoxFrame(B, f.x, y, f.z, w, h, d, ux, uz, id); };
   const g0 = groundY(...at(0, 0));

   // Main hall: published size 28.1 x 21.7 m, 16.22 m high. Bays, terrace and eave heights are schematic.
   const hw = 14.05, hd = 10.85;
   box(stoneB, 0, hall, g0, hw * 2 + 3, 1.3, hd * 2 + 3, school);
   box(stoneB, 0, hall + hd + 5, g0, 19, 1.1, 8, school);
   // Balustrades: solid rails with posts, open where the steps arrive
   const rail = (l0, t0, l1, t1, y) => {
    const l = Math.hypot(l1 - l0, t1 - t0), n = Math.max(1, Math.round(l / 1.9)), side = Math.abs(l1 - l0) < 0.1;
    box(stoneB, (l0 + l1) / 2, (t0 + t1) / 2, y + 0.28, side ? 0.14 : l, 0.55, side ? l : 0.14, school);
    for (let k = 0; k <= n; k++) box(stoneB, l0 + (l1 - l0) * k / n, t0 + (t1 - t0) * k / n, y, 0.24, 1.15, 0.24, school);
   };
   const ex = hw + 1.35, ez = hall + hd + 1.35, eb = hall - hd - 1.35, pz = hall + hd + 8.85;
   for (const s of [-1, 1]) {
    rail(s * ex, eb, s * ex, ez, g0 + 1.3); rail(s * 9.35, ez, s * ex, ez, g0 + 1.3);
    rail(s * 9.35, ez, s * 9.35, pz, g0 + 1.1); rail(s * 3.6, pz, s * 9.35, pz, g0 + 1.1);
   }
   for (let k = 0; k < 4; k++) box(stoneB, 0, hall + hd + 9.3 + k * 0.45, g0, 7, 0.88 - k * 0.22, 0.5, school);
   box(redB, 0, hall, g0 + 1.3, hw * 2 - 4.6, 8.4, hd * 2 - 4.6, school);
   const cols = 8, rows = 6;
   for (let k = 0; k < cols; k++) for (const s of [-1, 1]) {
    const f = frame((k / (cols - 1) * 2 - 1) * (hw - 0.6), hall + s * (hd - 0.6));
    emitColumn(redB, f.x, g0 + 1.3, f.z, 0.42, 5.5, school);
   }
   for (let k = 1; k < rows - 1; k++) for (const s of [-1, 1]) {
    const f = frame(s * (hw - 0.6), hall + (k / (rows - 1) * 2 - 1) * (hd - 0.6));
    emitColumn(redB, f.x, g0 + 1.3, f.z, 0.42, 5.5, school);
   }
   for (const s of [-1, 1]) {
    box(beamB, 0, hall + s * (hd - 0.6), g0 + 6, hw * 2 - 0.8, 0.95, 0.5, school);
    box(beamB, s * (hw - 0.6), hall, g0 + 6, 0.5, 0.95, hd * 2 - 0.8, school);
   }
   for (let k = 0; k < cols - 1; k++) {
    const l = ((k + 0.5) / (cols - 1) * 2 - 1) * (hw - 0.6);
    if (Math.abs(l) > hw - 3) continue;
    for (const s of [-0.85, 0.85]) box(woodB, l + s, hall + hd - 2.2, g0 + 1.3, 1.45, 4.1, 0.24, school);
   }
   const H = frame(0, hall);
   emitSkirt(kit, H, hw + 1.9, hd + 1.9, g0 + 6.9, hw - 2.6, hd - 2.6, g0 + 9.2, 1.05, school, 14);
   box(beamB, 0, hall, g0 + 9.05, hw * 2 - 5.4, 1.35, hd * 2 - 5.4, school);
   emitGrandRoof(kit, H, hw - 0.9, hd - 0.9, g0 + 10.3, 5.1, 1.0, school);

   // Gate range in front of the court
   const e = bldgs[gate][2] - oldRise(bldgs[gate]), half = depth / 2;
   for (const s of [-1, 1]) {
    for (let k = 0; k < 8; k++) { const f = frame((k / 7 * 2 - 1) * (W / 2 - 0.5), s * (half + 0.55)); emitColumn(redB, f.x, g0, f.z, 0.3, e, gate); }
    box(beamB, 0, s * (half + 0.55), g0 + e - 0.75, W - 0.6, 0.6, 0.36, gate);
    for (const l of [-W * 0.2, W * 0.2]) box(woodB, l, s * (half + 0.12), g0, 3.1, 3.5, 0.2, gate);
   }
   // Open passage: lintel over the bay, door leaves folded back
   box(redB, 0, 0, g0 + 3.7, 3.96, e - 3.7, depth, gate);
   for (const s of [-1, 1]) box(woodB, s * 1.86, -half + 1.7, g0, 0.14, 3.5, 1.8, gate);
   emitGrandRoof(kit, frame(0, 0), W / 2 + 1.2, half + 1.7, g0 + e, 3.9, 0.8, gate);

   // Everything below has a documented place in the sequence but no mapped footprint, so it stays out of picking.
   const S0 = { tile: createBatch(0x5d6a74, false, true), cap: createBatch(0x59656e), red: createBatch(0x9a3f2e), wood: createBatch(0x5b3527) };
   const pave = createBatch(0xd2cbbd), path = createBatch(0xe2dccf), pale = createBatch(0xddd8cc), lintel = createBatch(0x3f6a72), gold = createBatch(0xd6a548), wallR = createBatch(0xa8432f);
   const lay = (B, l, t0, t1, w, y) => { const q = [[-w / 2, t0], [w / 2, t0], [w / 2, t1], [-w / 2, t1]].map(([d, t]) => { const [x, z] = at(l + d, t); return [x, groundY(x, z) + y, z]; }); pushQuad(B, q[3], q[2], q[1], q[0]); };
   lay(pave, 0, court, -half, 32, 0.36);
   lay(path, 0, court, -half, 5, 0.44);
   lay(path, 0, -half, half, 3.9, 0.44);
   if (front) {
    const end = front[0] - 0.4;
    // Follow the river edge across the width of the forecourt.
    for (let l = -wide; l < wide - 0.1; l += 3) { const q = bank(l + 1.5); lay(pave, l + 1.5, half, Math.min((q ? q[0] : end) - 0.3, end + 10), 3.02, 0.42); }
    lay(path, 0, half, end, 5, 0.48);
    for (let t = half + 6; t < end - 2; t += 6) lay(path, 0, t, t + 0.35, wide * 2 - 2, 0.46);

    // 棂星门: six stone posts, three openings
    const lx = half + (end - half) * 0.3;
    for (const s of [-1, 1]) for (const l of [2.1, 5.2, 8.1]) {
     const top = l < 3 ? 7.6 : 6.5;
     box(pale, s * l, lx, g0, 0.5, top, 0.5);
     box(pale, s * l, lx, g0, 0.8, 1.2, 1.9);
     box(pale, s * l, lx, g0 + top - 1.25, 1.7, 0.42, 0.2);
     box(pale, s * l, lx, g0 + top, 0.72, 0.28, 0.72);
     box(pale, s * l, lx, g0 + top + 0.28, 0.4, 0.55, 0.4);
    }
    for (const [l, w, y] of [[0, 4.2, 5.4], [-6.65, 2.9, 4.6], [6.65, 2.9, 4.6]]) { box(pale, l, lx, g0 + y, w, 0.5, 0.42); box(pale, l, lx, g0 + y - 1.1, w, 0.36, 0.36); box(pale, l, lx, g0 + y - 0.74, w * 0.6, 0.74, 0.26); }
    for (const s of [-1, 1]) { box(pale, s * 3.65, lx, g0, 2.6, 3.9, 0.34); box(S0.red, s * 3.65, lx, g0 + 0.9, 1.9, 2.3, 0.4); box(S0.cap, s * 3.65, lx, g0 + 3.9, 2.8, 0.3, 0.8); }

    // 天下文枢坊: four columns, three painted bays
    const px = end - 11;
    for (const s of [-1, 1]) for (const l of [3, 7]) {
     const f = frame(s * l, px);
     emitColumn(S0.red, f.x, g0, f.z, 0.42, l < 4 ? 8 : 6.4);
     box(pale, s * l, px, g0, 1.3, 1.2, 2.3);
    }
    for (const [l, w, y] of [[0, 5.2, 6.2], [-5, 3.2, 4.8], [5, 3.2, 4.8]]) {
     box(lintel, l, px, g0 + y - 0.9, w, 0.55, 0.5);
     box(lintel, l, px, g0 + y + 0.65, w, 0.75, 0.55);
     box(gold, l, px, g0 + y - 0.3, w * 0.72, 0.9, 0.3);
     emitSkirt(S0, frame(l, px), w / 2 + 1.1, 1.75, g0 + y + 1.5, w / 2 - 0.2, 0.12, g0 + y + 3, 0.55, -1, 8, 2);
     box(S0.cap, l, px, g0 + y + 2.9, w, 0.42, 0.34);
    }

    // 大照壁 on the far bank: published 110 m long, 10 m high. It stands on the mapped bank edge.
    const pts = [];
    for (let l = -55; l <= 55; l += 5) { const q = bank(l); pts.push(q && q[1] < 130 ? at(l, q[1] + 0.35) : null); }
    for (let k = 1; k < pts.length; k++) {
     const a = pts[k - 1], c = pts[k];
     if (!a || !c) continue;
     const l = dist2D(a[0], a[1], c[0], c[1]), dx = (c[0] - a[0]) / l, dz = (c[1] - a[1]) / l;
     if (l > 9) continue;
     const x = (a[0] + c[0]) / 2, z = (a[1] + c[1]) / 2, y = groundY(x, z);
     pushBoxFrame(pale, x, y, z, l + 0.3, 1.2, 1.7, dx, dz);
     pushBoxFrame(wallR, x, y + 1.2, z, l + 0.1, 7.4, 1.1, dx, dz);
     pushBoxFrame(S0.wood, x, y + 8.4, z, l + 0.1, 0.4, 1.7, dx, dz);
     const p = (u, h, v) => [x + u * dx - v * dz, y + h, z + u * dz + v * dx], L = l / 2 + 0.1;
     pushQuad(S0.tile, p(-L, 8.7, 1.5), p(L, 8.7, 1.5), p(L, 9.8, 0), p(-L, 9.8, 0));
     pushQuad(S0.tile, p(L, 8.7, -1.5), p(-L, 8.7, -1.5), p(-L, 9.8, 0), p(L, 9.8, 0));
     pushBoxFrame(S0.cap, x, y + 9.65, z, l + 0.2, 0.35, 0.4, dx, dz);
    }
    // Two dragons facing a pearl, reduced to gold relief lines
    const face = (l, h) => { const q = bank(l); const [x, z] = at(l, (q ? q[1] : front[1]) - 0.38); return [x, groundY(x, z) + h, z]; };
    if (pts.slice(6, 17).every(Boolean)) {
     for (const s of [-1, 1]) {
      let last = null;
      for (let k = 0; k <= 26; k++) { const l = s * (3.2 + k * 0.85), c = face(l, 5.1 + Math.sin(k * 0.62) * 1.35 * (1 - k / 60)); if (last) pushBeam(gold, last, c, 0.34, 0.95 - k * 0.022, -1, true); last = c; }
     }
     for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, c = a + Math.PI / 4; pushTri(gold, face(0, 5.2), face(Math.cos(a) * 1.1, 5.2 + Math.sin(a) * 1.1), face(Math.cos(c) * 1.1, 5.2 + Math.sin(c) * 1.1)); }
    }
   }

   // Stone quay and railings where the mapped water edge runs through the quarter
   const spans = roads.filter((r) => r[0] !== 7 && r[3]).map((r) => r[2]);
   const onSpan = (x, z) => spans.some((p) => p.some((q, k) => k && (() => { const o = p[k - 1], dx = q[0] - o[0], dz = q[1] - o[1], t = clamp(((x - o[0]) * dx + (z - o[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(o[0] + dx * t - x, o[1] + dz * t - z) < 5.5; })()));
   const lots = bldgs.filter((b) => Math.hypot(b[0] - at(0, 0)[0], b[1] - at(0, 0)[1]) < 360);
   for (const wp of waterPolys) for (const ring of wp.rings) {
    const turn = ringSignedArea2(ring) > 0 ? 1 : -1;
    for (let k = 0; k < ring.length; k++) {
     const a = ring[k], c = ring[(k + 1) % ring.length], l = dist2D(a[0], a[1], c[0], c[1]);
     if (l < 1) continue;
     const dx = (c[0] - a[0]) / l, dz = (c[1] - a[1]) / l, ox = dz * turn, oz = -dx * turn, n = Math.max(1, Math.round(l / 2.6));
     for (let j = 0; j < n; j++) {
      const d = (j + 0.5) * l / n, x = a[0] + dx * d + ox * 0.7, z = a[1] + dz * d + oz * 0.7;
      if (Math.hypot(x - at(0, 0)[0], z - at(0, 0)[1]) > 300 || isWater(x + ox, z + oz) || onSpan(x, z)) continue;
      const [sl, st] = temple.to(x, z);
      if (front && Math.abs(sl) < 55.5 && st > (front[0] + front[1]) / 2 && st < 130) continue;
      if (lots.some((b) => pointInRing(x + ox * 0.4, z + oz * 0.4, b[4][0]))) continue;
      const y = groundY(x, z);
      pushBoxFrame(pale, x, y, z, l / n + 0.02, 0.5, 1.5, dx, dz);
      pushBoxFrame(pale, x, y + 0.62, z, l / n, 0.6, 0.14, dx, dz);
      pushBoxFrame(pale, x - dx * l / n / 2, y + 0.4, z - dz * l / n / 2, 0.24, 1.15, 0.24, dx, dz);
     }
    }
   }
   for (const B of [S0.tile, S0.cap, S0.red, S0.wood, pave, path, pale, lintel, gold, wallR]) commitBatch(scenery, B);
  }
  for (const B of [tileT, capB, gableB, woodB, redB, beamB, stoneB, ...laneRoofB, ...laneWallB, laneCapB]) commitBatch(models, B);

  commitBatch(models, tileB);
  commitBatch(models, ridgeB);
  commitBatch(models, vermB);
  commitBatch(models, brickB);
  commitBatch(models, archB);
 };

 // ---------- 12. Orchestration ----------
 const wallLines = cityLines.filter((l) => l && l.kind === 'wall' && Array.isArray(l.points) && l.points.length >= 2);
 const bridgeLines = cityLines.filter((l) => l && l.kind === 'bridge' && Array.isArray(l.points) && l.points.length >= 2);

 const geo = isNanjing ? calibrateNanjingGeo() : null;
 const zhZone = isNanjing ? findZhonghuaGateZone(geo, wallLines) : null;

 // Generic: render city walls for any city that provides D.cityLines kind === 'wall'
 buildCityWalls(wallLines, zhZone ? [zhZone] : []);

 // Nanjing-specific landmarks (D.id == 1799962); skips Zifeng & Olympic Stadium already in base scene
 if (isNanjing) {
  buildGoldenEagleWorld(geo);
  buildYouthOlympicCenter(geo);
  buildYangtzeRiverBridge();
  buildNanjingEyeBridge(geo, bridgeLines);
  buildZhonghuaGateAndFuzimiao(geo, zhZone, wallLines);
 }

 const result = { scenery, summary };
 if (scene.userData) scene.userData._cityIconsResult = result;
 return result;
}


function theatre(T, D, models, groundAt) {
  if (!D || D.id != 1799962 || !Array.isArray(D.buildings) || !models ||
      models.children.some(o => o.userData?._theatre)) return;

  const { sin, cos, hypot, min, max, abs, PI } = Math;
  const items = [];

  D.buildings.forEach((b, i) => {
    const [x, z, h, mh, rings, , name] = b || [];
    if (typeof name !== 'string' || !name.includes('江苏大剧院') || !name.includes('厅') ||
        !(h > 0) || (mh != null && h <= mh)) return;
    const ring = rings?.[0];
    let n = ring ? ring.length : 0;
    if (n > 2 && hypot(ring[0][0] - ring[n - 1][0], ring[0][1] - ring[n - 1][1]) < 1e-4) n--;
    if (n < 3) return;

    const [x0, z0] = ring[0];
    let a2 = 0, sw = 0, sx = 0, sz = 0, sxx = 0, szz = 0, sxz = 0;
    for (let k = 0; k < n; k++) {
      const [px, pz] = ring[k], [qx, qz] = ring[(k + 1) % n];
      const ax = px - x0, az = pz - z0, bx = qx - x0, bz = qz - z0;
      const w = hypot(bx - ax, bz - az), mx = (ax + bx) * 0.5, mz = (az + bz) * 0.5;
      a2 += ax * bz - bx * az;
      sw += w; sx += w * mx; sz += w * mz;
      sxx += w * mx * mx; szz += w * mz * mz; sxz += w * mx * mz;
    }
    const area = abs(a2) * 0.5;
    if (area < 25 || !sw) return;
    const ex = sx / sw, ez = sz / sw;
    const th = 0.5 * Math.atan2(2 * (sxz - sw * ex * ez), sxx - sw * ex * ex - szz + sw * ez * ez);
    const c = cos(th), s = sin(th);

    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity;
    for (let k = 0; k < n; k++) {
      const dx = ring[k][0] - x0, dz = ring[k][1] - z0;
      const u = dx * c + dz * s, v = -dx * s + dz * c;
      u0 = min(u0, u); u1 = max(u1, u); v0 = min(v0, v); v1 = max(v1, v);
    }
    const hu = (u1 - u0) * 0.5, hv = (v1 - v0) * 0.5;
    if (hu < 3 || hv < 3) return;

    const mu = (u0 + u1) * 0.5, mv = (v0 + v1) * 0.5;
    const ox = x0 + mu * c - mv * s, oz = z0 + mu * s + mv * c;
    const fill = max(0.55, min(0.92, Math.sqrt(area / (PI * hu * hv)) * 0.92));
    const rx = hu * fill, rz = hv * fill;
    const covers = b => { const r = b[4][0]; let hit = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > oz) !== (r[j][1] > oz) && ox < (r[j][0] - r[i][0]) * (oz - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) hit = !hit; return hit; };
    const cover = D.buildings.reduce((t, b) => b[2] > t && b[2] < h + 45 && abs(b[0] - ox) < 150 && abs(b[1] - oz) < 150 && covers(b) ? b[2] : t, h);
    const roofY = (groundAt ? groundAt(x, z) : 0) + cover;
    const domeH = max(1.6, min(8.5, min(rx, rz) * 0.24, cover * 0.38));

    const j = items.findIndex(t => hypot(t.ox - ox, t.oz - oz) < 12);
    const it = { i, ox, oz, roofY, rx, rz, domeH, th };
    if (j < 0) items.push(it);
    else if (roofY > items[j].roofY) items[j] = it;
  });
  if (!items.length) return;

  const sp = 0.32, hp = PI * 0.5, py = a => max(0, cos(a)) ** 0.85;
  const domePts = [new T.Vector2(0.99, -0.05)];
  for (let k = 0; k <= 10; k++) {
    const a = hp - (hp - sp) * k / 10;
    domePts.push(new T.Vector2(sin(a), py(a)));
  }
  const skyPts = [new T.Vector2(sin(sp), py(sp))];
  for (let k = 0; k <= 5; k++) {
    const a = sp * (1 - k / 5);
    skyPts.push(new T.Vector2(sin(a) * 0.96, py(a) + 0.018));
  }

  const parts = [
    [new T.LatheGeometry(domePts, 32), new T.MeshStandardMaterial({ color: 0xcbd2da, roughness: 0.36, metalness: 0.4 })],
    [new T.LatheGeometry(skyPts, 32), new T.MeshStandardMaterial({ color: 0x6f8fa8, roughness: 0.16, metalness: 0.32 })]
  ];

  for (const it of items) {
    for (const [geo, mat] of parts) {
      const m = new T.Mesh(geo, mat);
      m.position.set(it.ox, it.roofY, it.oz);
      m.rotation.y = -it.th;
      m.scale.set(it.rx, it.domeH, it.rz);
      m.castShadow = m.receiveShadow = true;
      m.userData.id = it.i;
      m.userData.original = m.material;
      m.userData._theatre = 1;
      models.add(m);
    }
  }
}

theatre(T,D,models,groundAt);
addCityIcons();
function updateSun(d){
 const close=d<8800;
 groundShade.visible=close;
 const center=active===3?cam.position:ctrl.target;
 const radius=active===3?540:d<550?770:d<1650?1550:d<3350?2700:5100;
 const x=Math.round(center.x/200)*200,z=Math.round(center.z/200)*200;
 const key=close?[x,z,radius,track.visible,trail.visible].join(','):'off';
 if(key===lastSun)return;
 lastSun=key;
 // Move the cached frustum away from the map in regional views.
 light.target.position.set(close?x:right+8000,0,close?z:bottom+8000);
 light.position.copy(light.target.position).add(sunVector);
 const shadowCam=light.shadow.camera;
 Object.assign(shadowCam,{left:-radius,right:radius,top:radius,bottom:-radius,near:2,far:9200});
 shadowCam.updateProjectionMatrix();
 light.shadow.needsUpdate=true;
 // Keep shadows on the mapped tile. A district ends at its edge.
 const reach=1.6*radius,x0=local?Math.max(left,x-reach):x-reach,x1=local?Math.min(right,x+reach):x+reach,z0=local?Math.max(top,z-reach):z-reach,z1=local?Math.min(bottom,z+reach):z+reach;
 groundShade.position.set((x0+x1)/2,.03,(z0+z1)/2);groundShade.scale.set(Math.max(1,x1-x0),Math.max(1,z1-z0),1);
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
 track.visible=route===D.route&&(active===2||active===3)||active===2;trail.visible=active===3;updateSun(d);
 scene.background=new T.Color(overview.visible?0x102937:0xc6d9e5);
 scene.fog=overview.visible?null:new T.FogExp2(0xc6d9e5,.51/Math.max(active===3?1500:2800,d*1.68));
 reliefGroup.visible=!regional;urban.on.value=regional?.25:1;
 if(scene.userData._cityIconsResult)scene.userData._cityIconsResult.scenery.visible=!regional;
 applyExperience(d,regional);
 if(landNJ){
  const whiteModel=$('white').getAttribute('aria-pressed')==='true';
  const dusk=$('exp-dusk')?.getAttribute('aria-pressed')==='true';
  landNJ.on.value=regional||whiteModel?0:dusk?.43:1;
  if(contactShade)contactShade.visible=!regional;
 }
 setLandscape(d,regional,$('white').getAttribute('aria-pressed')==='true');
 cam.near=active===3?.13:Math.max(1,d/430);
 cam.far=active===3?8500:Math.max(18000,d*5);
 cam.updateProjectionMatrix();renderer.render(scene,cam);
}
// While dragging, drop resolution only if frames are actually slow. Restore a sharp frame when idle.
const fullRatio=renderer.getPixelRatio();
let moving=false,lastFrame=0,slow=0,restTimer=0;
function setRatio(r){if(Math.abs(renderer.getPixelRatio()-r)>.01){renderer.setPixelRatio(r);renderer.setSize(innerWidth,innerHeight)}}
function rest(){clearTimeout(restTimer);restTimer=setTimeout(()=>{moving=false;slow=0;lastFrame=0;if(renderer.getPixelRatio()<fullRatio-.01){setRatio(fullRatio);draw()}},180)}
let queued=false;
function interactiveDraw(){
 if(!moving){draw();return}
 if(queued)return;queued=true;
 requestAnimationFrame(now=>{
  queued=false;
  if(lastFrame){const gap=now-lastFrame;if(gap>34&&gap<400)slow++;else slow=Math.max(0,slow-1)}
  lastFrame=now;if(slow>4)setRatio(Math.max(.6,fullRatio*.6));
  draw();
 });
}
ctrl.addEventListener('start',()=>{clearTimeout(restTimer);moving=true;lastFrame=0});
ctrl.addEventListener('end',rest);
ctrl.addEventListener('change',interactiveDraw);
ctrl.maxDistance=Math.max(span*6,4000);
function card(cap,name,desc){
 $('cap').textContent=cap;$('name').textContent=name;$('desc').textContent=desc;
 $('hint').textContent=active===3?tr('拖动转头 · ↑ ↓ 行走 · 仅供模拟','Drag to look · ↑ ↓ to walk · simulation only'):
 tr('拖动旋转 · 滚轮缩放 · 点楼看高度','Drag to rotate · Zoom · Tap a building');
}
const shortName=b=>b[6].replace('南京奥林匹克体育中心体育场','南京奥体中心');
function building(i){
 const b=D.buildings[i];
 const text={c:tr('CMAB 估高','CMAB estimate'),p:tr('公开高度','Published height'),h:tr('地图标注','Map tag'),l:tr('楼层推算','From floors'),e:tr('推算高度','Estimated height')}[b[7]];
 card(b[8]?tr('地标 · 简化外形','Landmark · Simplified'):tr('建筑 · 地图轮廓','Building · Mapped'),shortName(b)||tr('建筑体块','Building'),
     text+' · '+b[2]+' m　/　'+({m:tr('颜色按地图','Colour from map'),p:tr('颜色按公开照片','Colour from photos')}[recorded(b)?.s]||tr('颜色为示意','Illustrative colour'))+'　/　OSM '+b[5]+(temple&&i===temple.gate?tr('。地图把此名标在前排门殿，后方大殿按公开尺寸高 16.22 m 示意。',' · The map puts this name on the front gate range. The hall behind follows the published 16.22 m height.'):b[8]?tr('。造型与颜色为示意。',' · Form and colors are illustrative.'):''));
}
// ---- Walks near the current view ----
// A walk follows mapped streets close to the place in view and heads towards it. Bridge decks are recorded by their builders.
const turnCos=(a,b,c)=>{const x=b[0]-a[0],z=b[1]-a[1],X=c[0]-b[0],Z=c[1]-b[1];return (x*X+z*Z)/(Math.hypot(x,z)*Math.hypot(X,Z)||1)};
const walkCache=new Map();
function findWalk(x,z){
 const key=Math.round(x/20)+','+Math.round(z/20);
 const stop=walkStops.find(q=>Math.hypot(q.x-x,q.z-z)<60);
 if(!walkCache.has(key))walkCache.set(key,seekWalk(...(stop?.walkAt||[x,z]),!!stop?.water));
 return walkCache.get(key);
}
function seekWalk(x,z,shore){
 const far=p=>Math.hypot(p[0]-x,p[1]-z);
 for(const d of decks)if(d.points.some(p=>far(p)<350))return d;
 if(temple?.walk&&far(temple.at(0,0))<170)return temple.walk;
 const reach=1100,cell=40,grid=new Map();
 const put=(ring,pad)=>{
  let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of ring){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}
  const item=[ring,pad];
  for(let i=Math.floor((a-pad)/cell);i<=Math.floor((b+pad)/cell);i++)for(let j=Math.floor((c-pad)/cell);j<=Math.floor((d+pad)/cell);j++){const k=i+','+j;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(item)}
 };
 for(const [i,b] of D.buildings.entries())if(b[3]<5&&far(b)<reach+300)for(const ring of temple&&i===temple.gate?temple.flanks:temple&&i===temple.school?temple.wings:[b[4][0]])put(ring,1.7);
 const spans=(p,pad)=>{const out=[];for(let k=1;k<p.length;k++)if(toSegment(x,z,p[k-1],p[k])<reach)out.push([p[k-1],p[k],pad]);return out};
 const bands=[...D.roads.filter(q=>q[0]===7).flatMap(q=>spans(q[2],q[1]/2+1)),...(D.context?.walls||[]).flatMap(w=>(w.lines||[]).flatMap(p=>spans(p,12)))];
 const wet=D.areas.filter(a=>a[0]==='w').map(a=>a[2]).filter(q=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const p of q[0]){a=Math.min(a,p[0]);b=Math.max(b,p[0]);c=Math.min(c,p[1]);d=Math.max(d,p[1])}return a<x+reach&&b>x-reach&&c<z+reach&&d>z-reach});
 const free=p=>{
  for(const [ring,pad] of grid.get(Math.floor(p[0]/cell)+','+Math.floor(p[1]/cell))||[]){
   if(within(p,ring))return false;
   for(let k=0;k<ring.length;k++)if(toSegment(p[0],p[1],ring[k],ring[(k+1)%ring.length])<pad)return false;
  }
  return !bands.some(([a,b,pad])=>toSegment(p[0],p[1],a,b)<pad)&&!wet.some(q=>within(p,q[0])&&!q.slice(1).some(h=>within(p,h)));
 };
 const roads=D.roads.filter(q=>q[0]>=1&&q[0]<=6&&!q[3]&&q[2].some(p=>far(p)<reach)).map(q=>({w:q[1],p:q[2],d:Math.min(...q[2].slice(1).map((b,k)=>toSegment(x,z,q[2][k],b)))}));
 const size=p=>p.reduce((t,q,k)=>k?t+Math.hypot(q[0]-p[k-1][0],q[1]-p[k-1][1]):0,0);
 let best=null;
 for(const first of roads.filter(q=>q.d<520).sort((a,b)=>a.d-b.d).slice(0,60)){
  // Join street pieces that carry on in roughly the same direction.
  let line=first.p.slice();const used=new Set([first]);
  for(let side=0;side<2;side++){
   line.reverse();
   while(size(line)<900){
    const e=line[line.length-1],b=line[line.length-2];let next=null,score=.45;
    for(const q of roads)if(!used.has(q))for(const p of [q.p,[...q.p].reverse()])if(Math.hypot(p[0][0]-e[0],p[0][1]-e[1])<1.6){const v=turnCos(b,e,p[1]);if(v>score){score=v;next=[q,p]}}
    if(!next)break;
    used.add(next[0]);line=line.concat(next[1].slice(1));
   }
  }
  const pts=[];
  for(let k=1;k<line.length;k++){const a=line[k-1],b=line[k],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/4));for(let j=0;j<n;j++)pts.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n])}
  pts.push(line[line.length-1]);
  let run=[];
  for(let k=0;k<=pts.length;k++){
   if(k<pts.length&&free(pts[k])){run.push(pts[k]);continue}
   if(run.length>20)for(const q of [run,[...run].reverse()]){
    let near=0;q.forEach((p,j)=>{if(far(p)<far(q[near]))near=j});
    const end=Math.max(near,Math.min(q.length-1,24)),part=q.slice(Math.max(0,end-80),end+1),L=size(part);
    if(L<80)continue;
    let face=0;for(let j=4;j<part.length;j+=4)face+=turnCos(part[j-4],part[j],[x,z]);face/=Math.floor((part.length-1)/4);
    // Waterside stops prefer a path with open water next to it.
    let view=0;
    if(shore){for(let j=4;j<part.length;j+=4){const [a,b]=[part[j-4],part[j]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,X=(b[1]-a[1])/l,Z=-(b[0]-a[0])/l;if([-38,38].some(o=>wet.some(q=>within([b[0]+X*o,b[1]+Z*o],q[0])&&!q.slice(1).some(h=>within([b[0]+X*o,b[1]+Z*o],h)))))view++}view=view/Math.floor((part.length-1)/4)*230}
    const value=view+Math.min(L,300)*.4-far(part[part.length-1])*.55+face*110+(first.w>=7?18:0);
    if(!best||value>best.value)best={value,part};
   }
   run=[];
  }
 }
 if(!best)return null;
 // Soften corners slightly, then keep the length honest.
 let points=best.part;
 for(let k=0;k<2;k++)points=points.map((p,i)=>i&&i<points.length-1?[(points[i-1][0]+p[0]*2+points[i+1][0])/4,(points[i-1][1]+p[1]*2+points[i+1][1])/4]:p);
 return {points,length:Math.round(size(points)),face:[x,z]};
}
function setRoute(next){
 if(next===route)return;
 route=next;path=new T.CurvePath();
 const p=route.points;for(let i=1;i<p.length;i++)path.add(new T.LineCurve3(vec(p[i-1],p[i-1][2]||0),vec(p[i],p[i][2]||0)));
 $('dist').max=route.length;
 for(const m of [...trail.children]){trail.remove(m);m.geometry.dispose();m.material.dispose()}
 if(route===D.route||route.deck)return;
 const lane=[];for(let i=1;i<p.length;i++)strip(lane,p[i-1],p[i],.65,route.axis?.6:.56);
 batch(trail,lane,0xd49c56).renderOrder=1;
}
// Where the walk button should lead from the current view.
function walkHere(){
 if(local){
  if(selected<0)return D.route;
  const b=D.buildings[selected];return findWalk(b[0],b[1])||D.route;
 }
 const t=ctrl.target;
 if(active===0||cam.position.distanceTo(t)>4200||Math.hypot(t.x-c[0],t.z-c[1])<150)return D.route;
 return findWalk(t.x,t.z)||D.route;
}
let beforeWalk=null,glance=true;
function startWalk(next=walkHere(),from=null){
 if(!next)return;
 if(from||active!==3)beforeWalk=from||{mode:active,selected,eye:cam.position.clone(),target:ctrl.target.clone()};
 setRoute(next);view(3);
}
// Back to the aerial view the walk started from.
function endWalk(){
 const q=beforeWalk;if(!q)return view(local?2:1);
 view(q.mode,q.selected);cam.rotation.order='XYZ';ctrl.target.copy(q.target);cam.position.copy(q.eye);ctrl.update();draw();
}
// Step up onto small bridges instead of passing through them.
const footing=new T.Raycaster(),downward=new T.Vector3(0,-1,0);
function footAt(x,z){
 const ground=groundAt(x,z),spans=scene.getObjectByName('landscape-bridges');if(!spans)return ground;
 footing.set(new T.Vector3(x,ground+9,z),downward);footing.far=9;
 const hit=footing.intersectObject(spans,true)[0];
 return hit?Math.max(ground,hit.point.y-.43):ground;
}
function walk(n,align){
 metres=Math.max(0,Math.min(route.length,n));
 const t=metres/route.length;
 const pos=path.getPoint(t),dir=path.getPoint(Math.min(1,t+.022)).sub(path.getPoint(Math.max(0,t-.003)));
 if(align){yaw=0;glance=true}
 // Turn towards the place this walk belongs to until the visitor looks around.
 if(glance&&route.face){
  let a=Math.atan2(pos.x-route.face[0],pos.z-route.face[1])-Math.atan2(-dir.x,-dir.z);a=Math.atan2(Math.sin(a),Math.cos(a));
  yaw=T.MathUtils.clamp(a,-.75,.75)*T.MathUtils.clamp((2.3-Math.abs(a))/.9,0,1);
 }
 cam.position.set(pos.x,route.deck?pos.y+1.75:2.18+footAt(pos.x,pos.z),pos.z);
 cam.rotation.order='YXZ';cam.rotation.set(pitch,Math.atan2(-dir.x,-dir.z)+yaw,0);
 $('meter').textContent=metres+' m';$('dist').value=metres;draw();
}
// Look up the temple axis from above the river.
function templeView(){
 const [x,z]=temple.at(0,temple.hall*.55),[X,Z]=temple.at(-24,Math.max(96,(temple.front?.[0]||0)+(local?23:32)));
 return [new T.Vector3(x,5+groundAt(x,z),z),new T.Vector3(X-x,54,Z-z).multiplyScalar(innerWidth<640?1.35:1)];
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
 $('scale').textContent=D.dem?tr('示意配色 · 简化地形 · 含估高','Illustrative colors · Relief · Estimated heights'):tr('示意配色 · 平地 · 含估高','Illustrative colors · Flat terrain · Estimated heights');
 if(mode===3){
  cam.fov=74;pitch=.105;
  const p=route.points,end=p[p.length-1],stop=walkStops.filter(q=>Math.hypot(q.x-ctrl.target.x,q.z-ctrl.target.z)<260)[0];
  const title=route===D.route||route.axis||route.deck?route.name:stop?stop.label+(stop.water?tr(' · 湖边',' · Lakeside'):tr(' · 街边',' · Street')):tr('附近街道','Nearby street');
  const back=tr('再点“步行”回到空中。',' Select Walk again to go back up.');
  card(tr('地面视角','Ground level'),title||tr('模拟步行路线','Sample walk'),
    (route.axis?tr('从东侧街道经河边广场、牌坊、棂星门和大成门，走到大成殿前，约 ','From the east street over the riverside forecourt and through the gateways to the main hall, about '):
    route.deck?tr('沿桥面行走约 ','Along the bridge deck for about '):tr('沿地图路段行走约 ','Follow the mapped line for '))+route.length+tr(' 米。示意，非导航。',' m. Schematic, not for navigation.')+back);
  walk(0,true);return;
 }
 cam.fov=42;
 let target=vec(c),off;
 if(i>=0){
  const b=D.buildings[i],r=b[4][0],xs=r.map(a=>a[0]),zs=r.map(a=>a[1]);
  const d=Math.max(150,b[2]*1.89,(Math.max(...xs)-Math.min(...xs))*2.05,(Math.max(...zs)-Math.min(...zs))*2.05)*(innerWidth<640?1.48:1);
  target=vec(b,b[2]*.41+groundAt(b[0],b[1]));
  off=new T.Vector3(.57,b[2]>120?.46:.72,.79).multiplyScalar(d);
  if(temple&&(i===temple.gate||i===temple.school)){
   [target,off]=templeView();
  }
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
     tr('边长约 ','Approx. ')+Math.round(span)+tr(' 米 · 仅含选定片区。楼高与材质含估算。',' m across. Heights and finishes include estimates.')+(D.gaps?tr('部分空地是地图未收录房屋。','Some empty blocks are houses missing from the map. '):'')+(D.style?tr('风格示意：','Schematic style: ')+D.style.name+tr('。','.'):''));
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
  if(local){
   // Look at the busier side when the middle of the map has few buildings.
   const crowd=(x,z)=>D.buildings.reduce((n,b)=>n+(Math.hypot(b[0]-x,b[1]-z)<200),0),here=crowd(c[0],c[1]);
   let most=here*1.8+20;
   for(let x=-.3;x<=.31;x+=.1)for(let z=-.3;z<=.31;z+=.1){const n=crowd(x*span,z*span);if(n>most){most=n;target.x=x*span;target.z=z*span}}
   target.z=Math.min(target.z,span*.15); // Stay on the sunlit side and inside the map.
  }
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
 btn.onclick=()=>i!==3?view(i):active===3?endWalk():startWalk();$('nav').append(btn);
}
// The rebuilt temple quarter gets its own stop when the automatic list leaves it out.
const stops=[...D.marks],templeRef=temple?D.buildings[temple.gate][5]:null;
if(temple&&!stops.includes(templeRef))stops.splice(2,0,templeRef);
// The city view of Nanjing has one curated menu instead.
if(!local&&+D.id===1799962&&D.source!=='window')stops.length=0;
$('dest').textContent=tr('地标','Landmarks')+'　'+stops.length;
if(!stops.length)$('list').hidden=true;
for(const [n,ref] of stops.entries()){
 const i=ids.get(ref),b=D.buildings[i];
 const el=document.createElement('button');el.dataset.id=i;el.title=b[6];
 const num=document.createElement('b'),text=document.createElement('span');
 num.textContent=String(n+1).padStart(2,'0');text.textContent=!local&&ref===templeRef?tr('夫子庙 · 大成殿','Fuzimiao · Main hall'):shortName(b);
 el.append(num,text);el.onclick=()=>view(2,i);$('marks').append(el);
}
function toggle(x){
 $('white').setAttribute('aria-pressed',String(x));
 $('color').setAttribute('aria-pressed',String(!x));
 light.intensity=x?2.08:2.52;sky.intensity=x?1.83:1.43;
 blocks.children.forEach(m=>m.material=x?white:m.userData.original);
 models.traverse(m=>{if(m.isMesh)m.material=x?white:m.userData.original});
 scene.userData._cityIconsResult?.scenery.traverse(m=>{if(m.isMesh)m.material=x?white:m.userData.original});
 draw();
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
  glance=false;yaw=start[2]-(e.clientX-start[0])*.004;pitch=T.MathUtils.clamp(start[3]+(e.clientY-start[1])*.004,-1.2,1.3);walk(metres);
 }
});
cv.addEventListener('pointerup',e=>{
 if(start&&Math.hypot(e.clientX-start[0],e.clientY-start[1])<5){
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-2*e.clientY/innerHeight},cam);
  const hit=ray.intersectObjects([blocks,models],true)[0];
  if(hit){const id=hit.object.userData.id??hit.object.userData.ids?.[hit.faceIndex];if(D.buildings[id])building(id)}
 }
 start=null;
});
cv.addEventListener('pointercancel',()=>start=null);
window.addEventListener('resize',()=>{
 cam.aspect=innerWidth/innerHeight;renderer.setSize(innerWidth,innerHeight);
 if(active===0)view(0);else draw();
});
cv.addEventListener('webglcontextlost',fail);

// CityForge 3D v2.0.1 — Experience Module (Sky Gradient, Natural/Dusk Lighting, Adaptive Camera Presets & Orbit)
// Inline snippet inserted into scene.mjs immediately before the final view(location.hash...) call.
// No import/export statements; relies on existing scene.mjs bindings (T, $, D, tr, scene, cam, renderer, cv, ctrl, etc.).

function applyExperience(distance, regional) {
  if (applyExperience._run) applyExperience._run(distance, regional);
}

(() => {
  // ---------------- 1. Safe Helpers & Terrain Elevation ----------------
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const groundY = (x, z) => {
    if (typeof groundAt === 'function') {
      const y = Number(groundAt(x, z));
      if (Number.isFinite(y)) return y;
    }
    return 0;
  };
  const inBbox = (x, z, pad = 0) =>
    Number.isFinite(x) &&
    Number.isFinite(z) &&
    x >= left - pad &&
    x <= right + pad &&
    z >= top - pad &&
    z <= bottom + pad;
  const isWhiteMode = () => $('white')?.getAttribute('aria-pressed') === 'true';
  const buildings = Array.isArray(D.buildings) ? D.buildings : [];
  const areas = Array.isArray(D.areas) ? D.areas : [];
  const roads = Array.isArray(D.roads) ? D.roads : [];
  const marks = Array.isArray(D.marks) ? D.marks : [];
  const centerX = Array.isArray(D.center) && Number.isFinite(D.center[0]) ? D.center[0] : (left + right) * 0.5;
  const centerZ = Array.isArray(D.center) && Number.isFinite(D.center[1]) ? D.center[1] : (top + bottom) * 0.5;

  // ---------------- 2. Sky Gradient Dome, Lighting & Dusk Atmosphere ----------------
  let mood = 'day'; // 'day' | 'dusk'
  let appliedSunMood = '';
  let appliedMapKey = '';
  let drewInTick = false;

  const SUN_DAY_DIR = new T.Vector3(...(D.nj?[6.1,6.3,2.5]:[6.8,5.7,3.15])).normalize();
  const SUN_DUSK_DIR = new T.Vector3(-7.2, 3.0, 4.8).normalize();
  const SUN_DIST = 3300;
  const SUN_DAY_VEC = SUN_DAY_DIR.clone().multiplyScalar(SUN_DIST);
  const SUN_DUSK_VEC = SUN_DUSK_DIR.clone().multiplyScalar(SUN_DIST);
  const RIM_DAY_POS = new T.Vector3(-4.4, 3.6, -6.1).normalize().multiplyScalar(2200);
  const RIM_DUSK_POS = new T.Vector3(7.2, 3.8, -4.8).normalize().multiplyScalar(2200);

  // Non-shadow-casting sky-bounce fill light added AFTER main `light` so `directionalLights[0]` stays the sun.
  if (typeof sunVector !== 'undefined' && sunVector && sunVector.copy) {
    sunVector.copy(SUN_DAY_VEC);
  }
  const rimLight = new T.DirectionalLight(0xa2c6e8, 0.38);
  rimLight.castShadow = false;
  rimLight.position.copy(RIM_DAY_POS);
  scene.add(rimLight);

  const PALETTE = {
    day: {
      sky: {
        top: new T.Color(0x689ac4),
        mid: new T.Color(0xa5c8e0),
        horizon: new T.Color(0xc8deeb),
        horizonWhite: new T.Color(0xdce7ee),
        ground: new T.Color(0xc5d5df),
        sunGlow: new T.Color(0xfff3d6),
        sunAmt: 0.26,
        band: 0.26
      },
      overview: {
        top: new T.Color(0x0a1c28),
        mid: new T.Color(0x102938),
        horizon: new T.Color(0x193c4e),
        ground: new T.Color(0x091822),
        sunGlow: new T.Color(0x6ca9c4),
        sunAmt: 0.10,
        band: 0.32
      },
      lightColor: new T.Color(0xfff1da),
      lightColorWhite: new T.Color(0xfff6e8),
      lightInt: D.nj ? 3.22 : 3.04,
      lightIntWhite: 2.18,
      hemiTop: new T.Color(0xc8e3fc),
      hemiTopWhite: new T.Color(0xd4e8fa),
      hemiBot: new T.Color(D.nj?0x999188:0x8e867c),
      hemiBotWhite: new T.Color(0xa1aab5),
      hemiInt: D.nj ? 1.24 : 1.03,
      hemiIntWhite: 1.56,
      rimColor: new T.Color(0xa2c6e8),
      rimColorWhite: new T.Color(0xb2d0ec),
      rimInt: D.nj ? .45 : .38,
      rimIntWhite: 0.34,
      shadeColor: new T.Color(0x1e3048),
      shadeColorWhite: new T.Color(0x2a3c52),
      shadeOp: 0.52,
      shadeOpWhite: 0.30,
      fogColor: new T.Color(0xd6e4ed),
      fogColorWhite: new T.Color(0xdce7ee),
      fogWalkScale: 0.42,
      fogScale: D.nj ? .31 : .36
    },
    dusk: {
      sky: {
        top: new T.Color(0x4a6390),
        mid: new T.Color(0xb4929f),
        horizon: new T.Color(0xf0c29c),
        horizonWhite: new T.Color(0xe0b292),
        ground: new T.Color(0xc7a596),
        sunGlow: new T.Color(0xffb76b),
        sunAmt: 0.58,
        band: 0.22
      },
      overview: {
        top: new T.Color(0x14182a),
        mid: new T.Color(0x222238),
        horizon: new T.Color(0x4d3540),
        ground: new T.Color(0x101320),
        sunGlow: new T.Color(0xe38f5b),
        sunAmt: 0.28,
        band: 0.28
      },
      lightColor: new T.Color(0xffbd84),
      lightColorWhite: new T.Color(0xffb070),
      lightInt: 2.82,
      lightIntWhite: 2.28,
      hemiTop: new T.Color(0xa9b8dc),
      hemiTopWhite: new T.Color(0x7d8fb5),
      hemiBot: new T.Color(0x9a7f78),
      hemiBotWhite: new T.Color(0x6e595e),
      hemiInt: 1.42,
      hemiIntWhite: 1.36,
      rimColor: new T.Color(0x6480ba),
      rimColorWhite: new T.Color(0x7692c8),
      rimInt: 0.58,
      rimIntWhite: 0.52,
      shadeColor: new T.Color(0x221b34),
      shadeColorWhite: new T.Color(0x2c243d),
      shadeOp: 0.34,
      shadeOpWhite: 0.33,
      fogColor: new T.Color(0xe9c2a2),
      fogColorWhite: new T.Color(0xe0b292),
      fogWalkScale: 0.48,
      fogScale: 0.42
    }
  };

  const skyUniforms = {
    uTop: { value: PALETTE.day.sky.top.clone() },
    uMid: { value: PALETTE.day.sky.mid.clone() },
    uHorizon: { value: PALETTE.day.sky.horizon.clone() },
    uGround: { value: PALETTE.day.sky.ground.clone() },
    uSunDir: { value: SUN_DAY_DIR.clone() },
    uSunGlow: { value: PALETTE.day.sky.sunGlow.clone() },
    uSunAmt: { value: PALETTE.day.sky.sunAmt },
    uBand: { value: PALETTE.day.sky.band }
  };

  const skyMat = new T.ShaderMaterial({
    uniforms: skyUniforms,
    side: T.BackSide,
    depthWrite: false,
    depthTest: false,
    fog: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTop;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      uniform vec3 uGround;
      uniform vec3 uSunDir;
      uniform vec3 uSunGlow;
      uniform float uSunAmt;
      uniform float uBand;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float y = d.y;
        float t1 = smoothstep(-0.02, uBand, y);
        float t2 = smoothstep(uBand * 0.55, 0.82, y);
        vec3 col = mix(uHorizon, uMid, t1);
        col = mix(col, uTop, t2);
        float below = 1.-smoothstep(-0.26,0.03,y);
        vec2 skyUV = d.xz / max(y+.22,.15);
        float clouds=0.;
        for(int octave=0;octave<4;octave++){
          vec2 i=floor(skyUV),f=fract(skyUV);
          f=f*f*(3.-2.*f);
          vec4 h=fract(sin(dot(i,vec2(17.,83.))+vec4(0.,17.,83.,100.))*1597.);
          clouds+=mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y)*exp2(-float(octave)-1.);
          skyUV=mat2(1.84,-.88,.88,1.84)*skyUV+3.7;
        }
        col=mix(col,uHorizon*1.12,smoothstep(.46,.74,clouds)*.59*smoothstep(.02,.22,y));
        col = mix(col, uGround, below);
        float sunDot = max(dot(d, normalize(uSunDir)), 0.0);
        float horizonMask = exp(-abs(y) * 3.2) * (1.0 - below * 0.75);
        float s3 = sunDot * sunDot * sunDot;
        float wideGlow = s3 * 0.55 + pow(max(sunDot, 1e-4), 14.0) * 0.45;
        float disc = smoothstep(0.9965, 0.9996, sunDot) * 0.42;
        col += uSunGlow * (wideGlow * (0.45 + 0.55 * horizonMask) + disc * (1.0 - below)) * uSunAmt;
        gl_FragColor = vec4(max(col, 0.0), 1.0);
        #include <colorspace_fragment>
        float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
        gl_FragColor.rgb = clamp(gl_FragColor.rgb + grain / 255.0, 0.0, 1.0);
      }
    `
  });

  const skyDome = new T.Mesh(new T.SphereGeometry(1, 32, 20), skyMat);
  skyDome.name = 'experience-sky';
  skyDome.renderOrder = -1000;
  skyDome.frustumCulled = false;
  skyDome.castShadow = false;
  skyDome.receiveShadow = false;
  scene.add(skyDome);

  // Cache unlit cartographic map materials so Dusk can softly harmonize ground tones and Day restores exact originals.
  const atlasByMat = new Map();
  if (typeof atlas !== 'undefined' && Array.isArray(atlas)) {
    for (const entry of atlas) {
      if (entry && entry[0]) atlasByMat.set(entry[0], entry);
    }
  }
  const mapFlatMats = [];
  const seenMapMats = new Set();
  for (const group of [map, reliefGroup]) {
    group.traverse(obj => {
      if (obj.isMesh && obj.material && obj.material.isMeshBasicMaterial && obj.material.color && !seenMapMats.has(obj.material)) {
        seenMapMats.add(obj.material);
        const ae = atlasByMat.get(obj.material);
        mapFlatMats.push({
          mat: obj.material,
          base: ae ? ae[1] : obj.material.color.getHex(),
          alt: ae ? ae[2] : null
        });
      }
    });
  }
  const duskGroundTint = new T.Color(0x9a6f5e);
  const duskWaterTint = new T.Color(0xb48470);
  const duskRegionalTint = new T.Color(0x4a3444);
  const tmpColor = new T.Color();
  const bgColor = new T.Color(0xc6d9e5);

  function syncMapColors(isDusk, isRegional) {
    const key = (isDusk ? 'd' : 'n') + ':' + (isRegional ? '1' : '0');
    if (key === appliedMapKey) return;
    appliedMapKey = key;
    for (let i = 0; i < mapFlatMats.length; i++) {
      const item = mapFlatMats[i];
      const refHex = isRegional && item.alt != null ? item.alt : item.base;
      tmpColor.setHex(refHex);
      if (isDusk) {
        if (isRegional) {
          tmpColor.lerp(duskRegionalTint, 0.14);
        } else {
          const isWater = item.base === 0x579fad;
          tmpColor.lerp(isWater ? duskWaterTint : duskGroundTint, isWater ? 0.30 : 0.22);
          tmpColor.multiplyScalar(isWater ? 0.90 : 0.86);
        }
      }
      item.mat.color.copy(tmpColor);
    }
  }

  function _applyExperience(distance, regional) {
    drewInTick = true;
    const d = Number.isFinite(distance) && distance > 0 ? distance : 1000;
    const isRegional = Boolean(regional);
    const isOverview = Boolean(isRegional || (typeof overview !== 'undefined' && overview && overview.visible) || !scene.fog);
    const isDusk = mood === 'dusk';
    const whiteOn = isWhiteMode();
    const cfg = isDusk ? PALETTE.dusk : PALETTE.day;
    const skyCfg = isOverview ? cfg.overview : cfg.sky;

    // 1. Update Sky Dome geometry placement & uniforms (always safely inside cam.near..cam.far)
    skyDome.position.copy(cam.position);
    const skyR = active === 3 ? 3500 : Math.max(8000, d * 2.2);
    skyDome.scale.setScalar(skyR);
    skyUniforms.uTop.value.copy(skyCfg.top);
    skyUniforms.uMid.value.copy(skyCfg.mid);
    skyUniforms.uHorizon.value.copy(!isOverview && whiteOn && skyCfg.horizonWhite ? skyCfg.horizonWhite : skyCfg.horizon);
    skyUniforms.uGround.value.copy(skyCfg.ground);
    skyUniforms.uSunDir.value.copy(isDusk ? SUN_DUSK_DIR : SUN_DAY_DIR);
    skyUniforms.uSunGlow.value.copy(skyCfg.sunGlow);
    skyUniforms.uSunAmt.value = skyCfg.sunAmt;
    skyUniforms.uBand.value = skyCfg.band;

    bgColor.copy(skyCfg.mid);
    scene.background = bgColor;

    // 2. Harmonize Fog with horizon color & subtle atmospheric perspective
    if (!isOverview && scene.fog) {
      scene.fog.color.copy(whiteOn ? cfg.fogColorWhite : cfg.fogColor);
      if ('density' in scene.fog) {
        scene.fog.density =
          (active === 3 ? cfg.fogWalkScale : cfg.fogScale) /
          Math.max(active === 3 ? 1550 : 2850, d * (isDusk ? 1.65 : 1.74));
      }
    }

    // 3. Directional Sun, Hemisphere Sky & Rim Fill Lights
    if (typeof light !== 'undefined' && light) {
      light.color.copy(whiteOn ? cfg.lightColorWhite : cfg.lightColor);
      light.intensity = whiteOn ? cfg.lightIntWhite : cfg.lightInt;
      if (appliedSunMood !== mood) {
        appliedSunMood = mood;
        const targetVec = isDusk ? SUN_DUSK_VEC : SUN_DAY_VEC;
        if (typeof sunVector !== 'undefined' && sunVector && sunVector.copy) {
          sunVector.copy(targetVec);
        }
        if (light.target) {
          light.position.copy(light.target.position).add(targetVec);
          light.target.updateMatrixWorld();
        } else {
          light.position.copy(targetVec);
        }
        light.updateMatrixWorld();
        if (light.shadow) light.shadow.needsUpdate = true;
      }
    }
    if (typeof sky !== 'undefined' && sky) {
      sky.color.copy(whiteOn ? cfg.hemiTopWhite : cfg.hemiTop);
      sky.groundColor.copy(whiteOn ? cfg.hemiBotWhite : cfg.hemiBot);
      sky.intensity = whiteOn ? cfg.hemiIntWhite : cfg.hemiInt;
    }
    rimLight.color.copy(whiteOn ? cfg.rimColorWhite : cfg.rimColor);
    rimLight.intensity = whiteOn ? cfg.rimIntWhite : cfg.rimInt;
    rimLight.position.copy(isDusk ? RIM_DUSK_POS : RIM_DAY_POS);

    // 4. Shadow Tint & Opacity
    if (typeof groundShade !== 'undefined' && groundShade && groundShade.material) {
      groundShade.material.color.copy(whiteOn ? cfg.shadeColorWhite : cfg.shadeColor);
      groundShade.material.opacity = whiteOn ? cfg.shadeOpWhite : cfg.shadeOp;
    }

    // 5. Gently harmonize unlit map colors in Dusk (restoring exact original colors in Day)
    sunsetGlass.value=isDusk ? 1 : 0;
    syncMapColors(isDusk, isRegional);
    scene.userData.setWaterDusk?.(isDusk);

    // 6. Auto-stop camera motion if Walk mode became active externally
    if (active === 3 && (orbitActive || tweenState)) {
      stopMotion(false);
    }
  }

  // ---------------- 3. Scene Data Analysis & Nanjing WGS84 Presets ----------------
  const isNanjingFullCity = !local && span >= 12000 && Number(D.id)===1799962;
  const urbanRadius = local ? span * 0.9 : Math.min(span * 0.46, 16500);
  const cellSize = local ? clamp(span / 6, 85, 240) : clamp(span / 26, 380, 920);
  const gridCells = new Map();
  const cellKey = (gx, gz) => gx + ',' + gz;

  let tallestIdx = -1;
  let tallestH = -1;
  let tallestNamedIdx = -1;
  let tallestNamedH = -1;
  const topBuildings = []; // top 8 tallest buildings for skyline axis estimation

  // Potential Nanjing landmark anchors discovered directly from scene buildings
  let njZifengIdx = -1;
  let njZifengH = -1;
  let njOlympicIdx = -1;
  let njOlympicScore = -1;
  let njZhonghuaIdx = -1;
  let njBaoenIdx = -1;

  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    if (!b || !Number.isFinite(b[0]) || !Number.isFinite(b[1])) continue;
    const x = b[0], z = b[1], h = Math.max(3, Number(b[2]) || 6);
    const name = typeof b[6] === 'string' ? b[6] : '';
    const mark = b[8] || '';
    const use = b[9] || '';

    if (h > tallestH) {
      tallestH = h;
      tallestIdx = i;
    }
    if (name && h > tallestNamedH) {
      tallestNamedH = h;
      tallestNamedIdx = i;
    }

    // Track top 8 tallest inside urban focus radius
    const distC = Math.hypot(x - centerX, z - centerZ);
    if (distC <= urbanRadius * 1.15) {
      if (topBuildings.length < 8) {
        topBuildings.push({ i, x, z, h });
      } else {
        let minSlot = 0;
        for (let k = 1; k < topBuildings.length; k++) {
          if (topBuildings[k].h < topBuildings[minSlot].h) minSlot = k;
        }
        if (h > topBuildings[minSlot].h) topBuildings[minSlot] = { i, x, z, h };
      }
    }

    // Detect known Nanjing landmarks strictly in Nanjing full-city mode
    if (isNanjingFullCity) {
      if (mark === 'spire' || /紫峰|zifeng/i.test(name)) {
        if (h > njZifengH) {
          njZifengH = h;
          njZifengIdx = i;
        }
      }
      if (mark === 'arches' || /奥林匹克.*体育场|南京奥体|nanjing\s*olympic/i.test(name)) {
        const sc = (mark === 'arches' ? 1000 : 0) + h;
        if (sc > njOlympicScore) {
          njOlympicScore = sc;
          njOlympicIdx = i;
        }
      }
      if (njZhonghuaIdx < 0 && mark === 'gate' && /中华门|zhonghua/i.test(name)) njZhonghuaIdx = i;
      if (njBaoenIdx < 0 && mark === 'pagoda9' && /报恩|bao.?en/i.test(name)) njBaoenIdx = i;
    }

    const gx = Math.floor(x / cellSize);
    const gz = Math.floor(z / cellSize);
    const key = cellKey(gx, gz);
    let cell = gridCells.get(key);
    if (!cell) {
      cell = {
        gx, gz, count: 0, sumH: 0, sumH2: 0, maxH: 0, wx: 0, wz: 0,
        bizScore: 0, bizCount: 0, bizX: 0, bizZ: 0, bizSumH: 0, bizMaxH: 0
      };
      gridCells.set(key, cell);
    }
    cell.count++;
    cell.sumH += h;
    cell.sumH2 += h * h;
    if (h > cell.maxH) cell.maxH = h;
    cell.wx += x * h;
    cell.wz += z * h;

    const isBiz = use === 'office' || (use === 'commercial' && h >= 20) || (!use && h >= 42);
    if (isBiz) {
      const w = h * h * (use === 'office' ? 1.45 : 1.0);
      cell.bizScore += w;
      cell.bizCount++;
      cell.bizX += x * h;
      cell.bizZ += z * h;
      cell.bizSumH += h;
      if (h > cell.bizMaxH) cell.bizMaxH = h;
    }
  }

  function buildingDensityNear(x, z) {
    const gx = Math.floor(x / cellSize);
    const gz = Math.floor(z / cellSize);
    let total = 0;
    for (let ox = -1; ox <= 1; ox++) {
      for (let oz = -1; oz <= 1; oz++) {
        const c = gridCells.get(cellKey(gx + ox, gz + oz));
        if (c) total += c.sumH;
      }
    }
    return total;
  }

  function nearestUrbanCenter(x, z) {
    let best = null;
    let bestScore = -1;
    for (const c of gridCells.values()) {
      if (c.sumH <= 0) continue;
      const cx = c.wx / c.sumH, cz = c.wz / c.sumH;
      const dist = Math.hypot(cx - x, cz - z);
      const sc = c.sumH / (400 + dist);
      if (sc > bestScore) {
        bestScore = sc;
        best = { x: cx, z: cz, maxH: c.maxH };
      }
    }
    return best || { x: centerX, z: centerZ, maxH: Math.max(25, tallestH * 0.5) };
  }

  function ringStats(ring) {
    if (!Array.isArray(ring) || ring.length < 3) return null;
    let area2 = 0, minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, sx = 0, sz = 0;
    const n = ring.length;
    for (let i = 0; i < n; i++) {
      const p = ring[i], q = ring[(i + 1) % n];
      const x = p[0], z = p[1];
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;
      sx += x;
      sz += z;
      area2 += x * q[1] - q[0] * z;
    }
    const area = Math.abs(area2) * 0.5;
    if (!Number.isFinite(area) || area < 150) return null;
    return { area, cx: sx / n, cz: sz / n, w: maxX - minX, h: maxZ - minZ, ring };
  }

  function closestRingPoint(ring, tx, tz) {
    let bestX = tx, bestZ = tz, bestD = Infinity;
    const step = Math.max(1, Math.floor(ring.length / 96));
    for (let i = 0; i < ring.length; i += step) {
      const d = Math.hypot(ring[i][0] - tx, ring[i][1] - tz);
      if (d < bestD) {
        bestD = d;
        bestX = ring[i][0];
        bestZ = ring[i][1];
      }
    }
    return { x: bestX, z: bestZ, d: bestD };
  }

  // Clamp any preset camera pose so it never clips terrain or fights OrbitControls constraints
  function clampCameraPose(tx, ty, tz, cx, cy, cz) {
    const target = new T.Vector3(tx, ty, tz);
    const camPos = new T.Vector3(cx, cy, cz);
    const tyGround = groundY(target.x, target.z);
    if (!Number.isFinite(target.y) || target.y < tyGround) target.y = tyGround + 8;

    let dx = camPos.x - target.x;
    let dz = camPos.z - target.z;
    let horiz = Math.hypot(dx, dz);
    if (!Number.isFinite(horiz) || horiz < 10) {
      dx = 160;
      dz = 200;
      horiz = Math.hypot(dx, dz);
      camPos.x = target.x + dx;
      camPos.z = target.z + dz;
    }

    const minD = Math.max(ctrl.minDistance || 45, 65);
    const maxD = Math.max((ctrl.maxDistance || 4000) * 0.88, minD + 120);
    const camGround = groundY(camPos.x, camPos.z);
    const minDyAngle = horiz * 0.165; // ~9.4° elevation, safely inside ctrl.maxPolarAngle (1.48)
    let dy = Number.isFinite(camPos.y - target.y) ? Math.max(camPos.y - target.y, minDyAngle) : horiz * 0.35;
    if (target.y + dy < camGround + 26) dy = camGround + 26 - target.y;

    const dist = Math.hypot(horiz, dy);
    if (dist < minD || dist > maxD) {
      const s = (dist < minD ? minD : maxD) / dist;
      camPos.x = target.x + dx * s;
      camPos.z = target.z + dz * s;
      dy *= s;
    }
    camPos.y = Math.max(target.y + dy, groundY(camPos.x, camPos.z) + 26);
    return { target, camPos };
  }

  // ---- Adaptive Skyline & CBD Clusters ----
  const lowRise = tallestH < 36;
  function computeAdaptiveSkyline() {
    let best = null, bestScore = -1;
    for (const c of gridCells.values()) {
      const cx = c.wx / c.sumH, cz = c.wz / c.sumH;
      const distC = Math.hypot(cx - centerX, cz - centerZ);
      const focusBoost = distC <= urbanRadius ? 1.35 : 0.45;
      const sc = lowRise ? c.count * focusBoost : c.sumH2 * (1 + Math.log1p(c.count) * 0.25) * focusBoost;
      if (sc > bestScore) {
        bestScore = sc;
        best = c;
      }
    }
    const tx = best ? best.wx / best.sumH : centerX;
    const tz = best ? best.wz / best.sumH : centerZ;
    const peakH = best ? best.maxH : Math.max(24, tallestH);

    // Estimate skyline spread orientation from top buildings so camera views towers broadside
    let ux = 0.62, uz = 0.78;
    if (topBuildings.length >= 2) {
      let mx = 0, mz = 0;
      for (const tb of topBuildings) { mx += tb.x; mz += tb.z; }
      mx /= topBuildings.length;
      mz /= topBuildings.length;
      let sxx = 0, szz = 0, sxz = 0;
      for (const tb of topBuildings) {
        const dx = tb.x - mx, dz = tb.z - mz;
        sxx += dx * dx;
        szz += dz * dz;
        sxz += dx * dz;
      }
      if (sxx + szz > 400) {
        const angle = 0.5 * Math.atan2(2 * sxz, sxx - szz) + Math.PI * 0.42;
        ux = Math.cos(angle);
        uz = Math.sin(angle);
        // Prefer southern/sun-facing half when near horizontal for crisp front-side illumination
        if (uz < -0.25) { ux = -ux; uz = -uz; }
      }
    }
    const mob = innerWidth < 640 ? 1.24 : 1;
    const dist = (local ? clamp(span * 0.62, 240, 1350) : clamp(Math.max(peakH * 5.0, 900), 750, 2500)) * mob;
    const ty = groundY(tx, tz) + clamp(peakH * 0.34, 16, 155);
    const cy = ty + dist * 0.27 + peakH * 0.18;
    const pose = clampCameraPose(tx, ty, tz, tx + ux * dist, cy, tz + uz * dist);
    return {
      ...pose,
      clusterX: tx,
      clusterZ: tz,
      cap: lowRise ? tr('机位 · 街区', 'View · District') : tr('机位 · 天际线', 'View · Skyline'),
      title: lowRise ? tr('街区全景', 'District view') : tr('城市天际线', 'City skyline'),
      desc: lowRise ? tr('从低处看成片的屋顶和街巷。', 'A low view across the rooftops and lanes.')
        : tr('低角度眺望主要高层建筑群轮廓，展现城市立体天际线。', 'Low-angle vista framing the tallest cluster and skyline silhouette.')
    };
  }

  function computeAdaptiveCBD(skylineInfo) {
    const ranked = [];
    for (const c of gridCells.values()) {
      if (c.bizScore <= 0 && c.count <= 0) continue;
      const isBiz = c.bizScore > 0 && !lowRise;
      const cx = isBiz ? c.bizX / c.bizSumH : c.wx / c.sumH;
      const cz = isBiz ? c.bizZ / c.bizSumH : c.wz / c.sumH;
      const distC = Math.hypot(cx - centerX, cz - centerZ);
      const focusBoost = distC <= urbanRadius ? 1.3 : 0.45;
      const score = (lowRise ? c.count : isBiz ? c.bizScore * (1 + Math.log1p(c.bizCount) * 0.35) : c.sumH * c.count * 0.12) * focusBoost;
      ranked.push({ cx, cz, maxH: isBiz ? c.bizMaxH : c.maxH, score, isBiz });
    }
    ranked.sort((a, b) => b.score - a.score);

    let pick = ranked[0] || { cx: centerX, cz: centerZ, maxH: Math.max(24, tallestH), isBiz: false };
    // Prefer a distinct secondary business cluster if top CBD overlaps Skyline and secondary is strong
    const sepThreshold = local ? Math.max(120, span * 0.22) : 650;
    if (
      skylineInfo &&
      ranked.length > 1 &&
      Math.hypot(pick.cx - skylineInfo.clusterX, pick.cz - skylineInfo.clusterZ) < sepThreshold
    ) {
      for (let i = 1; i < Math.min(ranked.length, 6); i++) {
        if (
          ranked[i].score >= pick.score * (lowRise ? 0.75 : 0.36) &&
          Math.hypot(ranked[i].cx - skylineInfo.clusterX, ranked[i].cz - skylineInfo.clusterZ) >= sepThreshold
        ) {
          pick = ranked[i];
          break;
        }
      }
    }

    const sameSpot = skylineInfo && Math.hypot(pick.cx - skylineInfo.clusterX, pick.cz - skylineInfo.clusterZ) < sepThreshold;
    const mob = innerWidth < 640 ? 1.24 : 1;
    const dist = (local ? clamp(span * 0.42, 190, 950) : clamp(Math.max(pick.maxH * 3.8, 620), 540, 1750)) * mob;
    const ang = sameSpot ? -0.82 : 0.72;
    const ty = groundY(pick.cx, pick.cz) + clamp(pick.maxH * 0.32, 16, 130);
    const cy = ty + dist * (sameSpot ? 0.42 : 0.34);
    const pose = clampCameraPose(pick.cx, ty, pick.cz, pick.cx + Math.cos(ang) * dist, cy, pick.cz + Math.sin(ang) * dist);
    return {
      ...pose,
      isBiz: pick.isBiz && !lowRise,
      cap: pick.isBiz && !lowRise ? tr('机位 · 商务区', 'View · Business') : tr('机位 · 密集街区', 'View · Dense blocks'),
      title: lowRise ? tr('密集街区', 'Dense blocks') : pick.isBiz ? tr('核心商务区', 'Business district') : tr('核心楼群', 'Central core'),
      desc: pick.isBiz && !lowRise
        ? tr('聚焦写字楼与高密商业塔楼片区，近距离观察建筑体量与街廓。', 'Focused on the densest office and commercial high-rise cluster.')
        : tr('自动定位建筑最密集片区，展现街区空间与尺度。', 'Automatically centered on the densest building cluster in this extract.')
    };
  }

  // ---- Adaptive Waterfront / Riverfront ----
  const waterSamples = [];
  for (let i = 0; i < areas.length; i++) {
    const a = areas[i];
    if (!a || a[0] !== 'w' || !a[2] || !a[2][0]) continue;
    const st = ringStats(a[2][0]);
    if (!st) continue;
    const distC = Math.hypot(st.cx - centerX, st.cz - centerZ);
    if (!local && distC > urbanRadius * 1.45) continue;
    const nearUrb = buildingDensityNear(st.cx, st.cz);
    waterSamples.push({ type: 'poly', ...st, distC, nearUrb });
  }

  function computeAdaptiveWaterfront() {
    let bestPoly = null, bestPolyScore = -1;
    for (let i = 0; i < waterSamples.length; i++) {
      const w = waterSamples[i];
      const sc = Math.sqrt(w.area) * (1 + Math.log1p(w.nearUrb) * 0.45) / (1 + w.distC / Math.max(2500, urbanRadius));
      if (sc > bestPolyScore) {
        bestPolyScore = sc;
        bestPoly = w;
      }
    }

    // Also scan waterway lines (k === 7)
    let bestRiver = null, bestRiverScore = -1;
    for (let i = 0; i < roads.length; i++) {
      const rd = roads[i];
      if (!rd || rd[0] !== 7 || !Array.isArray(rd[2]) || rd[2].length < 2) continue;
      const pts = rd[2], w = Math.max(4, Number(rd[1]) || 8);
      const mid = pts[Math.floor(pts.length * 0.5)];
      const prev = pts[Math.max(0, Math.floor(pts.length * 0.5) - 1)];
      const next = pts[Math.min(pts.length - 1, Math.floor(pts.length * 0.5) + 1)];
      const distC = Math.hypot(mid[0] - centerX, mid[1] - centerZ);
      if (!local && distC > urbanRadius * 1.35) continue;
      if (local) {
        // A short stub at the edge of the extract is not a waterfront.
        const metres = pts.reduce((t, q, k) => k ? t + Math.hypot(q[0] - pts[k - 1][0], q[1] - pts[k - 1][1]) : 0, 0);
        if (metres < 180 || Math.max(Math.abs(mid[0] - centerX), Math.abs(mid[1] - centerZ)) > span * 0.42) continue;
      }
      const nearUrb = buildingDensityNear(mid[0], mid[1]);
      const sc = w * Math.min(pts.length, 40) * (1 + Math.log1p(nearUrb) * 0.5) / (1 + distC / Math.max(2500, urbanRadius));
      if (sc > bestRiverScore) {
        bestRiverScore = sc;
        bestRiver = { x: mid[0], z: mid[1], dx: next[0] - prev[0], dz: next[1] - prev[1], width: w };
      }
    }

    const mob = innerWidth < 640 ? 1.24 : 1;
    if (bestPoly && bestPolyScore >= bestRiverScore * 0.65) {
      const urb = nearestUrbanCenter(bestPoly.cx, bestPoly.cz);
      const shore = closestRingPoint(bestPoly.ring, urb.x, urb.z);
      // Look from the water side obliquely across the shore into the city
      let vx = shore.x - bestPoly.cx;
      let vz = shore.z - bestPoly.cz;
      let vl = Math.hypot(vx, vz);
      if (vl < 10) {
        vx = urb.x - bestPoly.cx;
        vz = urb.z - bestPoly.cz;
        vl = Math.hypot(vx, vz) || 1;
      }
      vx /= vl;
      vz /= vl;
      const px = -vz, pz = vx;
      const dist = (local ? clamp(span * 0.54, 210, 1100) : clamp(Math.max(Math.sqrt(bestPoly.area) * 0.55, 850), 700, 2300)) * mob;
      const tx = shore.x + vx * Math.min(dist * 0.14, 180);
      const tz = shore.z + vz * Math.min(dist * 0.14, 180);
      const cx = shore.x - vx * dist * 0.80 + px * dist * 0.48;
      const cz = shore.z - vz * dist * 0.80 + pz * dist * 0.48;
      const ty = groundY(tx, tz) + clamp(urb.maxH * 0.25, 14, 75);
      const pose = clampCameraPose(tx, ty, tz, cx, ty + dist * 0.26, cz);
      return {
        ...pose,
        cap: tr('机位 · 滨水风光', 'View · Waterfront'),
        title: tr('滨水风光', 'Waterfront vista'),
        desc: tr('由水岸向城际线展开，兼顾水系带与沿江沿湖建筑轮廓。', 'Looking from the water edge across the shoreline and adjacent skyline.')
      };
    }

    if (bestRiver) {
      const urb = nearestUrbanCenter(bestRiver.x, bestRiver.z);
      let dx = bestRiver.dx, dz = bestRiver.dz;
      let dl = Math.hypot(dx, dz) || 1;
      dx /= dl;
      dz /= dl;
      // Pick side away from city so view frames river + urban bank
      let nx = -dz, nz = dx;
      if ((urb.x - bestRiver.x) * nx + (urb.z - bestRiver.z) * nz > 0) {
        nx = -nx;
        nz = -nz;
      }
      const dist = (local ? clamp(span * 0.52, 200, 1000) : clamp(bestRiver.width * 18, 650, 1900)) * mob;
      const cx = bestRiver.x - dx * dist * 0.72 + nx * dist * 0.55;
      const cz = bestRiver.z - dz * dist * 0.72 + nz * dist * 0.55;
      const ty = groundY(bestRiver.x, bestRiver.z) + clamp(urb.maxH * 0.22, 12, 65);
      const pose = clampCameraPose(bestRiver.x, ty, bestRiver.z, cx, ty + dist * 0.28, cz);
      return {
        ...pose,
        cap: tr('机位 · 滨水风光', 'View · Waterfront'),
        title: tr('沿河水岸', 'Riverfront vista'),
        desc: tr('沿主要河道展开透视，展示水岸与城市交界带。', 'Oblique perspective along the main river channel and urban banks.')
      };
    }

    if (local) return null; // No mapped waterfront here, so the menu omits this view.
    // Graceful fallback when data contains no waterways: frame major urban corridor / road axis
    let axX = centerX, axZ = centerZ, axDx = 0.8, axDz = 0.6;
    for (let i = 0; i < roads.length; i++) {
      const rd = roads[i];
      if (!rd || rd[0] >= 3 || !Array.isArray(rd[2]) || rd[2].length < 2) continue;
      const m = rd[2][Math.floor(rd[2].length * 0.5)];
      const n = rd[2][Math.min(rd[2].length - 1, Math.floor(rd[2].length * 0.5) + 1)];
      if (Math.hypot(m[0] - centerX, m[1] - centerZ) <= urbanRadius) {
        axX = m[0];
        axZ = m[1];
        const l = Math.hypot(n[0] - m[0], n[1] - m[1]) || 1;
        axDx = (n[0] - m[0]) / l;
        axDz = (n[1] - m[1]) / l;
        break;
      }
    }
    const dist = (local ? clamp(span * 0.55, 220, 950) : 1050) * mob;
    const ty = groundY(axX, axZ) + 22;
    const pose = clampCameraPose(axX, ty, axZ, axX - axDx * dist * 0.8 + axDz * dist * 0.35, ty + dist * 0.32, axZ - axDz * dist * 0.8 - axDx * dist * 0.35);
    return {
      ...pose,
      cap: tr('机位 · 滨水 / 轴线', 'View · Corridor'),
      title: tr('城市主轴', 'Main corridor'),
      desc: tr('当前数据未含水系，自动切换至主要干道轴线视角。', 'No waterways detected in this extract; framing the primary urban corridor.')
    };
  }

  // ---- Adaptive Landscape (Hills / Mountains / Parks & Water) ----
  function computeAdaptiveLandscape() {
    // 1. Sample terrain relief via groundAt (15x15 lightweight grid)
    const sampleR = local ? span * 0.46 : Math.min(span * 0.45, 20000);
    const minX = Math.max(left, centerX - sampleR);
    const maxX = Math.min(right, centerX + sampleR);
    const minZ = Math.max(top, centerZ - sampleR);
    const maxZ = Math.min(bottom, centerZ + sampleR);
    let minElev = Infinity, maxElev = -Infinity, peakX = centerX, peakZ = centerZ;
    if (typeof groundAt === 'function') {
      const N = 15;
      for (let ix = 0; ix < N; ix++) {
        const x = minX + (maxX - minX) * (ix / (N - 1));
        for (let iz = 0; iz < N; iz++) {
          const z = minZ + (maxZ - minZ) * (iz / (N - 1));
          const y = groundY(x, z);
          if (y < minElev) minElev = y;
          if (y > maxElev) {
            maxElev = y;
            peakX = x;
            peakZ = z;
          }
        }
      }
    }
    const relief = Number.isFinite(maxElev - minElev) ? maxElev - minElev : 0;

    // 2. Scan green areas (parks, woods, hills)
    let bestGreen = null, bestGreenScore = -1;
    for (let i = 0; i < areas.length; i++) {
      const a = areas[i];
      if (!a || a[0] !== 'g' || !a[2] || !a[2][0]) continue;
      const st = ringStats(a[2][0]);
      if (!st) continue;
      const distC = Math.hypot(st.cx - centerX, st.cz - centerZ);
      if (!local && distC > urbanRadius * 1.35) continue;
      const elev = groundY(st.cx, st.cz);
      const elevBonus = relief >= 18 ? 1 + clamp((elev - minElev) / Math.max(relief, 1), 0, 1) * 1.1 : 1;
      let waterBonus = 1;
      for (let j = 0; j < waterSamples.length; j++) {
        if (Math.hypot(waterSamples[j].cx - st.cx, waterSamples[j].cz - st.cz) < (local ? span * 0.6 : 4500)) {
          waterBonus = 1.65;
          break;
        }
      }
      const sc = Math.sqrt(st.area) * elevBonus * waterBonus / (1 + distC / Math.max(3000, urbanRadius));
      if (sc > bestGreenScore) {
        bestGreenScore = sc;
        bestGreen = st;
      }
    }

    const mob = innerWidth < 640 ? 1.24 : 1;
    if (relief >= 24) {
      // Real terrain hills/mountains present: frame mountain + nearby water or city foothills!
      let anchorX = centerX, anchorZ = centerZ;
      let nearWater = null, bestWD = Infinity;
      for (let j = 0; j < waterSamples.length; j++) {
        const wd = Math.hypot(waterSamples[j].cx - peakX, waterSamples[j].cz - peakZ);
        if (wd < (local ? span * 0.75 : 8500) && wd < bestWD) {
          bestWD = wd;
          nearWater = waterSamples[j];
        }
      }
      if (nearWater) {
        anchorX = nearWater.cx;
        anchorZ = nearWater.cz;
      }
      let vx = anchorX - peakX, vz = anchorZ - peakZ;
      let vl = Math.hypot(vx, vz);
      if (vl < 80) { vx = 0.65; vz = 0.76; vl = 1; } else { vx /= vl; vz /= vl; }
      const tx = peakX * 0.62 + anchorX * 0.38;
      const tz = peakZ * 0.62 + anchorZ * 0.38;
      const dist = (local ? clamp(span * 0.68, 280, 1450) : clamp(Math.max(relief * 7.5, 1600), 1200, 3800)) * mob;
      const ty = Math.max(groundY(tx, tz), minElev + relief * 0.38);
      const cx = tx + vx * dist;
      const cz = tz + vz * dist;
      const cy = Math.max(groundY(cx, cz) + 80, ty + dist * 0.25 + relief * 0.22);
      const pose = clampCameraPose(tx, ty, tz, cx, cy, cz);
      return {
        ...pose,
        cap: tr('机位 · 山水格局', 'View · Landscape'),
        title: nearWater ? tr('湖光山色', 'Hills & water') : tr('山城轮廓', 'Hills & skyline'),
        desc: nearWater
          ? tr('结合地形高差与周边水域，眺望山体、水面与城区层次。', 'Framing terrain relief together with nearby water and urban foothills.')
          : tr('依据地形高程自动取景，展现山体起伏与城景衔接。', 'Adapted to terrain elevation to highlight hills and the surrounding city.')
      };
    }

    if (bestGreen) {
      let nearW = null, bestWD = Infinity;
      for (let j = 0; j < waterSamples.length; j++) {
        const wd = Math.hypot(waterSamples[j].cx - bestGreen.cx, waterSamples[j].cz - bestGreen.cz);
        if (wd < (local ? span * 0.65 : 5500) && wd < bestWD) {
          bestWD = wd;
          nearW = waterSamples[j];
        }
      }
      const tx = nearW ? bestGreen.cx * 0.55 + nearW.cx * 0.45 : bestGreen.cx;
      const tz = nearW ? bestGreen.cz * 0.55 + nearW.cz * 0.45 : bestGreen.cz;
      let vx = centerX - tx, vz = centerZ - tz;
      let vl = Math.hypot(vx, vz);
      if (vl < 50) { vx = -0.58; vz = 0.81; vl = 1; } else { vx /= vl; vz /= vl; }
      const dist = (local ? clamp(span * 0.58, 230, 1200) : clamp(Math.max(Math.sqrt(bestGreen.area) * 0.8, 950), 800, 2400)) * mob;
      const ty = groundY(tx, tz) + 20;
      const pose = clampCameraPose(tx, ty, tz, tx + vx * dist, ty + dist * 0.34, tz + vz * dist);
      return {
        ...pose,
        cap: tr('机位 · 山水绿地', 'View · Parks & Water'),
        title: nearW ? tr('山水绿廊', 'Parks & water') : tr('城市绿地', 'Urban parks'),
        desc: nearW
          ? tr('串联大型绿地与毗邻水域，呈现开阔的城绿水景。', 'Framing major parkland alongside adjacent water and city edges.')
          : tr('聚焦片区内大型公园绿地与周边天际线关系。', 'Highlighting the main green open space and surrounding urban fabric.')
      };
    }

    // Fallback for purely urban extracts with neither relief nor parks
    const dist = (local ? clamp(span * 0.72, 260, 1300) : clamp(span * 0.26, 1200, 3200)) * mob;
    const ty = groundY(centerX, centerZ) + 26;
    const pose = clampCameraPose(centerX, ty, centerZ, centerX - dist * 0.62, ty + dist * 0.44, centerZ + dist * 0.65);
    return {
      ...pose,
      cap: tr('机位 · 城景远眺', 'View · Panorama'),
      title: tr('城景远眺', 'City panorama'),
      desc: tr('开阔俯瞰城市空间与地平线层次。', 'Broad elevated vista across the urban fabric and horizon.')
    };
  }

  // ---- Nanjing Full-City WGS84 Calibration (STRICTLY only for Nanjing full city, never other cities/districts!) ----
  function buildNanjingProjector() {
    if (!isNanjingFullCity) return null;
    if(!Array.isArray(D.origin))return null;
    const [lon0,lat0]=D.origin;
    return (lat,lon)=>[(lon-lon0)*111320*Math.cos(lat0*Math.PI/180),(lat0-lat)*111195];
  }
  const njProject = buildNanjingProjector();

  function makeNanjingPreset(tLat, tLon, tAlt, cLat, cLon, cAlt, meta, snapIdx = -1) {
    if (!njProject) return null;
    let [tx, tz] = njProject(tLat, tLon);
    const [cx, cz] = njProject(cLat, cLon);
    if (snapIdx >= 0 && buildings[snapIdx]) {
      tx = buildings[snapIdx][0];
      tz = buildings[snapIdx][1];
    }
    if (!inBbox(tx, tz, 800) || !inBbox(cx, cz, 2500)) return null;
    const mob = innerWidth < 640 ? 1.18 : 1;
    const dx = (cx - tx) * mob;
    const dz = (cz - tz) * mob;
    const ty = groundY(tx, tz) + tAlt;
    const cy = Math.max(groundY(tx + dx, tz + dz) + 60, ty + cAlt * mob);
    const pose = clampCameraPose(tx, ty, tz, tx + dx, cy, tz + dz);
    return { ...pose, ...meta };
  }

  // ---- Assemble the 5 Presets ----
  const adaptiveSkyline = computeAdaptiveSkyline();
  const adaptiveCBD = computeAdaptiveCBD(adaptiveSkyline);
  const adaptiveWater = computeAdaptiveWaterfront();
  const adaptiveLandscape = computeAdaptiveLandscape();

  const njSkyline = makeNanjingPreset(
    32.06288, 118.7778, 175,   // 紫峰大厦 Zifeng Tower (WGS84)
    32.0510, 118.7918, 360,   // Looking NW across Drum Tower / Xinjiekou skyline
    {
      cap: tr('南京 · 城市天际线', 'Nanjing · Skyline'),
      title: tr('紫峰大厦天际线', 'Zifeng Tower skyline'),
      desc: tr('基于 WGS84 坐标定位鼓楼—紫峰天际线，展现主城核心高层轮廓。', 'WGS84-preset vista framing Zifeng Tower and the central Nanjing skyline.'),
      labelZh: '天际线 · 紫峰',
      labelEn: 'Skyline · Zifeng',
      landmarkIdx: njZifengIdx
    },
    njZifengIdx
  );

  const njWaterfront =
    makeNanjingPreset(
      32.1156, 118.7386, 28,   // 南京长江大桥 Nanjing Yangtze River Bridge (WGS84)
      32.1039, 118.7502, 420,  // South-east bank, looking across the river
      {
        cap: tr('南京 · 滨江', 'Nanjing · Riverfront'),
        title: tr('南京长江大桥', 'Yangtze River Bridge'),
        desc: tr('从南岸看公铁两用桥跨过长江。走向取自地图，桥体为简化示意。', 'The double-deck bridge from the south bank. Mapped alignment, simplified structure.'),
        labelZh: '滨江 · 长江大桥',
        labelEn: 'Yangtze Bridge'
      }
    ) ||
    makeNanjingPreset(
      32.0860, 118.7320, 45,  // Fallback inside central window: 下关滨江 Xiaguan Yangtze (WGS84)
      32.0940, 118.7180, 360,
      {
        cap: tr('南京 · 滨江水岸', 'Nanjing · Riverfront'),
        title: tr('长江下关滨江', 'Xiaguan Yangtze'),
        desc: tr('基于 WGS84 坐标眺望长江江岸与城北天际线。', 'WGS84-preset vantage along the Xiaguan Yangtze Riverfront.'),
        labelZh: '滨江 · 长江',
        labelEn: 'Yangtze Riverfront'
      }
    );

  const njLandscape = makeNanjingPreset(
    32.0715, 118.8025, 34,    // 玄武湖中心 Xuanwu Lake looking east toward 紫金山 Purple Mountain (WGS84)
    32.0695, 118.7745, 500,   // West shore looking across Xuanwu Lake + Purple Mountain ridge
    {
      cap: tr('南京 · 山水格局', 'Nanjing · Hills & Water'),
      title: tr('玄武湖 · 紫金山', 'Xuanwu Lake & Purple Mtn'),
      desc: tr('基于 WGS84 坐标由玄武湖西岸东望五洲水面与钟山山水格局。', 'WGS84-preset view across Xuanwu Lake toward Purple Mountain.'),
      labelZh: '山水 · 玄武湖',
      labelEn: 'Xuanwu Lake'
    }
  );

  const njCBD = makeNanjingPreset(
    32.0098, 118.7249, 52,    // 南京奥体中心 & 河西商务区 Olympic & Hexi CBD (WGS84)
    31.9988, 118.7368, 420,
    {
      cap: tr('南京 · 商务区', 'Nanjing · CBD'),
      title: tr('奥体 · 河西商务区', 'Olympic · Hexi CBD'),
      desc: tr('基于 WGS84 坐标聚焦南京奥体中心与河西新城商务楼群。', 'WGS84-preset framing Nanjing Olympic Sports Center and Hexi CBD.'),
      labelZh: '商务区 · 奥体',
      labelEn: 'Olympic · Hexi CBD',
      landmarkIdx: njOlympicIdx
    },
    njOlympicIdx
  );

  let templePreset = null;
  if (temple) {
    const [target, off] = templeView();
    templePreset = {
      target, camPos: target.clone().add(off), landmarkIdx: temple.gate,
      cap: tr('机位 · 秦淮河', 'View · Qinhuai River'),
      title: tr('夫子庙 · 大成殿', 'Fuzimiao · Main hall'),
      desc: tr('从河面上方沿中轴线看棂星门、大成门和大成殿。大殿按公开尺寸，牌坊与屋面细部为示意。', 'Up the axis from above the river. The hall follows published dimensions, gateways and roof details are schematic.')
    };
  }

  // Curated Nanjing stops. Bearing is where the camera stands, in degrees clockwise from north.
  const tallest = name => buildings.reduce((m, b, i) => b[6] === name && (m < 0 || b[2] > buildings[m][2]) ? i : m, -1);
  function njStop(where, alt, bearing, dist, rise, title, desc) {
    if (!njProject) return null;
    const names = Array.isArray(where) ? where : [where], found = names.map(tallest).filter(i => i >= 0);
    const bridge = !found.length && (D.context?.bridges || []).find(b => b.name === where);
    if (!bridge && found.length < names.length) return null;
    const x = bridge ? bridge.center[0] : found.reduce((t, i) => t + buildings[i][0], 0) / found.length;
    const z = bridge ? bridge.center[1] : found.reduce((t, i) => t + buildings[i][1], 0) / found.length;
    const d = dist * (innerWidth < 640 ? 1.25 : 1), a = bearing * Math.PI / 180, e = rise * Math.PI / 180, y = groundY(x, z) + alt;
    const pose = clampCameraPose(x, y, z, x + Math.sin(a) * Math.cos(e) * d, y + Math.sin(e) * d, z - Math.cos(a) * Math.cos(e) * d);
    return { ...pose, title, desc, cap: tr('南京 · 机位', 'Nanjing · View'), landmarkIdx: found[0] ?? -1 };
  }
  const njMenu = [
    [tr('现代地标', 'Modern'), [
      ['skyline', tr('紫峰大厦', 'Zifeng'), njSkyline],
      ['xinjiekou', tr('新街口', 'Xinjiekou'), njStop(['德基广场二期', '南京中心'], 120, 150, 900, 17, tr('新街口楼群', 'Xinjiekou core'), tr('德基、南京中心一带的高楼，远处是紫峰大厦。楼位取自地图，立面为示意。', 'Towers around Deji Plaza and Nanjing Center. Mapped positions, schematic facades.'))],
      ['eagle', tr('金鹰世界', 'Golden Eagle'), njStop(['金鹰世界A', '金鹰世界B', '金鹰世界C'], 170, 150, 820, 13, tr('金鹰世界', 'Golden Eagle World'), tr('三座塔楼，最高 368 米，高度取自地图标注。立面为示意。', 'Three towers up to 368 m from map tags. Schematic facades.'))],
      ['cbd', tr('奥体中心', 'Olympic'), njCBD],
      ['theatre', tr('江苏大剧院', 'Theatre'), njStop(['江苏大剧院 歌剧厅', '江苏大剧院 音乐厅', '江苏大剧院 戏剧厅', '江苏大剧院 综艺厅'], 18, 130, 520, 28, tr('江苏大剧院', 'Jiangsu Grand Theatre'), tr('四座演出厅的位置取自地图，穹顶为简化示意。', 'Four halls at mapped positions with simplified domes.'))],
      ['mast', tr('电视塔', 'TV tower'), njStop('南京广播电视塔', 140, 140, 760, 12, tr('南京广播电视塔', 'Nanjing TV Tower'), tr('高 318.5 米，三条塔腿合抱。位置和高度取自地图，塔身比例与塔楼细部为示意。', '318.5 m on three legs. Mapped position and height, schematic proportions.'))]
    ]],
    [tr('老城古迹', 'Old city'), [
      ['temple', tr('夫子庙', 'Fuzimiao'), templePreset],
      ['zhonghua', tr('中华门', 'Zhonghua Gate'), njStop('中华门', 10, 200, 330, 26, tr('中华门', 'Zhonghua Gate'), tr('从护城河一侧看瓮城。轮廓取自地图，城楼与墙体细部为示意。', 'The barbican from the moat side. Mapped outline, schematic gatehouse and walls.'))],
      ['wall', tr('明城墙', 'City wall'), njStop('玄武门', 14, 20, 620, 11, tr('明城墙 · 玄武门', 'Ming city wall · Xuanwu Gate'), tr('沿玄武湖看明城墙。走向取自地图，墙体细部为示意。', 'The Ming wall along Xuanwu Lake. Mapped line, schematic detail.'))]
    ]],
    [tr('山水桥梁', 'Water & bridges'), [
      ['landscape', tr('玄武湖', 'Xuanwu Lake'), njLandscape],
      ['waterfront', tr('长江大桥', 'Yangtze Bridge'), njWaterfront],
      ['eye', tr('南京眼', 'Nanjing Eye'), njStop('南京眼步行桥', 25, 110, 720, 20, tr('南京眼步行桥', 'Nanjing Eye footbridge'), tr('跨夹江的步行桥。走向取自地图，桥塔与拉索为示意。', 'The footbridge over the river channel. Mapped alignment, schematic pylons and cables.'))]
    ]]
  ];

  const allPresets = njProject ? [
    ...njMenu.flatMap(([group, items]) => items.map(([id, label, data]) => ({ id, label, data, group }))),
    { id: 'orbit', isOrbit: true, label: tr('地标环看', 'Landmark orbit') }
  ] : [
    {
      id: 'skyline',
      num: '01',
      label: njSkyline ? tr(njSkyline.labelZh, njSkyline.labelEn) : lowRise ? tr('街区全景', 'District view') : tr('城市天际线', 'Skyline'),
      data: njSkyline || adaptiveSkyline
    },
    {
      id: 'orbit',
      num: '02',
      isOrbit: true,
      label: tr('地标环看', 'Landmark orbit')
    },
    {
      id: 'temple',
      label: tr('夫子庙 · 大成殿', 'Fuzimiao · Main hall'),
      data: templePreset
    },
    {
      id: 'waterfront',
      num: '03',
      label: tr(njWaterfront ? njWaterfront.labelZh : '滨水风光', njWaterfront ? njWaterfront.labelEn : 'Waterfront'),
      data: njWaterfront || adaptiveWater
    },
    {
      id: 'landscape',
      num: '04',
      label: tr(njLandscape ? njLandscape.labelZh : '山水格局', njLandscape ? njLandscape.labelEn : 'Hills & water'),
      data: njLandscape || adaptiveLandscape
    },
    {
      id: 'cbd',
      num: '05',
      label: njCBD ? tr(njCBD.labelZh, njCBD.labelEn) : adaptiveCBD.isBiz ? tr('商务区', 'Business district') : tr('密集街区', 'Dense blocks'),
      data: njCBD || adaptiveCBD
    }
  ];
  const PRESETS = allPresets.filter(p => p.isOrbit || p.data);
  for (const p of PRESETS) if (p.group) walkStops.push({ x: p.data.target.x, z: p.data.target.z, label: p.label, water: p.id === 'landscape' || p.id === 'wall', walkAt: p.id === 'landscape' ? njProject(32.06886, 118.78732) : null });
  PRESETS.forEach((p, i) => { p.num = String(i + 1).padStart(2, '0'); });

  function resolveOrbitLandmark() {
    if (typeof selected === 'number' && selected >= 0 && buildings[selected]) return selected;
    if (activePresetId && PRESETS.find(p => p.id === activePresetId)?.data?.landmarkIdx >= 0) {
      const idx = PRESETS.find(p => p.id === activePresetId).data.landmarkIdx;
      if (buildings[idx]) return idx;
    }
    if (njZifengIdx >= 0) return njZifengIdx;
    // Prefer a landmark from D.marks that has a custom 3D silhouette
    let firstValid = -1;
    for (let i = 0; i < marks.length; i++) {
      const idx = typeof ids !== 'undefined' && ids ? ids.get(marks[i]) : -1;
      if (idx != null && idx >= 0 && buildings[idx]) {
        if (firstValid < 0) firstValid = idx;
        if (buildings[idx][8]) return idx;
      }
    }
    if (firstValid >= 0) return firstValid;
    if (tallestNamedIdx >= 0) return tallestNamedIdx;
    return tallestIdx;
  }

  function landmarkPose(idx) {
    const mob = innerWidth < 640 ? 1.32 : 1;
    if (idx >= 0 && buildings[idx]) {
      const b = buildings[idx];
      const ring = b[4]?.[0];
      let bw = 24, bd = 24;
      if (Array.isArray(ring) && ring.length) {
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        for (let k = 0; k < ring.length; k++) {
          if (ring[k][0] < minX) minX = ring[k][0];
          if (ring[k][0] > maxX) maxX = ring[k][0];
          if (ring[k][1] < minZ) minZ = ring[k][1];
          if (ring[k][1] > maxZ) maxZ = ring[k][1];
        }
        bw = Math.max(8, maxX - minX);
        bd = Math.max(8, maxZ - minZ);
      }
      const h = Math.max(10, Number(b[2]) || 24);
      const d = clamp(Math.max(185, h * 2.15, Math.max(bw, bd) * 2.25), 180, 1750) * mob;
      const ty = groundY(b[0], b[1]) + Math.max(12, h * 0.42);
      const offY = (h > 120 ? 0.46 : 0.66) * d;
      return clampCameraPose(b[0], ty, b[1], b[0] + 0.58 * d, ty + offY, b[1] + 0.78 * d);
    }
    const d = (local ? clamp(span * 0.55, 220, 900) : 900) * mob;
    const ty = groundY(centerX, centerZ) + 28;
    return clampCameraPose(centerX, ty, centerZ, centerX + d * 0.58, ty + d * 0.52, centerZ + d * 0.75);
  }

  // ---------------- 4. On-Demand Camera Tween & Landmark Orbit Controller ----------------
  let rafId = 0;
  let tweenState = null;
  let orbitActive = false;
  let orbitCenter = new T.Vector3();
  let orbitRadius = 400;
  let orbitBaseY = 200;
  let orbitAngle = 0;
  let orbitLastTs = 0;
  let activePresetId = '';
  const ORBIT_SPEED = 0.15; // rad/s (~42s per full gentle revolution)

  function cancelRaf() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  function stopMotion(updateHint = true) {
    const wasOrbit = orbitActive;
    tweenState = null;
    orbitActive = false;
    cancelRaf();
    syncUiState();
    if (wasOrbit && updateHint && $('hint') && active !== 3) {
      $('hint').textContent = tr('拖动旋转 · 滚轮缩放 · 点楼看高度', 'Drag to rotate · Zoom · Tap a building');
    }
  }

  function renderOneFrame() {
    drewInTick = false;
    ctrl.update();
    if (!drewInTick) draw();
  }

  function tick(ts) {
    rafId = 0;
    if (document.hidden || active === 3 || !ctrl.enabled) {
      stopMotion(false);
      return;
    }

    if (tweenState) {
      const elapsed = ts - tweenState.t0;
      const raw = clamp(elapsed / tweenState.dur, 0, 1);
      const ease = raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      ctrl.target.lerpVectors(tweenState.fromTarget, tweenState.toTarget, ease);
      cam.position.lerpVectors(tweenState.fromPos, tweenState.toPos, ease);
      const minY = groundY(cam.position.x, cam.position.z) + 22;
      if (cam.position.y < minY) cam.position.y = minY;
      renderOneFrame();
      if (raw >= 1) {
        const done = tweenState.onDone;
        tweenState = null;
        if (done) done();
        else syncUiState();
      } else {
        rafId = requestAnimationFrame(tick);
      }
      return;
    }

    if (orbitActive) {
      const dt = orbitLastTs ? Math.min(0.05, Math.max(0, (ts - orbitLastTs) / 1000)) : 0.016;
      orbitLastTs = ts;
      orbitAngle += ORBIT_SPEED * dt;
      const nx = orbitCenter.x + Math.cos(orbitAngle) * orbitRadius;
      const nz = orbitCenter.z + Math.sin(orbitAngle) * orbitRadius;
      const ny = Math.max(orbitBaseY, groundY(nx, nz) + 26);
      ctrl.target.copy(orbitCenter);
      cam.position.set(nx, ny, nz);
      renderOneFrame();
      rafId = requestAnimationFrame(tick);
    }
  }

  function startTween(toTarget, toPos, onDone) {
    cancelRaf();
    orbitActive = false;
    const distDelta = cam.position.distanceTo(toPos) + ctrl.target.distanceTo(toTarget);
    if (distDelta < 6) {
      ctrl.target.copy(toTarget);
      cam.position.copy(toPos);
      renderOneFrame();
      if (onDone) onDone();
      return;
    }
    tweenState = {
      t0: performance.now(),
      dur: distDelta < 260 ? 380 : 720,
      fromTarget: ctrl.target.clone(),
      fromPos: cam.position.clone(),
      toTarget: toTarget.clone(),
      toPos: toPos.clone(),
      onDone: onDone || null
    };
    rafId = requestAnimationFrame(tick);
  }

  function beginOrbitNow(targetVec) {
    orbitCenter.copy(targetVec);
    const dx = cam.position.x - orbitCenter.x;
    const dz = cam.position.z - orbitCenter.z;
    orbitRadius = Math.max(ctrl.minDistance || 45, Math.hypot(dx, dz));
    orbitAngle = Math.atan2(dz, dx);
    orbitBaseY = Math.max(cam.position.y, orbitCenter.y + orbitRadius * 0.165);
    orbitActive = true;
    orbitLastTs = 0;
    syncUiState();
    if ($('hint')) {
      $('hint').textContent = tr('地标环看中 · 拖动或再点停止', 'Orbiting landmark · Drag or tap again to stop');
    }
    cancelRaf();
    rafId = requestAnimationFrame(tick);
  }

  // Safely leave Walk mode or Overview mode without flashing an intermediate camera frame
  function ensureOrbitViewState(targetMode, landmarkIdx = -1) {
    const fromPos = cam.position.clone();
    let fromTarget = ctrl.target.clone();
    if (active === 3) {
      const forward = new T.Vector3();
      cam.getWorldDirection(forward);
      fromTarget = fromPos.clone().addScaledVector(forward, 160);
      fromPos.y = Math.max(fromPos.y + 16, groundY(fromPos.x, fromPos.z) + 18);
      fromTarget.y = Math.min(fromTarget.y, fromPos.y - 12);
    }
    const needViewSwitch = active === 3 || active === 0 || (landmarkIdx >= 0 && selected !== landmarkIdx) || (landmarkIdx < 0 && selected >= 0);
    if (needViewSwitch) {
      view(targetMode, landmarkIdx);
      cam.rotation.order = 'XYZ';
      cam.position.copy(fromPos);
      ctrl.target.copy(fromTarget);
      ctrl.update();
    } else {
      active = targetMode;
      selected = landmarkIdx;
      ctrl.enabled = true;
    }
    if ($('nav')) {
      for (const el of $('nav').children) el.classList.remove('active');
    }
  }

  function activatePreset(preset) {
    if (!preset) return;
    if (preset.isOrbit) {
      if (orbitActive) {
        stopMotion(true);
        return;
      }
      const idx = resolveOrbitLandmark();
      const pose = landmarkPose(idx);
      activePresetId = 'orbit';
      ensureOrbitViewState(2, idx);
      if (idx >= 0 && typeof building === 'function') {
        building(idx);
      } else if (typeof card === 'function') {
        card(tr('机位 · 地标环看', 'View · Landmark Orbit'), D.label || D.title, tr('360° 环绕观察核心地标，拖动画面可随时停止。', '360° orbit around the focal landmark. Drag anywhere to stop.'));
      }
      const alreadyClose =
        ctrl.target.distanceTo(pose.target) < Math.max(120, pose.camPos.distanceTo(pose.target) * 0.55) &&
        cam.position.distanceTo(pose.target) < pose.camPos.distanceTo(pose.target) * 1.9;
      if (alreadyClose) {
        beginOrbitNow(pose.target);
      } else {
        syncUiState();
        startTween(pose.target, pose.camPos, () => {
          if (activePresetId === 'orbit' && active !== 3 && ctrl.enabled) {
            beginOrbitNow(pose.target);
          }
        });
      }
      if (innerWidth <= 850) setMenuOpen(false);
      return;
    }

    stopMotion(true);
    const data = preset.data;
    if (!data) return;
    // While walking, a listed stop leads straight to its own walk.
    if (active === 3 && preset.group) {
      const next = findWalk(data.target.x, data.target.z);
      if (next) {
        activePresetId = preset.id;
        ctrl.target.copy(data.target);
        startWalk(next, { mode: 1, selected: -1, eye: data.camPos.clone(), target: data.target.clone() });
        syncUiState();
        if (innerWidth <= 850) setMenuOpen(false);
        return;
      }
    }
    activePresetId = preset.id;
    ensureOrbitViewState(1, -1);
    if (typeof card === 'function') card(data.cap, data.title, data.desc);
    syncUiState();
    startTween(data.target, data.camPos);
    if (innerWidth <= 850) setMenuOpen(false);
  }

  function setMood(nextMood, shouldDraw = true) {
    const norm = nextMood === 'dusk' ? 'dusk' : 'day';
    if (mood === norm && shouldDraw) {
      syncUiState();
      return;
    }
    mood = norm;
    appliedSunMood = '';
    appliedMapKey = '';
    syncUiState();
    if (shouldDraw) draw();
  }

  // Intercept existing header #reset so Reset always restores Day + Color + stopped orbit + Overview
  const origReset = $('reset')?.onclick || null;
  function resetAll() {
    stopMotion(true);
    activePresetId = '';
    setMood('day', false);
    syncUiState();
    if (origReset) origReset();
    else {
      if (typeof toggle === 'function') toggle(false);
      view(0);
    }
  }
  if ($('reset')) $('reset').onclick = resetAll;

  // User interaction listeners: dragging, zooming, touching, switching nav/marks/Escape immediately stops orbit/tween
  const onCanvasInteract = () => {
    if (orbitActive || tweenState) stopMotion(true);
  };
  ctrl.addEventListener('start', onCanvasInteract);
  cv.addEventListener('pointerdown', onCanvasInteract, { passive: true });
  cv.addEventListener('wheel', onCanvasInteract, { passive: true });
  cv.addEventListener('touchstart', onCanvasInteract, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && (orbitActive || tweenState)) stopMotion(true);
  });
  cv.addEventListener('webglcontextlost', () => stopMotion(false));

  if ($('nav')) {
    $('nav').addEventListener('click', () => {
      stopMotion(true);
      activePresetId = '';
      syncUiState();
      if (active === 3) setMenuOpen(false);
    });
  }
  if ($('marks')) {
    $('marks').addEventListener('click', () => {
      stopMotion(true);
      activePresetId = '';
      syncUiState();
    });
  }
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      stopMotion(true);
      activePresetId = '';
      syncUiState();
    }
  });

  // ---------------- 5. Non-Obstructive Responsive UI Injection ----------------
  const styleEl = document.createElement('style');
  styleEl.id = 'exp-style';
  styleEl.textContent = `
#exp-dock{position:fixed;top:108px;left:22px;z-index:5;width:228px;border:1px solid var(--edge);border-radius:15px;background:var(--panel);box-shadow:0 7px 28px #06191c28;backdrop-filter:blur(12px);color:var(--text);transition:width .18s ease,border-color .2s ease}
#exp-dock.collapsed{width:auto}
#exp-dock.dusk{border-color:#f4b3784d}
.exp-bar{display:flex;align-items:center;gap:4px;padding:5px}
.exp-bar button{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:9px;font-size:12.5px;font-weight:550;line-height:1.25}
.exp-bar svg{width:14px;height:14px;flex:none}
#exp-dusk{color:#eef6f5}
#exp-dusk[aria-pressed="true"]{background:linear-gradient(135deg,#f3b26d,#df8352);color:#261209;font-weight:650}
#exp-stop{display:none;background:#f3b26d29;color:#ffd2a3;border:1px solid #f3b26d55;padding:5px 8px;font-size:12px}
#exp-dock.orbiting #exp-stop{display:inline-flex}
#exp-stop:hover{background:#f3b26d42}
#exp-toggle{margin-left:auto;color:var(--mint);font-weight:620}
#exp-toggle .exp-chev{display:inline-block;transition:transform .18s ease;font-size:11px;opacity:.85}
#exp-dock:not(.collapsed) #exp-toggle .exp-chev{transform:rotate(180deg)}
#exp-body{border-top:1px solid var(--edge);padding:6px 7px 7px;display:flex;flex-direction:column;gap:2px}
#exp-dock.collapsed #exp-body{display:none}
.exp-item{display:flex;align-items:center;gap:9px;width:100%;text-align:left;padding:7px 8px;border-radius:9px;font-size:13px;color:var(--text)}
.exp-item b{font-size:10.5px;opacity:.68;font-variant-numeric:tabular-nums;min-width:17px}
.exp-item .exp-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.exp-item .exp-tag{font-size:10px;padding:2px 6px;border-radius:99px;background:#ffffff14;color:var(--sub);flex:none}
.exp-item.active{background:var(--mint);color:#052f31;font-weight:650}
.exp-item.active b{opacity:.85}
.exp-item.active .exp-tag{background:#052f3126;color:#052f31;font-weight:650}
#exp-dock.dusk .exp-item.active{background:linear-gradient(135deg,#f3b26d,#e5915b);color:#261209}
#exp-dock.dusk .exp-item.active .exp-tag{background:#26120922;color:#261209}
.exp-group{font-size:11px;color:var(--sub);padding:5px 8px 1px;letter-spacing:.06em}
#exp-dock.grouped{width:262px}#exp-dock.grouped.collapsed{width:auto}
.grouped #exp-body{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.grouped.collapsed #exp-body{display:none}
.grouped .exp-group,.grouped .exp-foot,.grouped .exp-item[data-preset=orbit]{grid-column:1/-1}
.grouped .exp-item{padding:6px 4px;justify-content:center;text-align:center}.grouped .exp-item b{display:none}
.grouped .exp-item .exp-name{overflow:visible}
.grouped .exp-item[data-preset=orbit]{margin-top:4px;border-top:1px solid var(--edge);border-radius:0 0 9px 9px}
.exp-foot{margin-top:4px;padding-top:5px;border-top:1px solid var(--edge);display:flex;gap:4px}
#exp-reset{width:100%;justify-content:center;display:inline-flex;align-items:center;gap:6px;padding:6px 8px;font-size:12px;color:var(--sub);border-radius:8px}
#exp-reset:hover{color:var(--text);background:#ffffff18}
body.walk #exp-dock{opacity:.92}
@media(max-width:850px){
 #exp-dock{top:140px;left:12px;width:min(224px,calc(100vw - 24px))}
 #exp-dock.collapsed{width:auto}
 .exp-bar{padding:4px}
 .exp-bar button{padding:5px 8px;font-size:12px}
 #exp-body{max-height:56vh;overflow:auto}
 #exp-dock.grouped{width:min(262px,calc(100vw - 24px))}#exp-dock.grouped.collapsed{width:auto}
 .grouped .exp-item{padding:5px 2px;font-size:12px}.grouped #exp-body{max-height:calc(100vh - 210px)}
 .exp-item{padding:7px 7px;font-size:12.5px}
}
@media(max-width:500px){
 #exp-dock{top:138px;left:12px}
}
@media(max-height:530px) and (min-width:851px){
 #exp-dock{top:100px;left:22px}
 #exp-body{max-height:48vh;overflow:auto}
}
@media(max-height:530px) and (max-width:850px){
 #exp-body{max-height:38vh;overflow:auto}
}
`;
  document.head.append(styleEl);

  const dock = document.createElement('aside');
  dock.id = 'exp-dock';
  dock.setAttribute('aria-label', tr('氛围与机位菜单', 'Atmosphere and camera views'));

  const bar = document.createElement('div');
  bar.className = 'exp-bar';

  const duskBtn = document.createElement('button');
  duskBtn.id = 'exp-dusk';
  duskBtn.type = 'button';
  duskBtn.setAttribute('aria-pressed', 'false');
  duskBtn.title = tr('一键切换自然光 / 暖色模拟黄昏', 'Toggle daylight / warm simulated dusk');
  duskBtn.innerHTML =
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M3 14.5h14M5.5 14.5a4.5 4.5 0 0 1 9 0M10 4v2.2M4.8 7.4l1.5 1.5M15.2 7.4l-1.5 1.5"/></svg>' +
    '<span>' + tr('黄昏', 'Dusk') + '</span>';
  duskBtn.onclick = () => setMood(mood === 'dusk' ? 'day' : 'dusk', true);

  const stopBtn = document.createElement('button');
  stopBtn.id = 'exp-stop';
  stopBtn.type = 'button';
  stopBtn.textContent = tr('停环', 'Stop');
  stopBtn.title = tr('停止地标环绕', 'Stop landmark orbit');
  stopBtn.onclick = () => stopMotion(true);

  const toggleBtn = document.createElement('button');
  toggleBtn.id = 'exp-toggle';
  toggleBtn.type = 'button';
  toggleBtn.innerHTML = '<span>' + tr('机位', 'Views') + '</span><span class="exp-chev" aria-hidden="true">▾</span>';

  bar.append(duskBtn, stopBtn, toggleBtn);

  const body = document.createElement('div');
  body.id = 'exp-body';

  const presetButtons = new Map();
  let orbitTagEl = null;

  let lastGroup = '';
  if (PRESETS.some(p => p.group)) dock.classList.add('grouped');
  for (const p of PRESETS) {
    if (p.group && p.group !== lastGroup) {
      const head = document.createElement('div');
      head.className = 'exp-group';
      head.textContent = lastGroup = p.group;
      body.append(head);
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'exp-item';
    btn.dataset.preset = p.id;
    const num = document.createElement('b');
    num.textContent = p.num;
    const name = document.createElement('span');
    name.className = 'exp-name';
    name.textContent = p.label;
    btn.append(num, name);
    if (p.isOrbit) {
      orbitTagEl = document.createElement('span');
      orbitTagEl.className = 'exp-tag';
      orbitTagEl.textContent = tr('静止', 'Idle');
      btn.append(orbitTagEl);
    }
    btn.onclick = () => activatePreset(p);
    presetButtons.set(p.id, btn);
    body.append(btn);
  }

  const foot = document.createElement('div');
  foot.className = 'exp-foot';
  const expResetBtn = document.createElement('button');
  expResetBtn.id = 'exp-reset';
  expResetBtn.type = 'button';
  expResetBtn.innerHTML =
    '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" style="width:13px;height:13px" aria-hidden="true">' +
    '<path d="M4.5 9.5a5.5 5.5 0 1 1 1.4 3.7M4.5 5.2v4.3h4.3"/></svg>' +
    '<span>' + tr('复位视角与光照', 'Reset view & light') + '</span>';
  expResetBtn.onclick = resetAll;
  foot.append(expResetBtn);
  body.append(foot);

  dock.append(bar, body);
  document.body.append(dock);

  let menuOpen = innerWidth > 850 && innerHeight > 640;
  function setMenuOpen(open) {
    menuOpen = Boolean(open);
    dock.classList.toggle('collapsed', !menuOpen);
    toggleBtn.setAttribute('aria-expanded', String(menuOpen));
  }
  toggleBtn.onclick = () => setMenuOpen(!menuOpen);
  setMenuOpen(menuOpen);

  function syncUiState() {
    const isDusk = mood === 'dusk';
    dock.classList.toggle('dusk', isDusk);
    dock.classList.toggle('orbiting', orbitActive);
    duskBtn.setAttribute('aria-pressed', String(isDusk));
    const duskLabel = duskBtn.querySelector('span');
    if (duskLabel) duskLabel.textContent = isDusk ? tr('黄昏中', 'Dusk') : tr('黄昏', 'Dusk');
    for (const [id, btn] of presetButtons.entries()) {
      const isActive = id === 'orbit' ? orbitActive : activePresetId === id && !orbitActive;
      btn.classList.toggle('active', isActive);
    }
    if (orbitTagEl) {
      orbitTagEl.textContent = orbitActive ? tr('环绕中', 'Spin') : tr('静止', 'Idle');
    }
  }
  syncUiState();

  // ---------------- 6. Expose Runtime Hook Last (Zero TDZ Guarantee) ----------------
  applyExperience._run = _applyExperience;
})();

view(location.hash==='#blocks'?2:location.hash==='#skyline'?1:0);
if(!location.hash&&D.nj&&!local&&D.source==='r2131524'){
 view(1);
 const X=0,Z=-135;
 ctrl.target.set(X,139,Z);cam.position.set(X+605,497,Z-1110);cam.fov=39;
 ctrl.update();draw();
 card(tr('南京 · 开场','Nanjing'),tr('紫峰大厦与鼓楼','Zifeng Tower'),tr('选择「全域」查看市界，或切换到其他地标。','Select Region to see the entire municipal boundary.'));
}
if(D.nj){
 const label=document.createElement('a');label.textContent='CMAB · Sentinel-2';
 label.href='https://doi.org/10.6084/m9.figshare.27992417';
 label.target='_blank';label.rel='noopener';
 $('provider').after(document.createTextNode(' · '),label);
}
{
 const a=document.createElement('a');a.download='CityForge-credits.txt';
 a.href=URL.createObjectURL(new Blob([document.querySelector('template').content.textContent],{type:'text/plain;charset=utf-8'}));
 a.textContent=tr('来源与许可 ↓','Credits ↓');
 $('download').after(document.createTextNode(' · '),a);
}
$('status').hidden=true;
document.body.dataset.ready='true';
