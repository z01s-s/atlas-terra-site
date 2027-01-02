import{j as s,b as c,u as oe,C as ne,c as A,d as se}from"./fiber-J7p_Ub4s.js";import{a as ie,P as le,R as ue}from"./world-engine-lQaYdgo7.js";import{d as X,o as ce,i as de,j as H}from"./index-BX_ovBrf.js";import"./webgl-kQQ_p8jz.js";import{fG as fe,S as K,C as F,g as j,D as me,M as pe,V as ge,eR as E,aa as ve,b0 as he,fd as R,a7 as T,b as be,K as Y,H as xe,U as ye,am as we,A as Me,z as $,aT as ke,ad as qe,bS as je,a8 as ze,a9 as B}from"./webgl-core-DbVF1viP.js";import{W as Fe}from"./WebGLContextMonitor-CUixxf6T.js";import"./atlas-three-utils-C6b8NbP5.js";const Se={base:"#2b4027",light:"#728b59",dark:"#142122",air:"#93bb73",terrain:"forest",fractured:!0},Ge={base:"#756b5d",light:"#aaa089",dark:"#242331",air:"#a5a798",terrain:"industry"},Ce={base:"#655945",light:"#b08e6c",dark:"#302638",air:"#ca9c78",terrain:"alpine",fractured:!0},_e={base:"#687446",light:"#c0af74",dark:"#314747",air:"#9cd7c7",terrain:"steppe"},Pe={base:"#9bb5bc",light:"#e9e6dc",dark:"#3a6378",air:"#abcbf6",terrain:"ice"},Ee={base:"#23212d",light:"#6e657b",dark:"#090914",air:"#765a98",terrain:"industry",fractured:!0},Re={base:"#51545e",light:"#9daab3",dark:"#292830",air:"#9fc4d5",terrain:"alpine"},Te={base:"#87563d",light:"#c48958",dark:"#4d292f",air:"#d7a681",terrain:"rust"},Be={base:"#434627",light:"#7d8961",dark:"#202e29",air:"#a2bc67",terrain:"fog",fractured:!0},De={base:"#394961",light:"#979d9b",dark:"#3f2b4a",air:"#91a8d8",terrain:"scarred"},Le={base:"#57483c",light:"#a48869",dark:"#302327",air:"#d9956e",terrain:"industry"},Ae={base:"#a27b4e",light:"#d5b681",dark:"#4a3132",air:"#e1b974",terrain:"desert"},Ve={base:"#46656e",light:"#799a9c",dark:"#202c42",air:"#8bb6d3",terrain:"industry"},We={base:"#454854",light:"#a4a5aa",dark:"#151b29",air:"#a2abda",terrain:"moon"},Q={caliban:Se,chemos:Ge,olympia:Ce,chogoris:_e,inwit:Pe,nostramo:Ee,"baal-secundus":{base:"#854127",light:"#c78357",dark:"#301517",air:"#e49a5f",terrain:"moon"},medusa:Re,nuceria:Te,barbarus:Be,prospero:De,cthonia:Le,colchis:Ae,kiavahr:Ve,deliverance:We},Oe=e=>Object.hasOwn(Q,e),Ue=`
  varying vec3 p;
  varying vec3 n;
  void main(){
    p=normalize(position);
    n=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,Ie=`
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
`;function Z({palette:e,colourMap:t,detailMap:a}){const r=!!t&&!!a,o=c.useMemo(()=>({lo:{value:new F(e.dark)},mid:{value:new F(e.base)},hi:{value:new F(e.light)},air:{value:new F(e.air)},sun:{value:new j(-.48,.55,.6).normalize()},textured:{value:r?1:0},fracture:{value:e.fractured?1:0},moon:{value:e.terrain==="moon"?1:0},colourMap:{value:t??null},detailMap:{value:a??null}}),[e,t,a,r]);return s.jsxs("mesh",{children:[s.jsx("sphereGeometry",{args:r?[1,48,44]:[1,22,15]}),s.jsx("shaderMaterial",{vertexShader:Ue,fragmentShader:Ie,uniforms:o,side:e.fractured?me:void 0})]})}class Ne extends c.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?this.props.fallback:this.props.children}}function Xe({id:e,palette:t}){const[a,r]=oe(fe,[X("/frontier/"+e+"-color.webp"),X("/frontier/"+e+"-detail.webp")]);return a.colorSpace!==K&&(a.colorSpace=K,a.anisotropy=4,a.needsUpdate=!0),s.jsx(Z,{palette:t,colourMap:a,detailMap:r})}function He({id:e,palette:t,detailed:a}){const r=c.useMemo(()=>{let o=e.charCodeAt(0)*113+e.length*1583;const i=()=>(o=Math.imul(o,1664525)+1013904223|0,(o>>>0)/4294967296);return Array.from({length:a?39:17},()=>{const u=i()*2*Math.PI,l=1.03+i()*.34;return{at:[Math.cos(u)*l,Math.sin(u)*l*.81,i()*.8-.4],rot:[i()*3,i()*3,i()*3],r:.016+i()*.036}})},[e,a]);return s.jsx(s.Fragment,{children:r.map((o,i)=>s.jsxs("mesh",{position:o.at,rotation:o.rot,scale:[o.r,o.r*.74,o.r*.87],children:[s.jsx("icosahedronGeometry",{args:[1,0]}),s.jsx("meshBasicMaterial",{color:i%4===0?t.light:t.base})]},i))})}function Ke({id:e,detailed:t}){const a=Q[e];if(!a)return null;const r=s.jsx(Z,{palette:a});return s.jsxs(s.Fragment,{children:[t?s.jsx(Ne,{fallback:r,children:s.jsx(c.Suspense,{fallback:r,children:s.jsx(Xe,{id:e,palette:a})})},e):r,a.fractured&&s.jsx(He,{id:e,detailed:t,palette:a})]})}function Ye(e,t){const{w:a,h:r,near:o,far:i,focal:u,originX:l,originY:g,basis:d,eye:m}=t;e.position.set(...m);const v=new pe().makeBasis(new j(...d.right),new j(...d.up),new j(...d.out));e.quaternion.setFromRotationMatrix(v),e.fov=2*Math.atan(.5*r/u)*180/Math.PI,e.near=o,e.far=i,e.zoom=1,e.setViewOffset(a,r,a*.5-l,r*.5-g,a,r),e.updateMatrixWorld(!0)}const J=`precision highp float;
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
}`,$e=`precision highp float;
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
}`,Je=`precision highp float;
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
}`,Qe=`precision highp float;
in vec3 position;
out vec2 uv;
void main(){
  uv=position.xy*.5+.5;
  gl_Position=vec4(position.xy,0.,1.);
}`,Ze=`precision highp float;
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
}`;function D(e){const t=new ze;return t.setAttribute("position",new B(e.xyz,3)),t.setAttribute("radiant",new B(e.power,2)),t.setAttribute("rgbTag",new B(e.ink,4)),t}function L(e,t,a,r,o=!1){return new we({vertexShader:e,fragmentShader:t,uniforms:a,glslVersion:je,depthTest:o,depthWrite:!1,transparent:r,toneMapped:!1,blending:r?ke:qe,blendSrc:$,blendDst:$,blendEquation:Me})}function et(e,t){const a=!!(e.extensions.has("EXT_color_buffer_float")||e.extensions.has("EXT_color_buffer_half_float")),r=a?1:.53,o=()=>new be(1,1,{count:2,type:a?xe:ye,depthBuffer:!1,stencilBuffer:!1,magFilter:Y,minFilter:Y,generateMipmaps:!1}),i=o(),u=o(),l={units:{value:new j},power:{value:new ge},plane:{value:0},width:{value:0},base:{value:0},focal:{value:0},dpr:{value:1},guard:{value:.86},quantum:{value:r},stepGain:{value:1},foreground:{value:0}},g={deepField:{value:i.textures[0]},nearField:{value:i.textures[1]},deepGas:{value:u.textures[0]},nearGas:{value:u.textures[1]},guard:l.guard,quantum:l.quantum,pixel:{value:new T},rift:{value:0}},d={gasClose:g.nearGas,gasDistant:g.deepGas,mistGuard:l.guard,mistScale:l.quantum,mistPlane:l.plane,mistBand:l.width,sensor:{value:new T}},m=L(J,$e,l,!0),v=L(J,Je,{...l,guard:{value:1},foreground:{value:1},stepGain:{value:1}},!0,!0),h=new E(D(t.fine),m),b=new E(D(t.wide),m),n=new E(D(t.near),v),p=new ve(new he(2,2),L(Qe,Ze,g,!1));for(const w of[h,b,n,p])w.frustumCulled=!1;const f=new R,M=new R,S=new R;f.add(h,b),M.add(p),S.add(n);const q=new T;function ee(w,x,V,W,G){const k=ce(x,V),y=l;e.getDrawingBufferSize(q),d.sensor.value.set(1/q.x,1/q.y);const te=W?G?35e4:109e4:G?146e4:282e4,C=Math.min(q.x/x.w,Math.sqrt(te/(x.w*x.h))),O=C/y.guard.value,_=Math.ceil(x.w*O),P=Math.ceil(x.h*O);i.setSize(_,P),u.setSize(Math.ceil(_*.39),Math.ceil(P*.39)),y.units.value.set(x.kx,x.ky,x.kz),y.plane.value=k.plane,y.width.value=k.falloff,y.power.value.set(k.stars,k.gas,k.rift,k.density),y.base.value=x.base,y.focal.value=x.focal,g.pixel.value.set(1/_,1/P),g.rift.value=V,e.setClearColor(0,0);const U=W&&G?3:1;function I(ae,re,z,N){h.visible=z===h,b.visible=z===b,y.dpr.value=re,y.stepGain.value=N,z.geometry.setDrawRange(0,Math.floor(z.geometry.getAttribute("position").count/N)),e.setRenderTarget(ae),e.clear(),e.render(f,w)}I(i,C,h,U),I(u,C*.39,b,U),e.setRenderTarget(null),e.clear(),e.render(M,w),y.dpr.value=q.x/x.w}return{render:ee,mist:d,foreground:w=>e.render(S,w),dispose(){i.dispose(),u.dispose(),m.dispose(),v.dispose(),p.material.dispose();for(const w of[h,b,n,p])w.geometry.dispose();f.clear(),M.clear(),S.clear()}}}function tt({id:e,detail:t,light:a,mist:r,path:o,sun:i}){const u=c.useRef(null),l=A(p=>p.invalidate),[g,d]=c.useState(!1),m=c.useRef(null),v=c.useRef({light:a,path:o,sun:i}),[h,b]=c.useState(t);c.useEffect(()=>{if(t){b(!0);return}if(!h)return;const p=window.setTimeout(()=>b(!1),1800);return()=>clearTimeout(p)},[t,h]);const n=t||h;return c.useLayoutEffect(()=>{v.current={light:a,path:o,sun:i},m.current?.light(a,o,i)},[a,o,i]),c.useLayoutEffect(()=>()=>{m.current?.release(),m.current=null},[]),c.useLayoutEffect(()=>{if(!H(e)||g)return;let p=!1;const f=ie(e,n?"ground":"orbit",()=>{if(p||!u.current)return;const M=m.current;f.light(v.current.light,v.current.path,v.current.sun),u.current.add(f.group),m.current=f,M?.release(),l()},()=>{!p&&!m.current&&d(!0)},!1,r);return()=>{p=!0,m.current!==f&&f.release()}},[e,n,l,g,r]),!H(e)||g?Oe(e)?s.jsx(Ke,{id:e,detailed:t}):s.jsx(le,{id:e,detail:t?"high":"low"}):s.jsxs("group",{name:"world-"+e,children:[s.jsx("group",{ref:u,dispose:null}),e==="terra"&&t&&s.jsx(ue,{})]})}function at({frame:e,width:t,height:a,volume:r,nodes:o,selectedId:i,onReady:u,software:l,moving:g}){const d=A(n=>n.gl),m=A(n=>n.invalidate),v=c.useMemo(()=>et(d,r),[d,r]),h=c.useMemo(()=>de(e,t,a),[e,t,a]),b=c.useRef(!1);return c.useEffect(()=>()=>v.dispose(),[v]),c.useLayoutEffect(()=>{m()},[h,g,l,o,m]),se(({camera:n,scene:p})=>{const f=n;Ye(f,h);const M=d.autoClear;d.autoClear=!1;try{v.render(f,h,e.warp,l,g),d.clearDepth(),d.render(p,f),v.foreground(f)}finally{d.setRenderTarget(null),d.autoClear=M}b.current||(b.current=!0,u())},1),s.jsx(s.Fragment,{children:o.filter(n=>n.entry.kind==="world"&&!n.star&&n.body).map(n=>{const p=n.centre,f=n.clickable;return s.jsx("group",{visible:f,position:p,scale:n.body.radius,children:s.jsx(tt,{id:n.entry.id,sun:n.sun,mist:v.mist,path:n.gasPath??1,light:Math.max(.11,n.opacity),detail:n.entry.id===i||n.entry.id==="terra"||f&&n.r>85&&!g})},n.entry.id)})})}function ct(e){const{onLost:t,onSoftware:a,software:r,width:o}=e;return s.jsxs(ne,{frameloop:"demand",dpr:r?1:[1,o<760?1.5:1.55],camera:{position:[0,0,1200],near:2,far:3e4,fov:44},gl:{alpha:!1,antialias:!1,powerPreference:"high-performance"},onCreated:({gl:i})=>{const u=i.getContext(),l=u.getExtension("WEBGL_debug_renderer_info");l&&a(/swiftshader|llvmpipe|software/i.test(u.getParameter(l.UNMASKED_RENDERER_WEBGL)))},children:[s.jsx(Fe,{onLost:t}),s.jsx(at,{...e})]})}export{ct as default};
