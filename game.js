import*as C from'./core.js';
import{SONGLV,PILES,LVSETS,lvOf,lvNext,songNext,songOf,learns,PRACTICE,practice,groupOf,GROUPS,hadOf,PLAYS,SHOWN,LONG,SMALL,TRACKS,opened,half,played,swings,TIPS,noOf,STAGES,stage,winOf,nearOf,usesHand,notesOf,judge,sweep,feel,chain,levelOf,newTally,closeBar,starsOf,barOk,barsOk,hint,Run,SONGS,orders,median,spread}from'./core.js';
import{spec,edge,PEONY,menu as menuSpec,home as homeSpec}from'./layout.js';
import{LOOKS,values,drawBar}from'./score.js';
import{noteOn,noteAt,bassOf,endOf}from'./tunes.js';
import{stars,starRow,barPic,lightAt,badge,shapeOf,signPic}from'./star.js';
import*as snd from'./sound.js';
import*as view from'./stage.js';
const $=i=>document.getElementById(i),show=(i,v=true)=>{$(i).hidden=!v};
const L4=[0,1,2,3],calm=matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ── 이 기기에만 남는 것 ── */
/* 앞 판(teumtak-4)의 통과, 악기, 기록, 맞춘 소리는 가져온다. 악보와 묶음 1의 손 차례가 달라져서 기호는 모두 다시 만나고, 막힌 횟수는 처음부터 센다.
   그보다 옛것은 계단표가 달라 맞춘 소리만. 앞 판의 것은 지우지 않는다. 시험판의 열쇠(teumtak-score, teumtak-ring)는 읽지 않는다.
   'teumtak-'로 시작하는 칸은 허브의 tt.js가 사람마다 바꿔 끼운다. 맞춘 소리는 사람이 아니라 기기의 것이라 다른 칸(CAL)에 둔다 */
const KEY='teumtak-5',OLD=['teumtak-3','teumtak-2','teumtak-1'],CAL='drum-calib';
const fresh=()=>({pass:{},star:{},seen:{},fails:{},inst:{},sign:{},calib:null,look:LOOKS[0],log:[],box:{},had:{},hi:false});
let P=fresh();
try{let s=JSON.parse(localStorage.getItem(KEY));if(!s){s=JSON.parse(localStorage.getItem('teumtak-4'));if(s)s={...s,sign:{},fails:{}};else{const o=JSON.parse(OLD.map(k=>localStorage.getItem(k)).find(Boolean)||null);s=o&&{calib:o.calib}}}if(s&&typeof s==='object')for(const k in P)if(P[k]===null||typeof s[k]===typeof P[k]&&Array.isArray(s[k])===Array.isArray(P[k]))P[k]=s[k]??P[k];if(s&&!s.had)P.had=hadOf(s);P.calib=JSON.parse(localStorage.getItem(CAL))??P.calib}catch{}
if(typeof P.calib!=='number'||!(P.calib>=0&&P.calib<=.5))P.calib=null;
/* 별이 생기기 전에 통과한 계단은 별 둘. 곡은 끝까지만 하면 통과였으니 하나 */
for(const id in P.pass)P.star[id]??=SONGS[id]||PLAYS[id]?1:2;
if(!LOOKS.includes(P.look))P.look=LOOKS[0];
const save=()=>{P.log=P.log.slice(-300);try{const{calib,...me}=P;localStorage.setItem(KEY,JSON.stringify(me));localStorage.setItem(CAL,JSON.stringify(calib));return true}catch{return false}};
/* 가장 잘한 별만 남는다 */
const award=(id,g)=>{const n=starsOf(g);P.star[id]=Math.max(P.star[id]||0,n);return n};
if(P.calib!=null)snd.setCalib(P.calib);

/* ── 지금 어디인가 ── */
let mode='load',run=null,paused=null,sel=null,cal=null,resultAt=0,lastEnd=null;
const GROUP={1:'한 손',2:'번갈아',3:'두 손',4:'다른 두 손',5:'엇박'};
/* 첫 화면(top)에서 곡 연습(lv, 레벨들)과 연주하기(play)로 간다. 작은 연습은 다섯 무리(small)에서 하나(grp)를 골라 번호(nums)로 간다.
   앞의 서른네 단계와 다섯 곡(more)은 가는 단추가 없다. 작은 연습은 상자(P.box)가, 나머지는 통과가 끝낸 표시 */
const WAYS={prac:PRACTICE.map(p=>p.id),play:SHOWN,more:Object.keys(GROUP).flatMap(g=>[...STAGES.filter(s=>s.id[0]===g).map(s=>s.id),'song'+g])};
let tab='top',grp=0,WAY=WAYS.prac;
let tops={};const setTab=t=>{tab=t;tops={};WAY=WAYS[t]||WAYS.prac},did=id=>practice(id)?P.box[id]:P.pass[id];
/* 앞서 배운 것의 수: 작은 연습과, 마친 레벨 연습에서 배운 구간. 많을수록 준비 말이 짧다 */
const known=()=>WAYS.prac.filter(did).length+LVSETS.filter(x=>P.box[x.id]).reduce((a,x)=>a+learns(x.rows),0);
/* 처음 온 사람: 기록이 하나도 없다. hi는 첫 인사를 넘긴 표시이고, 처음 왔던 기기에만 남는다 */
const empty=()=>!P.log.length&&![P.box,P.pass].some(x=>Object.keys(x).length);
/* 다음에 할 것. 모두 열려 있으니 방금 한 것(last)부터 앞으로 찾는다. 세 번 막힌 계단이면 잘되는 계단을 한 판 먼저 */
let last=null,again=false,playing=null;
function pick(){const i=Math.max(0,WAY.indexOf(last)),id=[...WAY.slice(i),...WAY.slice(0,i)].find(id=>opened(id,P)&&!did(id)),nx=WAY[i+1];return!id?nx&&opened(nx,P)?nx:WAY[i]:P.fails[id]>=3&&stage(id)?.back||id}

/* ── 마디를 이어 붙이는 틀 ──
   마디 {role, pat, auto 앱이 맡는 손, off 숨길 손, voice 도움 소리, say 말풍선, …}
   role: tell·sign 기호 만나기의 말과 기호 / lead 자동이 들어옴 / listen 자동 / ready 준비 / count 3·2·1·시작 / prac 내 구슬(연습) / rest 쉼 / game 내 구슬(게임) / ens 합주 / song 연주
   run.halt가 있으면 노래가 멈춰 있고, 아이가 누르면 halt.q를 이어 다시 간다.
   말풍선(say)이 있는 마디는 첫 박에서 노래가 서서(run.talk) 누를 때까지 기다린다. 누르면 그 마디의 남은 박을 건너뛴다. */
const asks=b=>!!b?.say&&b.role!=='sign';
function newRun(o){const{bpm}=o;run={kind:o.kind,st:o.st,bpm,spb:60/bpm,win:winOf(o.st?.id||o.x.id),air:o.st?o.st.id[0]:o.x.id[4],tn:0,chain:0,q:[],bars:{},notes:[],last:-1,ev:0,beat:0,t0:0,halt:null,end:o.end,cnt:null,off:[false,false],rec:{tut:0,prac:0,join:null},early:0,...o.x};run.near=nearOf(run.win,run.spb);return run}
function addBar(spec){const i=++run.last,b={auto:[false,false],off:run.off,voice:false,pat:[[],[]],...spec,i,tally:newTally()};if(written(b))b.vs=values(b.pat,b.gap);run.bars[i]=b;for(const n of notesOf(b.pat,i,run.spb))run.notes.push({...n,b})}
/* 글(말, 숫자)과 기호는 한 화면에 함께 있지 않는다: 글이 있는 마디 바로 뒤에 음이 오면 빈 마디(in, of 다음 마디의 구실)를 끼운다. 글이 사라진 다음 음이 오른쪽 끝에서 들어온다. */
const wordy=b=>b&&(b.say&&b.role!=='sign'||b.role==='count'||b.lead),roleOf=b=>b?.role==='in'?b.of:b?.role;
function fill(to){while(run.last<to&&run.q.length){const x=run.q[0];wordy(run.bars[run.last])&&written({pat:[[],[]],...x})?addBar({role:'in',of:x.role,intro:true,off:x.off||run.off}):addBar(run.q.shift())}}
const CHILD=['sign','prac','game','song'],childs=n=>CHILD.includes(n.b.role)&&!n.b.auto[n.k],shown=n=>!n.b.off[n.k]&&written(n.b);
/* 악보에 적는 마디. 준비, 숫자, 쉼, 합주는 빈 악보가 흐른다 */
const written=b=>!b.hide&&(b.role==='sign'||b.pat.flat().length>0&&(CHILD.includes(b.role)||b.role==='listen'));
const barLen=()=>4*run.spb,mine=b=>run.notes.filter(n=>n.bar===b.i&&!b.auto[n.k]);
/* 다음 마디 q[0]를 지금부터 조금 뒤에 시작. 이미 흐르던 악보면 거의 바로: 멈춘 자리에서 뒤로 튀지 않게 */
const LEAD=.5,lead=r=>r.last<0?LEAD:.12;
function go(q,t=snd.now()){const r=run,i=r.last+1;r.halt=null;r.q=q;r.t0=t+lead(r)-i*barLen();r.beat=Math.min(r.beat,i*4);r.tn=Math.min(r.tn,i*8);/* 서기 직전에 미리 센 첫 박도 다시 울린다 */fill(i+1);paint(r.bars[i])}
/* 말을 걸고 아이가 누를 때까지 기다린다 */
function talk(text,q,gray){run.halt={t:snd.now(),q,gray};paint(run.cur);say(text)}

/* ── 시작 ── */
async function start(id,force){
 if(mode!=='home'||!opened(id,P))return;mode='busy';
 if(!await snd.unlock()){mode='home';return}
 if(WAY.includes(id))last=id;again=false;playing=id;
 /* 반주 파일을 기다리지 않는다. 노래의 머리(말, 숫자)가 지나는 동안 풀리면 틀고, 아니면 이 판은 앱의 가락으로 논다(tick) */
 const mu=PLAYS[lvOf(id)?.level.play??id]?.music;if(mu)snd.load(mu.src);
 if(lastEnd&&P.log.length){P.log.at(-1).retry=+(snd.now()-lastEnd).toFixed(1);lastEnd=null}
 lvOf(id)?beginLevel(id):practice(id)?beginLesson(id):SONGS[id]||PLAYS[id]?beginSong(id):beginStage(id,force)}
function beginStage(id,force){
 const st=stage(id),f=P.fails[id]||0,ease=f>=2,o=st.mix&&P.pass[id]&&!force?orders(st.pat):[],x={ease,pat:o.length?o[Math.floor(Math.random()*o.length)]:st.pat,loud:ease&&st.voice,id,t1:snd.now()};
 const tut=!P.seen[id]&&!P.pass[id]&&force!=='prac',prac=st.prac>0&&(tut||!P.pass[id])||force==='prac';
 newRun({kind:'stage',st,bpm:C.BPM-(ease?6:0),x});run.off=[0,1].map(k=>!usesHand(st,k));
 if(prac)newPrac();
 const mineQ=()=>prac?setQ('ready',tut?'이제 네 차례야.':'준비됐지?'):[{role:'ready',say:tut?'이제 네 차례야.':'준비됐지?'},...gameQ()];
 const after=()=>tut?[...showQ(),...mineQ()]:mineQ(),first=C.SIGNS[id]&&!P.sign[id]&&force!=='prac'?()=>{run.sg={i:0,again:1,after};return signQ()}:after;
 enter('play');
 if(tut)talk(st.say,first,true);else go(first())}
