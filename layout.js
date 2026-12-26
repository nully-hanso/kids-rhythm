/* 자리(px)의 셈. three.js와 화면을 모른다. 놀이 화면은 시안 `3판-그림/심플악보/`의 place() */
import{sizes}from'./score.js';
const{min,max}=Math;
/* 치는 선: 화면 왼쪽에서의 비율. 화면 폭에 보이는 박: l 가로와 iPad 세로, p 폰 세로. 한 박의 폭 = 화면 폭 ÷ 보이는 박 */
export const AT=.15,SEE={l:5,p:3.75};
export const isPhone=(W,H)=>W<600&&H>W;
/* 머리줄(문, 말, 멈춤) 64 아래 남은 높이의 위 절반이 악보, 아래 절반에 북, 호랑이, 북. 모든 단계와 화면이 같은 셈을 쓴다 */
export const BTN=64,PAD=12;
export function spec(W,H,safe={l:0,r:0,b:0,t:0},see=SEE){
 const phone=isPhone(W,H),sys=phone?max(safe.t+14,62):max(safe.t,28),top=sys+8+BTN+12,h=min((H-top)*.5,W*.75),y0=top+h,R=H-y0,beat=W/see[phone?'p':'l'],
  t=min(R*.84,W*.5),r=min(52,max(27,min(W,H)*.063)),u=t/4.35,x=W*.16,
  /* 보여 줄 때 북이 커지는 배수: 두 배까지, 튀어 오를 때(1.14배)도 악보(아래 8px까지), 화면 끝, 호랑이의 채(1.6u)에 닿지 않게 */
  big=max(1,min(2,min(R*.5-8,x,W/2-x-u*1.6)/(r*1.2*1.14)));
 return{sys,u,su:u,tx:W/2,foot:y0+(R+t)/2,pads:[.16,.84].map(x=>({x:W*x,y:y0+R*.5,r,big})),score:{top,h,beat,at:W*AT,y:top+h/2,z:sizes(beat,h)},
  /* 놀이 중의 말과 숫자는 악보에. say, num 글자 크기 */
  talk:{x:W/2,y:top+h/2,w:(W-safe.l-safe.r)*.88,say:min(48,W/15,h*.22),num:min(200,h*.6)},
  /* 말칸: 어느 말에서나 크기와 자리가 같다. y 가운데, n 다음 단추. skip 건너뛰기의 위와 높이 */
  box:phone?{w:W-40,h:h*.54,y:top+h*.33,n:52}:{w:min(740,H>W?W-40:min(W*.62,W-252-2*max(safe.l,safe.r))),h:h*(H<=480?.8:.62),y:top+h*(H>W?.44:.5),n:H<=480?52:72},
  skip:phone||H<=480?{top:y0-54,h:44}:{top:y0-74,h:56},
  say:min(32,W*.056)}}
/* 첫 화면, 연습, 연주하기, 연습의 끝. 시안 `3판-그림/첫화면-상자-연주/`의 값 그대로이고, 시안과 다른 크기의 화면에서는 머리줄 아래에 통째로 맞춰 늘이거나 줄인다.
   모든 자리는 가운데 [x,y]. count 고른 도형의 연습이 몇 개인가, songs 노래의 수, steps 단계의 수. th는 시안의 호랑이 그림(상모까지) 높이 */
