/* 자리(px)의 셈. three.js와 화면을 모른다. 놀이 화면은 시안 `3판-그림/심플악보/`의 place() */
import{sizes,lowest}from'./score.js';
const{min,max}=Math;
/* 치는 선: 화면 왼쪽에서의 비율. 화면 폭에 보이는 박: l 가로와 iPad 세로, p 폰 세로. 한 박의 폭 = 화면 폭 ÷ 보이는 박 */
export const AT=.15,SEE={l:5,p:3.75};
export const isPhone=(W,H)=>W<600&&H>W;
/* 맨 위 비우는 띠. iPadOS 27은 가로에서 시계 줄 아래 64px쯤까지 흐리게 덮는다. kids-hub shared/tt.css의 --tt-sys와 같은 값 */
export const sysTop=(W,H,t)=>isPhone(W,H)?max(t+14,62):W>H&&H>500?max(68,t*2+4):max(t,28);
/* 머리줄(문, 말, 멈춤) 64 아래 남은 높이의 위 절반이 악보, 아래 절반에 북, 호랑이, 북. 모든 단계와 화면이 같은 셈을 쓴다 */
export const BTN=64,PAD=12;
export function spec(W,H,safe={l:0,r:0,b:0,t:0},see=SEE){
 const phone=isPhone(W,H),sys=sysTop(W,H,safe.t),top=sys+8+BTN+12,h=min((H-top)*.5,W*.75),y0=top+h,R=H-y0,beat=W/see[phone?'p':'l'],
  t=min(R*.84,W*.5),r=min(52,max(27,min(W,H)*.063)),u=t/4.35,x=W*.16,
  /* 북의 크기는 하나: r의 두 배까지, 튀어 오를 때(1.14배)도 악보(아래 8px까지), 화면 끝, 호랑이의 채(1.6u)에 닿지 않게. 보이는 반지름은 1.2배 */
  pr=r*max(1,min(2,min(R*.5-8,x,W/2-x-u*1.6)/(r*1.2*1.14))),z=sizes(beat,h),
  /* 호랑이 차례에는 악보에 조금 걸치게 올라간다. 튀어 오를 때도 기호의 맨 아래(lowest)는 가리지 않는다 */
  up=y0+pr*1.2-max(0,min(h*.16,h/2-lowest(z)-4-pr*(1.2*.14+.07)));
 return{sys,u,tx:W/2,foot:y0+(R+t)/2,pads:[.16,.84].map(x=>({x:W*x,y:y0+R*.5,up,r:pr})),score:{top,h,beat,at:W*AT,y:top+h/2,z},
  /* 놀이 중의 말과 숫자는 악보에. say, num 글자 크기 */
  talk:{x:W/2,y:top+h/2,w:(W-safe.l-safe.r)*.88,say:min(48,W/15,h*.22),num:min(200,h*.6)},
  /* 말칸: 어느 말에서나 크기와 자리가 같다. y 가운데, n 다음 단추. skip 건너뛰기의 위와 높이 */
  box:phone?{w:W-40,h:h*.54,y:top+h*.33,n:52}:{w:min(740,H>W?W-40:min(W*.62,W-252-2*max(safe.l,safe.r))),h:h*(H<=480?.8:.62),y:top+h*(H>W?.44:.5),n:H<=480?52:72},
  skip:phone||H<=480?{top:y0-54,h:44}:{top:y0-74,h:56},
  say:min(32,W*.056)}}
/* 첫 화면, 연습, 연주하기, 연습의 끝. 시안 `3판-그림/첫화면-상자-연주/`의 값 그대로이고, 시안과 다른 크기의 화면에서는 머리줄 아래에 통째로 맞춰 늘이거나 줄인다.
   모든 자리는 가운데 [x,y].  th는 시안의 호랑이 그림(상모까지) 높이 */
