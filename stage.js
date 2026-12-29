/* 무대. 호랑이 8판(_worktrees/rhythm-screens/호랑이-3D/index.html)에서 옮김.
   팔 동작의 표(GS GB YS YB), swing, body의 숫자는 부모가 보고 정한 것이라 바꾸지 않는다.
   바꾼 것: 다음 칠 때가 갑자기 바뀌면 0.3초 부드럽게(a.soft), 장구의 떨림은 호랑이의 팔이 닿은 때로 */
import * as T from 'three';
import{drumHit}from'./burst.js';
import{drawScore}from'./score.js';
import{HUE}from'./bg.js';
import{loadChest,setChest}from'./chest.js';
export{drawChest as openChest}from'./chest.js';
import{paint}from'./face.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), {sin,cos,PI,exp,abs,min,max,floor,sign,sqrt}=Math;
const mix=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}, bump=(x,c,w)=>exp(-(((x-c)/w)**2));

/* ── 무대와 빛 ── */
const R=new T.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(min(devicePixelRatio,2)); R.shadowMap.enabled=true; R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.NeutralToneMapping; R.toneMappingExposure=1.0;
document.body.prepend(R.domElement);
const S=new T.Scene();
const cam=new T.PerspectiveCamera(24,1,.1,60);
{const e=new T.Scene(),p=(c,k,x,y,z,w,h)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(k),side:T.DoubleSide}));o.position.set(x,y,z);o.lookAt(0,0,0);e.add(o)};
 e.background=new T.Color('#d3d6da');p('#ffffff',6,-4,5,4,4,4);p('#f4f8ff',2.5,5,2,3,3,5);p('#fff',3,0,6,-4,6,2);
 S.environment=new T.PMREMGenerator(R).fromScene(e,.05).texture;S.environmentIntensity=.5}
S.add(new T.HemisphereLight('#ffffff','#cfd3d8',.85));
const key=new T.DirectionalLight('#ffffff',1.95); key.position.set(-3.6,8,7.5); key.castShadow=true;
key.shadow.mapSize.set(1024,1024); Object.assign(key.shadow.camera,{left:-5,right:5,top:6,bottom:-3}); key.shadow.radius=2.5; key.shadow.bias=-.0005; key.shadow.normalBias=.03; S.add(key);
const rim=new T.DirectionalLight('#e6efff',1.5); rim.position.set(4,5,-5); S.add(rim);
const fill=new T.DirectionalLight('#f6f9ff',.5); fill.position.set(4,2.5,7); S.add(fill);

/* ── 재질: 털, 천, 나무 ── */
const mat=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.82,...o});
/* 천: 실이 엇갈린 결. fp는 움직여도 따라 흐르지 않는 제자리 좌표 */
const weave=(m,d=190,k=.045)=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 fp;varying vec3 vF;').replace('#include <begin_vertex>','#include <begin_vertex>\nvF=fp;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vF;').replace('#include <color_fragment>',`#include <color_fragment>\nfloat wv=sin(vF.x*${d}.)*sin(vF.y*${d}.);float sl=sin(vF.x*23.+sin(vF.y*17.)*2.)*sin(vF.y*31.);diffuseColor.rgb*=1.+${k}*wv+.018*sl;`)};m.customProgramCacheKey=()=>'w'+d+k;return m};
const M={cream:mat('#ffe9c8'),dark:mat('#4b2a1f'),pink:mat('#ffa596'),cloth:weave(mat('#fff3e4')),blue:weave(mat('#2556bd')),red:mat('#e2454a',{roughness:.7}),
 felt:mat('#2c292d',{roughness:.95}),wood:new T.MeshPhysicalMaterial({color:'#8a2115',roughness:.32,clearcoat:.9,clearcoatRoughness:.18}),skin:mat('#f8e6c4',{roughness:.7}),cord:mat('#fffaf0'),lea:mat('#97562a',{roughness:.55}),bam:mat('#dca557',{roughness:.45}),nose:new T.MeshPhysicalMaterial({color:'#5e2c20',roughness:.35,clearcoat:.7})};
