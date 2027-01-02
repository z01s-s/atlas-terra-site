import{j as s,b as u,u as ne,C as se,c as A,d as ie}from"./fiber-J7p_Ub4s.js";import{a as le,P as ue,R as ce}from"./world-engine-ZCpSK7FD.js";import{d as X,i as de,j as fe,k as me,t as pe,o as ve,m as ge,n as he,q as K}from"./index-Dp9_qzv8.js";import"./webgl-kQQ_p8jz.js";import{fG as be,S as Y,C as S,g as q,D as xe,ax as $,bc as ye,av as we,I as Me,K as V,M as ke,V as Fe,eR as R,aa as je,b0 as qe,fd as D,a7 as E,b as ze,H as Se,U as Ge,am as Ce,A as _e,z as J,aT as Pe,ad as Re,bS as De,a8 as Ee,a9 as T}from"./webgl-core-DbVF1viP.js";import{W as Te}from"./WebGLContextMonitor-CUixxf6T.js";import"./atlas-three-utils-C6b8NbP5.js";const Be={base:"#2b4027",light:"#728b59",dark:"#142122",air:"#93bb73",terrain:"forest",fractured:!0},Le={base:"#756b5d",light:"#aaa089",dark:"#242331",air:"#a5a798",terrain:"industry"},Ae={base:"#655945",light:"#b08e6c",dark:"#302638",air:"#ca9c78",terrain:"alpine",fractured:!0},Ve={base:"#687446",light:"#c0af74",dark:"#314747",air:"#9cd7c7",terrain:"steppe"},We={base:"#9bb5bc",light:"#e9e6dc",dark:"#3a6378",air:"#abcbf6",terrain:"ice"},Ue={base:"#23212d",light:"#6e657b",dark:"#090914",air:"#765a98",terrain:"industry",fractured:!0},Oe={base:"#51545e",light:"#9daab3",dark:"#292830",air:"#9fc4d5",terrain:"alpine"},Ie={base:"#87563d",light:"#c48958",dark:"#4d292f",air:"#d7a681",terrain:"rust"},He={base:"#434627",light:"#7d8961",dark:"#202e29",air:"#a2bc67",terrain:"fog",fractured:!0},Ne={base:"#394961",light:"#979d9b",dark:"#3f2b4a",air:"#91a8d8",terrain:"scarred"},Xe={base:"#57483c",light:"#a48869",dark:"#302327",air:"#d9956e",terrain:"industry"},Ke={base:"#a27b4e",light:"#d5b681",dark:"#4a3132",air:"#e1b974",terrain:"desert"},Ye={base:"#46656e",light:"#799a9c",dark:"#202c42",air:"#8bb6d3",terrain:"industry"},$e={base:"#454854",light:"#a4a5aa",dark:"#151b29",air:"#a2abda",terrain:"moon"},Z={caliban:Be,chemos:Le,olympia:Ae,chogoris:Ve,inwit:We,nostramo:Ue,"baal-secundus":{base:"#854127",light:"#c78357",dark:"#301517",air:"#e49a5f",terrain:"moon"},medusa:Oe,nuceria:Ie,barbarus:He,prospero:Ne,cthonia:Xe,colchis:Ke,kiavahr:Ye,deliverance:$e},Je=e=>Object.hasOwn(Z,e),Qe=`
  varying vec3 p;
  varying vec3 n;
  void main(){
    p=normalize(position);
    n=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,Ze=`
  uniform vec3 lo,mid,hi,air;
  uniform vec3 sun;
  uniform sampler2D colourMap,detailMap;
  uniform int textured,fracture,moon;
  varying vec3 p,n;
  float coarse(vec3 q){
    return .52 + .14*sin(8.1*q.x+6.*sin(q.z*2.93)+q.y*19.)
      + .11*sin(18.1*q.z-10.*cos(q.x*1.8)+q.y*12.)
      + .09*sin(q.y*31.+sin(q.z*17.0)+q.x*9.)
      + .04*sin(q.y*100.+q.x*77.+q.z*63.);
  }
  void main(){
    vec3 u=normalize(p);
    float fissure=abs(u.x-.08+.28*u.y+.062*sin(u.y*9.)+.039*sin(u.y*17.));
    if(fracture==1 && fissure<.021 && u.y<.46)discard;
    float s=coarse(u);
    vec3 col=mix(lo,mid,smoothstep(.16,.56,s));
    col=mix(col,hi,smoothstep(.56,.85,s));
    float e=0.;
    vec3 normal=normalize(n);
    if(textured==1){
      vec2 uv=vec2(.5+atan(u.z,u.x)/6.2831853,.5+asin(clamp(u.y,-1.,1.))/3.1415926);
      vec3 detail=texture2D(detailMap,uv).rgb;
      col=texture2D(colourMap,uv).rgb;
      vec3 tx=dFdx(u),ty=dFdy(u);
      vec3 slope=cross(normal,vec3(dFdx(detail.r),dFdy(detail.r),0.));
      normal=normalize(normal+slope*2.1);
      col*=.91+.2*detail.b+.02*dot(tx,ty);
      e=detail.g;
    }
    float daylight=smoothstep(-.24,.9,dot(normal,sun));
    vec3 rgb=col*(.14+.98*daylight);
    rgb+=vec3(.99,.52,.18) * e * pow(1.-daylight,2.)*.82;
    if(moon==0) rgb+=air*pow(1.-abs(normal.z),4.7)*(.14+.47*daylight);
    if(fracture==1) rgb+=vec3(.93,.18,.04)*max(0.,.048-fissure)*3.5*(1.-daylight*.42);
    gl_FragColor=vec4(rgb,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;function ee({palette:e,colourMap:t,detailMap:a}){const r=!!t&&!!a,n=u.useMemo(()=>({lo:{value:new S(e.dark)},mid:{value:new S(e.base)},hi:{value:new S(e.light)},air:{value:new S(e.air)},sun:{value:new q(-.48,.55,.6).normalize()},textured:{value:r?1:0},fracture:{value:e.fractured?1:0},moon:{value:e.terrain==="moon"?1:0},colourMap:{value:t??null},detailMap:{value:a??null}}),[e,t,a,r]);return s.jsxs("mesh",{children:[s.jsx("sphereGeometry",{args:r?[1,48,44]:[1,22,15]}),s.jsx("shaderMaterial",{vertexShader:Qe,fragmentShader:Ze,uniforms:n,side:e.fractured?xe:void 0})]})}class ea extends u.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?this.props.fallback:this.props.children}}function aa({id:e,palette:t}){const[a,r]=ne(be,[X("/frontier/"+e+"-color.webp"),X("/frontier/"+e+"-detail.webp")]);return a.colorSpace!==Y&&(a.colorSpace=Y,a.anisotropy=4,a.needsUpdate=!0),s.jsx(ee,{palette:t,colourMap:a,detailMap:r})}function ta({id:e,palette:t,detailed:a}){const r=u.useMemo(()=>{let n=e.charCodeAt(0)*113+e.length*1583;const i=()=>(n=Math.imul(n,1664525)+1013904223|0,(n>>>0)/4294967296);return Array.from({length:a?39:17},()=>{const c=i()*2*Math.PI,l=1.03+i()*.34;return{at:[Math.cos(c)*l,Math.sin(c)*l*.81,i()*.8-.4],rot:[i()*3,i()*3,i()*3],r:.016+i()*.036}})},[e,a]);return s.jsx(s.Fragment,{children:r.map((n,i)=>s.jsxs("mesh",{position:n.at,rotation:n.rot,scale:[n.r,n.r*.74,n.r*.87],children:[s.jsx("icosahedronGeometry",{args:[1,0]}),s.jsx("meshBasicMaterial",{color:i%4===0?t.light:t.base})]},i))})}function ra({id:e,detailed:t}){const a=Z[e];if(!a)return null;const r=s.jsx(ee,{palette:a});return s.jsxs(s.Fragment,{children:[t?s.jsx(ea,{fallback:r,children:s.jsx(u.Suspense,{fallback:r,children:s.jsx(aa,{id:e,palette:a})})},e):r,a.fractured&&s.jsx(ta,{id:e,detailed:t,palette:a})]})}const oa=`
  varying vec3 at;
  varying vec3 eye;
  varying vec3 norm;
  void main(){
    at=position;
    vec4 p=modelViewMatrix*vec4(position,1.);
    norm=normalMatrix*normal;
    eye=-p.xyz;
    gl_Position=projectionMatrix*p;
  }`,na=`
  varying vec3 at;
  varying vec3 eye;
  varying vec3 norm;
  uniform sampler2D heat;
  uniform sampler2D palette;
  uniform float power;
  void main(){
    vec3 n=normalize(at);
    float mu=clamp(dot(normalize(norm),normalize(eye)),0.,1.);
    vec2 sampleAt=vec2(.5+atan(n.x,n.z)/6.28318530718,.5-asin(clamp(n.y,-1.,1.))/3.14159265359);
    float h=texture2D(heat,sampleAt).r;
    float t=clamp(h+.31*sqrt(mu)-.33*(1.-mu)*(1.-mu),0.,1.);
    gl_FragColor=vec4(texture2D(palette,vec2((255.*t+.5)/256.,.5)).rgb,power);
  }`;function sa({disc:e}){const t=e.key,a=u.useMemo(()=>{const r=new $(de(),fe,me,ye),n=new $(pe(t),256,1,we);return r.wrapS=Me,r.magFilter=r.minFilter=n.magFilter=n.minFilter=V,r.needsUpdate=n.needsUpdate=!0,{heat:{value:r},palette:{value:n},power:{value:1}}},[t]);return u.useEffect(()=>()=>{a.heat.value.dispose(),a.palette.value.dispose()},[a]),!e.body||!e.visible?null:s.jsxs("mesh",{position:e.centre,scale:e.body.radius,name:"Local star",renderOrder:-2,children:[s.jsx("sphereGeometry",{args:[1,96,64]}),s.jsx("shaderMaterial",{uniforms:a,"uniforms-power-value":e.alpha,vertexShader:oa,fragmentShader:na,transparent:e.alpha<.999,depthTest:!0,depthWrite:e.alpha>=.999,toneMapped:!1})]})}function ia(e,t){const{w:a,h:r,near:n,far:i,focal:c,originX:l,originY:p,basis:d,eye:f}=t;e.position.set(...f);const v=new ke().makeBasis(new q(...d.right),new q(...d.up),new q(...d.out));e.quaternion.setFromRotationMatrix(v),e.fov=2*Math.atan(.5*r/c)*180/Math.PI,e.near=n,e.far=i,e.zoom=1,e.setViewOffset(a,r,a*.5-l,r*.5-p,a,r),e.updateMatrixWorld(!0)}const Q=`precision highp float;
in vec3 position;
in vec2 radiant;
in vec4 rgbTag;
uniform mat4 modelViewMatrix,projectionMatrix;
uniform vec3 units;
uniform vec4 power;
uniform float plane,width,base,focal,dpr,guard,stepGain,quantum,foreground;
out vec4 light;
out float closer;
out float star;
void main(){
  int tag=int(rgbTag.w+.5);
  bool torn=tag>=5 && tag<=7;
  bool dark=tag==1||tag==6;
  bool sharp=tag==2||tag==4||tag==7||tag==8;
  vec3 p=position*units;
  vec4 v=modelViewMatrix*vec4(p,1.);
  float z=-v.z;
  if(z<.056*base){
    gl_Position=vec4(0.,0.,2.,1.);gl_PointSize=1.;light=vec4(0.);star=0.;closer=0.;return;
  }
  float k=units.z*focal/z;
  float diameter=radiant.x*k;
  float fade=smoothstep(.056,.20,z/base);
  float energy=radiant.y;
  if(sharp) {
    fade*=.72+.28*clamp(k/.77,.0,1.3);
    diameter=clamp(sqrt(max(.0,k))*radiant.x,.72,tag==8?8.7:5.8);
    if(tag==4)diameter=clamp(radiant.x*k,.6,3.8);
    if(tag==8)diameter=clamp(.65+radiant.x*pow(k,.75),1.25,10.);
    energy*=(torn?power.z:power.x);
  } else {
    energy*=dark?(torn?power.z:power.w):(torn?power.z:power.y);
    fade*=1.-smoothstep(.19,.62,diameter/base);
  }
  float want=diameter*dpr;
  float actual=max(sharp?2.45:2.6,want);
  actual=min(actual,435.);
  float area=min(1.,want/actual);
  energy*=fade*area*area*stepGain;
  closer=smoothstep(-width,width,plane-z);
  star=sharp?1.:0.;
  float gamma=foreground>.5?.63:quantum;
  light=(dark?vec4(0.,0.,0.,1.):vec4(rgbTag.xyz/255.,0.))*energy*gamma;
  gl_Position=projectionMatrix*v;
  gl_Position.xy*=guard;
  gl_PointSize=foreground>.5?min(42.,actual*2.7):actual;
}`,la=`precision highp float;
in vec4 light;
in float closer;
in float star;
layout(location=0) out vec4 distant;
layout(location=1) out vec4 nearby;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float rr=dot(q,q);
  float profile=max(0.,exp(-5.*rr)-.00673795);
  vec4 value=light*profile;
  distant=value*(1.-closer);
  nearby=value*closer;
}`,ua=`precision highp float;
in vec4 light;
in float closer;
in float star;
out vec4 fragColor;
void main(){
  vec2 q=abs(gl_PointCoord*2.-1.);
  float d=dot(q,q);
  float core=max(0.,exp(-36.45*d)-.00673795);
  float halo=exp(-6.*d)*.107;
  float flare=smoothstep(.28,.92,max(light.r,light.b))*.31*exp(-min(q.x,q.y)*31.-3.2*d);
  fragColor=vec4(light.rgb*(core+halo+flare),0.);
}`,ca=`precision highp float;
in vec3 position;
out vec2 uv;
void main(){
  uv=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`,da=`precision highp float;
in vec2 uv;
uniform sampler2D deepField,nearField,deepGas,nearGas;
uniform vec2 pixel;
uniform float guard,rift,quantum;
out vec4 finalColour;
vec3 medium(vec4 v){
  float t=max(.00001,v.a*.84);
  return v.rgb*((1.-exp(-t))/t);
}
void main(){
  vec2 st=(uv-.5)*guard+.5;
  vec4 a=texture(deepField,st);
  vec4 b=texture(nearField,st);
  vec2 sx=vec2(pixel.x*1.35,0.),sy=vec2(0.,pixel.y*1.35);
  vec3 bloom=vec3(0.);
  bloom+=texture(deepField,st+sx).rgb+texture(deepField,st-sx).rgb;
  bloom+=texture(deepField,st+sy).rgb+texture(deepField,st-sy).rgb;
  bloom+=texture(nearField,st+sx).rgb+texture(nearField,st-sx).rgb;
  bloom+=texture(nearField,st+sy).rgb+texture(nearField,st-sy).rgb;
  a=(a+texture(deepGas,st))/quantum;
  b=(b+texture(nearGas,st))/quantum;
  vec3 front=medium(b);
  vec3 behind=medium(a)*exp(-b.a*.84);
  vec3 ion=(front+behind+.045*bloom/quantum)*vec3(1.,1.09,1.21);
  float edge=smoothstep(.14,.79,length(uv-.5));
  vec3 base=mix(vec3(.009,.017,.031),vec3(.022,.008,.040),rift);
  // Preserve the lilac shoulder around the small incandescent core.
  vec3 film=base+1.-exp(-ion*1.30/(1.+.085*ion));
  film*=1.-.33*edge;
  finalColour=vec4(film,1.);
}`;function B(e){const t=new Ee;return t.setAttribute("position",new T(e.xyz,3)),t.setAttribute("radiant",new T(e.power,2)),t.setAttribute("rgbTag",new T(e.ink,4)),t}function L(e,t,a,r,n=!1){return new Ce({vertexShader:e,fragmentShader:t,uniforms:a,glslVersion:De,depthTest:n,depthWrite:!1,transparent:r,toneMapped:!1,blending:r?Pe:Re,blendSrc:J,blendDst:J,blendEquation:_e})}function fa(e,t){const a=!!(e.extensions.has("EXT_color_buffer_float")||e.extensions.has("EXT_color_buffer_half_float")),r=a?1:.53,n=()=>new ze(1,1,{count:2,type:a?Se:Ge,depthBuffer:!1,stencilBuffer:!1,magFilter:V,minFilter:V,generateMipmaps:!1}),i=n(),c=n(),l={units:{value:new q},power:{value:new Fe},plane:{value:0},width:{value:0},base:{value:0},focal:{value:0},dpr:{value:1},guard:{value:.86},quantum:{value:r},stepGain:{value:1},foreground:{value:0}},p={deepField:{value:i.textures[0]},nearField:{value:i.textures[1]},deepGas:{value:c.textures[0]},nearGas:{value:c.textures[1]},guard:l.guard,quantum:l.quantum,pixel:{value:new E},rift:{value:0}},d={gasClose:p.nearGas,gasDistant:p.deepGas,mistGuard:l.guard,mistScale:l.quantum,mistPlane:l.plane,mistBand:l.width,sensor:{value:new E}},f=L(Q,la,l,!0),v=L(Q,ua,{...l,guard:{value:1},foreground:{value:1},stepGain:{value:1}},!0,!0),m=new R(B(t.fine),f),b=new R(B(t.wide),f),w=new R(B(t.near),v),o=new je(new qe(2,2),L(ca,da,p,!1));for(const M of[m,b,w,o])M.frustumCulled=!1;const g=new D,h=new D,F=new D;g.add(m,b),h.add(o),F.add(w);const j=new E;function ae(M,x,W,U,G){const k=ve(x,W),y=l;e.getDrawingBufferSize(j),d.sensor.value.set(1/j.x,1/j.y);const te=U?G?35e4:109e4:G?146e4:282e4,C=Math.min(j.x/x.w,Math.sqrt(te/(x.w*x.h))),O=C/y.guard.value,_=Math.ceil(x.w*O),P=Math.ceil(x.h*O);i.setSize(_,P),c.setSize(Math.ceil(_*.39),Math.ceil(P*.39)),y.units.value.set(x.kx,x.ky,x.kz),y.plane.value=k.plane,y.width.value=k.falloff,y.power.value.set(k.stars,k.gas,k.rift,k.density),y.base.value=x.base,y.focal.value=x.focal,p.pixel.value.set(1/_,1/P),p.rift.value=W,e.setClearColor(0,0);const I=U&&G?3:1;function H(re,oe,z,N){m.visible=z===m,b.visible=z===b,y.dpr.value=oe,y.stepGain.value=N,z.geometry.setDrawRange(0,Math.floor(z.geometry.getAttribute("position").count/N)),e.setRenderTarget(re),e.clear(),e.render(g,M)}H(i,C,m,I),H(c,C*.39,b,I),e.setRenderTarget(null),e.clear(),e.render(h,M),y.dpr.value=j.x/x.w}return{render:ae,mist:d,foreground:M=>e.render(F,M),dispose(){i.dispose(),c.dispose(),f.dispose(),v.dispose(),o.material.dispose();for(const M of[m,b,w,o])M.geometry.dispose();g.clear(),h.clear(),F.clear()}}}function ma({id:e,detail:t,light:a,mist:r,path:n,sun:i}){const c=u.useRef(null),l=A(o=>o.invalidate),[p,d]=u.useState(!1),f=u.useRef(null),v=u.useRef({light:a,path:n,sun:i}),[m,b]=u.useState(t);u.useEffect(()=>{if(t){b(!0);return}if(!m)return;const o=window.setTimeout(()=>b(!1),1800);return()=>clearTimeout(o)},[t,m]);const w=t||m;return u.useLayoutEffect(()=>{v.current={light:a,path:n,sun:i},f.current?.light(a,n,i)},[a,n,i]),u.useLayoutEffect(()=>()=>{f.current?.release(),f.current=null},[]),u.useLayoutEffect(()=>{if(!K(e)||p)return;let o=!1;const g=le(e,w?"ground":"orbit",()=>{if(o||!c.current)return;const h=f.current;g.light(v.current.light,v.current.path,v.current.sun),c.current.add(g.group),f.current=g,h?.release(),l()},()=>{!o&&!f.current&&d(!0)},!1,r);return()=>{o=!0,f.current!==g&&g.release()}},[e,w,l,p,r]),!K(e)||p?Je(e)?s.jsx(ra,{id:e,detailed:t}):s.jsx(ue,{id:e,detail:t?"high":"low"}):s.jsxs("group",{name:"world-"+e,children:[s.jsx("group",{ref:c,dispose:null}),e==="terra"&&t&&s.jsx(ce,{})]})}function pa({frame:e,width:t,height:a,volume:r,nodes:n,selectedId:i,onReady:c,software:l,moving:p}){const d=A(o=>o.gl),f=A(o=>o.invalidate),v=u.useMemo(()=>fa(d,r),[d,r]),m=u.useMemo(()=>ge(e,t,a),[e,t,a]),b=u.useMemo(()=>he(e,m)?.disc,[e,m]),w=u.useRef(!1);return u.useEffect(()=>()=>v.dispose(),[v]),u.useLayoutEffect(()=>{f()},[m,p,l,n,f]),ie(({camera:o,scene:g})=>{const h=o;ia(h,m);const F=d.autoClear;d.autoClear=!1;try{v.render(h,m,e.warp,l,p),d.clearDepth(),d.render(g,h),v.foreground(h)}finally{d.setRenderTarget(null),d.autoClear=F}w.current||(w.current=!0,c())},1),s.jsxs(s.Fragment,{children:[b&&s.jsx(sa,{disc:b}),n.filter(o=>o.entry.kind==="world"&&!o.star&&o.body).map(o=>{const g=o.centre,h=o.clickable;return s.jsx("group",{visible:h,position:g,scale:o.body.radius,children:s.jsx(ma,{id:o.entry.id,sun:o.sun,mist:v.mist,path:o.gasPath??1,light:Math.max(.11,o.opacity),detail:o.entry.id===i||o.entry.id==="terra"||h&&o.r>85&&!p})},o.entry.id)})]})}function Ma(e){const{onLost:t,onSoftware:a,software:r,width:n}=e;return s.jsxs(se,{frameloop:"demand",dpr:r?1:[1,n<760?1.5:1.55],camera:{position:[0,0,1200],near:2,far:3e4,fov:44},gl:{alpha:!1,antialias:!1,powerPreference:"high-performance"},onCreated:({gl:i})=>{const c=i.getContext(),l=c.getExtension("WEBGL_debug_renderer_info");l&&a(/swiftshader|llvmpipe|software/i.test(c.getParameter(l.UNMASKED_RENDERER_WEBGL)))},children:[s.jsx(Te,{onLost:t}),s.jsx(pa,{...e})]})}export{Ma as default};
