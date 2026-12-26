/* 맞혔을 때 음이 치는 선에서 둥근 빛으로 번지고 동글동글한 알갱이가 반짝이며 가라앉는 그림, 그리고 북의 움직임. 상태가 없다: 맞힌 뒤 흐른 초 s만 넣으면 같은 그림이 나온다.
   burst(g,{x 치는 선, y 음의 가운데(음표면 그 손의 머리), top, h 악보의 위와 높이, k 손(0 왼손), feel -1 빠름 0 딱 1 늦음, level 0~3, s, u 한 박의 폭, calm 움직임 줄이기,
   both 같은 자리에 두 손의 음이 겹친 덩: 왼손은 선의 왼쪽 반, 오른손은 오른쪽 반만. 다른 손을 쳤는지와 상관없이 음의 모양으로 정한다})
   앞으로 칠 음보다 먼저(뒤에) 그린다. 악보의 위아래 끝과 화면의 왼쪽 끝까지 퍼지고, 오른쪽은 .8박 안에서 옅어진다. 흐림 효과(filter, shadowBlur)는 쓰지 않는다 */
export const LAST=.8;
/* 손 색, 밝은 색, 아주 밝은 색 */
const HOT=[['#ee3b3f','#ff8a7a','#ffc2b5'],['#2272f0','#6fb0ff','#b5d8ff']],GOLD=['#ffc933','#ffdf80','#ffb01f'],{min,max,sin,cos,PI,abs}=Math,TAU=PI*2,cl=x=>min(1,max(0,x)),out=p=>1-(1-p)**3;
const rnd=(i,j)=>{const v=sin(i*127.1+j*311.7+1.3)*43758.5453;return v-Math.floor(v)};
const orb=(g,x,y,r,...stops)=>{const f=g.createRadialGradient(x,y,0,x,y,r);for(const[a,c]of stops)f.addColorStop(a,c);g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
/* 가늘고 부드러운 별빛 */
const star=(g,x,y,r)=>{const q=r*.1;g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+q,y-q,x+r,y);g.quadraticCurveTo(x+q,y+q,x,y+r);g.quadraticCurveTo(x-q,y+q,x-r,y);g.quadraticCurveTo(x-q,y-q,x,y-r);g.fill()};
export function burst(g,{x,y,top,h,k,feel,level=0,s,u,calm,both}){
 if(!(s>=0&&s<LAST))return;const C=HOT[k],a0=g.globalAlpha,R=u*(.5+.03*level);
 g.save();g.beginPath();g.rect(both&&k?x:x-u*2,top,both?u*2:u*4,h);g.clip();
 /* 1. 선이 부드럽게 빛난다 */
 const f=cl(1-s/.22);if(f){const w=u*.13,c=feel?C[1]:GOLD[0],l=g.createLinearGradient(x-w,0,x+w,0);l.addColorStop(0,c+'00');l.addColorStop(.5,c);l.addColorStop(1,c+'00');g.globalAlpha=a0*f;g.fillStyle=l;g.fillRect(x-w,top,w*2,h)}
 /* 2. 옅은 빛이 넓게 번진다 */
 if(!calm&&s<.42){const p=s/.42,c=feel?C[1]:GOLD[0];g.globalAlpha=a0*(1-p)*.7;orb(g,x,y,R*(1+.9*out(p)),[0,c+'00'],[.45,c+'30'],[.8,c+(level>1?'b0':'70')],[1,c+'00'])}
 /* 3. 둥근 빛: 맞은 그 장이 가장 크고 밝다 */
 const b=cl(1-s/.2);if(b){const r=R*(.35+.65*b);g.globalAlpha=a0*cl(b*2.5);orb(g,x,y,r,[0,'#ffffff'],[.2+.14*b,'#ffffff'],[.48,C[0]],[.64,C[1]],...feel?[[1,C[2]+'00']]:[[.78,'#ffe9a0'],[1,GOLD[0]+'00']])}
 g.restore();
 /* 4. 알갱이: 빠르게 퍼졌다가 저마다 다른 때에 반짝이며 가라앉는다. 셋 모두 수와 크기가 같고 쏠리는 쪽만 다르다. 딱이면 금빛이 더해진다 */
 if(!calm){const n=24+6*level,m=feel?0:10+3*level;for(let i=0;i<n+m;i++){const gold=i>=n,q=i+k*70+(gold?300:0),T=.5+.3*rnd(q,1),p=s/T;if(p>=1)continue;
  const a=(i*2.4+rnd(q,2)*.9),far=.35+.65*Math.sqrt(rnd(q,3));let c=cos(a),d=sin(a);if(both)c=(k||-1)*abs(c);else if(feel&&i%3)c=feel<0?abs(c):-abs(c);if(feel&&i%4)d=feel*abs(d);
  const e=far*(.34+.66*out(cl(s/.3))),X=x+c*e*(c<0?min(x,u*1.05):u*.78),Y=min(top+h-4,y+d*e*(d<0?y-top-6:top+h-y-6)+h*.07*p*p);
  /* 처음 .1초는 모두 밝고, 그 뒤로 깜빡인다 */
  const wake=cl((s-.1)*8),tw=1-wake*(.5-.5*cos(s*(14+12*rnd(q,5))+rnd(q,6)*TAU)),z=max(2,u*(.017+.036*rnd(q,4)**2))*(1-.35*p),right=X>x?1-.75*cl((X-x)/(u*.8)):1;
  g.globalAlpha=a0*right*cl((1-p)*3)*(.22+.78*tw);g.fillStyle=gold?GOLD[i%3]:C[i%5?i%2:2];
  if(i%4===3)star(g,X,Y,z*(1.3+1.7*tw)+2);else{g.beginPath();g.arc(X,Y,z*(.75+.35*tw),0,TAU);g.fill()}}}
 g.globalAlpha=a0}
/* 맞힌 북: 그 장에 바로 눌려 있고 .09초에 튀어 올랐다가 .3초에 멎는다. size 크기의 배수, dy 아래로 밀린 정도(반지름의 배수). 거의와 헛침은 지금의 2.5% 그대로 */
const KEY=[[0,.86,.1],[.09,1.14,-.07],[.19,.97,.02],[.3,1,0]];
export function drumHit(s){if(!(s>=0&&s<.3))return{size:1,dy:0};const i=KEY.findIndex(([t])=>t>s),[a,p,q]=KEY[i-1],[b,P,Q]=KEY[i],e=(1-cos((s-a)/(b-a)*PI))/2;return{size:p+(P-p)*e,dy:q+(Q-q)*e}}
