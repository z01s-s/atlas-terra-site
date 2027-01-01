import{j as a,b as d,u as y,C as j,c as k}from"./fiber-J7p_Ub4s.js";import{a as M,P as S,R as q}from"./world-engine-BvCL3Lwc.js";import{d as b,i as w,j as z,k as h}from"./index-XfMaMujN.js";import"./webgl-kQQ_p8jz.js";import{fG as E,S as g,C as f,g as F,D as C}from"./webgl-core-DbVF1viP.js";import{W as D}from"./WebGLContextMonitor-CUixxf6T.js";import"./atlas-three-utils-C6b8NbP5.js";const R={base:"#2b4027",light:"#728b59",dark:"#142122",air:"#93bb73",terrain:"forest",fractured:!0},_={base:"#756b5d",light:"#aaa089",dark:"#242331",air:"#a5a798",terrain:"industry"},B={base:"#655945",light:"#b08e6c",dark:"#302638",air:"#ca9c78",terrain:"alpine",fractured:!0},G={base:"#687446",light:"#c0af74",dark:"#314747",air:"#9cd7c7",terrain:"steppe"},L={base:"#9bb5bc",light:"#e9e6dc",dark:"#3a6378",air:"#abcbf6",terrain:"ice"},P={base:"#23212d",light:"#6e657b",dark:"#090914",air:"#765a98",terrain:"industry",fractured:!0},W={base:"#51545e",light:"#9daab3",dark:"#292830",air:"#9fc4d5",terrain:"alpine"},A={base:"#87563d",light:"#c48958",dark:"#4d292f",air:"#d7a681",terrain:"rust"},O={base:"#434627",light:"#7d8961",dark:"#202e29",air:"#a2bc67",terrain:"fog",fractured:!0},U={base:"#394961",light:"#979d9b",dark:"#3f2b4a",air:"#91a8d8",terrain:"scarred"},N={base:"#57483c",light:"#a48869",dark:"#302327",air:"#d9956e",terrain:"industry"},T={base:"#a27b4e",light:"#d5b681",dark:"#4a3132",air:"#e1b974",terrain:"desert"},V={base:"#46656e",light:"#799a9c",dark:"#202c42",air:"#8bb6d3",terrain:"industry"},I={base:"#454854",light:"#a4a5aa",dark:"#151b29",air:"#a2abda",terrain:"moon"},x={caliban:R,chemos:_,olympia:B,chogoris:G,inwit:L,nostramo:P,"baal-secundus":{base:"#854127",light:"#c78357",dark:"#301517",air:"#e49a5f",terrain:"moon"},medusa:W,nuceria:A,barbarus:O,prospero:U,cthonia:N,colchis:T,kiavahr:V,deliverance:I},K=r=>Object.hasOwn(x,r),X=`
  varying vec3 p;
  varying vec3 n;
  void main(){
    p=normalize(position);
    n=normalize(normalMatrix*normal);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }
`,Y=`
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
`;function v({palette:r,colourMap:t,detailMap:e}){const s=!!t&&!!e,n=d.useMemo(()=>({lo:{value:new f(r.dark)},mid:{value:new f(r.base)},hi:{value:new f(r.light)},air:{value:new f(r.air)},sun:{value:new F(-.48,.55,.6).normalize()},textured:{value:s?1:0},fracture:{value:r.fractured?1:0},moon:{value:r.terrain==="moon"?1:0},colourMap:{value:t??null},detailMap:{value:e??null}}),[r,t,e,s]);return a.jsxs("mesh",{children:[a.jsx("sphereGeometry",{args:s?[1,48,44]:[1,22,15]}),a.jsx("shaderMaterial",{vertexShader:X,fragmentShader:Y,uniforms:n,side:r.fractured?C:void 0})]})}class Z extends d.Component{state={failed:!1};static getDerivedStateFromError(){return{failed:!0}}render(){return this.state.failed?this.props.fallback:this.props.children}}function H({id:r,palette:t}){const[e,s]=y(E,[b("/frontier/"+r+"-color.webp"),b("/frontier/"+r+"-detail.webp")]);return e.colorSpace!==g&&(e.colorSpace=g,e.anisotropy=4,e.needsUpdate=!0),a.jsx(v,{palette:t,colourMap:e,detailMap:s})}function J({id:r,palette:t,detailed:e}){const s=d.useMemo(()=>{let n=r.charCodeAt(0)*113+r.length*1583;const i=()=>(n=Math.imul(n,1664525)+1013904223|0,(n>>>0)/4294967296);return Array.from({length:e?39:17},()=>{const c=i()*2*Math.PI,l=1.03+i()*.34;return{at:[Math.cos(c)*l,Math.sin(c)*l*.81,i()*.8-.4],rot:[i()*3,i()*3,i()*3],r:.016+i()*.036}})},[r,e]);return a.jsx(a.Fragment,{children:s.map((n,i)=>a.jsxs("mesh",{position:n.at,rotation:n.rot,scale:[n.r,n.r*.74,n.r*.87],children:[a.jsx("icosahedronGeometry",{args:[1,0]}),a.jsx("meshBasicMaterial",{color:i%4===0?t.light:t.base})]},i))})}function Q({id:r,detailed:t}){const e=x[r];if(!e)return null;const s=a.jsx(v,{palette:e});return a.jsxs(a.Fragment,{children:[t?a.jsx(Z,{fallback:s,children:a.jsx(d.Suspense,{fallback:s,children:a.jsx(H,{id:r,palette:e})})},r):s,e.fractured&&a.jsx(J,{id:r,detailed:t,palette:e})]})}function $({id:r,detail:t}){const e=d.useRef(null),s=k(l=>l.invalidate),[n,i]=d.useState(!1),c=d.useRef(null);return d.useLayoutEffect(()=>()=>{c.current?.release(),c.current=null},[]),d.useLayoutEffect(()=>{if(!h(r)||n)return;let l=!1;const m=M(r,t?"ground":"orbit",()=>{if(l||!e.current)return;const o=c.current;e.current.add(m.group),c.current=m,o?.release(),s()},()=>{!l&&!c.current&&i(!0)});return()=>{l=!0,c.current!==m&&m.release()}},[r,t,s,n]),!h(r)||n?K(r)?a.jsx(Q,{id:r,detailed:t}):a.jsx(S,{id:r,detail:t?"high":"low"}):a.jsxs("group",{name:"world-"+r,children:[a.jsx("group",{ref:e,dispose:null}),r==="terra"&&t&&a.jsx(q,{})]})}function rr({onReady:r}){return d.useEffect(()=>{const t=requestAnimationFrame(r);return()=>cancelAnimationFrame(t)},[r]),null}function cr({nodes:r,frame:t,width:e,height:s,onReady:n,onLost:i,software:c,onSoftware:l,selectedId:m}){return a.jsxs(j,{orthographic:!0,frameloop:"demand",dpr:c?1:[1,e<760?1.5:1.6],camera:{position:[0,0,8150],near:.1,far:16500,zoom:1},gl:{alpha:!0,antialias:e>760&&!c,powerPreference:"high-performance"},onCreated:({gl:o})=>{const u=o.getContext(),p=u.getExtension("WEBGL_debug_renderer_info");p&&l(/swiftshader|llvmpipe|software/i.test(u.getParameter(p.UNMASKED_RENDERER_WEBGL)))},children:[a.jsx(D,{onLost:i}),r.filter(o=>o.entry.kind==="world"&&o.clickable).map(o=>a.jsx("group",{position:[o.x-e/2,s/2-o.y,o.depth],scale:o.r,rotation:[t.pitch,t.yaw,0,"XYZ"],children:a.jsx($,{id:o.entry.id,detail:o.r>76||o.entry.id===m&&o.r>26})},o.entry.id)),w.map(o=>{const u=z(o.at[0],o.at[1],t,e,s,o.at[2]);return a.jsxs("mesh",{visible:u.x>10&&u.x<e-10&&u.y>10&&u.y<s-10,position:[u.x-e/2,s/2-u.y,u.depth],scale:t.warp>.53?1.5:2.7,children:[a.jsx("sphereGeometry",{args:[1,8,6]}),a.jsx("meshBasicMaterial",{color:o.color,toneMapped:!1})]},o.id)}),a.jsx(rr,{onReady:n})]})}export{cr as default};
