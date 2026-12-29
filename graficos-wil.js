/* ============================================================
   Pacote Gráfico do Wil — as 8 técnicas pedidas em 2026-12-29
   aplicadas em todos os jogos da plataforma Jogos do Wil:
     1. geometria procedural  (nuvens deslocadas por ruído +
        espalhamento instanciado de tufos/pedras gerado por código)
     2. textura PBR           (normal + roughness gerados em canvas
        + ambiente PMREM; Lambert vira Standard com sincronia)
     3. dispersão atmosférica (cúpula de céu com gradiente de
        Rayleigh, halo do sol/lua e névoa de horizonte)
     4. desfoque de movimento  (acumulação temporal guiada pela
        velocidade da câmera, no pós-processamento)
     5. oclusão de ambiente    (SSAO a partir do buffer de
        profundidade, no pós-processamento)
     6. reflexo planar         (câmera espelhada + clip oblíquo,
        estilo Reflector, num plano de chão sutil)
     7. partículas             (poeira/pólen/vaga-lumes/estrelas
        flutuando ao redor da câmera)
     8. tudo atrás da câmera some (frustum culling ligado e
        conferido objeto a objeto, com bounding spheres)

   Qualidade: botão "Gráficos" no canto inferior esquerdo,
   Baixo / Médio / Alto, salvo no aparelho.
     Baixo: sem pós (sem AO/motion blur), sem reflexo planar,
            menos partículas — o jogo renderiza direto (MSAA).
     Médio: pós completo, reflexo planar 256px a cada 2 frames.
     Alto : pós com mais amostras, reflexo 512px todo frame,
            mais partículas e nuvens.
   Diretrizes visuais permanentes (2026-12-29): nada de primitivo
   pelado nem cor sólida sem variação — albedo procedural com
   variação em todo material sem mapa, geometria detalhada
   (esfera/cilindro/cone com segmentos, caixa com chanfro),
   sombra suave PCFSoft ajustada, fog atmosférico onde falta e
   pós moderado com bloom leve + contraste/exposição/saturação.
   Nenhuma mecânica é tocada: o pacote só envolve o render.
   Se qualquer coisa falhar, ele desliga e o jogo segue normal.
   ============================================================ */