/* 처음 만나는 기호면 그 말 한 마디 */
const tip=(k,x)=>P.sign[k]||TIPS[k].old.every(o=>P.sign[o])?[]:[{...x,intro:true,tip:k,say:TIPS[k].say}];
/* ── 작은 연습: 걸음(core.js의 lesson)을 차례로. 맨 앞의 말을 넘기면 끝의 덩까지 누를 것이 없고 박이 멈추지 않는다.
   걸음마다 처음에 반을 못 맞히면 격려하고 다시 보여 준 뒤 한 번 더 친다. 다 하면 몇 점이든 마친 것이다 ── */
function beginLesson(id){newRun({kind:'learn',bpm:C.BPM,x:{id,air:C.airOf(id),plan:C.lesson(practice(id)),step:0,again:false,known:known(),g:{hit:0,tot:0,over:0,d:[]},t1:snd.now()},end:lessonDone});enter('play');go(stepQ())}
let turn=0; /* 격려하는 말의 차례 */
/* 못 맞혔는지는 마지막 마디의 앞에서 정한다(ask). 그래야 그다음 마디의 음이 화면 밖에서부터 들어온다 */
const mineQ=()=>{const{pats,x}=run.plan[run.step];return pats.map((pat,i)=>({role:'prac',no:i,ask:i===pats.length-2,pat,voice:true,...x}))},
 /* 시범 다음의 신호. 앞서 배운 것이 늘수록 짧아진다: 말 넷을 차례로, 그다음부터 숫자만 */
 turnQ=()=>[{role:'count',cue:[C.TURN,...C.CUES][run.known],...run.plan[run.step].x},...mineQ()],
 stepQ=()=>{const{head,x}=run.plan[run.step];return[...head[0].role==='listen'?[{role:'in',of:'listen',intro:true,...x}]:[],...head,...turnQ()]};
function evalStep(b){if(b.role!=='prac')return;const r=run,ns=mine(b),t=closeBar(b.tally,ns,b.i);count(r.g,ns,t);
 if(b.end){cutAt=r.t0+b.i*barLen()+AFTER;return}
 if(!b.no)r.now={hit:0,tot:0,over:0,d:[],just:false};count(r.now,ns,t);r.now.just||=ns.some(n=>n.st==='hit'&&n.feel===0);if(!b.ask)return;
 const{again,x}=r.plan[r.step];if(!r.again&&!half(r.now)){r.again=true;let text;[text,turn]=C.cheer(turn,r.now.just);r.q=[C.pass(text,x),...again,...turnQ()];return}
 r.again=false;r.q=r.plan[++r.step]?stepQ():[C.lessonEnd(x)]}
/* 상자는 도형의 마지막 연습에서만. 한 묶음을 다 마치면 다음은 그 리듬을 쓰는 곡이다(songOf). 그 곡을 이미 끝냈거나 짝이 없으면 다음 번호. 곡은 권할 뿐, 번호는 늘 다 열려 있다 */
function lessonDone(){const g=run.g,{id}=run,[m,sd]=spread(g.d),shut=WAYS.play.filter(x=>!opened(x,P)),k=groupOf(id),all=GROUPS[k],was=all.every(did);P.box[id]=true;const songs=P.hi&&GROUPS[0].every(did)&&!LVSETS.some(x=>P.box[x.id]),l=all.every(did)&&(!was||id===all.at(-1))&&songOf(k),up=l&&l.sets.some(x=>!P.box[x.id])&&lvNext(l,P);if(songs)P.hi=false;note({id,hit:g.hit,tot:g.tot,m,sd,bpm:run.bpm});
 finale({say:songs?'이제 곡도 칠 수 있어!':shut.some(x=>opened(x,P))?'새 연주가 열렸어!':C.JOY,shape:all.at(-1)===id?k:null,next:up||after(id)})}
const after=id=>WAYS.prac[WAYS.prac.indexOf(id)+1];
/* 작은 연습에서 이어 온 곡이면 그 묶음. 곡을 끝내면 작은 연습의 다음 번호로 돌아간다 */
let from=null;
/* ── 레벨의 연습 하나: core.js의 LVSETS 가운데 하나를 차례로. 배우는 구간에서 반을 못 맞히면 그 구간을 한 번만 더 보여 주고 다시 친다. 이어 치기는 틀려도 간다 ── */
function beginLevel(id){const lv=lvOf(id),{rows}=lv,n=known(), /* n은 시작할 때의 것 */
  q=i=>C.levelQ(lv.level,rows[i],n+learns(rows.slice(0,i)),i===rows.length-1);
 newRun({kind:'level',bpm:PLAYS[lv.level.play].bpm,x:{id,air:PLAYS[lv.level.play].air,mu:PLAYS[lv.level.play].music,rows,lv:q,row:0,again:false,g:{hit:0,tot:0,over:0,d:[]},t1:snd.now()},end:levelDone});enter('play');go([{role:'ready',intro:true,say:lv.say},...q(0)])}
/* 덩을 친 뒤 북면이 커지기 시작하는 때(초). 늦게 친 덩도 맞는 동안은 기다린다 */
const AFTER=.3;let cutAt=null;
function evalLevel(b){if(!childs({b,k:0}))return;const r=run;closeBar(b.tally,mine(b),b.i);if(!b.ask)return;
 const now={hit:0,tot:0,over:0,d:[]};for(let i=b.i-b.ask+1;i<=b.i;i++){const x=r.bars[i];for(const g of[now,r.g])count(g,mine(x),x.tally)}
 if(r.rows[r.row].learn&&!r.again&&!half(now)){r.again=true;r.q=r.lv(r.row);return}
 r.again=false;if(r.rows[++r.row])r.q=r.lv(r.row);else cutAt=r.t0+b.i*barLen()+AFTER}
/* 북면이 화면을 다 덮은 때 부른다. 마지막 화음은 끊지 않는다 */
function levelDone(){const g=run.g,{id}=run,{level:l,done}=lvOf(id),[m,sd]=spread(g.d);P.box[id]=true;note({id,hit:g.hit,tot:g.tot,m,sd,bpm:run.bpm});const next=l.sets[l.sets.indexOf(lvOf(id))+1];finale({say:done,shape:next?null:l.shape,next:next?.id||from!=null&&after(GROUPS[from].at(-1))||songNext(l,P)?.id})}
/* 격려 장면으로. say 말, shape 상자에서 나올 도형(없으면 상자도 없다), next 다음 연습 */
function finale(end){cutAt=snd.now()-view.CUT.full;run.res={inst:0,pass:true,end};enter('result');run=null}
/* 격려 장면: 장면이 바뀐 뒤의 초. 덩에서 3초쯤에 말. 도형이 있으면 호랑이가 물러나고(leave부터 out 동안) 자개함이 혼자 나와 열린다. 단추 둘은 말이나 상자의 뒤에 */
const CHEER={say:2.3,leave:4.3,out:.45,box:4.85,open:.6};
function cheer(t){const x=resWas.end,s=t-resultAt,box=x.shape!=null,e=s-CHEER.box;
 if(s>=CHEER.say&&!sayNow)say(x.say);
 if(box){view.leave(Math.min(1,Math.max(0,(s-CHEER.leave)/CHEER.out)));view.openChest(e<0?-1:calm?9:e);
  if(e>=0&&$('box').hidden){paintBox();[72,76,79].forEach((m,i)=>snd.shine(m,t+(calm?0:CHEER.open)+i*.12))}} /* 반짝이는 소리는 도형이 떠오르는 때 */
 if(s>=(box?CHEER.box+1.5:CHEER.say+1)&&$('main').hidden){show('main');show('home')}}
/* 구간의 노래. 구간이 시작될 때 아직 안 풀렸으면 그 구간은 앱의 가락으로 놀고, 다음 구간에서 다시 본다. 소리가 늦는 기기에서도 첫 음이 잘리지 않게 0.3초 앞서 건다. 이어 하기면 그 마디의 자리부터 */
function clips(r,s){const w=barLen(),b=Object.values(r.bars).findLast(b=>b.clip&&s>=Math.max(b.i,r.resume??0)*w-.3);if(!b||r.talk)return;const i=Math.max(b.i,r.resume??0),[at,n,up=1]=b.clip,to=b.i+n;if(s>=to*w)return;
 if(b.from!==i){b.from=i;if(!r.music&&snd.ready(r.mu.src))r.music=r.mu}
 if(r.music)snd.music(r.music.src,r.t0+i*w,r.music.at+(at+i-b.i)*w*rateOf(r),rateOf(r),r.music.g*up,(to-i)*w*rateOf(r))}
/* ── 기호 만나기: 말 1마디 + 기호 1마디. 안 되면 같은 것을 한 번 더. 시간을 지키려고 다시 보여 주기는 한 계단에 한 번 ── */
const signQ=()=>{const g=C.SIGNS[run.id][run.sg.i];return[{role:'tell',say:g.say},{role:'sign',...g,voice:true}]};
/* 마지막으로 치는 것(없으면 쉬는 것)이 지나자마자 정한다. 그래야 다음 것이 화면 밖에서 들어온다 */
const signEnd=b=>{const h=b.pat.flat();return Math.max(...h.length?h:b.gap.flat())};
function evalSign(b){const g=run.sg,ns=mine(b),t=b.tally,ok=ns.every(n=>n.st==='hit')&&![...t.rest,...t.extra].some(Boolean);
 if(ok&&!ns.length)snd.bell(noteAt(run.air,phase(b.i),0));
 if(!ok&&g.again){g.again--;run.q=signQ()}else if(++g.i<C.SIGNS[run.id].length)run.q=signQ();else{signDone();run.q=g.after()}}
const signDone=()=>{P.sign[run.id]=true;save()};
/* 통과한 이어 치기 계단을 다시 하면 배운 마디들의 차례만 바뀐다 */
const patOf=i=>run.pat[i%run.pat.length];
/* 자동: 들어오는 마디 하나와 두 마디 */
const showQ=()=>[{role:'lead'},...run.st.show.map(i=>({role:'listen',pat:run.st.pat[i],auto:[true,true],voice:run.st.voice}))];
/* 카운트와 게임 마디 */
function gameQ(){const st=run.st;run.p=null;run.g={run:new Run(run.off),good:0,inst:Math.min(2,P.inst[st.id]||0),kept:P.inst[st.id]||0,bad:0,okc:0,voice:false,d:[],hit:0,tot:0,over:0,assist:0,pass:false};
 return[{role:'count'},...Array.from({length:st.game},(_,i)=>({role:'game',no:i,pat:patOf(i),voice:st.voice}))]}