const FUR='#ff9a1f', STR='#4b2a1f';
const setFp=g=>{if(!g.attributes.fp)g.setAttribute('fp',g.attributes.position.clone());return g};
const add=(p,g,m,x=0,y=0,z=0,s)=>{setFp(g);const o=new T.Mesh(g,m);o.position.set(x,y,z);if(s)o.scale.set(...s);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const ball=new T.SphereGeometry(1,40,28);
const cyl=(p,a,b,r,m)=>{const d=b.clone().sub(a),o=add(p,new T.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o};
class Band{
 constructor(par,c,n){this.n=n;this.p=new Float32Array((n+1)*6);const g=this.g=new T.BufferGeometry(),ix=[];g.setAttribute('position',new T.BufferAttribute(this.p,3));
  for(let i=0;i<n;i++)ix.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3);g.setIndex(ix);
  this.o=new T.Mesh(g,new T.MeshStandardMaterial({color:c,side:T.DoubleSide,roughness:.8,emissive:c,emissiveIntensity:.1}));this.o.castShadow=true;this.o.frustumCulled=false;par.add(this.o);this.c=Array.from({length:n+1},()=>V());this.w=V()}
 set(f,wf){for(let i=0;i<=this.n;i++){const c=this.c[i];f(i/this.n,c);wf(i/this.n,this.w);const{w}=this;this.p.set([c.x-w.x,c.y-w.y,c.z-w.z,c.x+w.x,c.y+w.y,c.z+w.z],i*6)}
  this.g.attributes.position.needsUpdate=true;this.g.computeVertexNormals()}}

/* ── 호랑이: 그림에서 뽑은 3D 모델(tiger-5.glb). 모자는 모델의 머리와 한 몸이다 ──
   tiger > torso 는 몸짓을 계산하는 뼈대이고, 모델의 뼈가 이것을 따라간다 */
const HIP=1.1, TS=.83;
const tiger=new T.Group();tiger.scale.setScalar(TS);S.add(tiger);
const torso=new T.Group();tiger.add(torso);
const strap=new Band(torso,'#fff3e4',40);strap.o.receiveShadow=true;
const sash=['#e2454a','#2a5fd0','#ffbf2b'].map(c=>new Band(torso,c,18));

const stem=new T.Group();;
add(stem,new T.CylinderGeometry(.02,.024,.2,10),M.lea,0,.09,0);
for(const[y,c]of[[.13,'#e2454a'],[.185,'#ffbf2b'],[.24,'#fff3e4']])add(stem,ball,mat(c,{roughness:.4}),0,y,0,[.045,.036,.045]);
const tip=new T.Object3D();tip.position.y=.28;stem.add(tip);
const pi=new Band(tiger,'#ffffff',100);pi.o.material.emissiveIntensity=.55;
/* 밝은 하늘 앞에서 흰 줄이 묻히지 않게 뒤에 조금 넓은 테 */
const piEdge=new Band(tiger,'#3e5878',100);piEdge.o.material=new T.MeshBasicMaterial({color:'#3e5878',transparent:true,opacity:.7,side:T.DoubleSide,depthWrite:false,toneMapped:false});piEdge.o.castShadow=false;

/* 장구: 옆모습 그대로 */
const drum=new T.Group();torso.add(drum);drum.scale.setScalar(.92);drum.position.set(0,.74,1.0);
const DL=.92,DR=[.6,.565];
{const pr=[];for(let i=0;i<=140;i++){const x=-1+i/70,a=abs(x);pr.push(new T.Vector2(.17+.3*sm(.1,.78,a)+.035*bump(a,0,.06)+.012*bump(a,.86,.03),x*(DL-.02)))}
 add(drum,new T.LatheGeometry(pr,64),M.wood).rotation.z=PI/2;
 for(const s of[-1,1]){const r=DR[s<0?0:1];add(drum,new T.CylinderGeometry(r,r,.05,64),M.skin,s*DL,0,0).rotation.z=PI/2;add(drum,new T.TorusGeometry(r,.036,14,64),M.skin,s*DL,0,0).rotation.y=PI/2}
 const N=9,pt=(s,k)=>{const a=k/N*2*PI,r=DR[s<0?0:1]+.012;return V(s*(DL-.03),cos(a)*r,sin(a)*r)};
 for(let i=0;i<N;i++){const r=pt(1,i+.5);for(const k of[i,i+1])cyl(drum,pt(-1,k),r,.014,M.cord);
  const o=add(drum,new T.CapsuleGeometry(.046,.1,6,12),M.lea);o.position.copy(r.clone().lerp(pt(-1,i+.5),.22));o.rotation.z=PI/2;
  for(const p of[r,pt(-1,i)])add(drum,ball,M.cord,p.x,p.y,p.z,[.036,.036,.036])}}

const mid=(a,b,l1,l2,pole,o)=>{const d=b.clone().sub(a),L=min(d.length(),l1+l2-.001);d.normalize();const x=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-x*x)),p=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();return o.copy(a).addScaledVector(d,x).addScaledVector(p,h)};
/* 채: 원점이 손아귀, +Y가 채 끝. 뒤끝이 손 뒤로 조금 나온다 */
const arms=[-1,1].map(s=>{const st=new T.Group();torso.add(st);
 if(s<0){add(st,new T.CylinderGeometry(.03,.038,.86,14),M.bam,0,.21,0);for(const y of[.17,.32,.46])add(st,new T.TorusGeometry(.036,.008,8,20),M.lea,0,y,0).rotation.x=PI/2;add(st,ball,M.lea,0,.64,0,[.1,.09,.1])}
 else{add(st,new T.CylinderGeometry(.037,.05,.98,16),M.bam,0,.25,0,[1.3,1,.45]);add(st,ball,M.bam,0,.74,0,[.048,.032,.0167])}
 st.scale.setScalar(1.18);return{s,st,len:s<0?.755:.9,hit:-9,next:1e9,h:0,big:1,o:[],k:0,fk:0,t:0,g0:V(),d0:V(),g:V(),d:V()}});

/* ── 매 순간의 몸짓 ── */
const u=V(),v=V(),w=V(),q=new T.Quaternion(),Y=V(0,1,0);
let spin=0,wide=.45,th=0,last=null;
const env=(t,h,d)=>t<h?0:exp(-(t-h)/d);
/* ── 채 휘두르기 ── 설장구춤에서 한 면을 이어 치는 장면을 1초 30장 전부 보고 잡았다.
   한 줄 = [한 번 치는 동안의 때(0 닿음 → 1 다음 닿음), 손이 간 자리(바깥, 위, 앞), 채가 향한 쪽(바깥, 위, 앞)]
   궁채: 추. 치자마자 손이 먼저 테 바깥으로 빠지고 채 끝은 북면 가운데를 향한 채 따라온다. 손이 테 위로 돌아올 때 채 끝이 바깥으로 튕겨 나갔다가 다시 가운데로 들어온다. 센 박에서만 팔을 높이 든다.
   열채: 큰 원. 손이 바깥, 위로 빠지는 동안 채 끝은 북 쪽으로 늘어져 끌려간다. 팔꿈치부터 돌아 내려와 손이 먼저 닿고 채가 마지막에 붙는다. */