(function(){
"use strict";
if(typeof THREE==="undefined")return;
if(window.__wilGfx)return;

/* ---------- preset por jogo ---------- */
var id=(location.pathname.match(/\/jogos\/([^\/]+)\//)||[])[1]||"";
var PRESETS={
  "cobrinha-do-muzin":      {sky:"dia",   clouds:1, scatter:"tufo",  part:0xfff6c9, refl:.08},
  "fazendinha-pixel":       {sky:"dia",   clouds:1, scatter:"tufo",  part:0xfff6c9, refl:.08},
  "missao-do-pix":          {sky:"noite", clouds:0, scatter:null,    part:0x9fd8ff, refl:.30},
  "astro-chave-3d":         {sky:"espaco",clouds:0, scatter:"pedra", part:0xcfe6ff, refl:.12},
  "snake-classic":          {sky:"interno",clouds:0,scatter:"tufo",  part:0xeaffea, refl:0},
  "rei-do-chopp-rpg":       {sky:"dia",   clouds:1, scatter:"tufo",  part:0xfff2b0, refl:.12},
  "cidadezinha-pixel":      {sky:"dia",   clouds:1, scatter:"tufo",  part:0xfff6c9, refl:.10},
  "reforma-entrega-3d":     {sky:"dia",   clouds:1, scatter:null,    part:0xfff6c9, refl:.16},
  "imperio-sobrevivencia":  {sky:"dia",   clouds:1, scatter:"tufo",  part:0xfff6c9, refl:.10},
  "desenho-do-muzin":       {sky:"dia",   clouds:1, scatter:null,    part:0xffffff, refl:.10},
  "chykengun":              {sky:"dia",   clouds:1, scatter:"tufo",  part:0xfff6c9, refl:.10},
  "policial-de-asas":       {sky:"dia",   clouds:1, scatter:"tufo",  part:0xffe9a8, refl:.12},
  "evoluindo-de-cada-vez":  {sky:"dia",   clouds:1, scatter:"tufo",  part:0xd8ffb0, refl:.08},
  "chaves-mundo-aberto":    {sky:"dia",   clouds:1, scatter:"tufo",  part:0xfff6c9, refl:.12},
  "estaciona-carreta":      {sky:"dia",   clouds:1, scatter:null,    part:0xffffff, refl:.20},
  "estrada-do-wil":         {sky:"dia",   clouds:1, scatter:null,    part:0xfff6c9, refl:.18},
  "carrega-entrega":        {sky:null,    clouds:0, scatter:null,    part:0xffffff, refl:.18}, // céu/nuvens/ambiente próprios
  "bichinho-do-wil":        {sky:"interno",clouds:0,scatter:null,    part:0xffe9f4, refl:.10},
  "imperio-logistica":      {sky:"interno",clouds:0,scatter:null,    part:0xcfe6ff, refl:.14},
  "imperio-burger":         {sky:"dia",   clouds:1, scatter:"tufo",  part:0xfff2b0, refl:.12}
};
var P=PRESETS[id]||{sky:"dia",clouds:1,scatter:null,part:0xfff6c9,refl:.12};

/* ---------- qualidade ---------- */
var Q="medio";
try{Q=localStorage.getItem("wil-gfx-q")||"medio";}catch(e){}
if(["baixo","medio","alto"].indexOf(Q)<0)Q="medio";
var QCONF={
  baixo:{post:0,aoTaps:0, motion:0, refl:0,   part:.35, clouds:.4, bloom:0,   shadow:512},
  medio:{post:1,aoTaps:8, motion:.55,refl:256,part:1,   clouds:1,  bloom:.5,  shadow:1024},
  alto: {post:1,aoTaps:12,motion:.45,refl:512,part:1.6, clouds:1.5,bloom:.75, shadow:2048}
};
function qc(){return QCONF[Q];}

var stats={game:id,quality:Q,frames:0,postFrames:0,reflFrames:0,
  converted:0,culledChecked:0,particles:0,clouds:0,scatter:0,errors:0,
  albedo:0,bevelled:0,smoothed:0,addedFog:0,addedShadow:0,bloom:0};
stats.bloom=qc().bloom;
window.__wilGfx=stats;

/* ---------- utilidades ---------- */
function rng(seed){var s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function noiseCanvas(size,fn){
  var c=document.createElement("canvas");c.width=c.height=size;
  var x=c.getContext("2d"),img=x.createImageData(size,size);
  for(var j=0;j<size;j++)for(var i=0;i<size;i++){
    var v=fn(i/size,j/size),k=(j*size+i)*4;
    img.data[k]=v[0];img.data[k+1]=v[1];img.data[k+2]=v[2];img.data[k+3]=255;
  }
  x.putImageData(img,0,0);return c;
}
function fbm(x,y){
  var v=0,a=.5,f=4;
  for(var o=0;o<4;o++){
    v+=a*(Math.sin((x*f+o*7.3)*6.283)*Math.cos((y*f-o*3.1)*6.283)*.5+.5);
    f*=2.13;a*=.5;
  }
  return v;
}
var _roughTex=null,_normalTex=null,_dotTex=null;
function roughTex(){
  if(_roughTex)return _roughTex;
  var c=noiseCanvas(256,function(x,y){
    var v=165+Math.floor(fbm(x,y)*80);return[v,v,v];
  });
  _roughTex=new THREE.CanvasTexture(c);
  _roughTex.wrapS=_roughTex.wrapT=THREE.RepeatWrapping;
  _roughTex.repeat.set(3,3);return _roughTex;
}
function normalTex(){
  if(_normalTex)return _normalTex;
  var e=.012;
  var c=noiseCanvas(256,function(x,y){
    var dx=(fbm(x+e,y)-fbm(x-e,y))*2.2, dy=(fbm(x,y+e)-fbm(x,y-e))*2.2;
    var inv=1/Math.sqrt(dx*dx+dy*dy+1);
    return [(-dx*inv*.5+.5)*255,(dy*inv*.5+.5)*255,(inv*.5+.5)*255];
  });
  _normalTex=new THREE.CanvasTexture(c);
  _normalTex.wrapS=_normalTex.wrapT=THREE.RepeatWrapping;
  _normalTex.repeat.set(3,3);return _normalTex;
}
var _albedoTex=null;
function albedoTex(){
  // variação de albedo: ruído claro multiplicado pela cor do material,
  // pra nenhuma superfície ficar cor sólida chapada
  if(_albedoTex)return _albedoTex;
  var c=noiseCanvas(256,function(x,y){
    var v=224+Math.floor(fbm(x*1.7,y*1.7)*31);
    var v2=224+Math.floor(fbm(x*1.7+9,y*1.7+4)*31);
    return [v,Math.min(255,v2+2),Math.min(255,v+5)];
  });
  _albedoTex=new THREE.CanvasTexture(c);
  _albedoTex.wrapS=_albedoTex.wrapT=THREE.RepeatWrapping;
  _albedoTex.repeat.set(2,2);return _albedoTex;
}
var _albedoCache={};
function albedoFor(geo){
  // superfície grande (chão, parede, pista): variação mais forte e
  // repetição proporcional ao tamanho, pra não virar mancha única
  var r=0;
  if(geo){if(!geo.boundingSphere)geo.computeBoundingSphere();
    r=geo.boundingSphere?geo.boundingSphere.radius:0;}
  if(r<=20)return albedoTex();
  var rep=Math.min(28,Math.max(6,Math.round(r/3)));
  if(_albedoCache[rep])return _albedoCache[rep];
  var c=noiseCanvas(256,function(x,y){
    var v=196+Math.floor(fbm(x*2.3,y*2.3)*59);
    var v2=196+Math.floor(fbm(x*2.3+7,y*2.3+3)*59);
    return [v,Math.min(255,v2+3),Math.min(255,v+6)];
  });
  var t=new THREE.CanvasTexture(c);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);
  _albedoCache[rep]=t;return t;
}
function dotTex(){
  if(_dotTex)return _dotTex;
  var c=document.createElement("canvas");c.width=c.height=64;
  var x=c.getContext("2d");
  var g=x.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,"rgba(255,255,255,1)");
  g.addColorStop(.4,"rgba(255,255,255,.55)");
  g.addColorStop(1,"rgba(255,255,255,0)");
  x.fillStyle=g;x.fillRect(0,0,64,64);
  _dotTex=new THREE.CanvasTexture(c);return _dotTex;
}

/* ---------- ambiente PBR (PMREM de um céu gerado) ---------- */
function makeEnvironment(renderer,bg){
  try{
    var c=document.createElement("canvas");c.width=512;c.height=256;
    var x=c.getContext("2d");
    var top=bg.clone().multiplyScalar(.72), hor=bg.clone().lerp(new THREE.Color(0xffffff),.45);
    var g=x.createLinearGradient(0,0,0,256);
    g.addColorStop(0,"#"+top.getHexString());
    g.addColorStop(.48,"#"+hor.getHexString());
    g.addColorStop(.55,"#8a8f7a");
    g.addColorStop(1,"#4c4a42");
    x.fillStyle=g;x.fillRect(0,0,512,256);
    var sun=x.createRadialGradient(360,70,2,360,70,90);
    sun.addColorStop(0,"rgba(255,250,220,1)");
    sun.addColorStop(.15,"rgba(255,240,190,.85)");
    sun.addColorStop(1,"rgba(255,240,190,0)");
    x.fillStyle=sun;x.fillRect(0,0,512,256);
    var tex=new THREE.CanvasTexture(c);
    tex.mapping=THREE.EquirectangularReflectionMapping;
    var pm=new THREE.PMREMGenerator(renderer);
    var env=pm.fromEquirectangular(tex).texture;
    tex.dispose();pm.dispose();
    return env;
  }catch(e){return null;}
}

/* ---------- conversão Lambert -> Standard (PBR) com sincronia ---------- */
var matPairs=[];           // {from, to} p/ sincronizar cor/emissivo
var matCache=new WeakMap();
function pbrMaterial(m,geo){
  if(!m||m.userData.__wilPbr)return m;
  var hasUv=!!(geo&&geo.attributes&&geo.attributes.uv);
  if(m.isMeshBasicMaterial){
    // básico (janela acesa, letreiro, céu): só variação de albedo,
    // sem virar PBR pra não apagar o brilho próprio
    if(hasUv&&!m.map){m.map=albedoFor(geo);m.needsUpdate=true;stats.albedo++;}
    m.userData.__wilPbr=1;return m;
  }
  if(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial){
    if(hasUv&&!m.map){m.map=albedoFor(geo);stats.albedo++;}
    if(!m.roughnessMap)m.roughnessMap=roughTex();
    if(!m.normalMap){m.normalMap=normalTex();m.normalScale=new THREE.Vector2(.35,.35);}
    if(m.envMapIntensity===1)m.envMapIntensity=.55;
    m.userData.__wilPbr=1;m.needsUpdate=true;stats.converted++;
    return m;
  }
  if(m.isMeshLambertMaterial||m.isMeshPhongMaterial){
    if(matCache.has(m))return matCache.get(m);
    var n=new THREE.MeshStandardMaterial({
      color:m.color?m.color.clone():0xffffff,
      map:m.map||(hasUv?albedoFor(geo):null), emissive:m.emissive?m.emissive.clone():0x000000,
      emissiveMap:m.emissiveMap||null, alphaMap:m.alphaMap||null,
      transparent:!!m.transparent, opacity:(m.opacity==null?1:m.opacity),
      side:m.side, vertexColors:!!m.vertexColors,
      roughness:.82, metalness:.04, envMapIntensity:.5,
      roughnessMap:roughTex(), normalMap:normalTex()
    });
    n.normalScale=new THREE.Vector2(.3,.3);
    if(m.flatShading)n.flatShading=true;
    n.userData.__wilPbr=1;
    matCache.set(m,n);matPairs.push({from:m,to:n});stats.converted++;
    return n;
  }
  return m;
}
function syncMaterials(){
  for(var i=0;i<matPairs.length;i++){
    var a=matPairs[i].from,b=matPairs[i].to;
    if(a.color&&b.color)b.color.copy(a.color);
    if(a.emissive&&b.emissive)b.emissive.copy(a.emissive);
    if(a.opacity!==b.opacity)b.opacity=a.opacity;
    if(a.transparent!==b.transparent)b.transparent=a.transparent;
    if(a.map&&a.map!==b.map){b.map=a.map;b.needsUpdate=true;}
  }
}

/* ---------- céu: dispersão atmosférica ---------- */
function makeSky(bg,sunDir){
  var uni={
    uTop:{value:bg.clone().multiplyScalar(.68)},
    uHor:{value:bg.clone().lerp(new THREE.Color(0xffffff),.5)},
    uGround:{value:bg.clone().multiplyScalar(.55)},
    uSunDir:{value:sunDir.clone()},
    uSunCol:{value:new THREE.Color(P.sky==="noite"||P.sky==="espaco"?0xbcd4ff:0xfff0c0)},
    uSunI:{value:P.sky==="espaco"?.25:(P.sky==="noite"?.5:1)}
  };
  var mat=new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,fog:false,uniforms:uni,
    vertexShader:"varying vec3 vDir;void main(){vDir=normalize(position);"+
      "vec4 mv=modelViewMatrix*vec4(position,1.0);"+
      "gl_Position=projectionMatrix*mv;}",
    fragmentShader:[
      "varying vec3 vDir;uniform vec3 uTop,uHor,uGround,uSunDir,uSunCol;",
      "uniform float uSunI;",
      "void main(){",
      " float h=normalize(vDir).y;",
      " float ray=pow(clamp(1.0-max(h,0.0),0.0,1.0),2.6);", // Rayleigh: horizonte claro
      " vec3 col=mix(uTop,uHor,ray);",
      " col=mix(col,uGround,smoothstep(0.0,-0.18,h));",
      " float s=max(dot(normalize(vDir),normalize(uSunDir)),0.0);",
      " col+=uSunCol*(pow(s,350.0)*1.6+pow(s,24.0)*.38+pow(s,4.0)*.12)*uSunI;",
      " gl_FragColor=vec4(col,1.0);}"
    ].join("\n")
  });
  var mesh=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),mat);
  mesh.frustumCulled=false;mesh.renderOrder=-10;mesh.userData.__wil=1;
  mesh.raycast=function(){};
  return {mesh:mesh,uni:uni};
}