const BASE={p:[390,844,134],l:[844,390,100],w:[1180,820,100]};
export function menu(W,H,safe={l:0,r:0,b:0,t:0}){
 const kind=H>W?'p':H<=480?'l':'w',v=(p,l,w)=>({p,l,w})[kind],[bw,bh,b0]=BASE[kind],head=sysTop(W,H,safe.t)+8+BTN,
  k=min(1.5,(W-safe.l-safe.r+60)/bw,(H-safe.b-head)/(bh-b0)),cx=(safe.l+W-safe.r)/2,room=(H-safe.b-head)-(bh-b0)*k,
  X=d=>cx+d*k,Y=y=>head+(y-b0)*k+room/2,low=y=>H-safe.b-(bh-y)*k,
  tiger=(d,y,th)=>{const u=th*k/5.1,foot=y-th*k*.045;return{u,tx:X(d),foot}},none={u:20,tx:-W,foot:H*.8},
  s=v(156,170,320),hy=v(606,195,400),far=v(92,min(250,((W-max(safe.l,safe.r)*2)/2-84)/k-85),385); /* 폰 가로의 그림은 문과 나란하니 닿지 않게 */
 /* 카드 화면 넷(곡 연습, 연주하기, 작은 연습, 번호)이 함께 쓰는 자리: 휴대폰 세로는 한 줄에 하나, 휴대폰 가로는 한 줄로 옆으로 밀기, 나머지는 한 줄에 셋까지 아래로 밀기. pad 밀 때 노란 테가 잘리지 않을 자리.
    five 다섯 무리를 셋과 둘로 놓을 만큼 넓은가. nums(수) 번호 화면의 [한 줄에 몇, 폭, 사이]. 휴대폰 가로는 두 줄이고 왼쪽부터 차례로 */
 const lvk=isPhone(W,H)?'p':H<=480?'l':'w',lv={tiger:none,kind:lvk,cols:max(1,min(3,Math.floor((W-40+32)/332))),top:head-(H<=480?6:0),pad:16,side:max(16,safe.l,safe.r),low:safe.b+(H<=480?10:24),
  five:lvk==='w'&&W>=1004,nums:n=>lvk==='l'?[Math.ceil(n/2),148,14]:lvk==='p'?[2,W,16]:n>8&&W>=1078?[5,190,22]:[min(4,Math.floor((W-14)/248)),222,26]};
 /* 끝 화면: 호랑이도 자개함도 가운데. f 세로 휴대폰은 화면에 맞춘 배수, ey 발과 상자 밑의 y, cw 상자의 폭, ps 도형의 크기 */
 const f=kind==='p'?min(W/390,H/844):k,ey=kind==='p'?H*.76:low(v(0,296,690)),cw=v(280,176,370)*f,ps=v(132,84,172)*f,stage=tiger(0,ey,v(390,225,560));
 return{k,
  top:{tiger:tiger(0,Y(v(498,320,640)),v(280,210,430)),prac:[X(-far),Y(hy)],play:[X(far),Y(hy)],w:s*k,h:v(172,170,320)*k,f:v(26,26,40)*k,small:[X(0),Y(v(770,346,752)),v(160,130,190)*k,max(44,v(52,44,60)*k)],hi:Y(v(188,52,160))},
  title:{y:head-BTN/2,f:isPhone(W,H)?26:34},
  lv,play:lv,small:lv,nums:lv,
  fin:{...stage,say:kind==='p'?max(H*.215,head+38):v(0,40,80)-28+head-72,chest:[cx,ey-cw*.425,cw,cw*.85],pop:[cx,ey-cw*.85-ps*v(.52,.24,.5),ps]}}}
/* 가장자리 문양(px): band 맨 아래 넝쿨 띠의 높이, tile 띠 한 마디의 폭(잘리지 않게 화면 폭에 맞춘다), peony 아래 두 구석 모란의 폭. 0이면 없다.
   kind: play 연주, cards 고르는 화면, end 격려 장면, 그 밖(악기가 선 연주의 끝)에는 없다. 연주의 모란은 북에서 22px 넘게 떨어진다. EDGE 모란의 윤곽(폭과 높이를 1로 본 점들) */
export const PEONY=1.612;const VINE=5.658,EDGE=[[.13,0],[.25,0],[.45,.04],[.62,.2],[.7,.3],[.8,.41],[.95,.57],[1,.87]];
export function edge(kind,W,H,L){const play=kind==='play',room=play?H-L.foot-4:kind!=='cards'?0:H<=480?16:26,band=room<14?0:min(26,room),d=L.pads[0];let w=play?min(W*.4,210):kind==='end'&&W>=1000?230:0;
 if(play)while(w>60&&EDGE.some(([x,y])=>Math.hypot(x*w-d.x,H-band-(1-y)*w/PEONY-d.y)<d.r*1.2+22))w-=2;
 return{band,tile:W/max(1,Math.round(W/((band||26)*VINE))),peony:w>60?w:0}}
/* 더 신나게: 호랑이가 가운데 서고, 계단이 발 앞의 눈길에 한 줄로 놓인다(px).
   y 길의 한가운데, row 길의 높이, dx 구슬 사이, dy 길이 구불거리는 폭, w 누르는 자리, b 보이는 지름, by 폰 가로의 시작과 연습 단추(화면 아래에서) */
export function home(W,H,safe={l:0,r:0,b:0,t:0}){
 const P=H>W,ph=min(W,H)<600,pl=ph&&!P,low=max(pl?10:14,safe.b),w=ph?48:64,dy=ph?7:10,row=w*(ph?1.6:1.7)+dy*2,y=H-low-row/2-(pl?0:64+(ph?8:16)),foot=y-row/2+(pl?6:ph?-6:-14),
  u=min(W/3.5,(foot-safe.t-(pl?12:ph?64:40))/4.1,ph?120:190);
 return{u,tx:W/2,foot,turn:0,y,row,w,b:ph?34:46,dx:ph?62:96,dy,by:low+row+12}}