const gu=g=>[sin(g),-cos(g),mix(.62,.2,sm(.6,2,g))];
const GS=[[0,0,0,0,...gu(-.3)],[.14,.13,.03,0,...gu(-.4)],[.34,.12,.07,0,...gu(-.12)],[.56,.06,.08,0,...gu(.42)],[.72,.03,.06,0,...gu(.55)],[.89,.01,.02,0,...gu(.2)],[1,0,0,0,...gu(-.3)]];
const GB=[[0,0,0,0,...gu(-.3)],[.09,.22,.14,0,...gu(-.5)],[.28,.4,.66,-.04,...gu(-.55)],[.46,.4,1.14,-.1,...gu(-.35)],[.6,.35,1.3,-.12,...gu(.35)],[.75,.36,.98,-.08,...gu(1.5)],[.87,.2,.26,-.02,...gu(1.75)],[.94,.07,.04,0,...gu(1.15)],[1,0,0,0,...gu(-.3)]];
const yv=[-.257,.6,.754];
const YS=[[0,0,0,0,...yv],[.14,.3,.02,0,-.44,.45,.76],[.4,.48,.16,.02,-.58,.34,.72],[.66,.4,.2,.02,-.36,.55,.74],[.88,.17,.04,0,.06,.66,.74],[1,0,0,0,...yv]];
const YB=[[0,0,0,0,...yv],[.09,.36,.02,0,-.46,.44,.75],[.21,.7,.2,.04,-.82,0,.56],[.36,.76,.62,.08,-.76,-.52,.4],[.5,.68,1.02,.1,-.76,-.5,.42],[.62,.6,1.12,.1,-.84,-.02,.52],[.75,.6,.8,.08,-.6,.56,.56],[.87,.46,.28,.03,-.16,.76,.62],[.95,.18,.03,0,.12,.68,.72],[1,0,0,0,...yv]];
/* 표 사이를 부드럽게 잇는다. 양 끝(북면에 닿는 순간)만 꺾여서 튕긴다 */
const along=(L,p,o)=>{let i=0;while(i<L.length-2&&p>L[i+1][0])i++;const a=L[i],b=L[i+1],z=L[i-1],y=L[i+2],d=b[0]-a[0],k=(p-a[0])/d;
 for(let j=1;j<7;j++){const s=(b[j]-a[j])/d,m=z?(b[j]-z[j])/(b[0]-z[0]):s,n=y?(y[j]-a[j])/(y[0]-a[0]):s;o[j-1]=a[j]+k*(d*m+k*(3*(b[j]-a[j])-d*(2*m+n)+k*(d*(m+n)-2*(b[j]-a[j]))))}return o};
const X1=[],X2=[];
const swing=(a,t,B)=>{const g=a.s<0,S0=g?GS:YS,S1=g?GB:YB,o=a.o,e=t-a.hit;
 /* 다음 타격까지 멀면 크게, 가까우면 작게. 센 박은 가까워도 조금 더 크게 */
 const to=a.next-t,gap=e+to,G=sm(.4,.9,gap),A=g?max(sm(.8,1.15,gap),a.big?G:0):G*(a.big?1:.7+.3*sm(.8,1.15,gap)),C=min(gap,mix(.65,1.3,g?A:G)),D=A*(1-sm(1,1.35,gap/C)*sm(.55,.95,to/C));
 const p=min(1,max(min(e/C,gap>C?.3:1),1-to/C)),r=sm(.15,.5,e/C)*sm(.45,.8,to/C)*sm(1,1.35,gap/C);
 along(S0,p,X1);along(S1,p,X2);
 /* 다음 타격까지 멀면 박에 맞춰 흔들며 기다린다. 채 끝은 북면 가운데 쪽. 궁채는 팔을 들고 있는 것이 기본 */
 const n=sin(PI*B+(g?0:1.2)),n2=sin(PI*B-(g?.9:-.3)),R0=g?[.4-.04*n,1+.06*n,-.08,...gu(-.08+.14*n2)]:[.42+.05*n,.1+.05*n,.02,-.5+.07*n2,.4,.74];
 for(let j=0;j<6;j++)o[j]=mix(mix(X1[j],X2[j],D),R0[j],r);
 let K=g?mix(D,1,r)*sm(0,.16,p)*(1-sm(.9,1,p)):1;
 /* 쉬다가 칠 것이 생기면 앞 자세에서 부드럽게 따라간다 */
 if(t<a.soft&&a.from){const q=max(0,min(.05,t-a.t)),f=1-exp(-q*18),f2=1-exp(-q*(g?11:16));for(let j=0;j<6;j++)o[j]=mix(a.from[j],o[j],j<3?f:f2);K=mix(a.fk,K,f)}
 a.k=a.fk=K;a.t=t;a.from=o.slice()};
