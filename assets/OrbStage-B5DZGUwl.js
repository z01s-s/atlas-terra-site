import{j as o,b as f,u as Z,c as H,C as J}from"./fiber-Ch-LLIYM.js";import{W as Q,d as B,i as $,j as ee}from"./index-CQ76F-5l.js";import{m as ae}from"./atlas-three-utils-CkCsmTzD.js";import{B as re,a8 as te,D as W,f as oe,g as w,de as ne,fG as V,I as q,C as S,fL as _,aa as se,an as ie,az as ce,K as A,a_ as U,S as I}from"./webgl-core-BAQMMc4D.js";import"./webgl-BTQATGPG.js";import{W as le}from"./WebGLContextMonitor-DMJLbMgo.js";const C={terra:["#1b2931","#756656","#dab38b","#9a988c","#ff9a3c","#b4c4d4",1.02,2.8,.025,.24,-1.31],mars:["#2d191d","#a4462a","#edb97c","#a96c4a","#ffd58b","#f39261",.47,1.75,.038,-.38,.46],macragge:["#0e2b43","#2e808d","#dfcaac","#dce6ea","#ffc26b","#8cd9e8",.81,1.48,.042,.11,-.78],baal:["#2f1928","#953e33","#d98a66","#d5967f","#fa7747","#e77968",.44,.49,.052,.63,-2.2],fenris:["#16304f","#6386b8","#def0f7","#bcdbf2","#98efff","#60b4f2",1.12,.52,.049,-.61,.58],armageddon:["#181a1e","#796755","#c59b72","#bda57d","#ff8b35","#c99962",1.26,2.21,.039,.36,.25],nocturne:["#160f19","#4b373c","#987671","#aa6243","#ff5b17","#b64c52",.49,3.06,.061,-.61,-.29],cadia:["#222030","#5b5369","#caaead","#686173","#ff7844","#a478b7",.21,1.81,.038,.5,.31]},X=`
  uniform sampler2D terrain;
  uniform float bulge, faceType;
  varying vec3 unit, worldN, eye;
  varying vec2 surfaceUV;
  const float TAU = 6.2831853;
  vec2 stamp(vec3 n){
    return vec2(atan(n.z,n.x)/TAU+.5,asin(clamp(n.y,-1.,1.))/3.14159265+.5);
  }
  void main(){
    unit=normalize(position);
    surfaceUV=stamp(unit);
    vec3 p=position;
    if(bulge>.0001 && faceType<.5){
      float height=texture2D(terrain,surfaceUV).r;
      p+=unit*(height-.38)*bulge;
    }
    vec4 pv=modelViewMatrix*vec4(p,1.);
    worldN=normalMatrix*normal;
    eye=isOrthographic? vec3(0.,0.,1.) : -pv.xyz;
    gl_Position=projectionMatrix*pv;
  }
`,ue=`
  uniform sampler2D terrain;
  uniform vec3 inkBed, inkMid, inkTop, fog, flame, air;
  uniform float intensity, haze, bulge, molten, faceType, contrast;
  varying vec3 unit, worldN, eye;
  const float TAU = 6.2831853;
  vec2 stamp(vec3 n){
    return vec2(atan(n.z,n.x)/TAU+.5,asin(clamp(n.y,-1.,1.))/3.14159265+.5);
  }
  void main(){
    const vec3 L = vec3(-.784, .541, .304);
    vec3 n=normalize(worldN), V=normalize(eye), sampleN=normalize(unit);
    if(!gl_FrontFacing)n=-n;
    vec2 st=stamp(sampleN);
    vec3 clay=texture2D(terrain,st).rgb;
    // Derivatives of longitude alone are discontinuous at the meridian.
    // Compare normals in 3D and only then calculate neighbouring samples.
    float footprint=max(.00068, min(.017,max(length(dFdx(sampleN)),length(dFdy(sampleN)))*.42));
    vec3 east=normalize(cross(sampleN,vec3(.0007,1.,.002)));
    vec3 north=normalize(cross(east,sampleN));
    float hE=texture2D(terrain,stamp(normalize(sampleN+east*footprint))).r - clay.r;
    float hN=texture2D(terrain,stamp(normalize(sampleN+north*footprint))).r - clay.r;
    float rel=.53+.47*smoothstep(.05,.52,clay.r);
    vec3 X=normalize(vec3(1.,0.,0.)-n*n.x+vec3(0.,.0002,0.));
    vec3 Y=normalize(cross(n,X));
    vec3 terrainNormal=normalize(n - X*hE*bulge*179.*rel-Y*hN*bulge*162.*rel);
    float lam=dot(n,L);
    float noon=max(0.,dot(terrainNormal,L));
    float day=smoothstep(-.21,.29,lam);
    float groundLum=smoothstep(.075,.69,clay.r);
    float highland=smoothstep(.427,.854,clay.r)*contrast;
    vec3 ground=mix(inkBed,inkMid,groundLum);
    ground=mix(ground,inkTop,highland);
    ground*=.75+.25*smoothstep(-.167,.064,hE+hN);
    float c=texture2D(terrain,st+vec2(-.0015,.0014)).b;
    vec3 dusk=ground*.135+vec3(.0098,.0155,.027)+fog*.085*c;
    vec3 sunlight=ground*(.47+.73*sqrt(noon))*(1.-c*.57*haze);
    float dust=c*haze;
    sunlight=mix(sunlight,fog*(.54+.62*sqrt(max(lam,0.))),clamp(dust*.68,0.,.78));
    float limb=1.-abs(dot(n,V));
    float sheen = pow(max(0.,dot(terrainNormal,normalize(L+V))),14.)*(1.-groundLum)*.091;
    vec3 color=mix(dusk,sunlight+mix(air,vec3(.82,.89,1.),.44)*sheen,day);
    float e=clay.g*intensity*(1.-c*.66)*mix(1.-day*.965,1.-day*.24,molten);
    color+=flame*min(e,1.5)+vec3(.95,.58,.26)*max(0.,e-.65)*.43;
    color+=vec3(.98,.57,.33)*exp(-abs(lam)*18.)*.079*(.71+.29*clay.b);
    color+=air*pow(limb,2.4)*(.09+.42*day)*clamp(.44+haze,.5,1.);
    color+=air*pow(limb,8.2)*(.19+.37*day);
    if(faceType>.5 && faceType<1.5){
      float chasm=clamp(dot(noon*vec3(.55),vec3(.3)),0.,1.);
      float crust=.5+.5*abs(sin(37.3*unit.y+3.4*sin(69.*unit.x))-cos(61.3*unit.z+7.1*unit.y));
      float glow=pow(max(0., 1.-abs(sin(16.*unit.z+5.8*unit.x+4.2*unit.y))),6.)*.77;
      color = vec3(.077,.039,.057)*(1.+2.3*crust+1.26*chasm)+glow*vec3(1.,.268,.066);
    }
    gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(2.2)),1.);
    #include <colorspace_fragment>
  }
`,de=`
  uniform vec3 hazeColor;
  uniform float scale,k;
  varying vec3 worldN,eye;
  void main(){
    vec3 n=normalize(worldN),v=normalize(eye);
    float t=abs(dot(n,v)),s=dot(n,normalize(vec3(.73,-.54,.13)));
    float hot=smoothstep(-.57,.84,s);
    float limbDensity=pow(smoothstep(.015,.475,t),3.7)*(1.-smoothstep(.434,.49,t));
    float tint=(.089+.373*hot)*limbDensity*k;
    gl_FragColor=vec4(pow(hazeColor,vec3(2.2)),clamp(tint,0.,.64));
    #include <colorspace_fragment>
  }
`,z=e=>new S(e).convertLinearToSRGB(),G=()=>{};function me(){const a=new Uint8Array(18432);for(let n=0;n<4608;n++){const c=n%96/96*2*Math.PI,i=Math.PI*(Math.floor(n/96)/48-.5),u=n*4;a[u]=101+Math.round(32*Math.cos(c*3+i*8)*Math.cos(i)+18*Math.sin(c*5+19*i)*Math.cos(i)),a[u+1]=n%89===0?93:0,a[u+2]=Math.round(37*(1+Math.sin(c*3-i*4)*Math.cos(i))),a[u+3]=255}const r=new ce(a,96,48);return r.wrapS=q,r.minFilter=A,r.magFilter=A,r.needsUpdate=!0,r}function fe(e,t,a){const r=Z(c=>c.invalidate),n=f.useRef(null);f.useEffect(()=>{let c=!0;const i=me();n.current=i;const u=s=>{for(const l of a)l.uniforms.terrain.value=s;r()};u(i);const d=new V().load(B("/textures/v2/"+e+"-lithograph-sm.jpg"),s=>{if(!c){s.dispose();return}s.wrapS=q,s.needsUpdate=!0,n.current=s,a[0].uniforms.terrain.value===i&&u(s)},void 0,()=>r());return()=>{c=!1,n.current=null,i.dispose(),d.dispose()}},[e,a,r]),f.useEffect(()=>{if(!t)return;let c=!0;const i=d=>{if(d)for(const s of a)s.uniforms.terrain.value=d;r()},u=new V().load(B("/textures/v2/"+e+"-lithograph.jpg"),d=>{if(!c){d.dispose();return}d.wrapS=q,d.anisotropy=2,d.needsUpdate=!0,i(d)},void 0,()=>r());return()=>{c=!1,a[0].uniforms.terrain.value===u&&i(n.current),u.dispose()}},[e,t,a,r])}function T(e,t=0){const[a,r,n,c,i,u,d,s,l]=C[e];return new te({vertexShader:X,fragmentShader:ue,toneMapped:!1,side:t===1?W:oe,uniforms:{terrain:{value:null},inkBed:{value:z(a)},inkMid:{value:z(r)},inkTop:{value:z(n)},fog:{value:z(c)},flame:{value:z(i)},air:{value:z(u)},haze:{value:d},intensity:{value:s},bulge:{value:l},faceType:{value:t},molten:{value:+(e==="nocturne"||e==="cadia")},contrast:{value:e==="fenris"?1.14:e==="nocturne"?.88:1}}})}function O(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function F(e){const t=ae(e);return e.forEach(a=>a.dispose()),t}function R(e,t,a){const r=O(e),n=[];for(let c=0;c<t;c++){const i=c/t*2*Math.PI+(r()-.5)*.25,u=a+.031*r(),d=Math.cos(i)*u,s=Math.sin(i)*u;if(n.push(new U(.012+.033*r()**2,.005+r()*.017,.013+.016*r()).rotateY(-i).translate(d,0,s)),c%7===0)for(let l=-2;l<=2;l++)n.push(new U(.024,.006,.018).rotateY(-i).translate(d+l*.012,-.024*Math.abs(l),s-l*.006))}return F(n)}function pe(){const e=R(17,48,1.194),t=R(43,28,1.271),a=new _(1.207,.0021,5,144).rotateX(Math.PI*.5),r=new _(1.282,.0015,5,116).rotateX(Math.PI*.5);return F([e,t,a,r])}function he(){const e=f.useMemo(pe,[]);return f.useEffect(()=>()=>e.dispose(),[e]),o.jsxs("group",{rotation:[.314,.211,-.37],children:[o.jsx("mesh",{geometry:e,name:"orbital-relays",raycast:G,dispose:null,children:o.jsx("meshBasicMaterial",{color:"#ae8156",toneMapped:!1})}),o.jsxs("mesh",{"rotation-x":Math.PI*.5,raycast:G,children:[o.jsx("torusGeometry",{args:[1.195,.0011,3,122]}),o.jsx("meshBasicMaterial",{color:"#d5ac74",transparent:!0,opacity:.69,depthWrite:!1,toneMapped:!1})]})]})}function ve(e){const t=e?112:42,a=e?39:17,r=new w(.983,.318,-.174).normalize(),n=new w().crossVectors(r,new w(0,1,0)).normalize(),c=new w().crossVectors(r,n).normalize(),i=[],u=[],d=(m,p,h,y=!1)=>{const v=.041+.029*Math.sin(p*3+.641)+.027*Math.cos(p*9-.34)+.013*Math.cos(p*25+1.2),g=Math.sin(h*Math.PI*.5),b=1-.023*Math.cos(p*7)*Math.sin(h*Math.PI)*Math.sin(h*Math.PI),x=m*(g*(1-v)+v)+.033*Math.sin(p*5-.2)*(1-h),M=Math.sqrt(Math.max(4e-8,1-x*x))*b*(y?.91-h*.43:1);return new w().addScaledVector(r,x*(y?.82:1)+m*.049).addScaledVector(n,M*Math.cos(p)+.012*m).addScaledVector(c,M*Math.sin(p)-.021*m)},s=(m,p)=>{const h=[],y=[],v=p?e?14:6:a;for(let b=0;b<=v;b++)for(let x=0;x<=t;x++){const M=x/t*Math.PI*2,D=b/v,P=p?d(m,M,0).lerp(d(m,M,D*.3,!0),D).multiplyScalar(.999-.079*Math.sin(M*13+b*Math.PI/v*7)*D):d(m,M,D);if(h.push(P.x,P.y,P.z),b<v&&x<t){const N=b*(t+1)+x,E=N+1,k=N+t+1,L=k+1;m===1&&!p||m===-1&&p?y.push(N,E,k,E,L,k):y.push(N,k,E,E,k,L)}}const g=new se;return g.setAttribute("position",new ie(h,3)),g.setIndex(y),g.computeVertexNormals(),g};for(const m of[-1,1])i.push(s(m,!1)),u.push(s(m,!0));const l=O(27102),j=[];for(let m=0;m<(e?163:36);m++){const p=(m<11?.023:.012)+l()**2*(m<11?.087:.029),h=m%2*Math.PI+.24+(l()-.5)*(m%5===0?6.1:1.25),y=m<12?(l()-.5)*1.09:(l()-.5)*.7,v=l()*.28+(m%9===0?.84:1.08),g=new w().addScaledVector(r,y).addScaledVector(n,v*Math.cos(h)).addScaledVector(c,v*Math.sin(h)),b=new ne(p,m<9?1:0).scale(.89+l()*.41,.74+l()*.49,.68+l()*.51).rotateX(l()*7).rotateZ(l()*6.28).translate(g.x,g.y,g.z);j.push(b)}return[F(i),F(u),F(j)]}function ge({id:e,high:t}){const a=e==="cadia",r=f.useMemo(()=>a?[T(e),T(e,1),T(e,2)]:[T(e)],[e,a]),n=f.useMemo(()=>a?ve(t):null,[t,a]);fe(e,t,r),f.useEffect(()=>()=>r.forEach(i=>i.dispose()),[r]),f.useEffect(()=>()=>n?.forEach(i=>i.dispose()),[n]);const c=C[e];return o.jsx("group",{rotation:[0,c[10],c[9]*.43],children:n?o.jsx(o.Fragment,{children:n.map((i,u)=>o.jsx("mesh",{name:u===0?"split-crust":u===1?"depth-of-fault":"ruin-band",geometry:i,material:r[u],dispose:null},u))}):o.jsx("mesh",{material:r[0],name:e+"-lithosphere",children:o.jsx("icosahedronGeometry",{args:[1,t?42:13]})})})}function be({id:e,high:t}){const a=f.useMemo(()=>{const r=e==="terra"?1.2:C[e][6];return{terrain:{value:null},bulge:{value:0},faceType:{value:2},k:{value:r},hazeColor:{value:z(C[e][5])}}},[e]);return o.jsxs("mesh",{scale:e==="cadia"?1.154:1.089,raycast:G,name:"atmosphere",children:[o.jsx("sphereGeometry",{args:t?[1,52,35]:[1,28,18]}),o.jsx("shaderMaterial",{vertexShader:X,fragmentShader:de,uniforms:a,depthWrite:!1,side:re,transparent:!0,toneMapped:!1})]})}function xe({id:e,detail:t="low"}){const a=Q.find(n=>n===e)??"terra",r=t==="high";return o.jsxs("group",{name:"world-"+a,children:[o.jsx(ge,{id:a,high:r}),o.jsx(be,{id:a,high:r}),r&&a==="terra"&&o.jsx(he,{})]})}const ye={base:"#2b4027",light:"#728b59",dark:"#142122",air:"#93bb73",terrain:"forest",fractured:!0},Me={base:"#756b5d",light:"#aaa089",dark:"#242331",air:"#a5a798",terrain:"industry"},we={base:"#655945",light:"#b08e6c",dark:"#302638",air:"#ca9c78",terrain:"alpine",fractured:!0},ze={base:"#687446",light:"#c0af74",dark:"#314747",air:"#9cd7c7",terrain:"steppe"},je={base:"#9bb5bc",light:"#e9e6dc",dark:"#3a6378",air:"#abcbf6",terrain:"ice"},ke={base:"#23212d",light:"#6e657b",dark:"#090914",air:"#765a98",terrain:"industry",fractured:!0},Se={base:"#51545e",light:"#9daab3",dark:"#292830",air:"#9fc4d5",terrain:"alpine"},Fe={base:"#87563d",light:"#c48958",dark:"#4d292f",air:"#d7a681",terrain:"rust"},De={base:"#434627",light:"#7d8961",dark:"#202e29",air:"#a2bc67",terrain:"fog",fractured:!0},Ne={base:"#394961",light:"#979d9b",dark:"#3f2b4a",air:"#91a8d8",terrain:"scarred"},Ee={base:"#57483c",light:"#a48869",dark:"#302327",air:"#d9956e",terrain:"industry"},Te={base:"#a27b4e",light:"#d5b681",dark:"#4a3132",air:"#e1b974",terrain:"desert"},Be={base:"#46656e",light:"#799a9c",dark:"#202c42",air:"#8bb6d3",terrain:"industry"},Ce={base:"#454854",light:"#a4a5aa",dark:"#151b29",air:"#a2abda",terrain:"moon"},Y={caliban:ye,chemos:Me,olympia:we,chogoris:ze,inwit:je,nostramo:ke,"baal-secundus":{base:"#854127",light:"#c78357",dark:"#301517",air:"#e49a5f",terrain:"moon"},medusa:Se,nuceria:Fe,barbarus:De,prospero:Ne,cthonia:Ee,colchis:Te,kiavahr:Be,deliverance:Ce},Pe=e=>Object.hasOwn(Y,e),Ve=`
  varying vec3 p;
  varying vec3 n;
  void main(){
    p=normalize(position);
    n=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,qe=`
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
`;function K({palette:e,colourMap:t,detailMap:a}){const r=!!t&&!!a,n=f.useMemo(()=>({lo:{value:new S(e.dark)},mid:{value:new S(e.base)},hi:{value:new S(e.light)},air:{value:new S(e.air)},sun:{value:new w(-.48,.55,.6).normalize()},textured:{value:r?1:0},fracture:{value:e.fractured?1:0},moon:{value:e.terrain==="moon"?1:0},colourMap:{value:t??null},detailMap:{value:a??null}}),[e,t,a,r]);return o.jsxs("mesh",{children:[o.jsx("sphereGeometry",{args:r?[1,48,44]:[1,22,15]}),o.jsx("shaderMaterial",{vertexShader:Ve,fragmentShader:qe,uniforms:n,side:e.fractured?W:void 0})]})}class Ge extends f.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?this.props.fallback:this.props.children}}function Le({id:e,palette:t}){const[a,r]=H(V,[B("/frontier/"+e+"-color.webp"),B("/frontier/"+e+"-detail.webp")]);return a.colorSpace!==I&&(a.colorSpace=I,a.anisotropy=4,a.needsUpdate=!0),o.jsx(K,{palette:t,colourMap:a,detailMap:r})}function _e({id:e,palette:t,detailed:a}){const r=f.useMemo(()=>{let n=e.charCodeAt(0)*113+e.length*1583;const c=()=>(n=Math.imul(n,1664525)+1013904223|0,(n>>>0)/4294967296);return Array.from({length:a?39:17},()=>{const i=c()*2*Math.PI,u=1.03+c()*.34;return{at:[Math.cos(i)*u,Math.sin(i)*u*.81,c()*.8-.4],rot:[c()*3,c()*3,c()*3],r:.016+c()*.036}})},[e,a]);return o.jsx(o.Fragment,{children:r.map((n,c)=>o.jsxs("mesh",{position:n.at,rotation:n.rot,scale:[n.r,n.r*.74,n.r*.87],children:[o.jsx("icosahedronGeometry",{args:[1,0]}),o.jsx("meshBasicMaterial",{color:c%4===0?t.light:t.base})]},c))})}function Ae({id:e,detailed:t}){const a=Y[e];if(!a)return null;const r=o.jsx(K,{palette:a});return o.jsxs(o.Fragment,{children:[t?o.jsx(Ge,{fallback:r,children:o.jsx(f.Suspense,{fallback:r,children:o.jsx(Le,{id:e,palette:a})})},e):r,a.fractured&&o.jsx(_e,{id:e,detailed:t,palette:a})]})}function Ue({onReady:e}){return f.useEffect(()=>{const t=requestAnimationFrame(e);return()=>cancelAnimationFrame(t)},[e]),null}function Ke({nodes:e,frame:t,width:a,height:r,onReady:n,onLost:c,software:i,onSoftware:u,selectedId:d}){return o.jsxs(J,{orthographic:!0,frameloop:"demand",dpr:i?1:[1,d?a<760?1.4:1.55:a<760?1.08:1.26],camera:{position:[0,0,8150],near:.1,far:16500,zoom:1},gl:{alpha:!0,antialias:a>760&&!i,powerPreference:"high-performance"},onCreated:({gl:s})=>{const l=s.getContext(),j=l.getExtension("WEBGL_debug_renderer_info");j&&u(/swiftshader|llvmpipe|software/i.test(l.getParameter(j.UNMASKED_RENDERER_WEBGL)))},children:[o.jsx(le,{onLost:c}),e.filter(s=>s.entry.kind==="world"&&s.clickable).map(s=>o.jsx("group",{position:[s.x-a/2,r/2-s.y,s.depth],scale:s.r,rotation:[t.pitch,t.yaw,0,"XYZ"],children:Pe(s.entry.id)?o.jsx(Ae,{id:s.entry.id,detailed:s.r>24&&d===s.entry.id&&(!i||s.r>39)}):o.jsx(xe,{id:s.entry.id,detail:s.r>(s.entry.id===d&&!i?42:72)?"high":"low"})},s.entry.id)),$.map(s=>{const l=ee(s.at[0],s.at[1],t,a,r,s.at[2]);return o.jsxs("mesh",{visible:l.x>10&&l.x<a-10&&l.y>10&&l.y<r-10,position:[l.x-a/2,r/2-l.y,l.depth],scale:t.warp>.53?1.5:2.7,children:[o.jsx("sphereGeometry",{args:[1,8,6]}),o.jsx("meshBasicMaterial",{color:s.color,toneMapped:!1})]},s.id)}),o.jsx(Ue,{onReady:n})]})}export{Ke as default};
