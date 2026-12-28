/* 끝 화면의 자개함. 모양, 경첩, 여는 시간은 3D 보물상자 그대로이고 겉만 옻칠과 자개다. 무대(stage.js)가 loadChest, setChest, drawChest를 부른다 */
import * as T from 'three';
import{GLTFLoader}from'three/addons/loaders/GLTFLoader.js';
const{sin,cos,PI,exp,min,max,hypot}=Math,clamp=x=>min(1,max(0,x)),soft=x=>{x=clamp(x);return x*x*(3-2*x)};
export const LID={in:.3,dip:.5,open:.95,deg:128};
const TURN=-.3,LEAN=.13,Z=.3,SIZE=.76,D=.35,H=.43,S=.10,LH=.36;
/* 무지갯빛: 자개의 빛깔 여섯(나전 사진에서 잰 값)을 보는 각도, 자리, 조각에 따라 섞는다. uS 빛 한 줄기가 지나가는 자리 */
const PEARL=["#d8bfdb", "#dab3b4", "#dfd5ab", "#b0c99d", "#a7dcbe", "#c5f3ed"].map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255));
const pearl=map=>new T.ShaderMaterial({transparent:true,polygonOffset:true,polygonOffsetFactor:-2,uniforms:{map:{value:map},uS:SWEEP,uP:{value:PEARL.map(p=>new T.Vector3(...p))}},
 vertexShader:'varying vec2 u;varying vec3 n,v;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-p.xyz;gl_Position=projectionMatrix*p;}',
 fragmentShader:`uniform sampler2D map;uniform float uS;uniform vec3 uP[6];varying vec2 u;varying vec3 n,v;
 vec3 hue(float x){x=fract(x)*6.;vec3 c=uP[0];for(int i=0;i<6;i++){float d=abs(x-float(i));d=min(d,6.-d);if(d<1.)c=i==0&&x>5.?mix(uP[5],uP[0],x-5.):(x>=float(i)?mix(uP[i],uP[i==5?0:i+1],d):c);}return c;}
 void main(){vec4 t=texture2D(map,u);if(t.a<.02)discard;float f=dot(normalize(n),normalize(v)),b=exp(-pow((u.x+u.y*.35-uS)*4.2,2.));
 vec3 c=hue(t.g/t.a*.9+u.x*.55+f*1.1+b*.55);c=mix(c*(.80+.26*f),pow(c,vec3(.72))*1.08,b);gl_FragColor=vec4(c,t.a);}`});
const SWEEP={value:-1};
/* 자개 한 판: 둘레의 가는 자개 줄과 문양. w,h 판의 크기(상자 폭이 1), y 문양 가운데(0 아래, 1 위) */
function panel(img,w,h,mw,y){const c=document.createElement('canvas'),k=1024;c.width=k*w;c.height=k*h;const g=c.getContext('2d'),m=.045*k,l=.014*k;
 g.strokeStyle='#ff80ff';g.lineWidth=l;g.beginPath();g.roundRect(m,m,c.width-2*m,c.height-2*m,.03*k);g.stroke();
 if(img){const W=mw*k,I=W*img.height/img.width;g.drawImage(img,(c.width-W)/2,c.height*(1-y)-I/2,W,I)}
 const t=new T.CanvasTexture(c);t.anisotropy=8;t.premultiplyAlpha=true;return t}