/* 자세만: 검수할 때는 pose를 바로 부른다 */
let beat=0,pt=0;const dr0=new T.Euler(0,0,.19),dp0=V(0,.4,.88);
function pose(t,B,ph){beat=B;
 const dt=t-pt,hf=dt>=0&&dt<.1?1-exp(-dt*9):1;pt=t; /* 한 팔이 확 내려와도 몸통은 천천히 따라간다 */
 for(const a of arms){swing(a,t,B);a.h=mix(a.h||0,max(0,min(1,a.o[1]/1.2)),hf)}
 const lh=arms[0].h,rh=arms[1].h;
 /* 오금: 박에 굽고 박 사이에 편다. 엉덩이만 내려가고 발은 땅에 붙어 있다 */
 const dip=((cos(2*PI*ph)+1)/2)**1.5, bend=.03+mix(.17,.22,spin)*dip, lift=sin(PI*ph)**1.4*mix(.08,.17,spin), foot=((floor(B)%2)+2)%2;
 torso.position.set(-cos(PI*B)*.05,HIP-bend,0);
 torso.rotation.set(.03+.05*dip-.04*max(lh,rh),sin(PI*B/2)*.05+(lh-rh)*.08,cos(PI*B)*.025+(lh-rh)*-.035);
 nod.set(-.02+.05*cos(2*PI*(ph-.12))+spin*.1*sin(th),sin(PI*B/2+.5)*.06*(1-spin),-cos(PI*(B-.15))*.05*(1-spin)+spin*.12*cos(th));
 const dh=arms.reduce((a,p)=>a+p.s*env(t,p.hit,.07),0);drum.rotation.set(0,dh*.04,.19-dh*.04);drum.position.set(-dh*.03,.4,.88);
 torso.updateWorldMatrix(true,true);
 for(const a of arms){const s=a.s;
  /* 채 끝이 북면 가운데에 닿는 자리에서 손아귀 자리를 거꾸로 구한다 */
  const dir=(d,o)=>o.set(s*d[0],d[1],d[2]).normalize();
  u.set(s*(DL+(s<0?.125:.105)),s<0?-.2:.04,.02).applyEuler(dr0).multiplyScalar(.92).add(dp0); /* 쉬는 북 기준: 북이 울려도 반대 팔은 밀리지 않는다 */dir(s<0?gu(-.3):yv,v);
  a.g.copy(u).addScaledVector(v,-a.len);a.g0.copy(a.g);a.d0.copy(v);a.g.x+=s*a.o[0];a.g.y+=a.o[1];a.g.z+=a.o[2];dir(a.o.slice(3),a.d);}
 for(const l of legs){const on=(l.s<0?0:1)==foot;l.h=on?lift:0}
 const sw=PI*B;
 sash.forEach((b,i)=>b.set((x,o)=>o.set(.8+x*(.78-.16*i)+.07*sin(x*4-sw-i)*x,.36-x*(.34+.3*i)-.12*x*x+.13*x*(1-dip)+.05*sin(x*6-i),.26+.09*sin(x*5-2*sw+i)*x+.05*i),(x,o)=>o.set(.035+.03*x*i,.075+.045*x-.012*i,.02)));
 body();
 /* 상모 끈: 모자 꼭대기에서 나온다 */
 tip.getWorldPosition(u);tiger.worldToLocal(u);const tp=u.clone();stem.getWorldPosition(w);tiger.worldToLocal(w);const hx=w.x;
 const at=(x,o)=>{const k=sm(x*.45,x*.45+.55,spin),a=th-x*2*PI*1.2,r=wide*(2.05*sm(0,.42,x)+.4*x);
  const ry=tp.y+.16*sm(0,.2,x)+.36*sin(a+.6)*sm(0,.4,x)+.3*sin(x*9-th*2)*.18*x-.3*x;
  const ix=tp.x+1.35*sm(0,.4,x)+.35*x+.14*sin(PI*B-x*5)*x,iy=tp.y+.2*sin(min(1,x*4)*PI)-4.3*max(0,x-.1)**1.05+.05*sin(2*PI*B-x*7)*x,iz=-.35-.8*sm(0,.3,x)+.1*sin(PI*B-x*6)*x;
  o.set(mix(ix,mix(tp.x,hx,x)+cos(a)*r,k),max(.05,mix(iy,ry,k)),mix(mix(tp.z,iz,sm(0,.12,x)),tp.z+sin(a)*r*.82,k))},
  band=e=>(x,o)=>{const k=sm(.2,.8,spin),W=.08*min(1,.3+x*8)+e;o.set(mix(W,.012,k),mix(0,W,k),mix(W*.3,0,k))};
 pi.set(at,band(0));piEdge.set((x,o)=>{at(x,o);o.z-=.04},band(.03));
}
const K=3.8; /* 모델 크기 */
/* ── 모델의 뼈를 몸짓에 맞춘다 ── */
const legs=[-1,1].map(s=>({s,h:0})),nod=new T.Euler(),bones={};let body=()=>{};
async function loadTiger(){const art=Promise.all([loadArt(),loadChest(S,blob)]);
 const{GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');const o=(await new GLTFLoader().loadAsync(new URL('tiger-5.glb',import.meta.url).href)).scene,b=bones,rq={},rp={};let skin;
 o.scale.setScalar(K);tiger.add(o);o.traverse(m=>{if(m.isBone)b[m.name]=m;if(m.isSkinnedMesh)skin=m;if(m.isMesh){m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m.material.metalness=0;m.material.metalnessMap=null}});
 S.updateMatrixWorld(true);for(const k in b){rq[k]=b[k].quaternion.clone();rp[k]=b[k].getWorldPosition(V())}
 const quat=()=>new T.Quaternion(),len=(x,y)=>rp[x].distanceTo(rp[y]),P=V(),Q=V(),Z=V(),q1=quat(),q2=quat(),q3=quat();
 const setW=(k,w)=>{const x=b[k];x.parent.getWorldQuaternion(q3).invert();x.quaternion.copy(q3.multiply(w));x.updateWorldMatrix(false,true)};
 const aim=(k,c,t)=>{const x=b[k];x.updateWorldMatrix(true,true);x.getWorldPosition(P);b[c].getWorldPosition(Q).sub(P).normalize();Z.copy(t).sub(P).normalize();q1.setFromUnitVectors(Q,Z);setW(k,x.getWorldQuaternion(q2).premultiply(q1))};
 const restW=k=>b[k].getWorldQuaternion(quat()),fq={LeftFoot:restW('LeftFoot'),RightFoot:restW('RightFoot')},hq=restW('Head'),hy=b.Hips.position.clone(),su=1/b.Hips.parent.getWorldScale(V()).y;
 /* 쉬는 자세의 모델을 훑어 주먹 가운데, 모자 꼭대기, 끈이 지나갈 가슴 자리를 잰다 */
 const pos=skin.geometry.attributes.position,si=skin.geometry.attributes.skinIndex,sk=skin.geometry.attributes.skinWeight,vs=[],p=V();skin.skeleton.update();
 for(let i=0;i<pos.count;i++){skin.getVertexPosition(i,p);skin.localToWorld(p);vs.push(p.clone())}
 face(skin,vs);
 for(const a of arms){const n=a.n=a.s<0?'Right':'Left',id=skin.skeleton.bones.indexOf(b[n+'Hand']),W=rp[n+'Hand'],F=W.clone().sub(rp[n+'ForeArm']).normalize(),me=[];
  vs.forEach((x,i)=>{for(let j=0;j<4;j++)if(si.getComponent(i,j)==id&&sk.getComponent(i,j)>.3){me.push(i);break}});
  /* C: 손가락이 늘어선 방향(엄지 쪽이 +), N: 손바닥 쪽 */
  const c0=V();me.forEach(i=>c0.add(vs[i]));c0.divideScalar(me.length);const X=V(0,0,1).addScaledVector(F,-F.z).normalize(),Yy=F.clone().cross(X);let xx=0,yy=0,xy=0;
  me.forEach(i=>{p.subVectors(vs[i],c0);const x=p.dot(X),y=p.dot(Yy);xx+=x*x;yy+=y*y;xy+=x*y});const an=Math.atan2(2*xy,xx-yy)/2,C=X.multiplyScalar(cos(an)).addScaledVector(Yy,sin(an));if(C.z<0)C.negate();
  const N=F.clone().cross(C);if(N.x*a.s>0)N.negate();const mn=me.reduce((q,i)=>q+vs[i].dot(N),0)/me.length-W.dot(N);let end=0;me.forEach(i=>end=max(end,p.subVectors(vs[i],W).dot(F)));
  /* 손가락을 채 둘레로 말아 주먹을 쥔다 */
  const Rr=.098,l0=end-.33,nr=skin.geometry.attributes.normal,M0=b[n+'Hand'].matrixWorld.clone().multiply(skin.skeleton.boneInverses[id]),iv=M0.clone().invert(),q=V(),nm=new T.Matrix3().getNormalMatrix(M0),ni=nm.clone().invert();
  me.forEach(i=>{p.subVectors(vs[i],W);const l=p.dot(F),m=p.dot(N)-mn,c=p.dot(C);if(l<l0)return;const A=min((l-l0)/Rr,3.3),ex=l-l0-A*Rr,h=Rr-min(m,Rr*.8);
   const L=l0+sin(A)*h+cos(A)*ex,M=Rr-cos(A)*h+sin(A)*ex;p.copy(W).addScaledVector(F,L).addScaledVector(N,M+mn).addScaledVector(C,c*.94);vs[i].copy(p);p.applyMatrix4(iv);pos.setXYZ(i,p.x,p.y,p.z);
   q.fromBufferAttribute(nr,i).applyMatrix3(nm);const f=q.dot(F),g=q.dot(N);q.addScaledVector(F,f*(cos(A)-1)-g*sin(A)).addScaledVector(N,f*sin(A)+g*(cos(A)-1)).applyMatrix3(ni).normalize();nr.setXYZ(i,q.x,q.y,q.z)});
  pos.needsUpdate=nr.needsUpdate=true;
  a.rest=restW(n+'Hand');a.off=F.clone().multiplyScalar(l0+.01).addScaledVector(N,mn+Rr*.75);a.ax=frameOf(a.s<0?C.negate():C,F).invert()}
 let top=V(0,-9,0);vs.forEach(x=>{if(x.y>top.y)top=x});
 stem.position.set(0,top.y-.02,top.z);stem.scale.setScalar(TS);S.add(stem);b.Head.attach(stem);const sq=stem.quaternion.clone();
 const hd=skin.skeleton.bones.indexOf(b.Head),body3=vs.filter((_,i)=>![0,1,2,3].some(j=>si.getComponent(i,j)==hd&&sk.getComponent(i,j)>.1));
 const front=(x,y)=>{let z=-9;for(const v of body3)if(abs(v.x-x)<.06&&abs(v.y-y)<.06&&v.z>z)z=v.z;return z};
 /* 끈: 어깨에서 가슴을 지나 장구 왼쪽 테로 */
 const line=Array.from({length:21},(_,i)=>{const k=i/20,x=mix(.44,-.66,k),y=mix(2.46,1.4,k);return V(x,y,max(front(x,y),.2)+.035).divideScalar(TS).add(V(0,-HIP,0))});line[20].z=.78;
 for(let j=0;j<6;j++)for(let i=1;i<20;i++)line[i].z=max(line[i].z,(line[i-1].z+line[i+1].z)/2);
 strap.set((x,o)=>{const k=x*20,i=min(19,floor(k));o.lerpVectors(line[i],line[i+1],k-i)},(x,o)=>o.set(.05,.075,0));
 const T1=V(),T2=V(),M1=V(),W1=V(),D=V(),Gd=V(),F=V(),e=new T.Euler(),m4=new T.Matrix4(),qh=quat(),q4=quat(),q5=quat(),G0=V(),F0=V();
 body=()=>{for(const k in b)if(rq[k])b[k].quaternion.copy(rq[k]);
  b.Hips.position.set(hy.x+torso.position.x*TS*su,hy.y+(torso.position.y-HIP)*TS*su,hy.z);b.Hips.updateWorldMatrix(true,true);
  setW('Hips',b.Hips.getWorldQuaternion(q2).premultiply(q1.setFromEuler(torso.rotation)));
  setW('Head',q2.copy(hq).premultiply(q1.setFromEuler(nod)));
  stem.quaternion.copy(sq).multiply(q1.setFromEuler(e.set(spin*.5*sin(th+.5),0,-spin*.5*cos(th+.5))));
  /* 꼬리: 뿌리부터 끝으로 조금씩 늦게 살랑거린다 */
  for(let i=0;i<3;i++)setW('Tail'+(i+1),b['Tail'+(i+1)].getWorldQuaternion(q2).premultiply(q1.setFromEuler(e.set(.07*sin(2*PI*beat-1-i*.8),0,[.07,.12,.16][i]*sin(PI*beat-.6-i*.75)))));
  for(const a of arms){const n=a.n,A=n+'Arm',E=n+'ForeArm',H=n+'Hand',up=len(A,E),lo=len(E,H);
   setW(n+'Shoulder',b[n+'Shoulder'].getWorldQuaternion(q2).premultiply(q1.setFromEuler(e.set(0,0,a.s*(a.s<0?.22:.08)*a.h))));
   torso.localToWorld(T1.copy(a.g));D.copy(a.d).transformDirection(torso.matrixWorld);b[A].getWorldPosition(T2);F.copy(T1).sub(T2).normalize();
   M1.set(a.s*.7,-.6,-.7);
   for(let i=0;i<3;i++){m4.copy(frameOf(Gd.copy(D).addScaledVector(F,-.5*D.dot(F)),F)).multiply(a.ax);qh.setFromRotationMatrix(m4).multiply(a.rest);
    Q.copy(a.off).applyMatrix4(m4);P.copy(T1).sub(Q);mid(T2,P,up,lo,M1,W1);F.copy(P).sub(W1).normalize();Z.copy(P)}
   q4.setFromRotationMatrix(m4);
   /* 궁채를 작게 칠 때: 팔은 두고 손목만 까딱인다. 닿는 순간의 손을 채가 기운 만큼만 돌린다 */
   if(a.s<0&&a.k<1){G0.copy(a.d0).transformDirection(torso.matrixWorld);F0.set(0,-.8,.6).transformDirection(torso.matrixWorld);
    q5.setFromRotationMatrix(m4.copy(frameOf(Gd.copy(G0).addScaledVector(F0,-.5*G0.dot(F0)),F0)).multiply(a.ax));
    P.copy(a.g0);torso.localToWorld(P).sub(Q.copy(a.off).applyQuaternion(q5));Q.set(a.s*a.o[0],a.o[1],a.o[2]).transformDirection(torso.matrixWorld).multiplyScalar(TS*Math.hypot(a.o[0],a.o[1],a.o[2]));P.add(Q);
    q5.premultiply(q1.setFromUnitVectors(G0,D));q4.copy(q5.slerp(q4,a.k));Z.lerpVectors(P,Z,a.k);qh.copy(q4).multiply(a.rest);mid(T2,Z,up,lo,M1,W1);F.copy(Z).sub(W1).normalize()}
   const tgt=Z.clone();aim(A,E,W1);aim(E,H,tgt);
   /* 손목 비틀림의 절반은 아래팔이 나눠 갖는다 */
   b[H].getWorldQuaternion(q2);q3.copy(qh).multiply(q2.invert());const d=q3.x*F.x+q3.y*F.y+q3.z*F.z,tw=2*Math.atan2(d*sign(q3.w||1),abs(q3.w));
   q1.setFromAxisAngle(F,tw*.5);setW(E,b[E].getWorldQuaternion(q2).premultiply(q1));setW(H,q2.copy(qh));
   /* 채는 늘 주먹 안에 있다 */
   b[H].getWorldPosition(P).add(Q.copy(a.off).applyQuaternion(q4));a.st.position.copy(torso.worldToLocal(P));
   /* 채 끝은 북면을 뚫지 못한다: 안으로 들어가면 그만큼 바깥으로 돌린다 */
   P.copy(a.st.position).addScaledVector(a.d,a.len);w.copy(P).sub(drum.position).applyQuaternion(q.copy(drum.quaternion).invert());
   P.x+=a.s*max(0,.92*(a.s<0?1.04:.95)-w.x*a.s)*(1-sm(.56,.7,Math.hypot(w.y,w.z)));a.st.quaternion.setFromUnitVectors(Y,P.sub(a.st.position).normalize())}
  for(const l of legs){const n=l.s<0?'Right':'Left',A=n+'UpLeg',E=n+'Leg',H=n+'Foot';T1.copy(rp[H]);T1.y+=l.h*TS;T1.x+=l.s*.08;b[A].getWorldPosition(T2);M1.set(l.s*.8,0,.9);mid(T2,T1,len(A,E),len(E,H),M1,W1);aim(A,E,W1);aim(E,H,T1);setW(H,q2.copy(fq[H]))}}
 await art;R.compile(S,cam)} /* 자개함이 처음 나올 때 멈칫하지 않게 미리 */
/* 채 방향(주축)과 팔 방향으로 만든 직각 틀 */
const frameOf=(d,f)=>{const y=d.clone().normalize(),x=f.clone().addScaledVector(y,-f.dot(y)).normalize();return new T.Matrix4().makeBasis(x,y,x.clone().cross(y))};

/* ══ 카메라 ══ */
const TAN=2*Math.tan(cam.fov*PI/360);
let L=null;
/* 3D를 그리는 자리(px). 놀이에서는 호랑이와 악기 둘레만: 악보에 가리는 곳과 빈 곳까지 그리면 iPad에서 화소가 여섯 배라 프레임을 놓친다 */
let V0={};
function room(l){const W=innerWidth,H=innerHeight,s=R.domElement.style;if(l?.pads){const w=min(W,Math.ceil(l.u*7.2)),y=Math.floor(l.score.top+l.score.h)-2;V0={x:Math.round(min(W-w,max(0,l.tx-w/2))),y,w,h:H-y}}else V0={x:0,y:0,w:W,h:H};
 s.left=V0.x+'px';s.top=V0.y+'px';s.width=V0.w+'px';s.height=V0.h+'px';R.setSize(V0.w,V0.h,false);cam.aspect=W/H}
/* 카메라: D 거리, oy 화면을 민 만큼. 놀이의 자리에서 결과의 자리로 이어 갈 수 있게 한 곳에 둔다 */
/* down: iPad 가로는 머리줄이 40px 내려와 있다(layout.js sysTop). 발은 그 자리에 두고 모자(4.15)만 그만큼 내려오게 줄여 별의 크기를 지킨다 */
const endView=()=>{const W=innerWidth,H=innerHeight,down=W>H&&H>500?40:0;return{D:1/(1/max(5.75,7*H/W)-down/(4.15*H))/TAN,oy:H>W?-.12*H:H<=480?14:22-down*2.4/4.15}};
function aim({D,ox=0,oy}){const W=innerWidth,H=innerHeight;cam.position.set(0,2.8,D+.6);cam.lookAt(0,2.4,.3);cam.setViewOffset(W,H,ox+V0.x,oy+V0.y,V0.w,V0.h);cam.updateMatrixWorld(true)}
/* 호랑이를 px 자리(u 크기, tx foot 발)에 놓는 카메라 */
const viewOf=l=>{const W=innerWidth,H=innerHeight,D=H/(l.u*TAN);cam.clearViewOffset();cam.position.set(0,2.8,D+.6);cam.lookAt(0,2.4,.3);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);return{D,ox:W/2-l.tx,oy:(1-V(0,0,.6).project(cam).y)/2*H-l.foot}};
/* 결과: 북면 없이 호랑이와 악기만 */
const frameAll=()=>{room();tiger.rotation.y=0;aim(endView())};
/* 놀이: 호랑이, 북면을 layout.js가 셈한 px 자리에 놓는다. l은 놀이의 자리(spec)나 첫 화면과 연습 끝의 자리(menu, home), null이면 연주의 결과 */
export function layout(l){L=l?.pads?l:null;foot=l?.foot;leave(0);high.fill(0);const W=innerWidth,H=innerHeight,q=min(devicePixelRatio||1,2);
 fx.width=W*q;fx.height=H*q;g2.setTransform(q,0,0,q,0,0);g2.imageSmoothingQuality='high';
 if(!l){frameAll();return setChest(null)}
 room(l);aim(viewOf(l));tiger.rotation.y=0;setChest(l.chest,cam)}