/* ---------- geometria procedural: nuvens deslocadas ---------- */
function makeClouds(count){
  var geo=new THREE.IcosahedronGeometry(1,2);
  var pos=geo.attributes.position,v=new THREE.Vector3();
  for(var i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);
    var n=fbm(v.x*.5+.5,v.y*.5+v.z*.3);
    v.multiplyScalar(.78+n*.5);v.y*=.55;
    pos.setXYZ(i,v.x,v.y,v.z);
  }
  geo.computeVertexNormals();
  var mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,
    metalness:0,transparent:true,opacity:.82,flatShading:true,
    emissive:0x8899aa,emissiveIntensity:.18});
  var inst=new THREE.InstancedMesh(geo,mat,count);
  var r=rng(1234567),m=new THREE.Matrix4(),q=new THREE.Quaternion(),
      e=new THREE.Euler(),s=new THREE.Vector3(),p=new THREE.Vector3();
  for(var j=0;j<count;j++){
    var a=r()*Math.PI*2,d=90+r()*190;
    p.set(Math.cos(a)*d,42+r()*38,Math.sin(a)*d);
    e.set(0,r()*Math.PI,0);q.setFromEuler(e);
    var sc=7+r()*13;s.set(sc,sc*.62,sc*.8);
    m.compose(p,q,s);inst.setMatrixAt(j,m);
  }
  inst.instanceMatrix.needsUpdate=true;
  inst.frustumCulled=false;inst.userData.__wil=1;inst.raycast=function(){};
  stats.clouds=count;
  return inst;
}

/* ---------- geometria procedural: espalhamento no chão ---------- */
function makeScatter(kind){
  var count=kind==="pedra"?130:260;
  var geo;
  if(kind==="pedra"){
    geo=new THREE.IcosahedronGeometry(.32,0);
    var pos=geo.attributes.position,v=new THREE.Vector3(),r0=rng(99);
    for(var i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i);
      v.multiplyScalar(.7+r0()*.6);v.y*=.6;
      pos.setXYZ(i,v.x,v.y,v.z);
    }
    geo.computeVertexNormals();
  }else{
    geo=new THREE.ConeGeometry(.16,.55,5);
    geo.translate(0,.24,0);
  }
  var mat=new THREE.MeshStandardMaterial({
    color:kind==="pedra"?0x8d8d94:0x3f9e4d,roughness:.95,metalness:0,
    flatShading:true});
  var inst=new THREE.InstancedMesh(geo,mat,count);
  var r=rng(424242),m=new THREE.Matrix4(),q=new THREE.Quaternion(),
      e=new THREE.Euler(),s=new THREE.Vector3(),p=new THREE.Vector3(),
      col=new THREE.Color();
  for(var j=0;j<count;j++){
    var a=r()*Math.PI*2,d=6+Math.pow(r(),.7)*95;
    p.set(Math.cos(a)*d,kind==="pedra"?.08:0,Math.sin(a)*d);
    e.set(0,r()*Math.PI*2,0);q.setFromEuler(e);
    var sc=.45+r()*.65;s.set(sc,sc*(0.8+r()*.7),sc);
    m.compose(p,q,s);inst.setMatrixAt(j,m);
    col.setHSL(kind==="pedra"?.6:.29,.45,.32+r()*.22);
    if(inst.setColorAt)inst.setColorAt(j,col);
  }
  inst.instanceMatrix.needsUpdate=true;
  if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
  inst.frustumCulled=false;inst.userData.__wil=1;inst.raycast=function(){};
  stats.scatter=count;
  return inst;
}