/* 줄(profile: [높이, 앞뒤])을 따라 휘는 판 */
function sheet(line,x0,x1){const len=[0];for(let i=1;i<line.length;i++)len.push(len[i-1]+hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const P=[],U=[],I=[],n=line.length;
 line.forEach(([y,z],i)=>{for(const x of[x0,x1]){P.push(x,y,z);U.push(x===x0?0:1,len[i]/len.at(-1))}if(i<n-1){const a=i*2;I.push(a,a+1,a+3,a,a+3,a+2)}});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();return[g,len.at(-1)]}
const load=u=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=new URL(u,import.meta.url).href});
let box=null,lid,spot=null;
export async function loadChest(sc,blob){const[o,svg]=await Promise.all([new GLTFLoader().loadAsync(new URL('chest.glb',import.meta.url).href).then(x=>x.scene),load('img/najeon.svg')]);
 const img=document.createElement('canvas');img.width=1470;img.height=600;img.getContext('2d').drawImage(svg,0,0,1470,600);
 const M={wood:new T.MeshPhysicalMaterial({color:'#272524',roughness:.38,clearcoat:.7,clearcoatRoughness:.2,specularIntensity:.5}),cream:new T.MeshStandardMaterial({color:'#863225',roughness:.6,emissive:'#863225',emissiveIntensity:.25}),band:new T.MeshPhysicalMaterial({color:["#d8bfdb", "#dab3b4", "#dfd5ab", "#b0c99d", "#a7dcbe", "#c5f3ed"][2],roughness:.35,clearcoat:.6})};
 lid=o.getObjectByName('lid');o.traverse(m=>{if(m.isMesh){m.castShadow=true;const k=m.material.name;m.receiveShadow=k!=='cream';m.material=M[k]}});
 const put=(p,line,x,mw,y,off=[0,0])=>{const[g,h]=sheet(line,-x,x),m=new T.Mesh(g,pearl(panel(mw?img:null,2*x,h,mw,y)));m.position.set(0,off[0],off[1]);p.add(m);return m},e=.004;
 put(o.getObjectByName('body'),[[.03,.3225+e],[.40,.3475+e]],.455,.58,.455);
 /* 뚜껑: 앞의 곧은 벽에서 둥근 지붕의 꼭대기 너머까지. 뚜껑의 원점은 뒤쪽 경첩 */
 const arch=[[.03,D+e],[S,D+e]];for(let i=1;i<=14;i++){const a=PI*.56*i/14;arch.push([S+(LH-S+e)*sin(a),(D+e)*cos(a)])}
 put(lid,arch,.455,.72,.5,[0,D]);
 box=new T.Group();const lean=new T.Group();lean.rotation.set(LEAN,TURN,0,'XYZ');lean.add(o);box.add(lean);box.visible=false;sc.add(box);
 blob(box,.02,.62,.5)}
/* px 자리 [가운데 x, 가운데 y, 폭, 높이](layout.js의 fin.chest). 없으면 숨긴다. 카메라를 놓은 뒤에 부른다 */
export function setChest(px,cam){spot=px;if(!box)return;box.visible=!!px;if(!px)return;
 const[x,y,w,h]=px,W=innerWidth,Hh=innerHeight,at=(a,b)=>{const p=new T.Vector3(a/W*2-1,1-b/Hh*2,.5).unproject(cam).sub(cam.position);return p.multiplyScalar((Z-cam.position.z)/p.z).add(cam.position)};
 const a=at(x-w/2,y+h*.45),b=at(x+w/2,y+h*.45);box.position.lerpVectors(a,b,.5);box.userData.s=a.distanceTo(b)*SIZE;drawChest(9)}
/* e 상자가 나온 뒤의 초. 빛 한 줄기는 뚜껑이 열리기 직전부터 왼쪽에서 오른쪽으로 한 번 */
export function drawChest(e){if(!box||!spot)return;const{in:i,dip,open}=LID,s=box.userData.s;
 box.visible=e>=0;if(e<0)return;
 const k=clamp(e/i)-1,pop=1+2.2*k**3+1.2*k*k,sq=e>i&&e<dip?sin(PI*(e-i)/(dip-i)):0;
 const q=e-dip,o=q<=0?0:soft(q/(open-dip)),wob=e>open?exp(-(e-open)*9)*sin((e-open)*20)*.07:0;
 SWEEP.value=-.5+(e-.2)/.95*2.4;
 box.scale.set(s*pop*(1+.04*sq),s*pop*(1-.08*sq),s*pop*(1+.04*sq));
 lid.rotation.x=-LID.deg*PI/180*(o+wob)}