/* 끝 화면: 호랑이가 발을 붙인 채 작아지며 옅어져(q 0~1) 자개함에 자리를 내준다. 다 물러나면 캔버스는 상자의 것 */
let foot=0;
export function leave(q){const s=R.domElement.style,off=q>=1;tiger.visible=shade.visible=!off;s.transformOrigin=`50% ${foot}px`;s.transform=!q||off||calm.matches?'':`scale(${1-.45*q*q})`;s.opacity=off?1:1-q*q}
/* 결과 화면의 말풍선은 모자 위 */
const toY=(y,z)=>(1-V(0,y,z).project(cam).y)/2*innerHeight;
export const hatY=()=>toY(4.15,.3);

/* ══ 갈아 끼울 그림: 북. 악보는 score.js ══
   새 그림이 오면 여기부터 "그림 끝"까지만 바꾼다. 표정은 face.js */
const fx=document.getElementById('fx'),g2=fx.getContext('2d'),calm=matchMedia('(prefers-reduced-motion:reduce)'),I=[],live=[true,true],hits=[-9,-9];
const loadArt=()=>Promise.all(['left','right'].map((n,k)=>(I[k]=new Image,I[k].src=new URL(`img/drum-${n}.webp`,import.meta.url).href,I[k].decode())));
/* 발밑의 푸른 그림자. 한 번만 흐려 두고 호랑이와 악기, 북이 같이 쓴다 */
const sh=document.createElement('canvas');sh.width=sh.height=128;{const s=sh.getContext('2d'),G=s.createRadialGradient(64,64,0,64,64,64);G.addColorStop(0,'#3f6a9c');G.addColorStop(.72,'#4f7aac');G.addColorStop(1,'#4f7aac00');s.fillStyle=G;s.fillRect(0,0,128,128)}
const shT=new T.CanvasTexture(sh);shT.colorSpace=T.SRGBColorSpace;const shM=new T.MeshBasicMaterial({map:shT,transparent:true,opacity:.5,depthWrite:false,toneMapped:false});
const blob=(p,z,w,d)=>{const o=new T.Mesh(new T.PlaneGeometry(w*2,d*2),shM);o.rotation.x=-PI/2;o.position.set(0,.01,z);p.add(o);return o};const shade=blob(S,.3,1.05,1.25);
/* 이 계단이 쓰는 북인가. 안 쓰는 북은 옅다 */
export function setPads(a){a.forEach((v,k)=>live[k]=v)}
/* 누른 북은 2.5%만 커졌다가 돌아오고, 맞힌 북은 쑥 눌렸다가 튀어 오른다 */
const good=[false,false];
export const press=(k,t)=>{hits[k]=t;good[k]=false};
export const struck=(k,t,kind)=>{hits[k]=t;good[k]=kind==='hit'};
/* 호랑이가 보여 주는 동안 북이 악보에 걸치게 올라간다(어디까지인지는 layout.js의 up). want 바라는 것, high 지금 0~1 */
const want=[false,false],high=[0,0];
export const lift=a=>a.forEach((v,k)=>want[k]=v);
/* 올라간 북은 맞는 순간 그 손의 색으로 빛난다 */
const glow=(g,x,y,r,c,a)=>{const G=g.createRadialGradient(x,y,r*.2,x,y,r*1.3);G.addColorStop(0,'#fff');G.addColorStop(.45,c);G.addColorStop(.75,c);G.addColorStop(1,c+'00');g.globalAlpha=a;g.fillStyle=G;g.beginPath();g.arc(x,y,r*1.3,0,7);g.fill()};
/* 북 둘과 흐르는 악보 */
function drawPads(t,sc){const g=g2;g.clearRect(0,0,innerWidth,innerHeight);
 if(sc)drawScore(g,innerWidth,L.score,sc);
 L.pads.forEach((p,k)=>{const e=t-hits[k],m=good[k]?drumHit(e):{size:1+(e<0||e>.25?0:.025*(1-e*4)),dy:0},r=p.r,a=r*1.2*m.size,y=p.y+(p.up-p.y)*high[k]+m.dy*r;g.globalAlpha=live[k]?1:.3;g.drawImage(I[k],p.x-a,y-a,a*2,a*2);if(good[k]&&e>=0&&e<.4&&high[k]>.01)glow(g,p.x,y,a*.77,HUE[k],.7*(1-e/.4)*high[k])});g.globalAlpha=1}