/* ---------- partículas ambientes ---------- */
function makeParticles(count,color,additive){
  var geo=new THREE.BufferGeometry();
  var pos=new Float32Array(count*3),seed=new Float32Array(count);
  var r=rng(777);
  for(var i=0;i<count;i++){
    pos[i*3]=(r()-.5)*70;pos[i*3+1]=r()*16;pos[i*3+2]=(r()-.5)*70;
    seed[i]=r()*100;
  }
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  var mat=new THREE.PointsMaterial({color:color,size:.16,map:dotTex(),
    transparent:true,opacity:additive?.85:.5,depthWrite:false,
    blending:additive?THREE.AdditiveBlending:THREE.NormalBlending,
    sizeAttenuation:true});
  var pts=new THREE.Points(geo,mat);
  pts.frustumCulled=false;pts.userData.__wil=1;pts.raycast=function(){};
  pts.userData.seed=seed;pts.userData.base=pos.slice();
  stats.particles=count;
  return pts;
}
function updateParticles(pts,t,camPos){
  var pos=pts.geometry.attributes.position,base=pts.userData.base,
      seed=pts.userData.seed;
  for(var i=0;i<pos.count;i++){
    var s=seed[i];
    var x=base[i*3]+Math.sin(t*.25+s)*1.6+t*.35;
    var y=base[i*3+1]+Math.sin(t*.5+s*1.7)*.8;
    var z=base[i*3+2]+Math.cos(t*.2+s)*1.6;
    // envolve ao redor da câmera (caixa de 70)
    x=((x-camPos.x+35)%70+70)%70-35+camPos.x;
    z=((z-camPos.z+35)%70+70)%70-35+camPos.z;
    pos.setXYZ(i,x,y,z);
  }
  pos.needsUpdate=true;
}

/* ---------- reflexo planar (câmera espelhada + clip oblíquo) ---------- */
function makeReflection(renderer){
  var rt=new THREE.WebGLRenderTarget(256,256,
    {minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter});
  var uni={
    tReflect:{value:rt.texture},
    uTexMat:{value:new THREE.Matrix4()},
    uStrength:{value:P.refl},
    uCamPos:{value:new THREE.Vector3()}
  };
  var mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,fog:false,uniforms:uni,
    vertexShader:[
      "uniform mat4 uTexMat;varying vec4 vUv4;varying vec3 vWorld;",
      "void main(){vec4 wp=modelMatrix*vec4(position,1.0);vWorld=wp.xyz;",
      " vUv4=uTexMat*vec4(position,1.0);",
      " gl_Position=projectionMatrix*viewMatrix*wp;}"
    ].join("\n"),
    fragmentShader:[
      "uniform sampler2D tReflect;uniform float uStrength;",
      "uniform vec3 uCamPos;varying vec4 vUv4;varying vec3 vWorld;",
      "void main(){",
      " vec2 uv=vUv4.xy/max(vUv4.w,0.0001);",
      " if(uv.x<0.0||uv.x>1.0||uv.y<0.0||uv.y>1.0)discard;",
      " vec3 viewDir=normalize(uCamPos-vWorld);",
      " float fres=pow(1.0-max(viewDir.y,0.0),1.6);", // forte no ângulo rasante
      " float dist=length(uCamPos-vWorld);",
      " float fade=1.0-smoothstep(55.0,130.0,dist);",
      " vec3 col=texture2D(tReflect,uv).rgb;",
      " gl_FragColor=vec4(col,uStrength*(0.25+0.75*fres)*fade);}"
    ].join("\n")
  });
  var mesh=new THREE.Mesh(new THREE.PlaneGeometry(320,320),mat);
  mesh.rotation.x=-Math.PI/2;mesh.position.y=.03;
  mesh.renderOrder=2;mesh.frustumCulled=false;mesh.userData.__wil=1;
  mesh.raycast=function(){};
  return {rt:rt,mesh:mesh,uni:uni,vc:new THREE.PerspectiveCamera(),
    frame:0};
}
var _rp=new THREE.Plane(),_rn=new THREE.Vector3(),_rpos=new THREE.Vector3(),
    _camP=new THREE.Vector3(),_look=new THREE.Vector3(),_view=new THREE.Vector3(),
    _rot=new THREE.Matrix4(),_clip=new THREE.Vector4(),_qv=new THREE.Vector4(),
    _proj=new THREE.Matrix4();
