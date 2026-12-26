/* 호랑이 표정 다섯(보통 calm, 제때 hit, 빠름 early, 늦음 late, 눈웃음 smile). 1024×768 한 장에 그린 것이 얼굴 앞에서 비친다. 시안에서 그대로 옮김 */
const LX=324,RX=688,EY=434,DK='#2a1410',LINE='#4b1f14',CREAM='#fdd9b2',MUZ='#fdeadb',PINK='#ff8f8a';
export function paint(g,f){g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,1024,768);if(f==='calm')return;
 g.lineCap=g.lineJoin='round';
 const soft=(x,y,rx,ry,c,h=.86)=>{g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,c);q.addColorStop(h,c);q.addColorStop(1,c+'00');g.fillStyle=q;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};
 const ell=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill()};
 const line=(w,c,...p)=>{g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=4)g.quadraticCurveTo(p[i],p[i+1],p[i+2],p[i+3]);g.stroke()};
 const cheek=(a=.55)=>{for(const x of[LX-62,RX+62]){g.globalAlpha=a;soft(x,548,92,56,PINK,.15);g.globalAlpha=1}};
 const wipeEye=x=>soft(x,EY,112,108,CREAM), wipeMouth=()=>soft(512,574,128,46,MUZ), wipeBrow=x=>soft(x,250,74,58,CREAM);
 const open=(x,rx,ry,px,py,pr)=>{ell(x,EY,rx+9,ry+9,DK);ell(x,EY,rx,ry,'#fff');ell(x+px,EY+py,pr,pr*1.06,DK);ell(x+px+pr*.32,EY+py-pr*.38,pr*.32,pr*.32,'#fff');ell(x+px-pr*.35,EY+py+pr*.4,pr*.14,pr*.14,'#fff')};
 for(const x of[LX,RX])wipeEye(x);
 if(f==='smile'){ /* 눈웃음: 쉼을 잘 지나갔을 때. 입은 모델의 다문 입 그대로 */
  cheek(.6);for(const x of[LX,RX])line(25,DK,x-68,EY+26,x,EY-62,x+68,EY+26);return}
 wipeMouth();
 if(f==='hit'){ /* 활짝: 웃는 눈 ^ ^ 과 크게 벌린 입 */
  cheek(.75);for(const x of[LX,RX])line(27,DK,x-76,EY+34,x,EY-82,x+76,EY+34);
  const m=new Path2D('M414 556Q512 584 610 556Q602 676 512 680Q422 676 414 556Z');g.fillStyle='#8c1f22';g.strokeStyle=LINE;g.lineWidth=13;g.fill(m);
  g.save();g.clip(m);ell(512,676,62,46,'#ff7f86');g.restore();g.stroke(m)}
 if(f==='early'){ /* 앗: 동그란 눈, 위로 뜬 눈썹, 작은 동그라미 입 */
  for(const x of[LX,RX]){wipeBrow(x);line(24,LINE,x-52,226,x,168,x+52,226);open(x,80,90,0,-8,60)}
  ell(512,602,37,44,LINE);ell(512,606,25,31,'#8c1f22')}
 if(f==='late'){ /* 어이쿠: 한쪽 눈 찡긋, 혀 쏙 */
  cheek(.6);line(27,DK,LX-72,EY-44,LX+40,EY-6,LX+62,EY+4,LX+30,EY+14,LX-72,EY+50);
  open(RX,76,80,-8,4,58);
  g.fillStyle='#ff7f86';g.strokeStyle=LINE;g.lineWidth=11;g.beginPath();g.moveTo(520,578);g.lineTo(520,624);g.quadraticCurveTo(556,672,592,624);g.lineTo(588,566);g.closePath();g.fill();g.stroke();line(7,'#d9545f',555,590,556,610,556,628);
  line(15,LINE,408,562,424,602,512,576,600,602,618,556)}}