/* ── 연습: 카운트 1 + 내 구슬 st.prac + 쉼 1이 한 묶음 ── */
const TWO=[false,false],ONLY=[[false,true],[true,false]],HANDS=['왼손만 해 보자.','오른손만 해 보자.'];
/* two: 두 손이 늘 같은 계단만 한 손씩 떼어 연습한다. 앵두의 "두"만 따로 치는 것은 더 어렵다 */
function newPrac(){const st=run.st;run.p={two:st.pat.every(p=>p[0].join()===p[1].join()),n:st.prac||st.pat.length,split:null,bad:0,idle:0,taps:0,bars:0,miss:[0,0]}}
/* 이번 묶음에서 앱이 맡는 손. 그 손은 보이지도 들리지도 않고 호랑이만 친다 */
const handOf=()=>run.p.split||TWO;
/* head: 묶음 앞의 마디(ready 또는 rest). 한 손 연습이면 그 말이 먼저 */
function setQ(head,text){const p=run.p,auto=handOf(),off=run.off.map((o,k)=>o||auto[k]),one=auto.indexOf(false),x={auto,off};
 return[{role:head,say:auto!==TWO&&(p.fresh??true)?HANDS[one]:text,...x},{role:'count',...x},...Array.from({length:p.n},(_,i)=>({role:'prac',no:i,pat:patOf(i),voice:run.st.voice,...x}))]}
function evalSet(b){
 const p=run.p;if(!p)return;const free=b.off,bs=Array.from({length:p.n},(_,j)=>run.bars[b.i-p.n+1+j]),ns=bs.map(mine),ts=bs.map((x,j)=>closeBar(x.tally,ns[j],x.i)),all=ns.flat();
 p.bars+=p.n;if(all.some(n=>n.st==='hit'))run.rec.join??=p.bars;
 const taps=p.taps;p.taps=0;p.fresh=false;
 if(barsOk(ts,free)){
  p.fresh=true;if(p.split){p.split=null;run.q=setQ('rest','이제 두 손!');return}
  run.rec.prac=snd.now()-run.t0-run.pracS;run.q=[{role:'rest',say:'이제 같이 놀자!'},...gameQ()];return}
 /* 한 번도 안 친 묶음은 못한 것으로 세지 않는다 */
 if(!taps){if(++p.idle<3){run.q=setQ('rest','북을 쳐 봐.');return}
  p.idle=0;const[h,...q]=setQ('rest','북을 쳐 봐.');run.q=[h];run.end=()=>{run.end=null;talk('준비되면 눌러 줘.',()=>q)};return}
 p.idle=0;p.bad++;for(const k of[0,1])p.miss[k]+=ts.reduce((a,t)=>a+t.miss[k],0);
 if(p.bad>=6){const back=run.st.back;run.q=[{role:'rest',say:back?'이것부터 다시 해 볼까?':'괜찮아. 한 번 더!',off:b.off}];run.end=giveBreak;return}
 if(p.bad%2===0){run.q=[{role:'rest',say:'내가 다시 해 볼게.',off:b.off},...showQ(),...setQ('ready','이제 네 차례야.')];return}
 /* 세 번째: 더 많이 놓친 손 하나만 */
 if(p.bad===3&&p.two&&handOf()===TWO){p.split=ONLY[p.miss[0]>=p.miss[1]?0:1];p.fresh=true}
 run.q=setQ('rest',hint(all,ts.reduce((a,t)=>a+t.rest[0]+t.rest[1],0)))}
/* 여섯 묶음을 해도 안 되면 잘되는 계단으로. 끝까지 애썼으니 별 하나. 처음 받는 별이면 첫 화면에서 켜진다 */
function giveBreak(){const id=run.st.id,b=run.st.back,first=!P.star[id];award(id,{pass:false});P.fails[id]=Math.max(3,P.fails[id]||0);save();note({id,prac:true});setTab('more');goHome();sel=b||id;if(!b)P.fails[id]=1;paintHome(first&&id)}

/* ── 게임 ── */
const count=(g,ns,t)=>{for(const n of ns){g.tot++;if(n.st==='hit')g.hit++;if(n.st!=='miss')g.d.push(n.d)}g.over+=t.extra[0]+t.extra[1]+t.rest[0]+t.rest[1]};
function evalGame(b){
 const g=run.g,st=run.st,helped=g.voice&&!st.voice,ns=mine(b),t=closeBar(b.tally,ns,b.i);let ok;
 count(g,ns,t);
 if(helped){ok=barOk(t,run.off);g.run.cut();g.assist++}
 else{ok=g.run.add(t);if(ok){g.good++;g.inst=Math.max(g.inst,Math.min(2,g.kept+g.good));if(g.run.pass){g.pass=true;g.inst=3}}}
 /* 두 마디를 이어 놓치면 도움 소리가 돌아오고, 두 마디를 이어 맞히면 다시 빠진다 */
 if(ok){g.bad=0;if(++g.okc>=2&&g.voice)aid(b.i,false)}else{g.okc=0;if(++g.bad===2&&!g.voice)aid(b.i,true)}
 if(b.no===st.game-1)finish(b.i)}
function aid(i,on){run.g.voice=on;for(const b of[...Object.values(run.bars).filter(b=>b.i>i),...run.q])if(b.role==='game'){b.voice=run.st.voice||on;b.loud=on}}
function finish(i){const g=run.g,id=run.st.id,all=g.good===run.st.game;
 if(g.pass){P.pass[id]=true;P.fails[id]=0;P.inst[id]=0;
  /* 막혔던 계단에서 잠깐 돌아온 것이면 이제 그 계단을 연습부터 */
  for(const s of STAGES)if(s.back===id&&P.fails[s.id]>=3)P.fails[s.id]=1}
 else{P.fails[id]=(P.fails[id]||0)+1;P.inst[id]=g.inst;
  for(const s of STAGES)if(s.back===id&&P.fails[s.id]>=3&&P.pass[id])P.fails[s.id]=1}
 const star=award(id,g),[m,sd]=spread(g.d);note({id,star,pass:g.pass,good:g.good,hit:g.hit,tot:g.tot,m,sd,assist:g.assist,bpm:run.bpm});
 run.q=Array.from({length:all?4:2},(_,n)=>({role:'ens',no:n,inst:g.inst,win:g.pass,fin:all&&n===3,pat:all&&n===3?[[0],[0]]:[[0,2],L4],auto:[true,true],hide:true}));
 run.end=()=>{run=null};run.res={inst:g.inst,pass:g.pass,all,star}}
const r2=x=>x==null?undefined:+x.toFixed(3);
function note(o){const r=run.rec;P.log.push({at:new Date().toISOString().slice(0,16),...o,m:r2(o.m),sd:r2(o.sd),tutS:r2(r.tut),pracS:r2(r.prac),join:r.join??undefined});save()}

/* ── 보상 연주 ── */
function evalSong(b){const g=run.g,ns=mine(b);if(!ns.length)return;const t=closeBar(b.tally,ns,b.i);count(g,ns,t);g.run.add(t);g.pass=g.run.pass}
function beginSong(id){const X=SONGS[id]||PLAYS[id],head=[...X.bars?.some(p=>p[0].some(x=>p[1].includes(x)))?tip('dung',{role:'song'}):[],{role:'song',intro:true,say:X.bars?(X.mini?X.name+'! ':'')+'이제 노래야!':'노래야! 내가 치면 따라 쳐 봐.'},{role:'song',intro:true,lead:true},{role:'song',intro:true}],q=[...head,...(X.bars||[]).map((pat,i)=>({role:'song',pat,peak:i>=X.bars.length*.75}))];let prev;
 X.sec?.forEach((s,n)=>{for(let i=0;i<4;i++){const sp={role:'song',peak:n>X.sec.indexOf('jam')};
   if(s==='jam')q.push(i%2?{...sp,pat:prev[(i>>1)%prev.length],jam:'me'}:{...sp,pat:prev[(i>>1)%prev.length],jam:'app',auto:[true,true]});
   else q.push({...sp,pat:s[i%s.length]})}if(s!=='jam')prev=[...new Set(s)]});
 if(!X.bars)q.push({role:'song',out:0},{role:'song',out:1,pat:[[0],[0]],auto:[true,true],hide:true});
 newRun({kind:'song',bpm:X.bpm||C.BPM,x:{id,len:q.length,m0:head.length,...X.air&&{air:X.air},mu:X.music},end:()=>{snd.fade();const g=run.g,star=award(id,X.air?{...g,pass:played(g)}:g);if(X.air){const[m,sd]=spread(g.d);note({id,star,hit:g.hit,tot:g.tot,m,sd,bpm:run.bpm})}P.pass[id]=true;save();run.res={inst:3,pass:true,star};enter('result');run=null}});run.g={d:[],hit:0,tot:0,over:0,run:new Run(run.off),pass:false};enter('play');go(q)}

/* ── 소리 예약: 박 하나 ── */
const offOf=B=>B&&swings(B.pat)?2/3:.5;
function layers(i,b,n,g=1){if(run.music)return;const B=run.bars[i],s=run.spb,x=run.t0+(i*4+b)*s,half=offOf(B),A=(k,d=0,v=1)=>{snd.INST[k](x+d*s,v*g);if(B?.role==='ens'||run.kind==='song')vis.push([k,x+d*s])};
 if(n>0&&b%2===0){A(0,0,b?.7:1);if(b===2)A(0,half,.45)}
 if(n>1&&b===0&&i%2===0)A(1);
 if(n>2){if(b%2)A(2,0,.9);if(b===3)A(2,half,.6)}}
const vis=[];
/* 깔리는 가락. 숫자를 세거나 앱이 들어오는 마디 뒤에서 첫 마디부터 시작한다. 그 마디들과 노래의 머리는 받침만.
   보는 차례는 조금, 말로 알려 줄 때는 많이 작다 */
const alone=b=>['count','lead','tell'].includes(b?.role)||!!b?.intro;
const phase=i=>{let j=i;while(j>=0&&!alone(run.bars[j]))j--;return i-j-1};
const LOUD={game:1,prac:1,song:1,ens:1,listen:.7};
/* 반 박 하나. 박 소리와 따로 예약한다: 기호에서 기다릴 때 반 박 뒤의 음이 먼저 울리지 않게 */
function tune(n){const r=run,i=Math.floor(n/8),h=n%8,b=r.bars[i];if(r.music||b?.end||r.mu&&(b?.intro||b?.role==='count'))return;const x=r.t0+n/2*r.spb;if(!b||b.fin||b.out===1&&b.role==='song'||b.role==='ens'&&!b.win)return;const g=LOUD[b.role]??.45,only=alone(b)||r.plan&&b.role==='prac'&&!b.mel,p=only?0:phase(i);
 if(h%4===0)snd.bass(x,bassOf(r.air,p),h?g*.55:g);
 const m=only?null:noteOn(r.air,p,h);if(m!=null)snd.pluck(x+(h%2?(offOf(b)-.5)*r.spb:0),m,h?g*.8:g)}
