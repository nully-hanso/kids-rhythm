/* 악보: 무엇을 적는가(셈)와 어떻게 그리는가. 정간보와 음표가 같은 격자를 쓴다. 마디 선, 박 선, 음의 때가 모두 같은 x.
   그리기는 시안 `3판-그림/심플악보/score.js`에서 옮겼고, 8분쉼표와 꼬리(엇박), 마디마다 적을 것의 셈(values)을 더했다 */
import{HUE}from'./bg.js';
import{burst,LAST}from'./burst.js';
const calm=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');
export const LOOKS=['정간보','음표'],INK='#13284c';
/* 마디 하나를 음표로: [{b 때, len 길이(박), rest 쉼표인가}]. gap 기호 만나기에서 보일 쉬는 자리(없으면 한 마디를 다 적는다). 한 손만 떼어 연습하는 것은 두 손이 같은 리듬뿐이라 손은 가리지 않는다.
   적을 줄 모르는 리듬이면 null. 지어내지 않는다 */
const T=1/3,Q=.25,CUT={'0.67':[[0,2*T,1],[2*T,T]],'0.33,0.67':[[0,T,1],[T,T],[2*T,T]],'0.25,0.75':[[0,Q,1],[Q,.5],[.75,Q]],'0,0.33,0.67':[[0,T],[T,T],[2*T,T]],'0,0.67':[[0,2*T],[2*T,T]],'0,0.25,0.5,0.75':[[0,Q],[Q,Q],[.5,Q],[.75,Q]],'0.25,0.5,0.75':[[0,Q,1],[Q,Q],[.5,Q],[.75,Q]],'0':[[0,1]],'0,0.5':[[0,.5],[.5,.5]],'0,0.75':[[0,.75],[.75,.25]],'0.5':[[0,.5,1],[.5,.5]],'':[[0,1,1]]};
export function values(pat,gap){
 const all=[...new Set(pat.flat())].sort((x,y)=>x-y);if(!pat.rests&&all.join()==='0,2')return[{b:0,len:2},{b:2,len:2}];
 const out=[];for(let i=0;i<4;i++){const on=all.filter(x=>Math.floor(x)===i).map(x=>x-i);if(gap&&!on.length&&!gap.flat().includes(i))continue;
  const c=CUT[on.map(x=>+x.toFixed(2)).join()];if(!c)return null;out.push(...c.map(([d,len,rest])=>({b:i+d,len,...rest&&{rest:true}})))}
 return out}

/* beat 한 박의 폭, h 악보의 높이에서 음의 크기를 정한다. 딸기의 "기"와 다음 "딸"(.25박)이 떨어지는 데까지만 넓다 */
export function sizes(beat,h){const w=Math.max(7,beat*.1),r=Math.min(h*.24,beat*.25-w/2-3),u=beat/261;return{w,r,stick:Math.min(h*.55,r*8),u,v:Math.min(h/387,u*2.2)}}
const line=(g,x1,y1,x2,y2,w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()};
/* 음표의 자리(위아래). 가운데 줄 아래가 왼손, 위가 오른손 */
const LOW=34,HEAD=[LOW+44,LOW-44],TOP=-128,SX=33;
/* 기호가 한가운데에서 아래로 내려가는 데까지: 정간보의 막대와 동그라미, 음표의 왼손 머리와 쉼표 */
export const lowest=({r,stick,u,v})=>Math.max(stick/2,r,HEAD[0]*v+27*u,LOW*v+62*Math.min(1.6875*u,1.25*v));
/* 음 하나. 정간보: 쿵 동그라미, 덕 세로 막대, 덩은 둘이 겹친다. 음표: 머리의 가운데가 때, 기둥은 가늘게 머리 오른쪽 */
export function sign(g,look,z,x,y,k,half){g.fillStyle=g.strokeStyle=HUE[k];
 if(look==='음표'){const{u,v}=z;line(g,x+SX*u,y+HEAD[k]*v-6*u,x+SX*u,y+TOP*v,Math.max(1.5,5*u),INK);g.save();g.translate(x,y+HEAD[k]*v);g.rotate(-.32);g.fillStyle=g.strokeStyle=HUE[k];g.beginPath();if(half){g.lineWidth=11*u;g.ellipse(0,0,32*u,22*u,0,0,7);g.stroke()}else{g.ellipse(0,0,37*u,27*u,0,0,7);g.fill()}return g.restore()}
 g.beginPath();if(k)g.fillRect(x-z.w/2,y-z.stick/2,z.w,z.stick);else{g.lineWidth=z.w*.65;g.arc(x,y,z.r-z.w*.325,0,7);g.stroke()}}
