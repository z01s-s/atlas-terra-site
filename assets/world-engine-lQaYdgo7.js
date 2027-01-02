import{a2 as ie,d as O,G as ce,a3 as q,J as ue,a4 as fe,K as me,L as de}from"./index-BX_ovBrf.js";import{j as p,b as M,c as pe}from"./fiber-J7p_Ub4s.js";import{m as ve}from"./atlas-three-utils-C6b8NbP5.js";import{g as N,de as he,a8 as ge,al as ye,B as ee,fL as H,a6 as L,D as ae,f as te,fG as I,I as V,C as xe,a_ as Z,ax as be,K,fd as we,as as Me,dy as ze,fo as J,a7 as ke,aa as Q,aW as Se,G as Te,az as Ne}from"./webgl-core-DbVF1viP.js";import{W as Pe}from"./webgl-kQQ_p8jz.js";const C={terra:["#1b2931","#756656","#dab38b","#9a988c","#ff9a3c","#b4c4d4",1.02,2.8,.025,.24,-1.31],mars:["#2d191d","#a4462a","#edb97c","#a96c4a","#ffd58b","#f39261",.47,1.75,.038,-.38,.46],macragge:["#0e2b43","#2e808d","#dfcaac","#dce6ea","#ffc26b","#8cd9e8",.81,1.48,.042,.11,-.78],baal:["#2f1928","#953e33","#d98a66","#d5967f","#fa7747","#e77968",.44,.49,.052,.63,-2.2],fenris:["#16304f","#6386b8","#def0f7","#bcdbf2","#98efff","#60b4f2",1.12,.52,.049,-.61,.58],armageddon:["#181a1e","#796755","#c59b72","#bda57d","#ff8b35","#c99962",1.26,2.21,.039,.36,.25],nocturne:["#160f19","#4b373c","#987671","#aa6243","#ff5b17","#b64c52",.49,3.06,.061,-.61,-.29],cadia:["#222030","#5b5369","#caaead","#686173","#ff7844","#a478b7",.21,1.81,.038,.5,.31]},oe=`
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
`,Ge=`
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
`,De=`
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
`,P=e=>new xe(e).convertLinearToSRGB(),B=()=>{};function je(){const o=new Uint8Array(18432);for(let n=0;n<4608;n++){const i=n%96/96*2*Math.PI,t=Math.PI*(Math.floor(n/96)/48-.5),l=n*4;o[l]=101+Math.round(32*Math.cos(i*3+t*8)*Math.cos(t)+18*Math.sin(i*5+19*t)*Math.cos(t)),o[l+1]=n%89===0?93:0,o[l+2]=Math.round(37*(1+Math.sin(i*3-t*4)*Math.cos(t))),o[l+3]=255}const a=new be(o,96,48);return a.wrapS=V,a.minFilter=K,a.magFilter=K,a.needsUpdate=!0,a}function Ae(e,r,o){const a=pe(i=>i.invalidate),n=M.useRef(null);M.useEffect(()=>{let i=!0;const t=je();n.current=t;const l=f=>{for(const u of o)u.uniforms.terrain.value=f;a()};l(t);const c=new I().load(O("/textures/v2/"+e+"-lithograph-sm.jpg"),f=>{if(!i){f.dispose();return}f.wrapS=V,f.needsUpdate=!0,n.current=f,o[0].uniforms.terrain.value===t&&l(f)},void 0,()=>a());return()=>{i=!1,n.current=null,t.dispose(),c.dispose()}},[e,o,a]),M.useEffect(()=>{if(!r)return;let i=!0;const t=c=>{if(c)for(const f of o)f.uniforms.terrain.value=c;a()},l=new I().load(O("/textures/v2/"+e+"-lithograph.jpg"),c=>{if(!i){c.dispose();return}c.wrapS=V,c.anisotropy=2,c.needsUpdate=!0,t(c)},void 0,()=>a());return()=>{i=!1,o[0].uniforms.terrain.value===l&&t(n.current),l.dispose()}},[e,r,o,a])}function F(e,r=0){const[o,a,n,i,t,l,c,f,u]=C[e];return new L({vertexShader:oe,fragmentShader:Ge,toneMapped:!1,side:r===1?ae:te,uniforms:{terrain:{value:null},inkBed:{value:P(o)},inkMid:{value:P(a)},inkTop:{value:P(n)},fog:{value:P(i)},flame:{value:P(t)},air:{value:P(l)},haze:{value:c},intensity:{value:f},bulge:{value:u},faceType:{value:r},molten:{value:+(e==="nocturne"||e==="cadia")},contrast:{value:e==="fenris"?1.14:e==="nocturne"?.88:1}}})}function ne(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function E(e){const r=ve(e);return e.forEach(o=>o.dispose()),r}function $(e,r,o){const a=ne(e),n=[];for(let i=0;i<r;i++){const t=i/r*2*Math.PI+(a()-.5)*.25,l=o+.031*a(),c=Math.cos(t)*l,f=Math.sin(t)*l;if(n.push(new Z(.012+.033*a()**2,.005+a()*.017,.013+.016*a()).rotateY(-t).translate(c,0,f)),i%7===0)for(let u=-2;u<=2;u++)n.push(new Z(.024,.006,.018).rotateY(-t).translate(c+u*.012,-.024*Math.abs(u),f-u*.006))}return E(n)}function Ue(){const e=$(17,48,1.194),r=$(43,28,1.271),o=new H(1.207,.0021,5,144).rotateX(Math.PI*.5),a=new H(1.282,.0015,5,116).rotateX(Math.PI*.5);return E([e,r,o,a])}function Ee(){const e=M.useMemo(Ue,[]);return M.useEffect(()=>()=>e.dispose(),[e]),p.jsxs("group",{rotation:[.314,.211,-.37],children:[p.jsx("mesh",{geometry:e,name:"orbital-relays",raycast:B,dispose:null,children:p.jsx("meshBasicMaterial",{color:"#ae8156",toneMapped:!1})}),p.jsxs("mesh",{"rotation-x":Math.PI*.5,raycast:B,children:[p.jsx("torusGeometry",{args:[1.195,.0011,3,122]}),p.jsx("meshBasicMaterial",{color:"#d5ac74",transparent:!0,opacity:.69,depthWrite:!1,toneMapped:!1})]})]})}function re(e){const r=e?112:42,o=e?39:17,a=new N(.983,.318,-.174).normalize(),n=new N().crossVectors(a,new N(0,1,0)).normalize(),i=new N().crossVectors(a,n).normalize(),t=[],l=[],c=(s,m,d,x=!1)=>{const v=.041+.029*Math.sin(m*3+.641)+.027*Math.cos(m*9-.34)+.013*Math.cos(m*25+1.2),g=Math.sin(d*Math.PI*.5),b=1-.023*Math.cos(m*7)*Math.sin(d*Math.PI)*Math.sin(d*Math.PI),w=s*(g*(1-v)+v)+.033*Math.sin(m*5-.2)*(1-d),k=Math.sqrt(Math.max(4e-8,1-w*w))*b*(x?.91-d*.43:1);return new N().addScaledVector(a,w*(x?.82:1)+s*.049).addScaledVector(n,k*Math.cos(m)+.012*s).addScaledVector(i,k*Math.sin(m)-.021*s)},f=(s,m)=>{const d=[],x=[],v=m?e?14:6:o;for(let b=0;b<=v;b++)for(let w=0;w<=r;w++){const k=w/r*Math.PI*2,G=b/v,D=m?c(s,k,0).lerp(c(s,k,G*.3,!0),G).multiplyScalar(.999-.079*Math.sin(k*13+b*Math.PI/v*7)*G):c(s,k,G);if(d.push(D.x,D.y,D.z),b<v&&w<r){const j=b*(r+1)+w,A=j+1,T=j+r+1,U=T+1;s===1&&!m||s===-1&&m?x.push(j,A,T,A,U,T):x.push(j,T,A,A,T,U)}}const g=new ge;return g.setAttribute("position",new ye(d,3)),g.setIndex(x),g.computeVertexNormals(),g};for(const s of[-1,1])t.push(f(s,!1)),l.push(f(s,!0));const u=ne(27102),z=[];for(let s=0;s<(e?163:36);s++){const m=(s<11?.023:.012)+u()**2*(s<11?.087:.029),d=s%2*Math.PI+.24+(u()-.5)*(s%5===0?6.1:1.25),x=s<12?(u()-.5)*1.09:(u()-.5)*.7,v=u()*.28+(s%9===0?.84:1.08),g=new N().addScaledVector(a,x).addScaledVector(n,v*Math.cos(d)).addScaledVector(i,v*Math.sin(d)),b=new he(m,s<9?1:0).scale(.89+u()*.41,.74+u()*.49,.68+u()*.51).rotateX(u()*7).rotateZ(u()*6.28).translate(g.x,g.y,g.z);z.push(b)}return[E(t),E(l),E(z)]}function Fe({id:e,high:r}){const o=e==="cadia",a=M.useMemo(()=>o?[F(e),F(e,1),F(e,2)]:[F(e)],[e,o]),n=M.useMemo(()=>o?re(r):null,[r,o]);Ae(e,r,a),M.useEffect(()=>()=>a.forEach(t=>t.dispose()),[a]),M.useEffect(()=>()=>n?.forEach(t=>t.dispose()),[n]);const i=C[e];return p.jsx("group",{rotation:[0,i[10],i[9]*.43],children:n?p.jsx(p.Fragment,{children:n.map((t,l)=>p.jsx("mesh",{name:l===0?"split-crust":l===1?"depth-of-fault":"ruin-band",geometry:t,material:a[l],dispose:null},l))}):p.jsx("mesh",{material:a[0],name:e+"-lithosphere",children:p.jsx("icosahedronGeometry",{args:[1,r?42:13]})})})}function Ve({id:e,high:r}){const o=M.useMemo(()=>{const a=e==="terra"?1.2:C[e][6];return{terrain:{value:null},bulge:{value:0},faceType:{value:2},k:{value:a},hazeColor:{value:P(C[e][5])}}},[e]);return p.jsxs("mesh",{scale:e==="cadia"?1.154:1.089,raycast:B,name:"atmosphere",children:[p.jsx("sphereGeometry",{args:r?[1,52,35]:[1,28,18]}),p.jsx("shaderMaterial",{vertexShader:oe,fragmentShader:De,uniforms:o,depthWrite:!1,side:ee,transparent:!0,toneMapped:!1})]})}function qe({id:e,detail:r="low"}){const o=ie.find(n=>n===e)??"terra",a=r==="high";return p.jsxs("group",{name:"world-"+o,children:[p.jsx(Fe,{id:o,high:a}),p.jsx(Ve,{id:o,high:a}),a&&o==="terra"&&p.jsx(Ee,{})]})}const Ce=`
  uniform sampler2D field;
  uniform float lift;
  varying vec3 localPoint;
  varying vec3 unitNormal;
  varying vec3 worldTangent;
  varying vec3 eye;
  const float TAU=6.28318530718;
  void main(){
    vec3 n=normalize(position);
    float phi=atan(n.x,n.z);
    vec2 st=vec2(.5+phi/TAU,.5-asin(clamp(n.y,-1.,1.))*2./TAU);
    float height=texture2D(field,st).g;
    localPoint=n;
    vec3 p=position+n*(height-.413)*lift;
    vec4 pos=modelViewMatrix*vec4(p,1.);
    unitNormal=normalMatrix*normal;
    worldTangent=normalMatrix*vec3(cos(phi),0.,-sin(phi));
    eye=isOrthographic?vec3(0.,0.,1.):-pos.xyz;
    gl_Position=projectionMatrix*pos;
  }
`,_e=`
  varying vec3 localPoint;
  varying vec3 unitNormal;
  varying vec3 worldTangent;
  varying vec3 eye;
  uniform sampler2D field;
  uniform sampler2D rock;
  #ifdef CHART_GAS
    uniform sampler2D gasClose,gasDistant;
    uniform vec2 sensor;
    uniform float mistGuard,mistScale,mistPlane,mistBand,gasPath;
    // Use the range to this fragment of the sphere. The front layer slowly
    // veils the limb first. Dust behind the nearest surface never dims it.
    vec3 inGas(vec3 light,float range){
      vec2 uv=(gl_FragCoord.xy*sensor-.5)*mistGuard+.5;
      float z=(range-mistPlane)/mistBand;
      vec4 front=texture2D(gasClose,uv)*smoothstep(-2.2,.25,z);
      vec4 back=texture2D(gasDistant,uv)*smoothstep(.10,2.65,z);
      vec4 m=(front+back)*(gasPath/mistScale);
      float tau=min(.56,.48*m.a);
      vec3 haze=vec3(1.)-exp(-m.rgb*vec3(1.0,1.10,1.28));
      return light*exp(-tau)+haze*(1.-light)*.33;
    }
  #endif
  uniform vec3 air, flame, vapour;
  uniform float visibility,phase, envelope, strength, volcanic, ocean, fog, nightfall;
  uniform vec2 texel;
  const float TAU=6.28318530718;
  uniform vec3 sun;
  void main(){
    vec3 radial=normalize(localPoint);
    vec3 V=normalize(eye);
    vec3 N=normalize(unitNormal)*(gl_FrontFacing?1.:-1.);
    vec3 E=normalize(worldTangent);
    vec3 U=normalize(cross(N,E));
    float polar=max(.09,sqrt(max(0.,1.-radial.y*radial.y)));
    vec2 uv=vec2(.5+atan(radial.x,radial.z)/TAU, .5-asin(clamp(radial.y,-1.,1.))*2./TAU);
    // Folding the longitude differentials avoids the mip stripe at the antimeridian.
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 f=textureGrad(field,uv,dx,dy).rgb;
    vec3 a=textureGrad(rock,uv,dx,dy).rgb;
    vec2 stepX=vec2(texel.x/polar,0.),stepY=vec2(0.,texel.y);
    float x0=textureGrad(field,uv-stepX,dx,dy).g;
    float x1=textureGrad(field,uv+stepX,dx,dy).g;
    float y0=textureGrad(field,uv-stepY,dx,dy).g;
    float y1=textureGrad(field,uv+stepY,dx,dy).g;
    float water=ocean*(1.-smoothstep(.119,.213,f.g));
    float sunset=dot(N,sun);
    float day=smoothstep(-.24,.39,sunset);
    float mu=clamp(dot(N,V),0.,1.);
    float edge=pow(1.-mu,3.8);
    vec2 gradient=clamp(vec2(x0-x1,y1-y0)*strength,vec2(-.49),vec2(.49));
    vec3 n=normalize(N+(1.-water)*smoothstep(.02,.31,mu)*(E*gradient.x+U*gradient.y));
    float light=max(0.,dot(n,sun));
    float terminator=smoothstep(-.16,.19,sunset);
    vec2 tilt=vec2(dot(sun,E)/polar,-dot(sun,U));
    float cloudShadow=textureGrad(field,uv+tilt*.0032,dx,dy).r;
    float shade=1.-.39*cloudShadow*day;
    float h=max(0.,dot(normalize(V+sun),n));
    float key=pow(light,.74)*terminator;
    float alignment=clamp((f.g-.35)*.7+1.,.75,1.14);
    float cavities=clamp((x0+x1+y0+y1-4.*f.g)*.79,0.,.26);
    vec3 ground=a*(vec3(.058,.071,.104)+vec3(1.,.973,.925)*key*alignment*nightfall+air*.086*day)*(1.-cavities)*shade;
    ground+=vec3(.47,.67,.91)*day*water*(.38*pow(h,24.)+.65*pow(h,108.));
    ground+=pow(h,29.)*(1.-water)*.086*key*vec3(1.,.88,.75);
    vec3 sparks=flame*pow(max(f.b-.007,0.)*1.10,1.19)*mix(1.76-.1*day-1.42*day,1.28,volcanic);
    sparks+=flame*flame*pow(f.b,3.)*mix(.32,.68,volcanic);
    if(phase>.5&&phase<1.5){
      ground=vec3(.105,.066,.059)*(.5+light);
      sparks=flame*(.37+.53*f.b+.23*sin(radial.x*48.+radial.y*41.));
    }
    if(phase>1.5){ground=a*(.114+.69*light);sparks=flame*(.06+.33*f.b);}
    vec3 gas=vapour*(vec3(.078,.09,.13)+vec3(.96,.98,1.)*pow(max(0.,sunset+.12),.65)*nightfall);
    vec3 ink=mix(ground+sparks,gas,clamp(f.r*(1.+.27*(1.-mu))*fog,0.,.91));
    ink+=air*envelope*(.081*pow(1.-mu,1.6)*day+.018*day);
    ink+=air*envelope*edge*(.083+1.02*smoothstep(-.53,.61,sunset));
    ink+=vec3(.068,.063,.133)*smoothstep(.62,1.,-sunset)*smoothstep(.18,.0+1.,1.-mu);
    vec3 lit=clamp(ink,0.,1.)*visibility;
    #ifdef CHART_GAS
      lit=inGas(lit,eye.z);
    #endif
    gl_FragColor=vec4(lit,1.);
  }
`,Le=`
  varying vec3 unitNormal,eye;
  void main(){
    vec4 pt=modelViewMatrix*vec4(position,1.);
    unitNormal=normalMatrix*normal;
    eye=isOrthographic?vec3(0.,0.,1.):-pt.xyz;
    gl_Position=projectionMatrix*pt;
  }
`,Ie=`
  varying vec3 unitNormal,eye;
  uniform vec3 air,sun;
  uniform float envelope,visibility;
  void main(){
    vec3 n=normalize(unitNormal);
    vec3 v=normalize(eye);
    float k=abs(dot(n,v));
    float reach=max(0.,.154-k*k);
    float density=exp(-reach*29.)*smoothstep(.005,.074,k);
    float day=smoothstep(-.64,.74,dot(n,sun));
    gl_FragColor=vec4(air,(.11+.73*day)*density*envelope*visibility);
  }
`;function _(e){return new N(...[0,2,4].map(r=>parseInt(e.slice(r,r+2),16)/255))}function se(e,r,o,a,n=!1,i){const t=ue(e),l=r==="ground",c=l?2048:512,f={value:1},u={value:1},z={value:new N(-.776,.397,.489).normalize()},s=new ze;s.name="World / "+e;const m=[],d=[],x=[];let v=!0,g=0;const b=new I,w=h=>{const S=b.load(me(de(e,h,r)),y=>{if(!v){y.dispose();return}y.wrapS=V,y.wrapT=Te,y.flipY=!1,y.colorSpace=Ne,y.anisotropy=l?4:2,y.needsUpdate=!0,g+=1,g===2&&(s.visible=!0,o())},void 0,()=>{v&&a()});return m.push(S),S};s.visible=!1;const k=w("rock"),G=w("weather"),D=_(t.air),j=_(t.night),A=_({terra:"c7c3b9",mars:"e6b18c",armageddon:"c0b49a",nocturne:"8f8284",baal:"dba58c",nostramo:"736181",barbarus:"baca65",chemos:"b5af98"}[e]??"e2edf9"),T=n?256:l?136:48,U=e==="cadia"&&!n,le=U?re(l):[new J(1,T,T/2)];for(const[h,S]of le.entries()){const y=new L({vertexShader:Ce,fragmentShader:_e,defines:i?{CHART_GAS:1}:{},uniforms:{...i,gasPath:u,sun:z,visibility:f,rock:{value:k},field:{value:G},air:{value:D},flame:{value:j},vapour:{value:A},phase:{value:h},texel:{value:new ke(1/c,2/c)},lift:{value:h?0:t.relief},strength:{value:(l?1.45:.91)*Math.min(1.45,t.relief/.022)},envelope:{value:h?0:t.film},ocean:{value:+t.sea},fog:{value:h?0:1},volcanic:{value:+(e==="nocturne"||e==="cadia")},nightfall:{value:e==="nostramo"?.57:1}},side:h===1?ae:te,toneMapped:!1});x.push(S),d.push(y);const Y=new Q(S,y);Y.name=U?["split-crust","depth-of-fault","ruin-band"][h]:"lithosphere",s.add(Y)}const R=new L({vertexShader:Le,fragmentShader:Ie,uniforms:{visibility:f,sun:z,air:{value:D},envelope:{value:t.film}},transparent:!0,blending:Se,depthWrite:!1,side:ee,toneMapped:!1}),X=new J(1.086,l?100:48,l?64:32);x.push(X),d.push(R);const W=new Q(X,R);if(W.name="rayleigh-limb",s.add(W),!n){const[h,S]=fe(e);s.rotation.set(h,-S,0,"XYZ")}return{group:s,light(h,S=1,y){f.value=h,u.value=S,y&&z.value.set(...y)},release(){v=!1,s.removeFromParent();for(const h of[...d,...x,...m])h.dispose();s.clear()}}}function Be(e,r,o,a){const n=new Pe({canvas:e,alpha:!0,antialias:!0,powerPreference:"high-performance"}),i=new we,t=Math.sqrt(q**2-1),l=new Me(2*Math.atan(.5/(ce*t))*180/Math.PI,1,.05,12);l.position.set(0,0,q);const c=se(r,"ground",()=>{z(),o()},a,!0);i.add(c.group);let f=0,u=!0;function z(){u&&c.group.visible&&f&&n.render(i,l)}function s(m){m.preventDefault(),u&&a()}return e.addEventListener("webglcontextlost",s),{draw(m,d){d!==f&&(n.setSize(d,d,!1),f=d),c.group.rotation.set(m.pitch,-m.yaw,0,"XYZ"),z()},dispose(){u=!1,e.removeEventListener("webglcontextlost",s),c.release(),n.dispose()}}}const He=Object.freeze(Object.defineProperty({__proto__:null,assembleBody:se,createSurface:Be},Symbol.toStringTag,{value:"Module"}));export{qe as P,Ee as R,se as a,He as w};