/* 숫자를 세는 마디인가 */
const counts=(i,c)=>c!=null&&i<c?i===c-2&&CHILD.includes(run.bars[c]?.role):run.bars[i]?.role==='count'||!!run.bars[i]?.lead;
function beatSound(n){const i=Math.floor(n/4),b=n-i*4,x=run.t0+n*run.spb,c=run.cnt,last=b===3;
 if(c!=null&&i<c)return counts(i,c)?snd.count(x,last):snd.tick(x,!b);
 const B=run.bars[i];if(!B)return;if(B.end){if(!b)snd.finale(x,2*barLen(),run.lv?run.mu.end:endOf(run.air));return}
 if(B.role==='count')return B.soft||B.cue&&b<2?snd.tick(x,!b):snd.count(x,last);
 if(B.role==='song'){
  if(B.out===1){if(b)return;snd.drum(0,x);snd.drum(1,x);snd.INST[1](x);snd.bass(x,48)}
  if(B.lead)snd.count(x,last);else if(B.intro&&run.mu)snd.tick(x,!b); /* 노래가 나오기 전의 마디에도 박은 이어진다 */
  if(B.out==null)layers(i,b,Math.max(levelOf(run.chain),B.peak?2:0),.6);else if(B.out===0)layers(i,b,3,.8)}
 else if(B.role==='ens'){if(B.fin&&b)return;if(B.fin){snd.drum(0,x);snd.drum(1,x);snd.INST.forEach((f,k)=>{f(x);vis.push([k,x])});snd.pluck(x,72)}else{snd.tick(x,!b,.7);layers(i,b,B.inst)}}
 else{snd.tick(x,!b,run.early>=4?1.7:1);if(['prac','game'].includes(B.role))layers(i,b,levelOf(run.chain),.55)}
 /* 자동은 호랑이의 장구, 내 구슬은 작은 나무 소리(도움). 장구가 아니어서 놓치면 북이 빈 것이 들린다 */
 for(const k of[0,1])for(const q of B.pat[k])if(Math.floor(q)===b){const y=x+(q-b)*run.spb;if(['listen','ens','song'].includes(B.role)&&B.auto[k])snd.drum(k,y,.85);else if(B.voice&&!B.auto[k]&&B.role!=='sign')snd.wood(y,B.loud||run.loud?.55:.3)}}

/* 반주 파일: 첫 노래 마디(m0)의 첫 박에 파일의 at이 오게 튼다. 이어 할 때는 그 마디의 자리부터. 어긋나면 snd.music이 스스로 다시 맞춘다 */
const rateOf=r=>r.bpm/r.music.bpm;
function follow(r){const p=r.resume??0,rate=rateOf(r);snd.music(r.music.src,r.t0+p*barLen(),r.music.at+(p-r.m0)*barLen()*rate,rate,r.music.g)}
/* ── 매 순간 ── */
function tick(t){
 snd.track();if(paused)return;const r=run;if(!r||r.halt)return;
 /* 노래의 첫 박을 아직 예약하지 않았을 때 풀려 있으면 튼다. 노래 가운데서 끼어들지는 않는다 */
 if(cutAt!=null&&t>=cutAt+view.CUT.full)return r.end();
 if(r.lv)clips(r,t-r.t0);
 else if(r.mu&&!r.music&&r.beat<=r.m0*4&&snd.ready(r.mu.src))r.music=r.mu;
 /* 노래의 머리에 아직 안 넘긴 말이 있으면 반주를 걸어 두지 않는다 */
 if(!r.lv&&r.music&&!Object.values(r.bars).some(b=>asks(b)&&!b.read))follow(r);
 if(r.talk)r.t0=t-r.talk.s;
 /* 새 기호: 음이 치는 선에 오면 칠 때까지 노래가 거기서 기다린다 */
 const wait=r.notes.find(n=>n.b.role==='sign'&&!n.st&&childs(n)&&n.bar>=(r.resume??0)&&t-r.t0>=n.s);r.hold=!!wait;if(wait)r.t0=t-wait.s;
 const s=wait?wait.s:r.talk?r.talk.s:t-r.t0,bar=Math.floor(s/barLen()),cur=s<0||bar<(r.resume??0)||r.cnt!=null&&s<r.cnt*barLen()?undefined:r.bars[bar],upto=r.resume??-1;
 /* 기호의 도움 소리는 음마다 그때 정한다. 박째로 예약하면 기다리는 동안 먼저 울린다 */
 for(const n of r.notes)if(n.b.role==='sign'&&!n.wood&&n.bar>=upto&&s>n.s-.12&&!n.st){n.wood=true;snd.wood(r.t0+n.s,.3)}
 for(const n of r.notes)if(s>=n.s&&n.bar>=upto){
  if(!n.arm){n.arm=true;if(plays(n))view.strike(n.k,r.t0+n.s)}
  if(!n.st&&n.b.auto[n.k]){n.st='hit';n.t=t;if(shown(n))view.struck(n.k,t,'hit')}}
 for(const n of sweep(r.notes.filter(n=>childs(n)&&n.bar>=upto),s,r.near)){n.t=t;r.chain=chain(r.chain,false)}
 while(r===run&&r.ev<=r.last&&s>=(r.ev+1)*barLen()-tail(r)){const b=r.bars[r.ev++];if(r.lv)evalLevel(b);else if(b.role==='sign')evalSign(b);else if(r.plan)evalStep(b);else if(b.role==='prac'&&b.no===r.p?.n-1)evalSet(b);else if(b.role==='game')evalGame(b);else if(b.role==='song')evalSong(b)}
 fill(bar+2);
 /* 소리는 0.12초 앞까지만 예약한다. 다음 마디가 아직 안 정해졌으면(마지막 음을 기다리는 중) 정해질 때까지 미룬다 */
 while(r.beat*r.spb<=s+.12&&(r.beat<(r.last+1)*4||r.ev>r.last)){const x=r.beat++;if(x*r.spb>s-.25&&x<(r.last+1)*4)beatSound(x)}
 while(r.tn/2*r.spb<=s+.12&&(r.tn<(r.last+1)*8||r.ev>r.last)){const x=r.tn++;if(x/2*r.spb>s-.25&&x<(r.last+1)*8)tune(x)}
 if(cur!==r.cur){r.cur=cur;if(asks(cur)){cur.read=false;r.talk={b:cur,t,s:cur.i*barLen()+.001}}onBar(cur)}
 if(r.last>=0&&s>=(r.last+1)*barLen()&&!r.q.length)r.end?.()}
function onBar(b){const r=run;if(!b)return;if(b.tip){P.sign[b.tip]=true;save()}
 if(r.kind==='stage'&&!P.seen[r.id]&&['prac','game'].includes(b.role)){P.seen[r.id]=true;save()}
 if(b.role==='prac'&&r.pracS==null){r.pracS=b.i*barLen();r.rec.tut=snd.now()-r.t1}
 if(b.role==='ens'&&b.no===0){enter('result');return}
 if(mode==='play')paint(b)}

/* ── 치기: 화면의 왼쪽 반과 오른쪽 반 ── */
const lastTap=[-9,-9];
function tap(k,t){
 if(paused||mode!=='play'||t-lastTap[k]<.06)return;
 if(run?.halt||run?.talk)return talkOn(t);
 if(asks(run?.cur))return; /* 말을 넘긴 손의 나머지 */
 /* 앱의 차례에 바로 이어지는 내 첫 음은 조금 빨리 쳐도 받는다 */
 const nx=run?.cur&&run.bars[run.cur.i+1],soon=btns[k]===0&&nx&&CHILD.includes(nx.role)&&!nx.auto[k]&&t-run.t0>nx.i*barLen()-run.win;
 if(btns[k]!==1&&!soon)return;lastTap[k]=t;view.press(k,t);
 const r=run;if(!r)return;if(r.p)r.p.taps++;
 const s=t-r.t0,j=judge(r.notes.filter(n=>childs(n)&&n.bar>=(r.resume??0)),k,s,r.win,r.near,r.spb);
 if(!j.note){if((r.plan||r.lv)&&['ready','count'].includes(r.cur?.role))return snd.drum(k,null,.6); /* 말이나 숫자를 듣다가 쳐 보면 북소리가 난다 */
  snd.wood(null,.6);const b=r.bars[j.bar];if(b&&CHILD.includes(b.role)&&s>=0){b.tally[j.kind][k]++}return}
 const n=j.note,kind=j.kind;n.t=t;n.feel=feel(n.d);r.early=j.d<-.05?r.early+1:0;
 const ok=kind==='hit';r.chain=chain(r.chain,ok);n.level=levelOf(r.chain);view.struck(k,t,kind);
 /* 거의 맞은 것은 조용한 북뿐. 혼내는 소리는 없다 */
 if(!ok)return snd.drum(k,null,.35);
 /* 맞으면 빠르든 늦든 시원하게: 북, 가락의 그때 음. 호랑이는 치는 것과 상관없이 정박에 친다. 딱이면 종을 덤으로 */
 snd.drum(k);if(r.music)return; /* 노래에는 가락이 있다. 북만 울린다 */
 const m=noteAt(r.air,phase(n.bar),n.beat);snd.shine(m);if(!n.feel)snd.bell(m)}
/* 말풍선을 눌러 넘긴다 */
function talkOn(t){if(sayNow===HI){P.hi=true;save();say('');paintHome();return}
 const r=run,h=r?.halt,k=r?.talk;if(paused||h&&!h.q||!h&&!k||t-(h||k).t<.4)return;say('');show('skip',false);if(h)return go(h.q(),t);
 /* 말이 또 이어지면 거의 바로, 아니면 글이 다 옅어진 뒤에 다음 마디(음 앞이면 빈 마디)가 온다 */
 const i=k.b.i+1;r.talk=null;k.b.read=true;r.t1+=t-k.t;r.t0=t+(asks(r.bars[i])?.12:LEAD)-i*barLen()}

/* ── 멈춤과 이어 하기: 멈춘 마디의 처음부터. 구슬이 있는 마디면 넉 박을 먼저 센다 ── */
function pause(){if(paused||mode!=='play')return;snd.silence();paused={s:run&&!run.halt?snd.now()-run.t0:0,t:snd.now()};menu();show('over');idle()}
async function resume(){if(!paused||!await snd.unlock())return;const{s,t:t1}=paused;paused=null;show('over',false);idle();const t=snd.now(),r=run;if(!r)return;const h=r.halt||r.talk;if(h){h.t+=t-t1;return}
 const p=Math.max(r.ev,Math.floor(s/barLen()),0),b=r.bars[p];
 if(!b){r.end?.();return}
 for(const n of r.notes)if(n.bar>=p)Object.assign(n,{st:null,d:0,arm:false,feel:null,wood:false});
 for(let i=p;i<=r.last;i++)Object.assign(r.bars[i],{tally:newTally(),read:false});
 /* 숫자 한 마디, 음이 들어오는 빈 마디. 앱 차례면 숫자 없이 한 마디 */
 const pre=CHILD.includes(b.role)?8:b.role==='listen'?4:0;
 r.resume=p;r.cnt=pre?p:null;r.ev=p;r.beat=p*4-pre;r.tn=p*8;r.t0=t+LEAD-r.beat*r.spb;r.cur=undefined;r.early=0;view.arms.forEach(a=>a.soft=t+.3);paint(b);say('')}