/* 컷을 나누는 북: 북면이 가운데에서 커져 화면을 다 덮고(full), 가운데부터 둥글게 열린다(hold부터 end까지). e 시작한 뒤의 초, null이면 없음.
   덮인 동안 game.js가 장면을 바꾼다. 움직임을 줄이는 설정이면 옅어지며 바뀐다 */
export const CUT={full:.4,hold:.5,end:.95};
const cc=document.createElement('canvas'),g3=cc.getContext('2d');cc.id='cut';cc.hidden=true;cc.setAttribute('aria-hidden','true');document.body.append(cc);
export function cut(e){if(e==null||e<0||e>=CUT.end){cc.hidden=true;return}
 const W=innerWidth,H=innerHeight,q=min(devicePixelRatio||1,2),g=g3,far=Math.hypot(W,H)/2+4,up=min(1,e/CUT.full),out=max(0,(e-CUT.hold)/(CUT.end-CUT.hold)),soft=k=>k*k*(3-2*k);
 if(cc.width!==(W*q|0)||cc.height!==(H*q|0)){cc.width=W*q;cc.height=H*q}cc.hidden=false;g.setTransform(q,0,0,q,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);
 if(calm.matches){g.globalAlpha=up*(1-out);g.fillStyle='#fbe8dc';g.fillRect(0,0,W,H);g.globalAlpha=1;return}
 const r=far/.84*soft(up);g.drawImage(I[0],W/2-r,H/2-r,r*2,r*2); /* .84 테 안쪽 가죽의 반지름 */
 if(out){const h=far*soft(out);g.globalCompositeOperation='destination-out';g.beginPath();g.arc(W/2,H/2,h,0,7);g.fill();g.globalCompositeOperation='source-over';g.lineWidth=14;g.strokeStyle='#f3cba6';g.beginPath();g.arc(W/2,H/2,h+7,0,7);g.stroke()}}