function renderReflection(st,renderer,scene,camera,origRender){
  var R=st.refl;if(!R||!qc().refl)return;
  R.frame++;
  if(Q==="medio"&&(R.frame%2===0))return; // médio: a cada 2 frames
  var size=qc().refl;
  if(R.rt.width!==size)R.rt.setSize(size,size);
  R.mesh.position.x=camera.position.x;
  R.mesh.position.z=camera.position.z;
  R.mesh.updateMatrixWorld();
  _rn.set(0,1,0);_rpos.set(camera.position.x,.03,camera.position.z);
  _camP.setFromMatrixPosition(camera.matrixWorld);
  if(_camP.y<=.05)return;
  _rot.extractRotation(camera.matrixWorld);
  _look.set(0,0,-1).applyMatrix4(_rot).add(_camP);
  _view.subVectors(_rpos,_camP);
  _view.reflect(_rn).negate();
  var vc=R.vc;
  vc.position.copy(_rpos).add(_view);
  _look.sub(_rpos).reflect(_rn).add(_rpos);
  vc.up.set(0,1,0).applyMatrix4(_rot).reflect(_rn);
  vc.lookAt(_look);
  vc.near=camera.near;vc.far=camera.far;
  vc.updateMatrixWorld();vc.projectionMatrix.copy(camera.projectionMatrix);
  R.uni.uTexMat.value.set(.5,0,0,.5, 0,.5,0,.5, 0,0,.5,.5, 0,0,0,1);
  R.uni.uTexMat.value.multiply(vc.projectionMatrix);
  R.uni.uTexMat.value.multiply(vc.matrixWorldInverse);
  R.uni.uTexMat.value.multiply(R.mesh.matrixWorld);
  _rp.setFromNormalAndCoplanarPoint(_rn,_rpos);
  _rp.applyMatrix4(vc.matrixWorldInverse);
  _clip.set(_rp.normal.x,_rp.normal.y,_rp.normal.z,_rp.constant);
  _proj.copy(vc.projectionMatrix);
  _qv.x=(Math.sign(_clip.x)+_proj.elements[8])/_proj.elements[0];
  _qv.y=(Math.sign(_clip.y)+_proj.elements[9])/_proj.elements[5];
  _qv.z=-1;_qv.w=(1+_proj.elements[10])/_proj.elements[14];
  _clip.multiplyScalar(2/_clip.dot(_qv));
  _proj.elements[2]=_clip.x;_proj.elements[6]=_clip.y;
  _proj.elements[10]=_clip.z+1-.003;_proj.elements[14]=_clip.w;
  vc.projectionMatrix.copy(_proj);
  var hidden=[];
  [R.mesh,st.sky&&st.sky.mesh,st.particles,st.clouds].forEach(function(o){
    if(o&&o.visible){o.visible=false;hidden.push(o);}
  });
  var prevRT=renderer.getRenderTarget();
  renderer.setRenderTarget(R.rt);
  renderer.state.buffers.depth.setMask(true);
  if(renderer.autoClear===false)renderer.clear();
  origRender.call(renderer,scene,vc);
  renderer.setRenderTarget(prevRT);
  hidden.forEach(function(o){o.visible=true;});
  R.uni.uCamPos.value.copy(_camP);
  stats.reflFrames++;
}