const BASE={p:[390,844,134],l:[844,390,100],w:[1180,820,100]};
export function menu(W,H,safe={l:0,r:0,b:0,t:0},count=8,songs=2,steps=5){
 const kind=H>W?'p':H<=480?'l':'w',v=(p,l,w)=>({p,l,w})[kind],[bw,bh,b0]=BASE[kind],head=(isPhone(W,H)?max(safe.t+14,62):max(safe.t,28))+8+BTN,
  k=min(1.5,(W-safe.l-safe.r+60)/bw,(H-safe.b-head)/(bh-b0)),cx=(safe.l+W-safe.r)/2,room=(H-safe.b-head)-(bh-b0)*k,
  X=d=>cx+d*k,Y=y=>head+(y-b0)*k+room/2,low=y=>H-safe.b-(bh-y)*k,
  tiger=(d,y,th)=>{const u=th*k/5.1,foot=y-th*k*.045;return{u,tx:X(d),foot,hz:foot-u*.12}},su=v(220,210,430)/5.1*k*.95,none={u:20,tx:-W,foot:H*.8,hz:H*.82},
  s=v(168,170,320),hy=v(490,195,400),far=v(92,min(250,((W-max(safe.l,safe.r)*2)/2-84)/k-85),385); /* 폰 가로의 그림은 문과 나란하니 닿지 않게 */
 /* 연습의 도형과 번호: 가로는 한 줄로 오르내리고, 세로는 줄마다 rows만큼(하나나 둘) */
 const grid=(rows,gap,big)=>{const n=rows.reduce((a,b)=>a+b),step=min(gap,v(0,107,150)*6/max(1,n-1)),pitch=min(rows.length<4?150:118,354/max(1,rows.length-1));return{dots:kind==='p'?rows.flatMap((c,i)=>{const y=Y(405+(i-(rows.length-1)/2)*pitch);return c===1?[[X(0),y]]:[[X(-90),y],[X(90),y]]}):Array.from({length:n},(_,i)=>[X((i-(n-1)/2)*step),Y(bh*v(0,.5,.44)+(i%2?1:-1)*bh*.05)]),
  size:min(big,(kind==='p'?pitch*.72:step*.8))*k}},{dots,size}=grid(Array.from({length:Math.ceil(count/2)},(_,i)=>min(2,count-i*2)),v(0,107,150),v(84,84,120));
 /* 노래: 가로는 나란히, 세로는 위아래 */
 const p=kind==='p',wide=v(690,800,1140)/songs,w=p?350:wide-v(0,30,40),h=v(min(170,wide-175),140,370),cell=w/steps,mark=min(v(48,48,72),cell*.92),
  list=Array.from({length:songs},(_,i)=>{const x=p?0:(i-(songs-1)/2)*wide,y=p?245+(i-(songs-1)/2)*wide+172.5:v(0,195,330),sy=y+h/2+v(44,40,70);
   return{pic:[X(x),Y(y),w*k,h*k],steps:Array.from({length:steps},(_,j)=>[X(x-w/2+cell*(j+.5)),Y(sy)])}});
 const cw=v(130,130,260),ty=v(714,314,710),by=ty-cw*.85,bx=v(101,186,260);
 return{k,su,
  top:{tiger:tiger(0,Y(v(370,320,640)),v(220,210,430)),prac:[X(-far),Y(hy)],play:[X(far),Y(hy)],w:s*k,h:v(190,170,320)*k,f:v(26,26,40)*k,more:[X(0),Y(v(735,356,764)),v(150,130,170)*k,max(44,v(52,44,56)*k)]},
  title:{y:head-BTN/2,f:isPhone(W,H)?26:34},
  prac:{tiger:kind==='l'?none:tiger(0,low(v(820,0,780)),v(150,0,250)),dots,size},shapes:grid([2,1,2],v(0,150,205),v(100,88,150)),
  play:{tiger:none,list,f:v(30,26,44)*k,cell:cell*k,mark:mark*k,star:v(41,41,62)*k,need:v(32,32,46)*k,drop:(mark/2+v(14,14,24))*k},
  cheer:{...tiger(0,low(ty),v(400,225,560)),su}, /* 상자 없는 끝: 호랑이가 가운데 크게 */
  fin:{tiger:{...tiger(v(-55,-84,-118),low(ty),v(230,230,480)),su},say:p?H*.3:v(0,40,80)-28+head-72,chest:[X(bx),low(ty-cw*.425),cw*k,cw*.85*k],no:[X(bx),low(by-v(50,42,80)),v(92,78,150)*k],shape:[X(bx),low(by-v(58,48,105)),v(100,92,210)*k]}}}
/* 더 신나게: 호랑이가 가운데 서고, 계단이 발 앞의 눈길에 한 줄로 놓인다(px).
   y 길의 한가운데, row 길의 높이, dx 구슬 사이, dy 길이 구불거리는 폭, w 누르는 자리, b 보이는 지름, by 폰 가로의 시작과 연습 단추(화면 아래에서) */
export function home(W,H,safe={l:0,r:0,b:0,t:0}){
 const P=H>W,ph=min(W,H)<600,pl=ph&&!P,low=max(pl?10:14,safe.b),w=ph?48:64,dy=ph?7:10,row=w*(ph?1.6:1.7)+dy*2,y=H-low-row/2-(pl?0:64+(ph?8:16)),foot=y-row/2+(pl?6:ph?-6:-14),
  u=min(W/3.5,(foot-safe.t-(pl?12:ph?64:40))/4.1,ph?120:190);
 return{u,su:u*(P?.95:.9),tx:W/2,foot,hz:foot-u*.12,turn:0,y,row,w,b:ph?34:46,dx:ph?62:96,dy,by:low+row+12}}
