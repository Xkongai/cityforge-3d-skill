// Fins, secondary roofs and outer bracing use one mesh per material instead of one call per member.
function detailKit(group){
 const batches=new Map(),v=new T.Vector3(),Q=new T.Quaternion(),up=new T.Vector3(0,1,0);
 function tri(a,b,c,material){
  if(!batches.has(material))batches.set(material,[]);
  batches.get(material).push(...a,...b,...c);
 }
 function face(a,b,c,d,material){tri(a,b,c,material);tri(a,c,d,material)}
 function beam(a,b,w,color,sides=5){
  const A=new T.Vector3(...a),B=new T.Vector3(...b);v.subVectors(B,A);
  if(v.lengthSq()<.001)return;
  Q.setFromUnitVectors(up,v.normalize());
  const p=[];for(let i=0;i<sides;i++){
   let t=i*Math.PI*2/sides;const d=new T.Vector3(w*Math.cos(t),0,w*Math.sin(t)).applyQuaternion(Q);
   p.push([A.clone().add(d).toArray(),B.clone().add(d).toArray()]);
  }
  for(let i=0;i<sides;i++){let j=(i+1)%sides;face(p[i][0],p[i][1],p[j][1],p[j][0],color)}
 }
 function finish(){
  for(const [color,arr] of batches){
   const geo=buffered(arr);geo.computeVertexNormals();
   const m=mesh(group,geo,new T.MeshPhongMaterial({color,side:T.DoubleSide,shininess:36,specular:0x17252c}));
   m.castShadow=m.receiveShadow=true;
  }
 }
 return {face,beam,finish,tri};
}
// A rounded triangular core with offset setbacks. Dimensions except total height
// are deliberately approximate. Each glass cell is an actual oblique facet.
function purpleTower(group,h,w,d,foot,cx,cz){
 const {face,beam,finish,tri}=detailKit(group);
 const P=[],U=[],C=[];
 const pane=(a,b,c,d,col,s,t,ds=1/6,dt=1)=>{
  P.push(...a,...b,...c,...a,...c,...d);
  U.push(s,t,s+ds,t,s+ds,t+dt,s,t,s+ds,t+dt,s,t+dt);
  for(let i=0;i<6;i++)C.push(col.r,col.g,col.b);
 };
 const alu=0xb3c2ba,grille=0x395261,parapet=0x6b8284;
 const cyan=colors([0x295778,0x31678b,0x426479,0x487993,0x507c91]);
 const jade=colors([0x236456,0x346f5d,0x3a7b73,0x407669,0x358379]);
 const steel=colors([0x3d6677,0x405d69,0x314853]);
 const V=[[-46,-27],[49,-29],[8,50]];
 const N=108,K=36,scale=Math.max(.79,Math.min(1.08,Math.min(w,d)/120));
 function triangle(j){
  const u=(j%N+N)%N,side=Math.floor(u/K),n=u%K;
  const p=V[side],v=V[(side+1)%3],q=V[(side+2)%3];
  const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
  const end=mix(v,p,.19),start=mix(p,v,.19);
  if(n<24)return mix(start,end,n/24);
  const t=(n-24)/12;
  return mix(mix(end,v,t),mix(v,mix(v,q,.19),t),t);
 }
 const outline=Array.from({length:N},(_,i)=>triangle(i));
 function at(j,y,s,off=0){
  const [a,b]=outline[(j+N)%N],r=Math.hypot(a,b),x=.92388*a+.38268*b,z=.92388*b-.38268*a;
  return [(x*s+x*off/r+(1-s)*16+2)*scale,y*h/450,(z*s+z*off/r-(1-s)*11)*scale]
 }
 function cap(pts,col,origin){
  for(let i=0;i<pts.length;i++){
   const a=pts[i],b=pts[(i+1)%pts.length];tri(a,b,origin,col)
  }
 }
 const tiers=[[0,30,1.1],[30,139,1.025],[139,213,.952],[213,288,.872],[288,326,.747],[326,354,.69],[354,376,.568],[376,381,.524]];
 for(const [bottom,top,s] of tiers){
  const levels=Math.max(1,Math.round((top-bottom)/4.28));
  for(let floor=0;floor<levels;floor++){
   const y=bottom+(top-bottom)*floor/levels,Y=bottom+(top-bottom)*(floor+1)/levels;
   const recess=Math.floor(y/16)*3;
   for(let j=0;j<N;j++){
    const drift=(j+N*2-recess)%(N/2);
    const atrium=y>31&&y<355&&drift<5;
    const edge=(j%K===0||j%K===23||j%K===29);
    const color=atrium?steel[(j+floor)%3]:(drift<17?jade:cyan)[(Math.floor(j/7)+Math.floor(y/52))%5];
    const depth=atrium?-2.95:.0;
    const a=at(j,y,s,depth),b=at(j+1,y,s,depth+.19),c=at(j+1,Y-.20,s,depth+.20),d=at(j,Y-.20,s,depth);
    pane(a,b,c,d,color,j/6,Math.round(y/4.28));
    face(d,c,at(j+1,Y,s,depth),at(j,Y,s,depth),atrium?grille:0x809da5);
    if(atrium){
      if(drift===1||drift===4)beam(at(j,y,s,.3),at(j,Y,s,.3),.34,grille);
      if(drift===0||drift===4){
       const k=j+Number(drift===4);
       face(at(k,y,s,-2.96),at(k,y,s,.24),at(k,Y,s,.24),at(k,Y,s,-2.96),alu)
      }
      for(const level of [y,Y])face(at(j,level,s,-2.96),at(j+1,level,s,-2.96),at(j+1,level,s,.18),at(j,level,s,.18),parapet);
      if(Math.floor(y/4.2)%4===1)beam(at(j,y,s,.46),at(j+1,y,s,.46),.37,0x4f7861)
    }else if(edge||j%6===0)beam(at(j,y,s,.23),at(j,Y,s,.23),edge?.36:.125,alu,4)
   }
  }
  const topRing=[];
  for(let i=0;i<N;i++){
   const p=off=>at(i,top,s,off),q=off=>at(i+1,top,s,off);
   face(p(.26),q(.26),at(i+1,top-1.22,s,.26),at(i,top-1.22,s,.26),grille);
   beam(p(.26),q(.26),.20,alu,4);topRing.push(p(.25))
  }
  cap(topRing,parapet,at(0,top,s,-28*s));
 }
 // A real mapped podium outline anchors the tower to the adjoining street.
 const base=foot.map(([x,z])=>[x-cx,z-cz]);
 const ring=(i,y,f=1)=>[base[i%base.length][0]*f,y,base[i%base.length][1]*f];
 for(let i=0;i<base.length;i++){
  const span=Math.hypot(...base[i].map((v,j)=>base[(i+1)%base.length][j]-v));
  pane(ring(i,0),ring(i+1,0),ring(i+1,25.4),ring(i,25.4),cyan[2],0,0,Math.max(1,Math.round(span/7)),6);
  for(const y of [6,11,16,21,26])face(ring(i,y,1.003),ring(i+1,y,1.003),ring(i+1,y-1.25,1.003),ring(i,y-1.25,1.003),y===26?0xd1c7b5:0xa9a89f);
 }
 cap(base.map((_,i)=>ring(i,26)),0x9d9c90,[0,26,0]);
 // Braced spire with a mechanical crown, service rings and antenna tip.
 const mast=(x,y,z)=>[x+12*scale,y*h/450,z-7*scale];
 for(let j=0;j<12;j++){
  const pt=(k,y,r)=>mast(r*Math.cos(k*Math.PI/6),y,r*Math.sin(k*Math.PI/6));
  beam(pt(j,381,11.6),pt(j,402,3.8),.46,alu,5);
  beam(pt(j,381,11.6),pt(j+1,381,11.6),.76,parapet);
  beam(pt(j,381,11.6),pt(j+1,397,5.6),.27,grille,4);
 }
 for(const [b,t,r,c] of [[380,399,5.6,grille],[399,412,3.5,alu],[412,432,2.05,parapet],[432,450,.86,alu]])beam(mast(0,b,0),mast(0,t,0),r,c,10);
 for(const y of [398,403,409,415,423,431])beam(mast(0,y,0),mast(0,y+1.2,0),y<411?4.5:2.8,alu,12);
 const g=buffered(P);
 g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();
 const coated=facade('curtain');
 const compile=coated.onBeforeCompile;
 coated.onBeforeCompile=(shader,renderer)=>{
  compile.call(coated,shader,renderer);
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float patina=clamp((vColor.g-vColor.b)*6.+.5,0.,1.);
   float alcove=smoothstep(.10,.22,vColor.g);
   vec3 tonality=mix(vec3(.32,.56,.71),vec3(.37,.82,.68),patina);
   float floorStripe=smoothstep(.63,.88,fract(vFacadePos.y/4.3));
   outgoingLight*=tonality*(.69+.45*alcove)*(.94+.09*floorStripe);
   #include <opaque_fragment>`);
 };
 coated.customProgramCacheKey=()=> 'cf-zifeng-201';
 const m=mesh(group,g,coated);m.castShadow=m.receiveShadow=true;
 finish()
}