/* ---------- pós: AO (profundidade) + motion blur + FXAA leve ---------- */
function makePost(renderer){
  var webgl2=!!(renderer.capabilities&&renderer.capabilities.isWebGL2);
  var hdr=webgl2&&renderer.extensions&&renderer.extensions.get("EXT_color_buffer_float");
  function rt(w,h,depth){
    var t=new THREE.WebGLRenderTarget(w,h,{
      type:THREE.UnsignedByteType,
      format:THREE.RGBAFormat,minFilter:THREE.LinearFilter,
      magFilter:THREE.LinearFilter,depthBuffer:!!depth,stencilBuffer:false});
    if(depth&&webgl2){
      t.depthTexture=new THREE.DepthTexture(w,h);
    }
    return t;
  }
  var sceneRT=rt(2,2,true),accumA=rt(2,2,false),accumB=rt(2,2,false);
  var tri=new THREE.BufferGeometry();
  tri.setAttribute("position",new THREE.BufferAttribute(
    new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
  tri.setAttribute("uv",new THREE.BufferAttribute(
    new Float32Array([0,0,2,0,0,2]),2));
  var fsCam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
  var fsScene=new THREE.Scene();
  var fsMesh=new THREE.Mesh(tri,null);fsMesh.frustumCulled=false;
  fsScene.add(fsMesh);
  var VERT="varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.0,1.0);}";
  var compMat=new THREE.ShaderMaterial({vertexShader:VERT,depthTest:false,
    depthWrite:false,
    uniforms:{tColor:{value:null},tDepth:{value:null},tPrev:{value:null},
      uTexel:{value:new THREE.Vector2()},uNear:{value:.1},uFar:{value:300},
      uAO:{value:.38},uTaps:{value:8},uBlend:{value:1},uHasDepth:{value:webgl2?1:0},
      uBloom:{value:.5}},
    fragmentShader:[
      "varying vec2 vUv;",
      "uniform sampler2D tColor,tDepth,tPrev;",
      "uniform vec2 uTexel;uniform float uNear,uFar,uAO,uTaps,uBlend,uHasDepth,uBloom;",
      "float viewZ(vec2 uv){float d=texture2D(tDepth,uv).x;",
      " return (uNear*uFar)/((uFar-uNear)*d-uFar);}", // negativo p/ frente
      "void main(){",
      " vec3 col=texture2D(tColor,vUv).rgb;",
      // FXAA leve: mistura com vizinhos onde há borda de luminância
      " vec3 n=texture2D(tColor,vUv+vec2(0.0,uTexel.y)).rgb;",
      " vec3 s=texture2D(tColor,vUv-vec2(0.0,uTexel.y)).rgb;",
      " vec3 e=texture2D(tColor,vUv+vec2(uTexel.x,0.0)).rgb;",
      " vec3 w=texture2D(tColor,vUv-vec2(uTexel.x,0.0)).rgb;",
      " float lc=dot(col,vec3(.299,.587,.114));",
      " float range=max(max(dot(n,vec3(.299,.587,.114)),dot(s,vec3(.299,.587,.114))),",
      "             max(dot(e,vec3(.299,.587,.114)),dot(w,vec3(.299,.587,.114))))",
      "            -min(min(dot(n,vec3(.299,.587,.114)),dot(s,vec3(.299,.587,.114))),",
      "             min(dot(e,vec3(.299,.587,.114)),dot(w,vec3(.299,.587,.114))));",
      " float fx=smoothstep(.08,.35,range)*.45;",
      " col=mix(col,(n+s+e+w)*.25,fx);",
      // oclusão de ambiente a partir da profundidade
      " if(uHasDepth>.5&&uAO>0.0){",
      "  float d0=texture2D(tDepth,vUv).x;",
      "  if(d0<0.9999){",
      "   float z0=-viewZ(vUv);float occ=0.0;",
      "   float radius=7.0;",
      "   for(int i=0;i<12;i++){",
      "    if(float(i)>=uTaps)break;",
      "    float a=float(i)*2.39996;", // espiral áurea
      "    float rr=radius*(0.35+0.65*float(i)/12.0);",
      "    vec2 off=vec2(cos(a),sin(a))*rr*uTexel;",
      "    float zn=-viewZ(vUv+off);",
      "    float diff=z0-zn;", // vizinho mais perto = oclui
      "    occ+=smoothstep(0.02,0.55,diff)*exp(-abs(diff)*.35);",
      "   }",
      "   occ/=max(uTaps,1.0);",
      "   col*=1.0-clamp(occ*uAO*2.2,0.0,.42);",
      "  }",
      " }",
      // bloom leve: halo só onde a cena já é clara (sol, farol, letreiro)
      " if(uBloom>0.0){",
      "  vec3 glow=vec3(0.0);",
      "  for(int i=0;i<8;i++){",
      "   float a=float(i)*0.785398;",
      "   vec2 off=vec2(cos(a),sin(a))*6.0*uTexel;",
      "   vec3 c=texture2D(tColor,vUv+off).rgb;",
      "   float lum=dot(c,vec3(.299,.587,.114));",
      "   glow+=c*max(lum-0.72,0.0);",
      "  }",
      "  col+=glow*0.125*uBloom*1.6;",
      " }",
      // exposição, contraste e saturação moderados
      " col*=1.04;",
      " col=(col-0.5)*1.07+0.5;",
      " float lum2=dot(col,vec3(.299,.587,.114));",
      " col=mix(vec3(lum2),col,1.06);",
      // desfoque de movimento: acumulação com o frame anterior
      " vec3 prev=texture2D(tPrev,vUv).rgb;",
      " col=mix(prev,col,uBlend);",
      " gl_FragColor=vec4(col,1.0);}"
    ].join("\n")});
  var copyMat=new THREE.ShaderMaterial({vertexShader:VERT,depthTest:false,
    depthWrite:false,
    uniforms:{tColor:{value:null},uToSRGB:{value:0}},
    fragmentShader:[
      "varying vec2 vUv;uniform sampler2D tColor;uniform float uToSRGB;",
      "void main(){vec3 c=texture2D(tColor,vUv).rgb;",
      " if(uToSRGB>.5)c=mix(c*12.92,1.055*pow(max(c,vec3(0.0)),vec3(1.0/2.4))-.055,",
      "   step(vec3(.0031308),c));",
      " gl_FragColor=vec4(c,1.0);}"
    ].join("\n")});
  return {sceneRT:sceneRT,accumA:accumA,accumB:accumB,fsScene:fsScene,
    fsCam:fsCam,fsMesh:fsMesh,compMat:compMat,copyMat:copyMat,
    w:0,h:0,hasPrev:false,prevPos:new THREE.Vector3(),
    prevQuat:new THREE.Quaternion(),first:true};
}
function postRender(st,renderer,scene,camera,origRender){
  var post=st.post;
  var size=new THREE.Vector2();
  renderer.getDrawingBufferSize(size);
  var W=Math.max(2,size.x|0),H=Math.max(2,size.y|0);
  if(post.w!==W||post.h!==H){
    post.sceneRT.setSize(W,H);post.accumA.setSize(W,H);post.accumB.setSize(W,H);
    post.w=W;post.h=H;post.hasPrev=false;
  }
  var prevRT=renderer.getRenderTarget();
  renderer.setRenderTarget(post.sceneRT);
  if(renderer.autoClear===false)renderer.clear();
  origRender.call(renderer,scene,camera);
  // velocidade da câmera -> força do motion blur
  var blend=1;
  if(!post.first&&qc().motion>0){
    var dp=camera.position.distanceTo(post.prevPos);
    var dq=post.prevQuat.angleTo(camera.quaternion);
    var speed=dp*2.2+dq*7;
    blend=THREE.MathUtils.clamp(1-speed,1-qc().motion,1);
    if(speed<.004)blend=1;
  }
  post.prevPos.copy(camera.position);
  post.prevQuat.copy(camera.quaternion);
  post.first=false;
  var u=post.compMat.uniforms;
  u.tColor.value=post.sceneRT.texture;
  u.tDepth.value=post.sceneRT.depthTexture||null;
  u.tPrev.value=post.accumA.texture;
  u.uTexel.value.set(1/W,1/H);
  u.uNear.value=camera.near;u.uFar.value=camera.far;
  u.uTaps.value=qc().aoTaps;
  u.uBloom.value=qc().bloom;
  u.uBlend.value=post.hasPrev?blend:1;
  post.fsMesh.material=post.compMat;
  renderer.setRenderTarget(post.accumB);
  origRender.call(renderer,post.fsScene,post.fsCam);
  post.copyMat.uniforms.tColor.value=post.accumB.texture;
  post.copyMat.uniforms.uToSRGB.value=
    (renderer.outputEncoding===THREE.sRGBEncoding)?1:0;
  post.fsMesh.material=post.copyMat;
  renderer.setRenderTarget(prevRT);
  origRender.call(renderer,post.fsScene,post.fsCam);
  var tmp=post.accumA;post.accumA=post.accumB;post.accumB=tmp;
  post.hasPrev=true;
  stats.postFrames++;
}

/* ---------- preparo da cena (uma vez + revisões periódicas) ---------- */
function sceneBackground(scene){
  if(scene.background&&scene.background.isColor)return scene.background.clone();
  if(scene.fog&&scene.fog.color)return scene.fog.color.clone();
  return new THREE.Color(0x87ceeb);
}
function findSunDir(scene){
  var dir=null;
  scene.traverse(function(o){
    if(!dir&&o.isDirectionalLight&&o.position.lengthSq()>0)
      dir=o.position.clone().normalize();
  });
  return dir||new THREE.Vector3(.45,.75,.35).normalize();
}
function setupLightAndFog(st,renderer,scene,camera,bg){
  // fog atmosférico onde o jogo não tem (interno fica sem, de propósito)
  if(!scene.fog&&P.sky&&P.sky!=="interno"){
    var dens=P.sky==="noite"?.0045:(P.sky==="espaco"?.0012:.0028);
    scene.fog=new THREE.FogExp2(bg.clone(),dens);
    st.addedFog=true;stats.addedFog++;
  }
  // sombra suave: PCFSoft + viés ajustado; liga a direcional se
  // nenhuma projeta sombra no jogo
  var lights=[];
  scene.traverse(function(o){if(o.isDirectionalLight)lights.push(o);});
  if(!lights.length)return;
  if(!renderer.shadowMap.enabled){
    renderer.shadowMap.enabled=true;
    scene.traverse(function(o){
      if(o.material)(Array.isArray(o.material)?o.material:[o.material])
        .forEach(function(m){m.needsUpdate=true;});
    });
  }
  renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  var light=lights.filter(function(l){return l.castShadow;})[0]||
    lights.slice().sort(function(a,b){return b.intensity-a.intensity;})[0];
  st.sunLight=light;
  if(!light.castShadow){
    light.castShadow=true;st.addedShadow=true;stats.addedShadow++;
    scene.updateMatrixWorld(true);
    var tmp=new THREE.Box3(),sph=new THREE.Sphere();
    scene.traverse(function(o){
      if(o.isMesh&&!o.userData.__wil&&o.geometry){
        if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
        sph.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
        if(isFinite(sph.center.x)&&sph.radius<400){
          tmp.expandByPoint(new THREE.Vector3(
            sph.center.x-sph.radius,sph.center.y-sph.radius,sph.center.z-sph.radius));
          tmp.expandByPoint(new THREE.Vector3(
            sph.center.x+sph.radius,sph.center.y+sph.radius,sph.center.z+sph.radius));
        }
      }
    });
    var size=tmp.getSize(new THREE.Vector3());
    var radius=Math.max(18,Math.min(90,Math.max(size.x,size.z)*.6||30));
    var cam=light.shadow.camera;
    cam.left=-radius;cam.right=radius;cam.top=radius;cam.bottom=-radius;
    cam.near=.5;cam.far=radius*4+120;cam.updateProjectionMatrix();
  }
  light.shadow.bias=-0.0004;
  light.shadow.normalBias=.03;
  applyShadowQuality(st);
}
function applyShadowQuality(st){
  var light=st.sunLight;if(!light)return;
  if(st.addedShadow)light.castShadow=(Q!=="baixo");
  var target=qc().shadow,cur=light.shadow.mapSize.x;
  if(cur!==target){
    light.shadow.mapSize.set(target,target);
    if(light.shadow.map){light.shadow.map.dispose();light.shadow.map=null;}
  }
}
function enhanceScene(st,renderer,scene,camera){
  var bg=sceneBackground(scene);
  setupLightAndFog(st,renderer,scene,camera,bg);
  if(!scene.environment){
    var env=makeEnvironment(renderer,bg);
    if(env)scene.environment=env;
  }
  if(P.sky&&!st.sky){
    st.sky=makeSky(bg,findSunDir(scene));
    var r=Math.min((camera.far||300)*.92,900);
    st.sky.mesh.scale.setScalar(Math.max(r,60));
    scene.add(st.sky.mesh);
  }
  if(P.clouds&&!st.clouds){
    st.clouds=makeClouds(Math.round(46*qc().clouds));
    scene.add(st.clouds);
  }
  if(P.scatter&&!st.scatter){
    st.scatter=makeScatter(P.scatter);
    scene.add(st.scatter);
  }
  if(!st.particles){
    var additive=(P.sky==="noite"||P.sky==="espaco");
    st.particles=makeParticles(Math.round(320*qc().part),P.part,additive);
    scene.add(st.particles);
  }
  if(P.refl>0&&!st.refl){
    st.refl=makeReflection(renderer);
    scene.add(st.refl.mesh);
  }
  if(!st.post)st.post=makePost(renderer);
  st.scene=scene;
}

/* ---------- geometria detalhada: nada de primitivo pelado ---------- */
var geoCache={},geoBudget=260;
function cachedGeo(key,make){
  if(geoCache[key])return geoCache[key];
  if(geoBudget--<=0)return null;
  var g=make();geoCache[key]=g;return g;
}
function roundedBox(w,h,d){
  // caixa com chanfro procedural: projeta os vértices numa caixa
  // arredondada, mantendo as dimensões e os UVs originais
  var r=Math.min(w,h,d)*.16;
  var g=new THREE.BoxGeometry(w,h,d,4,4,4);
  var pos=g.attributes.position,ix=w/2-r,iy=h/2-r,iz=d/2-r;
  for(var i=0;i<pos.count;i++){
    var x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
    var cx=Math.max(-ix,Math.min(ix,x)),cy=Math.max(-iy,Math.min(iy,y)),
        cz=Math.max(-iz,Math.min(iz,z));
    var dx=x-cx,dy=y-cy,dz=z-cz,len=Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(len>0.0001)pos.setXYZ(i,cx+dx/len*r,cy+dy/len*r,cz+dz/len*r);
  }
  var flat=g.toNonIndexed?g.toNonIndexed():g;
  flat.computeVertexNormals(); // facetas do chanfro leem como detalhe
  return flat;
}
function detailedGeometry(geo){
  if(!geo||!geo.parameters||geo.userData.__wilDetailed)return geo;
  var p=geo.parameters,t=geo.type,out=null;
  try{
    if(t==="SphereGeometry"&&(p.widthSegments<24||p.heightSegments<18)){
      out=cachedGeo("s"+p.radius+"_"+(p.phiLength||6.283),function(){
        return new THREE.SphereGeometry(p.radius,28,20,
          p.phiStart||0,p.phiLength||Math.PI*2,
          p.thetaStart||0,p.thetaLength||Math.PI);});
      if(out)stats.smoothed++;
    }else if(t==="CylinderGeometry"&&p.radialSegments<20){
      out=cachedGeo("c"+[p.radiusTop,p.radiusBottom,p.height,p.openEnded].join("_"),
        function(){return new THREE.CylinderGeometry(p.radiusTop,p.radiusBottom,
          p.height,28,1,!!p.openEnded,p.thetaStart||0,p.thetaLength||Math.PI*2);});
      if(out)stats.smoothed++;
    }else if(t==="ConeGeometry"&&p.radialSegments<20){
      out=cachedGeo("k"+p.radius+"_"+p.height,function(){
        return new THREE.ConeGeometry(p.radius,p.height,28,1,!!p.openEnded);});
      if(out)stats.smoothed++;
    }else if(t==="TorusGeometry"&&(p.radialSegments<14||p.tubularSegments<32)){
      out=cachedGeo("t"+p.radius+"_"+p.tube,function(){
        return new THREE.TorusGeometry(p.radius,p.tube,16,40,p.arc||Math.PI*2);});
      if(out)stats.smoothed++;
    }else if(t==="BoxGeometry"){
      var mx=Math.max(p.width,p.height,p.depth),
          mn=Math.min(p.width,p.height,p.depth);
      // chanfro só em peça de verdade: laje/parede/chão fino fica reto
      // pra não abrir vão entre tiles nem mudar a leitura do cenário
      if(mx<=30&&mn>mx*.12){
        out=cachedGeo("b"+[p.width,p.height,p.depth].join("_"),function(){
          return roundedBox(p.width,p.height,p.depth);});
        if(out)stats.bevelled++;
      }
    }
  }catch(e){out=null;}
  if(out){out.userData.__wilDetailed=1;return out;}
  geo.userData.__wilDetailed=1;return geo;
}

function sweepScene(scene,st){
  // PBR nos materiais novos + frustum culling conferido
  scene.traverse(function(o){
    if(o.userData.__wil)return;
    if(o.isMesh||o.isInstancedMesh){
      if(o.isMesh&&!o.isSkinnedMesh&&o.geometry)
        o.geometry=detailedGeometry(o.geometry);
      if(o.material){
        var geo=o.geometry;
        if(Array.isArray(o.material))
          o.material=o.material.map(function(m){return pbrMaterial(m,geo);});
        else o.material=pbrMaterial(o.material,geo);
      }
      // contato com o chão: recebe sombra sempre; projeta quando a
      // sombra foi ligada por nós (jogo sem sombra própria)
      if(o.isMesh){
        var mats=Array.isArray(o.material)?o.material:[o.material];
        var opaque=mats.every(function(m){return m&&!m.transparent&&
          (m.opacity==null||m.opacity>=.95)&&!m.isMeshBasicMaterial;});
        if(opaque){
          o.receiveShadow=true;
          if(o.geometry&&!o.geometry.boundingSphere)
            o.geometry.computeBoundingSphere();
          var bigPlane=o.geometry&&o.geometry.type==="PlaneGeometry"&&
            o.geometry.boundingSphere&&o.geometry.boundingSphere.radius>15;
          if(st&&st.addedShadow&&!bigPlane)o.castShadow=true;
        }
      }
      if(o.isInstancedMesh){
        o.frustumCulled=false; // instâncias espalhadas: esfera da geometria não cobre
      }else if(o.geometry){
        if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
        // respeita quem o jogo desligou de propósito (céu, feixes);
        // o resto fica com culling ligado: atrás da câmera some
        if(o.frustumCulled!==false)o.frustumCulled=true;
      }
      stats.culledChecked++;
    }
  });
}

/* ---------- botão de qualidade ---------- */
function makeButton(){
  if(document.getElementById("wil-gfx-btn"))return;
  var b=document.createElement("button");
  b.id="wil-gfx-btn";b.type="button";
  var label={baixo:"Baixo",medio:"Médio",alto:"Alto"};
  function draw(){b.textContent="Gráficos: "+label[Q];}
  draw();
  b.style.cssText="position:fixed;left:8px;top:46%;transform:translateY(-50%);z-index:99999;"+
    "background:rgba(7,11,20,.5);color:#ffd27a;border:1px solid rgba(255,115,0,.55);"+
    "border-radius:999px;padding:4px 9px;font:600 11px system-ui,sans-serif;"+
    "opacity:.7;cursor:pointer;-webkit-tap-highlight-color:transparent";
  b.addEventListener("click",function(ev){
    ev.stopPropagation();
    Q=(Q==="baixo")?"medio":(Q==="medio")?"alto":"baixo";
    stats.quality=Q;stats.bloom=qc().bloom;
    if(window.__wilGfxApplyQ)window.__wilGfxApplyQ();
    try{localStorage.setItem("wil-gfx-q",Q);}catch(e){}
    draw();
    // partículas/nuvens mudam de contagem no próximo carregamento;
    // pós e reflexo respondem na hora
  });
  (document.body||document.documentElement).appendChild(b);
}
if(document.readyState==="loading")
  document.addEventListener("DOMContentLoaded",makeButton);
else makeButton();

/* ---------- envolve o WebGLRenderer ---------- */
var OrigRenderer=THREE.WebGLRenderer;
function WrappedRenderer(){
  var renderer=new (Function.prototype.bind.apply(OrigRenderer,
    [null].concat([].slice.call(arguments))))();
  var origRender=renderer.render.bind(renderer);
  var st={scene:null,sky:null,clouds:null,scatter:null,particles:null,
    refl:null,post:null,frame:0,failed:false,t0:performance.now(),
    addedFog:false,addedShadow:false,sunLight:null};
  window.__wilGfxApplyQ=function(){try{applyShadowQuality(st);}catch(e){}};
  renderer.render=function(scene,camera){
    if(st.failed)return origRender(scene,camera);
    try{
      var rt=renderer.getRenderTarget();
      var vp=renderer.getViewport(new THREE.Vector4());
      var size=new THREE.Vector2();renderer.getSize(size);
      var full=!rt&&vp.x<=1&&vp.y<=1&&
        vp.z>=size.x*.95&&vp.w>=size.y*.95;
      var isQuad=camera&&camera.isOrthographicCamera&&
        camera.left===-1&&camera.right===1&&camera.top===1;
      if(!full||isQuad||!scene||!camera||!camera.isPerspectiveCamera)
        return origRender(scene,camera);
      // render principal do jogo
      st.frame++;stats.frames++;
      if(!st.scene||st.scene!==scene){
        enhanceScene(st,renderer,scene,camera);
        sweepScene(scene,st);
      }else if(st.frame%45===0){
        sweepScene(scene,st);
      }
      syncMaterials();
      var t=(performance.now()-st.t0)/1000;
      if(st.sky){
        st.sky.mesh.position.copy(camera.position);
        if(st.frame%30===0){ // acompanha dia/noite do jogo
          var bg=sceneBackground(scene);
          st.sky.uni.uTop.value.lerp(bg.clone().multiplyScalar(.68),.25);
          st.sky.uni.uHor.value.lerp(
            bg.clone().lerp(new THREE.Color(0xffffff),.5),.25);
          st.sky.uni.uGround.value.lerp(bg.clone().multiplyScalar(.55),.25);
          if(st.addedFog&&scene.fog)scene.fog.color.lerp(bg,.25);
        }
      }
      if(st.clouds){
        st.clouds.position.x=camera.position.x;
        st.clouds.position.z=camera.position.z;
        st.clouds.rotation.y=t*.004;
      }
      if(st.particles)updateParticles(st.particles,t,camera.position);
      renderReflection(st,renderer,scene,camera,origRender);
      if(qc().post){
        postRender(st,renderer,scene,camera,origRender);
      }else{
        origRender(scene,camera);
      }
    }catch(err){
      stats.errors++;
      if(stats.errors>3){st.failed=true;console.warn("[graficos-wil] desligado:",err);}
      try{origRender(scene,camera);}catch(e2){}
    }
  };
  return renderer;
}
WrappedRenderer.prototype=OrigRenderer.prototype;
THREE.WebGLRenderer=WrappedRenderer;
})();
