import{a2 as ne,d as X,G as re,a3 as W,J as se,a4 as le,K as ie,L as ce}from"./index-XfMaMujN.js";import{j as d,b as M,c as ue}from"./fiber-J7p_Ub4s.js";import{m as fe}from"./atlas-three-utils-C6b8NbP5.js";import{g as P,de as me,a8 as de,al as pe,B as H,fL as Y,a6 as I,D as Q,f as $,fG as C,I as A,C as ve,a_ as O,ax as he,K as q,fd as ge,as as ye,dy as xe,fo as Z,a7 as be,aa as K,aW as we,G as Me,az as ze}from"./webgl-core-DbVF1viP.js";import{W as ke}from"./webgl-kQQ_p8jz.js";const L={terra:["#1b2931","#756656","#dab38b","#9a988c","#ff9a3c","#b4c4d4",1.02,2.8,.025,.24,-1.31],mars:["#2d191d","#a4462a","#edb97c","#a96c4a","#ffd58b","#f39261",.47,1.75,.038,-.38,.46],macragge:["#0e2b43","#2e808d","#dfcaac","#dce6ea","#ffc26b","#8cd9e8",.81,1.48,.042,.11,-.78],baal:["#2f1928","#953e33","#d98a66","#d5967f","#fa7747","#e77968",.44,.49,.052,.63,-2.2],fenris:["#16304f","#6386b8","#def0f7","#bcdbf2","#98efff","#60b4f2",1.12,.52,.049,-.61,.58],armageddon:["#181a1e","#796755","#c59b72","#bda57d","#ff8b35","#c99962",1.26,2.21,.039,.36,.25],nocturne:["#160f19","#4b373c","#987671","#aa6243","#ff5b17","#b64c52",.49,3.06,.061,-.61,-.29],cadia:["#222030","#5b5369","#caaead","#686173","#ff7844","#a478b7",.21,1.81,.038,.5,.31]},ee=`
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
`,Se=`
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
`,Ne=`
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
`,E=e=>new ve(e).convertLinearToSRGB(),B=()=>{};function Te(){const o=new Uint8Array(18432);for(let n=0;n<4608;n++){const s=n%96/96*2*Math.PI,t=Math.PI*(Math.floor(n/96)/48-.5),c=n*4;o[c]=101+Math.round(32*Math.cos(s*3+t*8)*Math.cos(t)+18*Math.sin(s*5+19*t)*Math.cos(t)),o[c+1]=n%89===0?93:0,o[c+2]=Math.round(37*(1+Math.sin(s*3-t*4)*Math.cos(t))),o[c+3]=255}const a=new he(o,96,48);return a.wrapS=A,a.minFilter=q,a.magFilter=q,a.needsUpdate=!0,a}function je(e,r,o){const a=ue(s=>s.invalidate),n=M.useRef(null);M.useEffect(()=>{let s=!0;const t=Te();n.current=t;const c=f=>{for(const u of o)u.uniforms.terrain.value=f;a()};c(t);const l=new C().load(X("/textures/v2/"+e+"-lithograph-sm.jpg"),f=>{if(!s){f.dispose();return}f.wrapS=A,f.needsUpdate=!0,n.current=f,o[0].uniforms.terrain.value===t&&c(f)},void 0,()=>a());return()=>{s=!1,n.current=null,t.dispose(),l.dispose()}},[e,o,a]),M.useEffect(()=>{if(!r)return;let s=!0;const t=l=>{if(l)for(const f of o)f.uniforms.terrain.value=l;a()},c=new C().load(X("/textures/v2/"+e+"-lithograph.jpg"),l=>{if(!s){l.dispose();return}l.wrapS=A,l.anisotropy=2,l.needsUpdate=!0,t(l)},void 0,()=>a());return()=>{s=!1,o[0].uniforms.terrain.value===c&&t(n.current),c.dispose()}},[e,r,o,a])}function G(e,r=0){const[o,a,n,s,t,c,l,f,u]=L[e];return new I({vertexShader:ee,fragmentShader:Se,toneMapped:!1,side:r===1?Q:$,uniforms:{terrain:{value:null},inkBed:{value:E(o)},inkMid:{value:E(a)},inkTop:{value:E(n)},fog:{value:E(s)},flame:{value:E(t)},air:{value:E(c)},haze:{value:l},intensity:{value:f},bulge:{value:u},faceType:{value:r},molten:{value:+(e==="nocturne"||e==="cadia")},contrast:{value:e==="fenris"?1.14:e==="nocturne"?.88:1}}})}function ae(e){return()=>(e=Math.imul(e,1664525)+1013904223>>>0,e/4294967296)}function D(e){const r=fe(e);return e.forEach(o=>o.dispose()),r}function J(e,r,o){const a=ae(e),n=[];for(let s=0;s<r;s++){const t=s/r*2*Math.PI+(a()-.5)*.25,c=o+.031*a(),l=Math.cos(t)*c,f=Math.sin(t)*c;if(n.push(new O(.012+.033*a()**2,.005+a()*.017,.013+.016*a()).rotateY(-t).translate(l,0,f)),s%7===0)for(let u=-2;u<=2;u++)n.push(new O(.024,.006,.018).rotateY(-t).translate(l+u*.012,-.024*Math.abs(u),f-u*.006))}return D(n)}function Pe(){const e=J(17,48,1.194),r=J(43,28,1.271),o=new Y(1.207,.0021,5,144).rotateX(Math.PI*.5),a=new Y(1.282,.0015,5,116).rotateX(Math.PI*.5);return D([e,r,o,a])}function Ee(){const e=M.useMemo(Pe,[]);return M.useEffect(()=>()=>e.dispose(),[e]),d.jsxs("group",{rotation:[.314,.211,-.37],children:[d.jsx("mesh",{geometry:e,name:"orbital-relays",raycast:B,dispose:null,children:d.jsx("meshBasicMaterial",{color:"#ae8156",toneMapped:!1})}),d.jsxs("mesh",{"rotation-x":Math.PI*.5,raycast:B,children:[d.jsx("torusGeometry",{args:[1.195,.0011,3,122]}),d.jsx("meshBasicMaterial",{color:"#d5ac74",transparent:!0,opacity:.69,depthWrite:!1,toneMapped:!1})]})]})}function te(e){const r=e?112:42,o=e?39:17,a=new P(.983,.318,-.174).normalize(),n=new P().crossVectors(a,new P(0,1,0)).normalize(),s=new P().crossVectors(a,n).normalize(),t=[],c=[],l=(i,m,p,x=!1)=>{const h=.041+.029*Math.sin(m*3+.641)+.027*Math.cos(m*9-.34)+.013*Math.cos(m*25+1.2),g=Math.sin(p*Math.PI*.5),v=1-.023*Math.cos(m*7)*Math.sin(p*Math.PI)*Math.sin(p*Math.PI),b=i*(g*(1-h)+h)+.033*Math.sin(m*5-.2)*(1-p),k=Math.sqrt(Math.max(4e-8,1-b*b))*v*(x?.91-p*.43:1);return new P().addScaledVector(a,b*(x?.82:1)+i*.049).addScaledVector(n,k*Math.cos(m)+.012*i).addScaledVector(s,k*Math.sin(m)-.021*i)},f=(i,m)=>{const p=[],x=[],h=m?e?14:6:o;for(let v=0;v<=h;v++)for(let b=0;b<=r;b++){const k=b/r*Math.PI*2,N=v/h,U=m?l(i,k,0).lerp(l(i,k,N*.3,!0),N).multiplyScalar(.999-.079*Math.sin(k*13+v*Math.PI/h*7)*N):l(i,k,N);if(p.push(U.x,U.y,U.z),v<h&&b<r){const V=v*(r+1)+b,T=V+1,S=V+r+1,F=S+1;i===1&&!m||i===-1&&m?x.push(V,T,S,T,F,S):x.push(V,S,T,T,S,F)}}const g=new de;return g.setAttribute("position",new pe(p,3)),g.setIndex(x),g.computeVertexNormals(),g};for(const i of[-1,1])t.push(f(i,!1)),c.push(f(i,!0));const u=ae(27102),z=[];for(let i=0;i<(e?163:36);i++){const m=(i<11?.023:.012)+u()**2*(i<11?.087:.029),p=i%2*Math.PI+.24+(u()-.5)*(i%5===0?6.1:1.25),x=i<12?(u()-.5)*1.09:(u()-.5)*.7,h=u()*.28+(i%9===0?.84:1.08),g=new P().addScaledVector(a,x).addScaledVector(n,h*Math.cos(p)).addScaledVector(s,h*Math.sin(p)),v=new me(m,i<9?1:0).scale(.89+u()*.41,.74+u()*.49,.68+u()*.51).rotateX(u()*7).rotateZ(u()*6.28).translate(g.x,g.y,g.z);z.push(v)}return[D(t),D(c),D(z)]}function Ue({id:e,high:r}){const o=e==="cadia",a=M.useMemo(()=>o?[G(e),G(e,1),G(e,2)]:[G(e)],[e,o]),n=M.useMemo(()=>o?te(r):null,[r,o]);je(e,r,a),M.useEffect(()=>()=>a.forEach(t=>t.dispose()),[a]),M.useEffect(()=>()=>n?.forEach(t=>t.dispose()),[n]);const s=L[e];return d.jsx("group",{rotation:[0,s[10],s[9]*.43],children:n?d.jsx(d.Fragment,{children:n.map((t,c)=>d.jsx("mesh",{name:c===0?"split-crust":c===1?"depth-of-fault":"ruin-band",geometry:t,material:a[c],dispose:null},c))}):d.jsx("mesh",{material:a[0],name:e+"-lithosphere",children:d.jsx("icosahedronGeometry",{args:[1,r?42:13]})})})}function Ve({id:e,high:r}){const o=M.useMemo(()=>{const a=e==="terra"?1.2:L[e][6];return{terrain:{value:null},bulge:{value:0},faceType:{value:2},k:{value:a},hazeColor:{value:E(L[e][5])}}},[e]);return d.jsxs("mesh",{scale:e==="cadia"?1.154:1.089,raycast:B,name:"atmosphere",children:[d.jsx("sphereGeometry",{args:r?[1,52,35]:[1,28,18]}),d.jsx("shaderMaterial",{vertexShader:ee,fragmentShader:Ne,uniforms:o,depthWrite:!1,side:H,transparent:!0,toneMapped:!1})]})}function Xe({id:e,detail:r="low"}){const o=ne.find(n=>n===e)??"terra",a=r==="high";return d.jsxs("group",{name:"world-"+o,children:[d.jsx(Ue,{id:o,high:a}),d.jsx(Ve,{id:o,high:a}),a&&o==="terra"&&d.jsx(Ee,{})]})}const Fe=`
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
`,De=`
  varying vec3 localPoint;
  varying vec3 unitNormal;
  varying vec3 worldTangent;
  varying vec3 eye;
  uniform sampler2D field;
  uniform sampler2D rock;
  uniform vec3 air, flame, vapour;
  uniform float phase, envelope, strength, volcanic, ocean, fog, nightfall;
  uniform vec2 texel;
  const float TAU=6.28318530718;
  const vec3 sun=vec3(-.776, .397, .489);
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
    gl_FragColor=vec4(clamp(ink,0.,1.),1.);
  }
`,Ge=`
  varying vec3 unitNormal,eye;
  void main(){
    vec4 pt=modelViewMatrix*vec4(position,1.);
    unitNormal=normalMatrix*normal;
    eye=isOrthographic?vec3(0.,0.,1.):-pt.xyz;
    gl_Position=projectionMatrix*pt;
  }
`,Ae=`
  varying vec3 unitNormal,eye;
  uniform vec3 air;
  uniform float envelope;
  void main(){
    vec3 n=normalize(unitNormal);
    vec3 v=normalize(eye);
    float k=abs(dot(n,v));
    float reach=max(0.,.154-k*k);
    float density=exp(-reach*29.)*smoothstep(.005,.074,k);
    float day=smoothstep(-.64,.74,dot(n,vec3(-.78,.40,.49)));
    gl_FragColor=vec4(air,(.11+.73*day)*density*envelope);
  }
`;function _(e){return new P(...[0,2,4].map(r=>parseInt(e.slice(r,r+2),16)/255))}function oe(e,r,o,a,n=!1){const s=se(e),t=r==="ground",c=t?2048:512,l=new xe;l.name="World / "+e;const f=[],u=[],z=[];let i=!0,m=0;const p=new C,x=y=>{const j=p.load(ie(ce(e,y,r)),w=>{if(!i){w.dispose();return}w.wrapS=A,w.wrapT=Me,w.flipY=!1,w.colorSpace=ze,w.anisotropy=t?4:2,w.needsUpdate=!0,m+=1,m===2&&(l.visible=!0,o())},void 0,()=>{i&&a()});return f.push(j),j};l.visible=!1;const h=x("rock"),g=x("weather"),v=_(s.air),b=_(s.night),k=_({terra:"c7c3b9",mars:"e6b18c",armageddon:"c0b49a",nocturne:"8f8284",baal:"dba58c",nostramo:"736181",barbarus:"baca65",chemos:"b5af98"}[e]??"e2edf9"),N=n?256:t?136:48,U=e==="cadia"&&!n,V=U?te(t):[new Z(1,N,N/2)];for(const[y,j]of V.entries()){const w=new I({vertexShader:Fe,fragmentShader:De,uniforms:{rock:{value:h},field:{value:g},air:{value:v},flame:{value:b},vapour:{value:k},phase:{value:y},texel:{value:new be(1/c,2/c)},lift:{value:y?0:s.relief},strength:{value:(t?1.45:.91)*Math.min(1.45,s.relief/.022)},envelope:{value:y?0:s.film},ocean:{value:+s.sea},fog:{value:y?0:1},volcanic:{value:+(e==="nocturne"||e==="cadia")},nightfall:{value:e==="nostramo"?.57:1}},side:y===1?Q:$,toneMapped:!1});z.push(j),u.push(w);const R=new K(j,w);R.name=U?["split-crust","depth-of-fault","ruin-band"][y]:"lithosphere",l.add(R)}const T=new I({vertexShader:Ge,fragmentShader:Ae,uniforms:{air:{value:v},envelope:{value:s.film}},transparent:!0,blending:we,depthWrite:!1,side:H,toneMapped:!1}),S=new Z(1.086,t?100:48,t?64:32);z.push(S),u.push(T);const F=new K(S,T);if(F.name="rayleigh-limb",l.add(F),!n){const[y,j]=le(e);l.rotation.set(y,-j,0,"XYZ")}return{group:l,release(){i=!1,l.removeFromParent();for(const y of[...u,...z,...f])y.dispose();l.clear()}}}function Le(e,r,o,a){const n=new ke({canvas:e,alpha:!0,antialias:!0,powerPreference:"high-performance"}),s=new ge,t=Math.sqrt(W**2-1),c=new ye(2*Math.atan(.5/(re*t))*180/Math.PI,1,.05,12);c.position.set(0,0,W);const l=oe(r,"ground",()=>{z(),o()},a,!0);s.add(l.group);let f=0,u=!0;function z(){u&&l.group.visible&&f&&n.render(s,c)}function i(m){m.preventDefault(),u&&a()}return e.addEventListener("webglcontextlost",i),{draw(m,p){p!==f&&(n.setSize(p,p,!1),f=p),l.group.rotation.set(m.pitch,-m.yaw,0,"XYZ"),z()},dispose(){u=!1,e.removeEventListener("webglcontextlost",i),l.release(),n.dispose()}}}const We=Object.freeze(Object.defineProperty({__proto__:null,assembleBody:oe,createSurface:Le},Symbol.toStringTag,{value:"Module"}));export{Xe as P,Ee as R,oe as a,We as w};