function goHome(){if(cutAt!=null)view.cut(cutAt=null);snd.silence();run=null;paused=null;show('over',false);enter('home');idle()}
/* 멈춤 메뉴와 어른 화면에서는 허브가 놀이 시간을 세지 않는다 */
const idle=()=>document.documentElement.toggleAttribute('data-tt-idle',!!paused||mode==='adult');

/* ── 화면 ── */
let L=null,M=null,N=null;const btns=[null,null];
/* 화면 크기가 바뀔 때마다 자리를 다시 셈한다 */
function place(){const c=getComputedStyle($('safe')),px=k=>parseFloat(c[k])||0,safe={l:px('paddingLeft'),r:px('paddingRight'),b:px('paddingBottom'),t:px('paddingTop')};L=spec(innerWidth,innerHeight,safe);document.documentElement.style.setProperty('--sys',L.sys+'px');M=homeSpec(innerWidth,innerHeight,safe);N=menuSpec(innerWidth,innerHeight,safe);
 view.layout(mode==='play'?L:mode==='result'?(run?.res||resWas)?.end?{...N.fin,chest:(run?.res||resWas).end.shape==null?null:N.fin.chest}:null:tab==='more'?M:N[tab].tiger);paintEdge();
 $('num').style.top=L.talk.y+'px';$('skip').style.top=L.skip.top+'px';$('skip').style.height=L.skip.h+'px';$('title').style.top=N.title.y+'px';$('title').style.fontSize=N.title.f+'px';if(!$('box').hidden)paintBox();say(sayNow,sayPic);if(mode==='result')placeStars()}
/* 가장자리 문양. 자리는 layout.js의 edge */
function paintEdge(){const e=edge(mode==='play'?'play':mode==='result'?(run?.res||resWas)?.end&&'end':'cards',innerWidth,innerHeight,L),s=document.documentElement.style;s.setProperty('--band',e.band+'px');s.setProperty('--tile',e.tile+'px');$('deco').innerHTML=e.peony?`<i style="width:${e.peony}px;height:${e.peony/PEONY}px"></i>`.repeat(2):''}
/* 마디를 끝나기 몇 초 전에 세나. 마지막 음을 늦게 쳐도 맞는 동안은 기다린다 */
const tail=r=>r.bars[r.ev].role==='sign'?barLen()-signEnd(r.bars[r.ev])*r.spb-r.near:Math.min(r.bars[r.ev].ask?9:.15,...r.notes.filter(n=>n.bar===r.ev).map(n=>(r.ev+1)*barLen()-n.s-(n.win??r.win)));
let sayNow='',sayPic
const NEXT='<button id="next" aria-label="다음"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 5.5v13l10.5-6.5z"/></svg></button>',FIRST='<button id="next" class="go">시작</button>',
 AGAIN='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12a7 7 0 1 1-2.2-5.1M19 3.5V8h-4.5"/></svg>',ON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.5 6l6 6-6 6"/></svg>';
/* 놀이 중의 말은 악보 위의 말칸에: 크기와 자리가 늘 같고 오른쪽 아래에 다음 단추, 맨 첫 말에만 시작 단추. 끝의 말과 첫 인사(HI)는 화면 위에 */
const HI='처음이지? 작은 연습부터 해 보자!';
function say(x,pic){sayPic=pic;const r=run,e=$('say'),c=e.classList,slim=mode==='play';c.toggle('no',!x);sayNow=x;if(!x)return;
 const text=P.look==='음표'&&C.NOTE[x]||x;e.textContent=text;c.toggle('slim',slim);c.toggle('top',!slim);e.style.fontSize=(slim?L.talk.say:innerHeight<=480?innerWidth*.028:L.say)+'px';
 if(!slim){const hi=x===HI;e.style.top=(hi?N.top.hi:N.fin.say)+'px';if(hi){if(innerHeight>480)e.textContent=text.replace('? ','?\n');e.innerHTML=`<span>${e.textContent}</span>`+NEXT}return}
 const k=L.box,first=r.halt?r.last<0:(r.talk?.b??r.cur??r.bars[0])===r.bars[0];c.toggle('first',first);e.style.top=k.y+'px';for(const a of['w','h','n'])e.style.setProperty('--'+a,k[a]+'px');
 e.innerHTML=`${pic!=null?signPic(pic,P.look):''}<span>${pic!=null?text.replace(/([.!]) /,'$1<br>'):text}</span>${first?FIRST:NEXT}`}
let numNow='',numMove;
function num(x){if(x===numNow)return;numNow=x;const e=$('num');numMove?.cancel();numMove=null;e.textContent=x; /* 앞 숫자의 움직임은 투명한 채로 끝난다. 지우지 않으면 다음 글이 안 보인다 */
 e.style.fontSize=(x!=='시작'&&!/\d/.test(x)?Math.min(L.talk.num*.6,L.talk.w/(x.length*.9)):L.talk.num*(x==='시작'?.6:1))+'px';
 if(/\d/.test(x)&&!calm)numMove=e.animate?.([{transform:'translateY(-50%) scale(1.7)',opacity:0},{transform:'translateY(-50%) scale(.92)',opacity:1,offset:.28},{transform:'translateY(-50%)',offset:.42},{transform:'translateY(-50%)',opacity:1,offset:.8},{transform:'translateY(-50%) scale(.9)',opacity:0}],{duration:run.spb*1000,fill:'both',easing:'ease-out'})}
function enter(m){mode=m;const home=m==='home',play=m==='play',res=m==='result',t=snd.now();
 const end=res&&run.res.end,more=home&&tab==='more';show('box',false);show('map',more);show('menu',home&&!more);show('title',home&&tab!=='top');$('title').textContent=tab==='nums'?SMALL[grp][0]:TITLE[tab]||'';$('home').setAttribute('aria-label','뒤로, '+(res?tab==='nums'?SMALL[grp][0]:TITLE[tab]||'첫 화면':tab==='nums'?TITLE.small:'첫 화면'));show('stars',res&&!end);show('main',more||res&&!end);$('prac').innerHTML=res?AGAIN+'한 번 더':'연습';show('home',res&&!end||home&&tab!=='top');$('main').classList.toggle('two',res);$('main').classList.toggle('home',home);show('prac',more||res);show('adultBtn',home&&tab==='top');show('stop',play);show('door',m!=='adult');show('skip',false);num('');say('');place();
 if(!play)setBtns([null,null]);
 if(home){sel=again&&WAY.includes(last)?last:pick();view.setInst(null);view.mood('calm',t);paintHome()}
 if(play){paint(run?.bars[0])}
 if(res){resultAt=t;const x=run.res;resWas=x;view.setInst([0,1,2].map(i=>i<x.inst||null));again=!x.pass&&!!P.pass[last];const to=end?end.next:nextOf(playing),name=to?'다음 '+labelOf(to):'';$('go').innerHTML=name?`<span>${name}</span>`+ON:'처음 화면으로';$('go').classList.toggle('long',name.length>8);lastEnd=t;view.mood(x.pass?'hit':'calm',t,true);
  if(end)return;
  const e=$('stars'),t0=run.kind==='stage'?run.t0+run.cur.i*barLen():t;
  e.style.setProperty('--spb',run.spb);e.innerHTML=stars(x.star);e.setAttribute('aria-label','별 셋 중 '+COUNT[x.star]);placeStars();
  lightAt(x.star,run.spb).forEach((d,i)=>{snd.shine([72,76,79][i],t0+d);snd.bell([72,76,79][i],t0+d)})}}
const TITLE={lv:'곡 연습',play:'연주하기',small:'작은 연습',more:'더 신나게'};
/* 별은 모자 위. 화면을 돌리면 자리만 다시 셈한다. 그림을 다시 넣으면 별이 또 켜진다 */
const COUNT=['없음','하나','둘','셋'];
function placeStars(){const e=$('stars'),y=view.hatY()-6,h=Math.min(y-L.sys-8,innerWidth*.2,124);e.style.width=h*284/114+'px';e.style.top=y+'px'}
/* 치는 자리. 1 살아 있음, 0 눌러도 아무 일 없음, null 이 계단이 쓰지 않는 손 */
function setBtns(a){a.forEach((v,k)=>{btns[k]=v;$('b'+k).classList.toggle('off',v==null)})}
const SIGN=['tell','sign'];
/* 마디가 바뀔 때마다 */
function paint(b){if(mode!=='play')return;const r=run,h=r?.halt;
 if(!r)return;const off=b?.off||r.off,gray=h?h.gray:b&&(['lead','listen'].includes(b.role)||b.jam==='app'||b.out===1);
 setBtns(off.map(o=>o?null:gray?0:1));view.setPads(off.map(o=>!o));
 show('skip',!!r.talk&&!h&&!!b&&(['tell','sign','lead','listen'].includes(roleOf(b))||!!r.p&&['prac','rest','count'].includes(roleOf(b))||!!r.plan&&['ready','listen'].includes(roleOf(b))));
 if(!h)say(b?.role==='sign'?'':b?.say||'',b?.pic)}
/* ── 첫 화면, 연습, 연주하기 ── 자리는 layout.js의 menu. 연습의 수와 번호, 노래는 모두 core.js에서 온다. 그림이 오면 star.css의 .pic에 끼운다 */
const at=([x,y],w,h=w)=>`left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px`;
const paintHome=lit=>tab==='more'?paintMap(lit):paintMenu();
function paintMenu(){const m=N[tab],e=$('menu');
 if(tab==='top'){e.innerHTML=[['lv','prac'],['play','play']].map(([t,p])=>`<button class="pick" data-go="${t}" style="${at(m[p],m.w,m.h)};--f:${m.f}px"><i class="pic ${p}"></i><b>${TITLE[t]}</b></button>`).join('')+`<button class="line${empty()&&P.hi?' now':''}" data-go="small" style="${at(m.small,m.small[2],m.small[3])};font-size:${m.small[3]*.4}px">작은 연습</button>`;if(empty()&&!P.hi)say(HI)}
 else{const x=CARDS[tab]();e.innerHTML=lvs(m,x.html,x.cls,x.n);e.querySelectorAll?.('canvas').forEach(c=>drawBar(c,C.beats(c.dataset.s)))}}
