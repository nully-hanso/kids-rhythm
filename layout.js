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
  /* 임시: 놀이 중의 말과 숫자는 악보 한가운데. say, num 글자 크기 */
  talk:{x:W/2,y:top+h/2,w:(W-safe.l-safe.r)*.88,say:min(48,W/15,h*.22),num:min(200,h*.6)},
  say:phone?min(18,W/22):min(W,H)<600?20:24}}
/* 첫 화면: 호랑이가 가운데 서고, 계단이 발 앞의 눈길에 한 줄로 놓인다(px).
   y 길의 한가운데, row 길의 높이, dx 구슬 사이, dy 길이 구불거리는 폭, w 누르는 자리, b 보이는 지름, by 폰 가로의 시작과 연습 단추(화면 아래에서) */
export function home(W,H,safe={l:0,r:0,b:0,t:0}){
 const P=H>W,ph=min(W,H)<600,pl=ph&&!P,low=max(pl?10:14,safe.b),w=ph?48:64,dy=ph?7:10,row=w*(ph?1.6:1.7)+dy*2,y=H-low-row/2-(pl?0:64+(ph?8:16)),foot=y-row/2+(pl?6:ph?-6:-14),
  u=min(W/3.5,(foot-safe.t-(pl?12:ph?64:40))/4.1,ph?120:190);
 return{u,su:u*(P?.95:.9),tx:W/2,foot,hz:foot-u*.12,turn:0,y,row,w,b:ph?34:46,dx:ph?62:96,dy,by:low+row+12}}