// Rhythm of tier edges, radial trusses and two leaning arches.
// The field keeps a centre line, penalty boxes and camera-facing goals.
function olympicKit(group,w,d,h){
 const {beam,face,tri,finish}=detailKit(group);
 const rim=(t,r,y)=>[Math.cos(t)*r*w,y,Math.sin(t)*r*d];
 const blue=0x497d99,steel=0x9baab3,al=0xc9cfd0,rail=0xe0dfd7,glass=0x496771;
 const N=160,tau=Math.PI*2,white=0xe3e5da;
 for(let i=0;i<N;i++){
  const a=i*tau/N,b=(i+1)*tau/N, p=(r,y)=>rim(a,r,y),q=(r,y)=>rim(b,r,y);
  const band=(r,y,s,v,col)=>face(p(r,y),q(r,y),q(s,v),p(s,v),col);
  tri([0,.24,0],p(.615,.24),q(.615,.24),0xb5b2aa);
  for(let k=0;k<4;k++)band(.514+k*.025,.31,.516+k*.025,.31,steel);
  if(i%4===0)beam(p(.486,.38),p(.615,.38),.13,0x828481,4);
  if(i%10<2)band(.51,.46,.585,.46,0xd2cdbb);
  // Stands broken by staircases, recessed box fronts, and the ribbon screen.
  tri([0,1.1,0],p(.271,1.1),q(.271,1.1),0x96968b);
  for(let r=0;r<3;r++){
   const r0=.266+r*.061,y0=1.7+r*8.85;
   for(let n=0;n<7;n++){
    const edge=r0+n*.00845,y=y0+n*.93;
    band(edge,y,edge+.00846,y+.72,i%5===0?0xacc2ce:((i>>3)+r)%3===1?0x387aa5:r===2?0x305781:0x497fb9);
    band(edge+.00846,y+.72,edge+.00846,y+.94,0x254561);
   }
   band(r0+.0591,y0+6.48,r0+.061,y0+8.9,i%5?0x243c50:steel);
   beam(p(r0+.0591,y0+7.94),q(r0+.0591,y0+7.94),.27,r===0?0xd1a48d:rail,4)
  }
  band(.456,1,.498,h*.78,glass);band(.488,h*.66,.501,h*.83,al);
  if(i%2===0)beam(p(.45,.5),p(.50,h*.84),.72,rail,6);
  for(let k=0;k<4;k++)beam(p(.461+k*.008,4+k*4.2),q(.461+k*.008,4+k*4.2),.42,al);
  // A shallow saddle instead of a flat disc. Translucent inner rim is suggested by tinted panels.
  const canopy=(t,u,off=0)=>rim(t,.309+u*.198,h*.94+4.1+Math.sin(t)**2*7.5+Math.sin(u*Math.PI)*3.1-u*2.9+off);
  for(let k=0;k<8;k++){
   const u=k/8,v=(k+1)/8;
   face(canopy(a,u),canopy(b,u),canopy(b,v),canopy(a,v),k===0?0x839eae:k===1?0xafc1c8:k===7?0xb0b9be:(i%6<2?0xd5d6d1:0xdfe1de));
   if(i%2===0)beam(canopy(a,u,.14),canopy(a,v,.14),i%10===0?.51:.21,i%10===0?0x7a8b96:0x89979d,5);
  }
  for(const k of [0,1]){
   face(canopy(a,k),canopy(b,k),canopy(b,k,-2.45),canopy(a,k,-2.45),k?al:glass);
   beam(canopy(a,k,.24),canopy(b,k,.24),.34,white)
  }
  face(canopy(a,1,-2.45),canopy(b,1,-2.45),q(.499,h*.78),p(.499,h*.78),steel);
 }
 // Eight lanes with true semicircular ends and straight home stretches.
 const curve=(a,r,y)=>[Math.cos(a)*r+Math.sign(Math.cos(a))*41.7,y,Math.sin(a)*r];
 for(let i=0;i<128;i++){
  const a=(i+.5)*tau/128,b=(i+1.5)*tau/128;
  tri([0,1.27,0],curve(a,46.35,1.27),curve(b,46.35,1.27),0xad5547);
  tri([0,1.35,0],curve(a,36.5,1.35),curve(b,36.5,1.35),0x447a47);
  for(let k=0;k<=8;k++){
   const R=36.5+k*1.22;face(curve(a,R,1.39),curve(b,R,1.39),curve(b,R+.14,1.39),curve(a,R+.14,1.39),0xe2c4b3)
  }
 }
 const stripe=(x,z,X,Z,c,y=1.45)=>face([x,y,z],[X,y,z],[X,y,Z],[x,y,Z],c);
 for(let i=0;i<14;i++)stripe(i*7.5-52.5,-34,i*7.5-45,34,i%2?0x559555:0x488650);
 const line=(x,z,X,Z)=>beam([x,1.57,z],[X,1.57,Z],.19,white,4);
 line(0,-34,0,34);
 for(let j=0;j<40;j++)line(9.15*Math.cos(j*tau/40),9.15*Math.sin(j*tau/40),9.15*Math.cos((j+1)*tau/40),9.15*Math.sin((j+1)*tau/40));
 for(const s of [-1,1]){
  line(s*52.5,-34,s*52.5,34);line(-52.5,34*s,52.5,34*s);
  for(const [x,z] of [[36,20.16],[47,9.16]]){
   line(s*x,-z,s*x,z);for(const side of [-1,1])line(s*x,z*side,s*52.5,z*side)
  }
  for(const side of [-1,1])beam([s*52.5,1.5,side*3.66],[s*52.5,4,side*3.66],.17,white);
  beam([s*52.5,4,-3.66],[s*52.5,4,3.66],.17,white);
  // Footings and structural ribs. Each arch lies in a tilted plane.
  const arch=(t,off=0)=>[-Math.cos(t)*w*.577,2.8+Math.sin(t)*w*.220+off,s*(d*.25+Math.sin(t)*w*.220)];
  for(let k=0;k<96;k++){
   const t=k*Math.PI/96,u=(k+1)*Math.PI/96,r=2.6+1.42*Math.sin(t);
   beam(arch(t),arch(u),r,0xc42225,8);beam(arch(t,-r*.84),arch(u,-r*.84),r*.32,0x861c26,6)
  }
  for(let k=3;k<48;k+=2){
   const t=k*Math.PI/50,a=arch(t),end=[-Math.cos(t)*w*.439,h*.94+7+Math.sin(t)**2*7.5,s*d*.446*Math.sin(t)];
   beam(a,end,.33,steel);beam([a[0],a[1]+.95,a[2]],[a[0],a[1]-1,a[2]],4.3,0xa11923);
  }
  for(const j of [-1,1]){
   const X=w*.577*j,Z=s*d*.25;
   stripe(X-7,Z-9,X+7,Z+9,0xa69e90,.46);
   beam([X,.35,Z],[X,3.15,Z],5.15,0x838387,8)
  }
 }
 finish();
}
function companionHall(b,i){
 const [x,z,h,lo,r,id]=b, group=new T.Group(),ring=r[0],pool=id==='w94496473';
 group.position.set(x,groundAt(x,z),z);
 const {face,beam,tri,finish}=detailKit(group);
 const rad=k=>(Math.max(...ring.map(p=>p[k]))-Math.min(...ring.map(p=>p[k])))/2;
 const w=rad(0),d=rad(1),n=104;
 const height=(t,q)=>pool? (2.9+21*(1-q*q)+10*(1-Math.cos(t))*q*.60+Math.sin(t*2)*q*4) : (3.6+17*Math.sqrt(Math.max(0,1-q*q)));
 const shell=(t,q,off=0)=>{
  let T=t+(pool?.66*(1-q):0),u=w*q*Math.cos(T),v=d*q*Math.sin(T);
  if(pool){u+=w*.23*(1-q);v+=d*.12*(1-q);u*=1.+.1*q*Math.sin(T*2)}
  return [u,h+height(T,q)+off,v]
 };
 for(let j=0;j<n;j++){
  let t=j*Math.PI*2/n,u=(j+1)*Math.PI*2/n;
  for(let k=0;k<14;k++){
   const a=k/14,b=(k+1)/14;
   const tint=pool?(j%13===1||j%13===2?0x7297a5:j%13<6?0xc0cdd0:0xdee2dc):(k<3?0xb2c4c9:k===4||k===5?0x688793:k===11?0x9caaab:0xd5d7d3);
   face(shell(t,a),shell(u,a),shell(u,b),shell(t,b),tint);
   if(j%2===0&&k>0)beam(shell(t,a,.06),shell(t,b,.06),pool&&j%13===0?.68:.20,0x869799,4);
   if(k%3===0&&k>0)beam(shell(t,a,.05),shell(u,a,.05),.18,0xb0c3c7,4)
  }
  const base=a=>[w*.90*Math.cos(a),h*.72,d*.90*Math.sin(a)];
  face(shell(t,1),shell(u,1),base(u),base(t),0x4f7282);
  beam(shell(t,1),shell(u,1),1.06,0xd5d7cd,6);
  if(j%2===0)beam(shell(t,1),base(t),.40,0xc0c5bf)
 }
 finish();group.traverse(m=>{if(m.isMesh){m.userData.id=i;m.userData.original=m.material}});models.add(group)
}