/* ══ 그림 끝 ══ */

/* ── 표정: 얼굴 앞에서 비춘 그림 한 장을 모델의 살에 입힌다. 고개를 따라 움직인다 ── */
const fc=document.createElement('canvas');fc.width=1024;fc.height=768;const fg=fc.getContext('2d'),faceT=new T.CanvasTexture(fc);faceT.colorSpace=T.SRGBColorSpace;faceT.anisotropy=8;
function face(skin,vs){const a=new Float32Array(vs.length*3),hd=skin.skeleton.bones.indexOf(bones.Head),si=skin.geometry.attributes.skinIndex,sk=skin.geometry.attributes.skinWeight;
 vs.forEach((v,i)=>{let w=0;for(let j=0;j<4;j++)if(si.getComponent(i,j)==hd)w+=sk.getComponent(i,j);a.set([v.x,v.y,w>.5?v.z:-9],i*3)});
 skin.geometry.setAttribute('aR',new T.BufferAttribute(a,3));
 skin.material.onBeforeCompile=s=>{s.uniforms.fT={value:faceT};s.uniforms.fB={value:new T.Vector4(-.8,2.35,1.6,1.2)};
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aR;varying vec3 vR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=aR;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vR;uniform sampler2D fT;uniform vec4 fB;').replace('#include <map_fragment>',`#include <map_fragment>
  vec2 fu=(vR.xy-fB.xy)/fB.zw;if(vR.z>.35&&fu.x>0.&&fu.x<1.&&fu.y>0.&&fu.y<1.){vec4 fk=texture2D(fT,fu);diffuseColor.rgb=mix(diffuseColor.rgb,fk.rgb/max(fk.a,.001),fk.a);}`)}}
/* hit 제때, early 빠름, late 늦음, calm 보통. 0.5초 뒤 스스로 보통으로. hold면 그대로 둔다 */
let moodNow='calm',moodEnd=0;
export function mood(m,t,hold=false){moodEnd=hold?Infinity:t+.5;if(m===moodNow)return;moodNow=m;paint(fg,m);faceT.needsUpdate=true}

/* ── 여기부터 게임이 쓰는 것 ── */
for(const a of arms)a.soft=0;
/* 호랑이의 팔 하나가 박에 닿음 */
export const strike=(k,t)=>{arms[k].hit=t};
/* 합주 악기: 북, 징, 꽹과리. 아직 안 온 자리는 옅게 비어 보인다 */
const gold=new T.MeshPhysicalMaterial({color:'#e0a93c',roughness:.34,metalness:.35,clearcoat:.4}),ghost=new T.MeshBasicMaterial({color:'#fff4ec',transparent:true,opacity:.34,depthWrite:false});
const inst=[[-2.55,.75],[-1.95,-1.25],[1.95,-1.25]].map(([x,z],i)=>{const g=new T.Group(),h=new T.Group();g.position.set(x,0,z);g.add(h);S.add(g);g.visible=false;
 const post=(a,b,r=.045)=>cyl(h,a,b,r,M.bam);
 if(i===0){const d=new T.Group();d.position.y=.78;h.add(d);const c=add(d,new T.CylinderGeometry(.6,.6,.62,48),M.wood);c.rotation.x=PI/2;for(const s of[1,-1]){const f=add(d,new T.CylinderGeometry(.56,.56,.04,48),M.skin,0,0,s*.32);f.rotation.x=PI/2;add(d,new T.TorusGeometry(.59,.045,12,48),M.blue,0,0,s*.3)}post(V(-.4,.4,0),V(-.55,0,.25));post(V(.4,.4,0),V(.55,0,.25))}
 if(i===1||i===2){const R=i===1?.62:.4,y=i===1?1.62:1.5;for(const s of[-1,1])post(V(s*(R+.18),0,0),V(s*(R+.18),y+R+.22,0));post(V(-R-.3,y+R+.22,0),V(R+.3,y+R+.22,0));const f=add(h,new T.CylinderGeometry(R,R*.96,.1,48),gold,0,y,.03);f.rotation.x=PI/2;add(h,new T.TorusGeometry(R,.05,12,48),gold,0,y,.05);add(h,ball,gold,0,y,.09,[R*.34,R*.34,.05]);for(const s of[-1,1])cyl(h,V(s*R*.5,y+R*.86,.03),V(s*R*.5,y+R+.22,0),.014,M.red)}
 const sd=blob(g,.1,.8,1);const parts=[];h.traverse(o=>{if(o.isMesh)parts.push([o,o.material])});return{g,h,sd,parts,hit:-9,on:null}});
export const hitInst=(i,t)=>{inst[i].hit=t};
export function setInst(list){inst.forEach((o,i)=>{const v=list?.[i];o.g.visible=v!=null;if(v==null||o.on===v)return;o.on=v;for(const[m,x]of o.parts){m.material=v?x:ghost;m.castShadow=v}})}
export{arms,loadTiger,R as renderer};
/* t 지금(초), B 몸이 타는 박, wantSpin 상모의 크기(0 늘어뜨림, 1 돌림), sc 악보 */
export function draw(t,B,wantSpin,bpm,sc){const dt=min(.05,max(0,last==null?0:t-last));last=t;wantSpin=calm.matches?0:wantSpin;
 if(wantSpin)wide+=(wantSpin-wide)*(1-exp(-dt*7));spin+=((wantSpin?1:0)-spin)*(1-exp(-dt*(wantSpin?2.6:1.8)));if(!wantSpin&&spin<.004)spin=0;if(spin)th+=dt*(bpm/60)*PI*mix(.6,1,spin);if(t>=moodEnd)mood('calm',t,true);
 for(const o of inst)if(o.g.visible){const e=t-o.hit,k=o.on&&e>=0?exp(-e/.09):0;o.h.scale.set(1+.05*k,1-.08*k,1+.05*k);o.h.position.y=o.on&&e>=0&&e<.3?.16*sin(PI*e/.3):0}
 if(L){for(const k of[0,1])high[k]=calm.matches?+want[k]:high[k]+(want[k]-high[k])*(1-exp(-dt*6));drawPads(t,sc)}pose(t,B,((B%1)+1)%1);R.render(S,cam)}