/* 카드 화면 넷은 카드(.lv)가 하나다. 그림이나 치는 한 마디, 진도의 칸이나 별, 파란 작은 글, 제목, 도형. 노란 테(now)는 화면마다 다음에 할 것 하나. 시안 3판-그림/카드-화면 */
const lvs=(m,html,cls='',n=0)=>{const[c,w,gap]=n?m.nums(n):[m.cols,300,32];return`<div class="lvs ${m.kind}${cls==='five'&&!m.five?'':' '+cls}" style="top:${m.top}px;padding:${m.pad}px ${m.side}px ${m.low}px;--n:${c};--w:${w}px;--gap:${gap}px">${html}</div>`},
 card=({cls='',go,label,pic,mid='',u,em='',b,shape})=>`<button class="lv${cls}" ${go} aria-label="${label}"><i${pic?` style="background-image:url(img/${pic}.webp)"`:''}>${mid}</i>${u}<span>${em&&`<em>${em}</em>`}<b${b.length>8?' class="long"':''}>${b}</b></span>${shape==null?'':badge(shape)}</button>`,
 cells=(n,of)=>`<u>${Array.from({length:of},(_,k)=>`<s${k<n?' class="on"':''}></s>`).join('')}</u>`,
 /* 악보를 음표로 골랐으면 카드의 한 마디도 음표 */
 beat=s=>P.look==='음표'?`<canvas class="bar" data-s="${s}"></canvas>`:barPic(s);
/* 곡 연습: 같은 곡의 카드는 한 묶음(PILES). 맨 위 카드는 옆 단추로 넘긴 것(tops), 없으면 권하는 다음 것, 없으면 마지막으로 친 것, 없으면 첫 카드. 뒤에 보이는 카드의 수는 남은 카드의 수. 시안 3판-그림/곡-묶음 */
const lvDone=x=>x.sets.filter(q=>P.box[q.id]).length,
 topOf=i=>{const p=PILES[i],next=SONGLV.find(x=>lvDone(x)<3),was=P.log.findLast(o=>p.includes(lvOf(o.id)?.level));return tops[i]??Math.max(0,p.indexOf(p.includes(next)?next:lvOf(was?.id)?.level))},
 pile=i=>{const p=PILES[i],k=topOf(i),x=p[k],n=lvDone(x),now=x===SONGLV.find(x=>lvDone(x)<3);
  return`<div class="pile" data-p="${i}" style="--pic:url(img/${x.pic}.webp)">${p.slice(1).map((_,j)=>`<span class="under" style="--n:${j+1}"></span>`).reverse().join('')}<button class="lv${now?' now':''}" data-lv="${SONGLV.indexOf(x)}" aria-label="${x.name}, ${shapeOf(x.shape)}, 연습 셋 중 ${n} 마침"><i></i>${cells(n,3)}<span class="nm">${badge(x.shape)}<b${x.name.length>8?' class="long"':''}>${x.name}</b></span></button>${p[1]?`<button class="turn" data-turn="${i}" aria-label="${x.name}, 다음 카드 ${shapeOf(p[(k+1)%p.length].shape)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5"/></svg></button>`:''}</div>`};
/* 옆 단추: 맨 위 카드가 맨 앞에서 단추째 왼쪽으로 다 빠져나간 뒤 새 카드 밑을 지나 오른쪽에 쌓인 묶음의 맨 뒤로 들어가고, 다음 카드는 그 밑에서 드러난다. 그 묶음만 다시 그려 밀어 둔 자리가 그대로다. 빨리 여러 번 누르면 나가던 카드(outs)는 가던 길을 마저 간다 */
function flip(i,e){tops[i]=(topOf(i)+1)%PILES[i].length;if(!e?.animate)return paintMenu();const old=e.querySelector('.lv:not(.out)'),outs=e.querySelectorAll('.out'),turn=e.querySelector(':scope>.turn');e.outerHTML=pile(i);
 const p=$('menu').querySelector(`[data-p="${i}"]`);p.querySelector('.turn').focus({preventScroll:true});if(calm)return;
 const duration=520,offset=.56,easing='ease-in-out',peek=`var(--o)*${PILES[i].length-1}`,away='translateX(calc(-100% - 12px))';old.inert=true;old.classList.add('out');old.append(turn);p.prepend(old,...outs);
 p.querySelector('.lv:not(.out)').animate([{transform:'translateX(var(--o)) scale(.96)'},{transform:'none'}],{duration:duration*offset,easing});
 old.animate([{transform:'none',zIndex:3,easing},{transform:away,zIndex:3,offset},{transform:away,zIndex:0,offset,easing},{opacity:1,offset:.85},{transform:`translateX(calc(${peek})) scale(.95)`,zIndex:0,opacity:0}],duration).onfinish=()=>old.remove()}
const CARDS={
 lv(){return{cls:'songs',html:PILES.map((_,i)=>pile(i)).join('')}},
 play(){return{html:[...SONGLV.map(x=>[x.play,x.name,x.pic,x.shape]),['s2-1',PLAYS['s2-1'].name,'mary',PLAYS['s2-1'].step],...LONG.map((id,i)=>[id,TRACKS[i].name,TRACKS[i].pic])].map(([id,b,pic,shape])=>{const open=opened(id,P),k=P.star[id]||0;
  return card({cls:open?'':' shut',go:open?`data-id="${id}"`:'disabled',label:`${b}, ${shape==null?'':shapeOf(shape)+', '}${open?'별 '+COUNT[k]:'아직 잠김'}`,pic,u:`<u class="st">${open?starRow(k):''}</u>`,b,shape})}).join('')}},
 small(){const n=g=>GROUPS[g].filter(did).length,next=GROUPS.findIndex((x,g)=>n(g)<x.length);
  return{cls:'five',html:SMALL.map(([b,s],g)=>{const of=GROUPS[g].length,a=noOf(GROUPS[g][0]),em=`${a}~${a+of-1}`;return card({cls:' soft'+(g===next?' now':''),go:`data-g="${g}"`,label:`${em} ${b}, ${shapeOf(g)}, 연습 ${of} 중 ${n(g)} 마침`,mid:beat(s),u:cells(n(g),of),em,b,shape:g})}).join('')}},
 nums(){const a=GROUPS[grp],next=a.find(id=>!did(id));
  return{cls:'nums',n:a.length,html:a.map(id=>{const s=practice(id).parts?.[0].text;return`<button class="lv soft${id===next?' now':''}" data-id="${id}" aria-label="${noOf(id)}번${s?'':', 이어 치기'}${did(id)?', 마침':''}"><b>${noOf(id)}</b><i>${s?beat(s):'<span class="mix">이어 치기</span>'}</i>${cells(+!!did(id),1)}</button>`}).join('')}}};
$('menu').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d||mode!=='home')return;if(empty()&&!P.hi){P.hi=true;save()}from=null;if(d.turn)flip(+d.turn,e.target.closest('.pile'));else if(d.lv)start(lvNext(SONGLV[d.lv],P));else if(d.g){grp=+d.g;setTab('nums');enter('home')}else if(d.go){setTab(d.go);again=false;enter('home')}else if(d.id)start(d.id)};
/* 자개함에서 나온 도형과 둘레의 반짝임. 상자는 stage.js가 그린다 */
const SPARK=[[-72,-42],[-42,-90],[42,-96],[75,-48],[-90,6],[90,0]];
function paintBox(){const f=N.fin;show('box');const w=f.pop[2];$('box').innerHTML=`<div class="glow" style="${at(f.pop,w*1.9)}"></div><svg style="${at(f.pop,w)}" viewBox="-50 -50 100 100" aria-hidden="true">${SPARK.map(([x,y],i)=>`<path class="spark" style="--i:${i};--x:${x}px;--y:${y}px" d="M0-9Q1.5-1.5 9 0 1.5 1.5 0 9-1.5 1.5-9 0-1.5-1.5 0-9Z"/>`).join('')}</svg><div class="pop" style="${at(f.pop,w)}">${badge(resWas.end.shape)}</div>`}
/* 더 신나게의 눈길: 앞의 모든 계단과 노래를 한 줄에 잇고 밀어서 본다. 가운데 온 것이 고른 것이다 */
let wayX=[];
function paintMap(lit){
 const e=$('map'),W=innerWidth,m=M,next=pick();let x=W/2;
 for(const[k,v]of[['w',m.w],['b',m.b],['s',m.b*1.25],['dx',m.dx]])e.style.setProperty('--'+k,v+'px');e.style.top=m.y-m.row/2+'px';e.style.height=m.row+'px';$('main').style.setProperty('--by',m.by+'px');
 const at=WAY.map((id,i)=>{if(i)x+=m.dx*(SONGS[WAY[i-1]]?1.5:1);return[x,m.row/2+Math.sin(i*1.05)*m.dy]}),end=x+W/2; /* 묶음 사이는 반만큼 더 띈다 */
 const path=at.map(([x,y],i)=>{if(!i)return`M${x} ${y}`;const[a,b]=at[i-1],c=(a+x)/2;return`C${c} ${b} ${c} ${y} ${x} ${y}`}).join('');wayX=at.map(p=>p[0]);
 e.innerHTML=`<div style="width:${end}px"><svg width="${end}" height="${m.row}" fill="none" stroke-linecap="round" aria-hidden="true"><path d="${path}" stroke="#7f9fc4" stroke-width="${m.b*.36}" transform="translate(0 2)"/><path d="${path}" stroke="#eef4fa" stroke-width="${m.b*.26}"/></svg>${WAY.map((id,i)=>bead(id,at[i],id===next,id===lit)).join('')}</div>`;
 mark(sel);const to=id=>wayX[WAY.indexOf(id)]-W/2;e.scrollLeft=to(lit||sel);glide=null;
 /* 별이 켜지는 것을 보여 준 뒤 고른 구슬로 미끄러진다. 그동안에도 고른 것은 sel이다 */
 if(lit){const g=glide={x:to(sel)};setTimeout(()=>{if(glide===g)e.scrollTo({left:g.x,behavior:calm?'auto':'smooth'})},1500)}}
let glide=null;
function bead(id,[x,y],next,lit){
 const s=stage(id),g=s?id[0]:id[4];
 return`<button class="bead ${s?usesHand(s,0)?usesHand(s,1)?'B':'L':'R':'song'}${P.pass[id]?' done':''}${next?' next':''}${P.star[id]?'':' zero'}${lit?' lit1':''}" data-id="${id}" style="left:${x}px;top:${y}px" aria-label="${GROUP[g]} ${s?id[2]:'연주'}, 별 ${COUNT[P.star[id]||0]}">${stars(P.star[id]||0)}</button>`}