const REST=globalThis.Path2D&&new Path2D('M-10-58L17-22C-3-2-1 8 23 36C-1 25-20 36 5 62C-34 46-32 9 5 21L-15-7C5-25 4-36-10-58Z');
/* 8분쉼표, 16분쉼표 */
function rest8(g,x,y,u,v){g.save();g.translate(x,y+LOW*v);const c=Math.min(1.6875*u,1.25*v);g.scale(c,c);g.beginPath();g.arc(-13,-22,10,0,7);g.fill();g.strokeStyle=INK;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-13,-14);g.quadraticCurveTo(8,-10,20,-28);g.lineTo(0,36);g.stroke();g.restore()}
function rest16(g,x,y,u,v){g.save();g.translate(x,y+LOW*v);const c=Math.min(1.6875*u,1.25*v);g.scale(c,c);g.strokeStyle=INK;g.lineWidth=6;g.lineCap='round';for(const[p,q]of[[0,0],[-7,24]]){g.beginPath();g.arc(p-13,q-22,9,0,7);g.fill();g.beginPath();g.moveTo(p-13,q-14);g.quadraticCurveTo(p+6,q-10,p+17,q-28);g.stroke()}g.beginPath();g.moveTo(20,-28);g.lineTo(-6,42);g.stroke();g.restore()}
/* 음표에만: 한 박 안의 쉼표, 묶는 줄, 16분의 짧은 줄, 점8분의 점, 혼자인 8분의 꼬리. x 그 박의 선, vs 그 박의 values(때는 0~1) */
export function ties(g,z,beat,x,y,vs){const{u,v}=z,s=Math.max(1.5,5*u)/2,t=y+TOP*v,stem=n=>x+n.b*beat+SX*u;g.fillStyle=INK;const[a,b]=vs;
 /* 셋이나 넷으로 나눈 박: 첫 기둥에서 끝 기둥까지 묶고, 16분이면 두 줄, 셋잇단이면 위에 3 */
 const trip=vs.length>1&&vs.at(-1).len===T,ns=vs.filter(n=>!n.rest);
 if(trip){g.font=`700 ${Math.max(10,46*u)}px sans-serif`;g.textAlign='center';g.fillText('3',(stem(ns[0])+stem(ns.at(-1)))/2,t-8*v)}
 if(ns.length>2){const l=stem(ns[0])-s,w=stem(ns.at(-1))+s-l;g.fillRect(l,t,w,18*v);if(!trip)g.fillRect(l,t+30*v,w,16*v);
  if(a.rest)rest16(g,x,y,u,v)
  return}
 /* 첫머리가 비고 둘이 이어지는 박(한 손만 칠 때): 쉼표와 묶는 줄. 16분이면 뒤에 짧은 줄과 점 */
 if(a.rest&&ns.length===2){const l=stem(ns[0])-s,r=stem(ns[1])+s;g.fillRect(l,t,r-l,18*v);if(trip)return rest8(g,x,y,u,v);rest16(g,x,y,u,v);g.fillRect(r-36*u,t+30*v,36*u,16*v);g.beginPath();g.arc(x+ns[0].b*beat+(SX+24)*u,y+HEAD[1]*v,Math.max(2.5,9*u),0,7);g.fill();return}
 if(a.rest){if(b&&a.len<.6)rest8(g,x,y,u,v);else{g.save();g.translate(x,y+LOW*v);const c=Math.min(1.6875*u,1.25*v);g.scale(c,c);
  g.fill(REST);g.restore()}
  if(!b)return;
  const X=stem(b)-s;g.beginPath();g.moveTo(X,t);g.bezierCurveTo(X+4*u,t+34*v,X+46*u,t+44*v,X+30*u,t+92*v);g.bezierCurveTo(X+36*u,t+58*v,X+14*u,t+46*v,X,t+40*v);g.fill();return}
 if(!b)return;const l=stem(a)-s,r=stem(b)+s;g.fillRect(l,t,r-l,18*v);
 if(b.len===.25){g.fillRect(r-36*u,t+30*v,36*u,16*v);g.beginPath();g.arc(x+(SX+24)*u,y+HEAD[0]*v,Math.max(2.5,9*u),0,7);g.fill()}}
/* 카드의 한 마디를 음표로. 쓰는 그림은 악보와 같다. c 화면의 크기를 가진 캔버스 */
export function drawBar(c,pat){const q=Math.min(globalThis.devicePixelRatio||1,2),w=c.clientWidth,h=c.clientHeight,g=c.getContext('2d'),beat=w/4.3,z=sizes(beat,Math.min(h*1.6,387)),y=h/2+12*z.v,X=b=>beat*(b+.42),vs=values(pat),half=vs[0].len===2;c.width=w*q;c.height=h*q;g.scale(q,q);
 if(!half)for(let i=0;i<4;i++)ties(g,z,beat,X(i),y,vs.filter(v=>v.b>=i&&v.b<i+1).map(v=>({...v,b:v.b-i})));
 for(const k of[0,1])for(const b of pat[k])sign(g,'음표',z,X(b),y,k,half)}
