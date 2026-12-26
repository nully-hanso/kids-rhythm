/* 마-1 흰 설산을 도형으로 다시 그린 배경. 어떤 크기에도 맞는다.
   W,H 화면, foot 호랑이 발의 y, u 호랑이 1단위(px), gap 두 줄 사이의 반(px). 산은 두 줄 바깥에 선다 */
/* 눈밭의 색, 먼 언덕부터. 흰 박자 줄이 보이게 한 단계 낮춘 값이다. 밝은 눈밭으로 되돌리려면 이 줄만: '#c0d3e7','#cfdfee','#cbdded','#dce8f3','#e0eaf4' */
const SNOW=['#a9c2dc','#b0c8e0','#aec6df','#c3d6e9','#c9daeb'];
export function snow(W,H,foot,s,cx=W/2,gap=0){
 const P=(ox,m,a)=>a.map(([x,y])=>(ox+m*x*s).toFixed(1)+','+(foot+(y-1130)*s).toFixed(1)).join(' '),
  poly=(ox,m,c,a)=>`<polygon points="${P(ox,m,a)}" fill="${c}"/>`;
 /* 왼산: x는 봉우리에서 잰 값 */
 const L=Math.min(cx-gap-150*s,W*.17),R=Math.max(cx+gap+250*s,W*.86);
 const swell=(y,a,c,k)=>{const Y=foot+y*s,n=W/k;return`<path d="M0 ${Y}C${n*.2} ${Y-a*s} ${n*.32} ${Y+a*.9*s} ${n*.5} ${Y}S${n*.8} ${Y-a*1.1*s} ${n} ${Y+a*.2*s}${k>1?`S${W*.86} ${Y+a*s} ${W} ${Y-a*.3*s}`:''}V${H}H0Z" fill="${c}"/>`};
 return`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>
 <linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6f9cca"/><stop offset="${(foot/H).toFixed(3)}" stop-color="#8fb4d8"/></linearGradient>
 <linearGradient id="m" gradientUnits="userSpaceOnUse" x1="0" y1="${foot-420*s}" x2="0" y2="${foot}"><stop offset="0" stop-color="#93afd0"/><stop offset="1" stop-color="#b3cae2"/></linearGradient>
 <linearGradient id="n" gradientUnits="userSpaceOnUse" x1="0" y1="${foot+60*s}" x2="0" y2="${H}"><stop offset="0" stop-color="${SNOW[2]}"/><stop offset="1" stop-color="${SNOW[3]}"/></linearGradient></defs>
 <rect width="${W}" height="${H}" fill="url(#s)"/>
 ${poly(cx,1,'#a9c1dc',[[-900,1000],[-700,960],[-520,985],[-330,950],[-160,972],[-10,945],[46,933],[93,950],[140,962],[218,942],[300,962],[420,948],[560,985],[700,955],[900,990],[900,1140],[-900,1140]])}
 ${poly(L,1,'url(#m)',[[0,701],[70,765],[148,810],[160,826],[275,945],[375,1020],[475,1065],[560,1140],[-640,1140],[-520,1060],[-430,1000],[-330,950],[-250,880],[-185,828],[-155,810],[-117,778],[-93,771],[-48,728]])}
 ${poly(L,1,'#e6eff8',[[0,701],[-48,728],[-93,771],[-117,778],[-155,810],[-185,828],[-250,880],[-330,950],[-400,985],[-300,975],[-185,1010],[-155,1000],[-75,968],[-40,930],[58,858],[40,820],[3,745]])}
 ${poly(L,1,'#bed2e6',[[-7,745],[-7,788],[-85,846],[-123,875],[-20,830],[-7,800],[12,770]])}
 ${poly(L,1,'#d0dfee',[[0,701],[70,765],[148,810],[160,826],[73,800],[45,765]])}
 ${poly(L,1,'#cbdcec',[[58,858],[137,880],[195,945],[305,1013],[180,965],[115,905]])}
 ${poly(R,1,'url(#m)',[[-300,1140],[-219,1022],[-144,960],[-109,928],[-79,915],[0,832],[50,868],[120,915],[200,985],[300,1040],[420,1140]])}
 ${poly(R,1,'#e6eff8',[[0,832],[-36,870],[-79,915],[-109,928],[-144,960],[-222,1023],[-89,968],[-61,975],[-24,920],[-29,905],[8,887],[60,912],[90,895],[50,868]])}
 ${swell(-40,22,SNOW[0],1)}${swell(0,26,SNOW[1],2)}${swell(110,34,'url(#n)',1.4)}${swell(330,30,SNOW[4],1)}</svg>`}

/* 두 손의 색 */
export const HUE=['#e0282c','#1264e6'];