/* 작은 연습은 번호로 부른다 */
const calledOf=id=>'작은 연습 '+noOf(id);
/* 고른 구슬만 바꾼다. 다시 그리면 미는 것이 끊긴다 */
function mark(id){sel=id;for(const b of $('map').querySelectorAll('.bead')){const on=b.dataset.id===id;b.classList.toggle('now',on);on?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current')}
 show('prac',Object.keys(P.seen).length>0&&!SONGS[id]);$('go').innerHTML='시작'}
$('map').onclick=e=>{const id=e.target.dataset?.id;if(id)$('map').scrollTo({left:wayX[WAY.indexOf(id)]-innerWidth/2,behavior:calm?'auto':'smooth'})};
$('map').onpointerdown=()=>{glide=null};
$('map').onscroll=()=>{if(mode!=='home')return;if(glide){if(Math.abs($('map').scrollLeft-glide.x)<2)glide=null;return}const c=$('map').scrollLeft+innerWidth/2;let n=0;wayX.forEach((x,i)=>{if(Math.abs(x-c)<Math.abs(wayX[n]-c))n=i});if(WAY[n]!==sel)mark(WAY[n])};
/* 연주가 끝난 뒤 다음으로 갈 곳. 바로 다음 노래가 열려 있고 안 했으면 그것, 아니면 안 한 작은 연습, 안 한 노래, 다음 노래의 차례로. 앞의 단계들은 다음 구슬 */
function nextOf(id){const i=WAY.indexOf(id);
 if(PLAYS[id]){const a=WAYS.play,j=a.indexOf(id),up=a[j+1],ok=k=>k&&opened(k,P);return ok(up)&&!P.pass[up]?up:WAYS.prac.find(p=>!P.box[p])||[...a.slice(j+1),...a].find(k=>ok(k)&&!P.pass[k])||(ok(up)?up:a.find(ok))}
 const p=pick();return p===id?WAY[i+1]||WAY[0]:p}
/* 단추에 적는 갈 곳의 이름. 긴 노래의 단계 이름은 아이에게 보이지 않는다. 연주나 곡에서 작은 연습으로 갈 때만 어디의 번호인지 함께. 작은 연습에서 곡으로 갈 때는 곡 이름 */
const labelOf=id=>lvOf(id)?practice(playing)?lvOf(id).level.name:lvOf(id).no:(practice(id)?PLAYS[playing]||lvOf(playing)?calledOf(id):noOf(id)+'':PLAYS[id]?PLAYS[id].mini?PLAYS[id].name:TRACKS[LONG.indexOf(id)]?.name??'노래':id);
const leap=id=>{if(practice(id)){grp=groupOf(id);from=null}else if(practice(playing))from=groupOf(playing);setTab(lvOf(id)?'lv':practice(id)?'nums':WAYS.play.includes(id)?'play':'more');goHome();start(id)},ended=()=>mode==='result'&&!$('main').hidden&&snd.now()-resultAt>.4;
$('go').onclick=()=>{if(mode==='home')start(sel);else if(ended()){const x=resWas.end,to=x?x.next:nextOf(playing);if(to)leap(to);else{setTab('top');goHome()}}};
$('prac').onclick=()=>{if(mode==='home')start(sel,'prac');else if(ended())leap(playing)};
/* 뒤로: 바로 앞 화면. 끝 화면에서는 그 곡이나 번호를 고르던 화면 */
$('home').onclick=()=>{if(mode==='home'||mode==='result'&&snd.now()-resultAt>.4){if(mode==='home')setTab(tab==='nums'?'small':'top');again=false;goHome()}};
/* 틈틈의 세계로 나가는 문. 옆에 허브가 정말 있을 때만 나가고(빈 주소에도 첫 화면을 주는 서버가 있어 종류까지 본다), 없으면 말만 한다 */
let hush;const hub=()=>fetch('../kids-hub/shared/tt.js',{method:'HEAD'}).then(r=>r.ok&&/javascript/.test(r.headers.get('content-type'))).catch(()=>false);
$('door').onclick=async()=>{pause();if(await hub()){location.href='../kids-hub/';return}show('toast');clearTimeout(hush);hush=setTimeout(()=>show('toast',false),2200)};
/* 멈춤 메뉴: 악보 고르기 */
function menu(){for(const b of $('looks').querySelectorAll('button'))b.setAttribute('aria-pressed',b.dataset.look===P.look)}
$('looks').onclick=e=>{const l=e.target.dataset.look;if(!l)return;P.look=l;save();say(sayNow,sayPic);menu()};

$('stop').onclick=pause;$('resume').onclick=resume;$('quit').onclick=()=>{goHome()};
/* 건너뛰기: 말이 떠 있을 때만 있다. 지금 마디를 비우고 다음 마디부터 준비. 기호 만나기면 한 마디 뒤에 자동. 연습에서 누르면 게임으로, 마흔 단계의 연습에서는 바로 아이 차례로 */
$('skip').onclick=()=>{const r=run,b=r?.cur;if(!b||r.halt||paused)return;const role=roleOf(b),auto=['lead','listen'].includes(role),q=r.plan?[{role:'count',...r.plan[r.step].x},...mineQ()]:SIGN.includes(role)?(signDone(),[{role:'rest'},...r.sg.after()]):auto&&r.p?setQ('ready','이제 네 차례야.'):[{role:'ready',say:'이제 네 차례야.'},...gameQ()];
 const s=snd.now()-r.t0;r.notes=r.notes.filter(n=>n.s<=s);for(let j=b.i+1;j<=r.last;j++)delete r.bars[j];Object.assign(b,{role:'rest',pat:[[],[]],say:'',no:0,ask:false});if(r.talk){r.talk=null;say('')}r.last=b.i;if(!r.plan)r.end=null;r.q=q;fill(b.i+2);r.ev=Math.max(r.ev,b.i+1);view.arms.forEach(a=>a.soft=snd.now()+.3);show('skip',false)};
/* 허브의 덮개(쉬는 시간, 오늘은 여기까지)가 뜨면 멈춘다. Web Audio는 tt.js가 못 멈춘다 */
addEventListener('tt:pause',()=>{if(mode==='play')return pause();run=null;if(cal){cal=null;adult()}snd.silence()});
snd.whenStopped(()=>{if(snd.test.t==null)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('pagehide',pause);

/* ── 어른 화면 ── */
let ask=false;
function adult(){const g=['lv1',...LVSETS.map(x=>x.id),...WAYS.prac,...Object.keys(PLAYS),...STAGES.map(s=>s.id)].map(id=>[id,P.log.filter(x=>x.id===id&&x.tot)]).filter(x=>x[1].length),ms=x=>x==null?'':Math.round(x*1000),avg=(a,k)=>{const v=a.map(x=>x[k]).filter(x=>x!=null);return v.length?v.reduce((x,y)=>x+y,0)/v.length:null},sec=x=>x?Math.round(x)+'초':'';
 $('adult').innerHTML=`<div><header><h1>어른 화면</h1><button data-a="close">닫기</button></header>
<h2>소리 맞추기</h2><p>${P.calib==null?'아직 맞추지 않았습니다. 지금은 짐작한 값을 씁니다.':`이 기기의 늦음은 ${ms(P.calib)}밀리초로 맞춰져 있습니다.`} 블루투스 없이 iPad 스피커로, 어른이 한 번 하면 됩니다. 똑 소리에 맞춰 열여섯 번 칩니다.</p>
${cal?`<button id="tapHere">소리에 맞춰 여기를 치세요</button><p id="calMsg">${cal.msg||''}</p>`:`<div class="row"><button data-a="cal">맞추기 시작</button>${P.calib==null?'':'<button data-a="uncal">짐작한 값으로 되돌리기</button>'}</div><p id="calMsg">${calMsg}</p>`}
<h2>기록</h2>
${g.length?`<div class="scroll"><table><tr><th>계단</th><th>판</th><th>통과</th><th>맞힌 비율</th><th>어긋남</th><th>흔들림</th><th>튜토리얼</th><th>연습</th><th>들어온 마디</th></tr>${g.map(([id,a])=>`<tr><td>${id==='lv1'?'레벨 1 작은 별':lvOf(id)?lvOf(id).level.name+' '+lvOf(id).no:practice(id)?calledOf(id):PLAYS[id]?.name||'더 신나게 '+id}</td><td>${a.length}</td><td>${stage(id)?a.filter(x=>x.pass).length:''}</td><td>${Math.round(100*a.reduce((s,x)=>s+x.hit,0)/a.reduce((s,x)=>s+x.tot,0))}%</td><td>${ms(avg(a,'m'))}</td><td>${ms(avg(a,'sd'))}</td><td>${sec(Math.max(0,...a.map(x=>x.tutS||0)))}</td><td>${sec(Math.max(0,...a.map(x=>x.pracS||0)))}</td><td>${Math.max(0,...a.map(x=>x.join||0))||''}</td></tr>`).join('')}</table></div><p>어긋남과 흔들림은 천분의 일 초입니다. 어긋남이 빼기면 빠르게, 더하기면 늦게 친 것입니다. 흔들림이 80보다 크면 뒤의 묶음이 어려울 수 있습니다.</p>`:'<p>아직 논 판이 없습니다.</p>'}
<div class="row"><button data-a="${ask?'wipe':'ask'}">${ask?'정말 지우기':'기록과 진도 지우기'}</button>${ask?'<button data-a="no">그대로 두기</button>':''}</div>
<h2>기록 옮기기</h2><p>옮길 기기에서 기록을 복사해, 아이의 이름으로 들어온 앱에 붙여넣습니다. 있던 기록은 지우지 않고 합칩니다.</p>
<div class="row"><button data-a="copy">기록 복사</button><button data-a="paste">기록 붙여넣기</button></div>
${move?`<p id="moveWho"></p><textarea id="moveText" aria-label="${move.in?'붙여넣을 기록':'복사할 기록'}" rows="4" autocomplete="off" autocapitalize="off" spellcheck="false" ${move.in?'':'readonly'}></textarea>${move.in?'<div class="row"><button id="moveGo" data-a="merge"></button><button data-a="keep">그만두기</button></div>':''}`:''}<p id="moveMsg" role="status"></p>
<h2>알아 둘 것</h2><p>호랑이는 거울에 비친 모습입니다. 실제로는 장구를 치는 사람의 왼손이 낮은 쿵, 오른손이 높은 덕입니다. 실제 장구는 채로 치지만 여기서는 손가락으로 박자만 익힙니다.</p><p>악기와 가락은 코드로 만든 임시 소리입니다. 기록은 이 기기에만 남습니다.</p><p>문양: 국립문화유산연구원 『우리나라 전통 무늬 7 궁능석조물』, 공공누리 제1유형. 색을 입혀 고쳐 씀</p></div>`;
 paintMove();const h=$('tapHere');if(h)h.onpointerdown=e=>{e.preventDefault();calTap(stamp(e))}}
let calMsg='';
/* 기록 옮기기. move는 열린 칸: {in 붙여넣기인가, text, who 보여 준 이름}. 이름과 글은 HTML로 넣지 않는다.
   이름은 허브의 tt.js가 적어 둔 지금 사람. 이 앱의 칸(tt.owner.rhythm)이 그 사람 것일 때만 믿는다 */
let move=null,moveMsg='';
const who=()=>{try{const p=JSON.parse(localStorage.getItem('tt.profile'));return p&&typeof p.name==='string'&&p.name&&p.id===localStorage.getItem('tt.owner.rhythm')?p.name:null}catch{return null}};
function paintMove(){$('moveMsg').textContent=moveMsg;if(!move)return;const e=$('moveText');e.value=move.text;e.oninput=()=>{move.text=e.value};
 if(!move.in){$('moveWho').textContent='저절로 복사되지 않았습니다. 아래 글을 길게 눌러 모두 선택하고 복사해 주세요.';return}
 $('moveWho').textContent=move.who?`지금은 ${move.who}의 기록입니다. 아래 칸을 길게 눌러 붙여넣어 주세요.`:'지금 누구의 기록인지 알 수 없습니다. 이 기기의 기록에 넣을까요? 아이의 기록에 넣으려면 틈틈의 세계에서 아이를 고르고 다시 들어와 주세요.';
 $('moveGo').textContent=move.who?`${move.who}의 기록에 넣기`:'이 기기의 기록에 넣기'}
async function copyRecord(){const text=C.packRecord(P);move=null;
 /* 아이프레임 안에서는 막히거나 대답이 없을 수 있다 */
 try{await Promise.race([navigator.clipboard.writeText(text),new Promise((_,no)=>setTimeout(no,1000))]);moveMsg='복사했습니다. 옮길 앱의 어른 화면에서 붙여넣어 주세요.'}catch{moveMsg='';move={in:false,text}}
 if(mode==='adult')adult()}
function mergeIn(){if(who()!==move.who){move.who=who();moveMsg='그사이 사람이 바뀌어 넣지 않았습니다. 이름을 보고 다시 눌러 주세요.';return}
 const r=C.readRecord(move.text.trim());if(!r){moveMsg='기록을 읽지 못했습니다. 지금 기록은 그대로입니다. 처음부터 끝까지 복사했는지 보고 다시 해 주세요.';return}
 const was=P,n=x=>[Object.keys({...x.box,...x.pass}).length,Object.values(x.star).reduce((a,b)=>a+b,0),x.log.length],a=n(was);P=C.mergeRecord(was,r);
 if(!save()){P=was;moveMsg='이 기기에 저장하지 못했습니다. 지금 기록은 그대로입니다.';return}
 const b=n(P).map((x,i)=>x-a[i]);moveMsg=JSON.stringify(P)===JSON.stringify(C.mergeRecord(was,{star:{},log:[]}))?'이미 모두 들어 있습니다.':`넣었습니다. 새로 마친 것 ${b[0]}개, 별 ${b[1]}개, 논 기록 ${b[2]}개가 늘었습니다.`;move=null}
function calTick(t){while(cal.i<20&&cal.t0+cal.i*.6<t+.12){snd.tick(cal.t0+cal.i*.6,cal.i%4===0,1.3);cal.i++}
 if(t>cal.t0+20*.6+.4){const d=cal.d,m=median(d),[,sd]=spread(d.map(x=>x-m).filter(x=>Math.abs(x)<.2)),v=(snd.dev.lat||0)+m;
  if(d.length<8)calMsg='친 횟수가 모자랍니다. 다시 해 주세요.';else if(sd>.06)calMsg=`박이 많이 흔들렸습니다(${Math.round(sd*1000)}). 다시 해 주세요.`;else if(v>.35)calMsg='소리가 너무 늦게 나옵니다. 블루투스를 끄고 iPad 스피커로 해 주세요.';
  else{P.calib=Math.max(0,v);snd.setCalib(P.calib);save();calMsg='맞췄습니다.'}
  cal=null;adult()}}
function calTap(t){if(!cal)return;const n=Math.round((t-cal.t0)/.6),d=t-cal.t0-n*.6;if(n>=4&&n<20)cal.d.push(d)}
$('adultBtn').onclick=()=>{mode='adult';idle();calMsg='';ask=false;move=null;moveMsg='';show('adult');adult()};
$('adult').onclick=async e=>{const a=e.target.dataset.a;if(!a)return;
 if(a==='close'){cal=null;snd.silence();show('adult',false);enter('home');idle();return}
 if(a==='cal'){if(!await snd.unlock())return;cal={t0:snd.now()+1,i:0,d:[]};calMsg=''}
 if(a==='uncal'){P.calib=null;snd.dev.calib=snd.dev.lat=null;save()}
 if(a==='wipe'){const c=P.calib;P=fresh();P.calib=c;save()}
 if(a==='copy')return copyRecord();if(a==='paste'){move={in:true,text:'',who:who()};moveMsg=''}if(a==='keep'){move=null;moveMsg=''}if(a==='merge')mergeIn();ask=a==='ask';adult()};

/* ── 손가락 ── */
const stamp=e=>{const n=snd.now(),t=e.timeStamp/1000;return snd.test.t==null&&Math.abs(n-t)<.25?t:n};
/* 위의 단추를 누르려다 조금 비켜난 것은 북으로 받지 않는다 */
const spare=({clientX:x,clientY:y})=>['door','skip','stop'].some(i=>{const b=$(i);if(b.hidden)return false;const r=b.getBoundingClientRect();return x>r.left-12&&x<r.right+12&&y>r.top-12&&y<r.bottom+12});
for(const k of[0,1]){const b=$('b'+k);b.addEventListener('pointerdown',e=>{e.preventDefault();if(!spare(e))tap(k,stamp(e))})}
/* 말풍선은 화면 어디든 누르면 넘어간다. 안의 세모 단추는 화면 읽기와 자판으로도 */
addEventListener('pointerdown',e=>{if(!e.target.closest?.('button')&&!spare(e))talkOn(stamp(e))});
$('say').onclick=e=>{if(e.target.closest('#next'))talkOn(stamp(e))};
/* iOS는 손을 뗄 때 소리를 열어 준다 */
addEventListener('pointerup',()=>{if(mode==='home'||mode==='play'&&!paused&&!snd.running())snd.unlock()});
addEventListener('keydown',e=>{if(e.repeat)return;if((run?.halt||run?.talk||sayNow===HI)&&(e.key===' '||e.key==='Enter')&&e.target===document.body)return talkOn(stamp(e));if(mode!=='play')return;const k=e.key==='f'||e.key==='ArrowLeft'?0:e.key==='j'||e.key==='ArrowRight'?1:-1;if(k<0)return;tap(k,stamp(e))});
addEventListener('resize',()=>{if(mode!=='load')place();if(mode==='home')paintHome()});
for(const n of['contextmenu','gesturestart','dblclick','selectstart'])document.addEventListener(n,e=>{if(e.target.id!=='moveText')e.preventDefault()});
document.addEventListener('touchmove',e=>{if(!e.target.closest?.('#adult,#map,#over,.lvs'))e.preventDefault()},{passive:false});

/* ── 그리기 ── */
/* 호랑이가 치는 음: 악보에 보이는 모든 음(아이가 치든 안 치든 제때), 연주의 끝, 통과한 합주. 소리는 새로 내지 않는다 */
const plays=n=>shown(n)||n.b.out!=null||n.b.role==='ens'&&n.b.win;
let B=0,lastT=null;
function render(t){const r=run,dt=lastT==null?0:Math.min(.1,Math.max(0,t-lastT)),on=r&&!r.halt;lastT=t;const s=on?(paused?paused.s:t-r.t0):0,ft=smooth(t),fs=on&&!paused&&!r.hold&&!r.talk?ft-r.t0:s; /* fs 악보가 흐르는 때 */
 /* 몸이 타는 박: 늘 춤추고, 노래가 있으면 그 박을 부드럽게 쫓아간다. 거꾸로 가지는 않는다 */
 if(paused);else if(on&&!r.hold&&!r.talk&&s>-2){B+=dt/r.spb;let d=(s/r.spb-B)%2;if(d>1)d-=2;if(d<-1)d+=2;B+=Math.max(-dt/r.spb/2,d*Math.min(1,dt*6))}else B+=dt*(r?.bpm||C.BPM)/60;
 for(const k of[0,1]){const a=view.arms[k];let n=null;if(on&&!paused)for(const x of r.notes)if(x.k===k&&!x.arm&&plays(x)&&x.bar>=(r.resume??0)&&(!n||x.s<n.s))n=x;if(n&&a.next===1e9)a.soft=t+.3;a.next=n?r.t0+n.s:1e9;a.big=n?n.beat===0:true}
 const n=on&&!paused?Math.floor(s/r.spb):0,c=on&&!paused&&mode==='play'&&n>=(r.cnt!=null?r.cnt*4-8:0)&&counts(Math.floor(n/4),r.cnt),beat4=((s/r?.spb)%4+4)%4;
 /* 악보 한가운데의 말과 숫자는 아이가 칠 때가 되기 전에 사라진다: 말은 한 박 앞서, 시작은 반 박 가까이 앞서. 그다음에야 기호가 들어온다(fill의 빈 마디) */
 const cb=r?.bars[Math.floor(n/4)],nb=r?.bars[Math.floor(n/4)+1];
 if(on&&!paused&&mode==='play'&&sayNow&&nb&&nb.say!==sayNow&&beat4>=(wordy(nb)?3.75:3))say('');
 if(on&&!paused){const x=cb?.role==='in'?nb:cb;view.lift([0,1].map(k=>!!(r.plan||r.lv)&&!r.talk&&x?.role==='listen'&&!x.off[k]))} /* 보여 주기 앞의 빈 마디부터 올라간다. 쓰는 북은 함께. 말이 기다리는 동안은 건너뛰기 단추에 닿지 않게 내려와 있다 */
 num(c&&beat4<3.45?(cb?.cue&&!(cb.i<r.cnt)?[cb.cue,cb.cue,...cb.soft?[cb.cue,cb.cue]:['1','시작']]:['3','2','1','시작'])[((n%4)+4)%4]:'');
 for(let i=vis.length;i--;)if(vis[i][1]<=t){view.hitInst(vis[i][0],t);vis.splice(i,1)}
 view.draw(t,B,mode==='result'?+!!(r?.res??resWas)?.pass:on&&mode==='play'?r.cur?.out!=null?1:[0,.4,.7,1][levelOf(r.chain)]:0,paused?0:r?.bpm||C.BPM,r&&mode==='play'?{look:P.look,spb:r.spb,clear:!!(sayNow||numNow),t:paused?paused.t:t,beat:on?fs/r.spb:(r.last+1)*4-lead(r)/r.spb,notes:r.notes.filter(n=>n.bar>=(r.resume??0)&&shown(n)),bars:Object.values(r.bars).filter(b=>b.i>=(r.resume??0)&&written(b))}:null);if(r?.res)resWas=r.res;
 if(cutAt!=null){const e=(paused?paused.t:t)-cutAt;view.cut(mode==='play'?Math.min(e,view.CUT.full):e);if(e>view.CUT.end&&mode!=='play')cutAt=null}}
let resWas=null;
const smooth=C.flow();
const step=t=>{if(cal)calTick(t);tick(t);if(mode==='result'&&resWas?.end)cheer(t);render(t)};

/* 자체 검사용: 시계를 손으로 돌린다 (?test). 허브의 tt.js처럼 이 컴퓨터에서만 */
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&new URLSearchParams(location.search).has('test'))window.game={snd,step,tick,tap,pause,resume,start,goHome,enter,get P(){return P},set P(v){P=v},fresh,get run(){return run},get mode(){return mode},get res(){return resWas},get sel(){return sel},set sel(v){sel=v},setTab,get L(){return L},btns,childs,view,place};
if(snd.test.t==null)for(const f of snd.DRUMS)snd.ahead(f);
await view.loadTiger();$('wait').remove();enter('home');
/* 노래 파일은 고른 곡만 그때 받는다(start의 snd.load) */
setInterval(()=>{if(snd.test.t==null&&mode!=='load'){const t=snd.now();if(cal)calTick(t);tick(t)}},25);
const loop=()=>{if(snd.test.t==null)step(snd.now());requestAnimationFrame(loop)};loop();