/* 지나간 음은 옅어진다. s 때에서 지난 박 */
const cl=x=>Math.min(1,Math.max(0,x)),seen=s=>s<0?1:1-.75*cl((s-.1)/.4);
/* 거의 맞은 것: 음이 빠르면 위로, 늦으면 아래로 옅게 사라진다. s 친 뒤의 초 */
function almost(g,K,look,n,s,spb){if(s<0||s>=.5)return;const x=Math.max(K.z.r,K.at-n.d/spb*K.beat);g.globalAlpha=.45*(1-s/.5);sign(g,look,K.z,x,K.y+n.feel*(1-(1-s/.5)**3)*K.h*.2,n.k,isHalf(n.b));g.globalAlpha=1}
const isHalf=b=>b.vs?.[0]?.len===2;
/* 보는 차례(시범, 노래의 "내가 치면")의 음은 이만큼 옅다 */
export const FAINT=.36;
/* 악보 한 장. K 자리(layout.js의 score), sc {look, beat 지금 박, spb, t 지금(초), notes 보일 음, bars 적을 마디, clear 글이 떠 있어 기호를 적지 않음}. 음은 {k, bar, beat, d, t, feel 딱0 빠름-1 늦음1(친 뒤에만), b 마디} */
export function drawScore(g,W,K,sc){const{top,h,beat,at,y,z}=K,{look,beat:B,spb,t,notes,bars}=sc,X=b=>at+(b-B)*beat,lo=B-at/beat-1,hi=B+(W-at)/beat+1,dim=b=>b.auto.every(Boolean)?FAINT:1;
 g.fillStyle='#fbfaf7';g.fillRect(0,top,W,h);
 /* 기호 만나기의 "빈칸": 정간보는 비어 있어 보이지 않으므로 그 자리를 옅게 칠한다 */
 if(look!=='음표'&&!sc.clear){g.fillStyle='#dfe8f2';for(const b of bars)for(const i of b.gap?new Set(b.gap.flat()):[])g.fillRect(X(b.i*4+i)-beat*.22,y-h*.3,beat*.44,h*.6)}
 for(let b=Math.ceil(lo);b<hi;b++)b<0||b%4?line(g,X(b),top,X(b),top+h,1,'#b9c2cc'):line(g,X(b),top,X(b),top+h,2.5,'#6d7c92');
 const all=sc.clear?[]:notes.filter(n=>n.bar*4+n.beat>lo&&n.bar*4+n.beat<hi),done=notes.filter(n=>n.feel!=null&&t-n.t<LAST);
 /* 치는 선은 음의 뒤에. 앞에 두면 폰에서 파란 막대가 가려진다 */
 g.fillStyle=INK;g.fillRect(at-2.5,top-8,5,h+16);
 /* 맞힌 음은 선에서 터진다. 앞으로 칠 음을 가리지 않게 음의 뒤에 그린다 */
 for(const n of done)if(n.st==='hit')burst(g,{x:at,y:look==='음표'?y+HEAD[n.k]*z.v:y,top,h,k:n.k,feel:n.feel,level:n.level,s:t-n.t,u:beat,calm:calm?.matches,both:look!=='음표'&&!n.b.auto[1-n.k]&&notes.some(m=>m.k!==n.k&&m.b===n.b&&m.beat===n.beat)});
 if(look==='음표'&&!sc.clear)for(const b of bars)if(!isHalf(b))for(let i=0;i<4;i++){const o=b.i*4+i,on=x=>x>=i&&x<i+1,vs=(b.vs||[]).filter(v=>on(v.b)).map(v=>({...v,b:v.b-i}));if(!vs.length||o<lo||o>hi)continue;
  const ns=all.filter(n=>n.b===b&&on(n.beat));g.globalAlpha=dim(b)*(ns.length&&ns.every(n=>n.feel!=null)?.2:seen(B-o-vs.at(-1).b));ties(g,z,beat,X(o),y,vs)}
 for(const k of[0,1])for(const n of all)if(n.k===k){const o=n.bar*4+n.beat;g.globalAlpha=(n.b.auto[k]?FAINT:1)*(n.feel==null?seen(B-o):.16);sign(g,look,z,X(o),y,k,isHalf(n.b))}
 for(const k of[0,1])for(const n of done)if(n.k===k&&n.st!=='hit'&&!sc.clear)almost(g,K,look,n,t-n.t,spb);g.globalAlpha=1}