// Metal screens on known towers. Preserve the actual convex facade edges,
// including the non-square corners, and the original building picking ID.
function commercialCrown(b,i){
 const [cx,cz,h,lo,r,id]=b, ring=r[0];
 const group=new T.Group(); group.position.set(cx,groundAt(cx,cz),cz);
 const {face,beam,tri,finish}=detailKit(group);
 const white=id==='w1513382606'||id==='w780464497';
 const bridge=id==='w957030079',deji=id==='w187714512';
 const dark=0x2d4955,silver=white?0xded6c4:0xa3afae,trim=0x72868a;
 const podium=id==='w1301039018';
 const roofColor=white?0xbcb9ae:0x8b989d;
 const girder=(a,b,y,y2,tint,dy=.27)=>face(a(y,dy),b(y,dy),b(y2,dy),a(y2,dy),tint);
 for(let j=0;j<ring.length;j++){
  const A=ring[j],B=ring[(j+1)%ring.length],len=Math.hypot(A[0]-B[0],A[1]-B[1]);
  if(len<.8)continue;
  const at=t=>(y,inset=0)=>{
   const x=A[0]+(B[0]-A[0])*t-cx,z=A[1]+(B[1]-A[1])*t-cz;
   const m=1+inset/Math.max(1,Math.hypot(x,z));
   return [x*m,y,z*m]
  };
  const a=at(0),b=at(1);
  if(white){
   if(len>14){
    for(let k=0;k<16;k++){
     const y=h-h*.075+(k+.26)*(h*.075*.38/16);
     girder(at(.12),at(.88),y,y+.15,trim,.24)
    }
    for(const u of [.12,.37,.63,.88])beam(at(u)(h-h*.075,.29),at(u)(h-h*.046,.29),.25,silver,4);
    for(const u of [.084,.913])beam(at(u)(0,.06),at(u)(h,.06),.38,silver,5)
   }
   for(let y=4.7;y<h-18;y+=4.12)girder(a,b,y,y+.19,0xb8af9f,.12);
   for(const y of [h-1.18,h-1.83])girder(a,b,y,y+.35,0x918c80,.20);
   girder(a,b,h,h+.76,silver,.04);continue;
  }
  if(podium){
   for(let y=4.5;y<h;y+=5.6)girder(a,b,y,y+1.65,0xc3b49d,.43);
   for(let k=0;k<len;k+=4.5)beam(at(k/len)(0,.6),at(k/len)(h,.6),.25,0xdeceae,4);
   continue
  }
  if(bridge){
   // Distinct upper and lower decks. Keep the actual connector clear of the ground.
   for(const y of [lo,lo+4,lo+8,lo+12,lo+16,h-.9]){
    girder(a,b,y,y+.84,silver,1.7);
    beam(a(y,1.7),b(y,1.7),.58,0xc6c6b3,5)
   }
   const modules=Math.ceil(len/9);
   for(let k=0;k<modules;k++){
    beam(at(k/modules)(lo,.65),at(k/modules)(h,.65),.38,trim,4);
    beam(at(k/modules)(lo+1,.65),at((k+1)/modules)(h-.8,.65),.28,trim,4)
   }
   continue
  }
  const count=Math.max(3,Math.round(len/(deji?2.3:3.4)));
  for(let k=0;k<count;k++){
   let rail=at(k/count);
   beam(rail(0,.28),rail(h,.28),k%4===0?.27:.13,k%4===0?silver:0x5c767e,5)
  }
  for(let edge of [0,1]){
   const foot=at(edge),inset=at(edge+(edge?-.04:.04));
   girder(foot,inset,0,h,deji?0x435e67:0x3e606e,.44);
   beam(foot(0,.59),foot(h,.59),.46,silver,4)
  }
  // Accent management floors at long intervals. Recessed metal roof louvers.
  for(let y=h-5;y>lo+5;y-=deji?44:58){
   girder(a,b,y-2.3,y+.27,dark,.52);beam(a(y,.5),b(y,.5),.37,trim,4)
  }
  for(let k=0;k<6;k++)girder(a,b,h-10+k*1.58,h-9.6+k*1.58,silver,.67);
  beam(a(h,.27),b(h,.27),.64,silver,6);
  girder(a,b,h,h+3.9,dark,-7);girder(a,b,h+1,h+3.65,trim,-7.22);
  for(let k=0;k<4;k++)beam(a(h+.6+k,-6.86),b(h+.6+k,-6.86),.21,0x8e9ca0,4);
  tri(a(h+3.9,-7),b(h+3.9,-7),[0,h+3.9,0],roofColor);
  for(const sign of [1,-1]){
   const mid=at(.50+sign*.145),end=at(.50+sign*.205);
   girder(mid,end,h+3.9,h+5.35,dark,-13.5);
   beam(mid(h+5.35,-13.5),end(h+5.35,-13.5),.35,silver)
  }
 }
 finish();group.traverse(m=>{if(m.isMesh){m.userData.id=i;m.userData.original=m.material}});models.add(group)
}

