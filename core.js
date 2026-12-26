/* 계단 자료, 판정, 통과 셈. 화면과 소리를 모른다. 때는 모두 노래 시작부터의 초 */
/* ── 리듬과 말. 이름이나 글을 바꾸려면 여기서만 ──
   마디 하나 = [왼손의 박 자리들, 오른손의 박 자리들], label은 코드와 검사에서만 쓰는 이름(화면에는 나가지 않는다). .5는 반 박, .75는 딸기의 "기" */
const bar=(label,l,r=[])=>Object.assign([l,r],{label}),PEAR=[0,2],FOUR=[0,1,2,3];
export const pearL=bar('배',PEAR),pearR=bar('배',[],PEAR),
 appleL=bar('사과',FOUR),appleR=bar('사과',[],FOUR),appleB=bar('덩덩덩덩',FOUR,FOUR),
 cherry=bar('앵두',FOUR,[.5,1.5,2.5,3.5]),berry=bar('딸기',FOUR,[.75,1.75,2.75,3.75]),
 restLast=bar('덩덩덩틈',[0,1,2],[0,1,2]),restFirst=bar('틈덩덩덩',[1,2,3],[1,2,3]),teum=bar('틈탁틈탁',[1,3],[1,3]),
 dungCherry=bar('덩앵두덩틈',[0,1,2],[0,1.5,2]),
 /* 묶음 4 두 손이 다른 일, 묶음 5 섞인 앵두와 엇박 */
 kungDeok=bar('쿵덕쿵덕',PEAR,[1,3]),deongKung=bar('덩쿵덩쿵',FOUR,PEAR),kungDeong=bar('쿵덩쿵덩',FOUR,[1,3]),deongDeok=bar('덩덕덩덕',PEAR,FOUR),
 endCherry=bar('쿵쿵쿵앵두',FOUR,[3.5]),cherryKung=bar('앵두쿵앵두쿵',FOUR,[.5,2.5]),offDeok=bar('읏덕읏덕',[],[.5,1.5,2.5,3.5]),berryKung=bar('딸기쿵딸기쿵',FOUR,[.75,2.75]);
export const nameOf=pat=>pat.label||'';
/* 빠르기. 계단과 연주곡이 모두 여기서 나온다 */
export const BPM=70;
/* 계단은 세 가지. one 익히기: 네 마디가 모두 같은 리듬 / two 바꿔 치기: 따로 익힌 둘을 두 마디씩 / mix 이어 치기: 다시 할 때 차례가 바뀐다
   pat: 네 마디가 한 바퀴. show: 자동으로 보여 줄 두 마디(바꿔 치기는 바뀌는 자리). prac, game: 연습과 게임의 마디 수. voice: 도움 소리. back: 막히면 갈 계단. say: 첫머리의 말 */
const one=(id,a,back,say,prac=2,game=8)=>({id,say,back,pat:[a,a,a,a],show:[0,1],prac,game}),
 two=(id,a,b,back,say)=>({id,say,back,pat:[a,a,b,b],show:[1,2],prac:4,game:8}),
 mix=(id,pat,back,say)=>({id,say,back,pat,show:[2,3],prac:4,game:8,mix:true}),
 left=bar('왼손 사과',FOUR),right=bar('오른손 사과',[],FOUR);
export const STAGES=[
 /* 배는 한 마디에 두 번뿐이라 연습을 늘리고 게임을 줄였다. 길이는 다른 익히기와 같다 */
 /* 묶음 1은 오른손부터. 왼손은 1-4에서 만난다 */
 one('1-1',pearR,null,'천천히! 선에 오면 덕.',4,6),
 one('1-2',appleR,'1-1','이번엔 네 번! 덕덕덕덕.'),
 two('1-3',pearR,appleR,'1-2','두 번, 네 번! 바꿔 보자.'),
 one('1-4',appleL,'1-2','왼쪽은 쿵! 쿵쿵쿵쿵.'),
 two('1-5',right,left,'1-4','덕덕덕덕, 쿵쿵쿵쿵!'),
 one('2-1',cherry,'1-5','쿵은 왼쪽, 덕은 오른쪽! 쿵덕.'),
 two('2-2',appleL,cherry,'2-1','쿵 쿵, 쿵덕 쿵덕!'),
 one('2-3',berry,'2-1','쿵은 길게, 덕은 짧게!'),
 two('2-4',appleL,berry,'2-3','쿵 쿵, 쿵-덕 쿵-덕!'),
 mix('2-5',[pearL,appleL,cherry,berry],'2-3','네 가지를 이어서!'),
 one('3-1',appleB,'1-4','둘이 같이 치면 덩!'),
 one('3-2',restLast,'3-1','덩덩덩틈! 틈은 쉬는 거야.'),
 two('3-3',appleB,restLast,'3-2','덩덩덩덩, 덩덩덩틈! 바꿔 보자.'),
 one('3-4',restFirst,'3-2','틈이 먼저! 틈덩덩덩.'),
 one('3-5',teum,'3-2','틈탁틈탁! 틈이 두 번이야.'),
 two('3-6',restLast,teum,'3-5','덩덩덩틈, 틈탁틈탁! 바꿔 보자.'),
 one('3-7',dungCherry,'3-2','덩 쿵덕 덩 틈!'),
 {...mix('3-8',[teum,restLast,dungCherry,berry],'3-7','이번엔 너 혼자 쳐 봐.'),voice:false,prac:0},
 one('4-1',kungDeok,'3-1','한 번씩 번갈아! 쿵덕쿵덕.'),
 one('4-2',deongKung,'4-1','왼손은 계속 쿵! 덩쿵덩쿵.'),
 two('4-3',kungDeok,deongKung,'4-2','쿵덕쿵덕, 덩쿵덩쿵! 바꿔 보자.'),
 one('4-4',kungDeong,'4-2','이번엔 쿵이 먼저! 쿵덩쿵덩.'),
 two('4-5',deongKung,kungDeong,'4-4','덩쿵덩쿵, 쿵덩쿵덩! 바꿔 보자.'),
 one('4-6',deongDeok,'4-2','오른손은 계속 덕! 덩덕덩덕.'),
 two('4-7',deongKung,deongDeok,'4-6','덩쿵덩쿵, 덩덕덩덕! 바꿔 보자.'),
 mix('4-8',[kungDeok,deongKung,kungDeong,deongDeok],'4-6','쿵덕, 덩쿵, 쿵덩, 덩덕!'),
 one('5-1',endCherry,'2-1','쿵쿵쿵, 끝에만 쿵덕!'),
 two('5-2',appleL,endCherry,'5-1','쿵쿵쿵쿵, 쿵쿵쿵쿵덕! 바꿔 보자.'),
 one('5-3',cherryKung,'5-1','쿵덕 쿵, 쿵덕 쿵!'),
 two('5-4',endCherry,cherryKung,'5-3','쿵쿵쿵쿵덕, 쿵덕쿵쿵덕쿵!'),
 one('5-5',offDeok,'2-1','반 칸 쉬고 덕! 읏덕읏덕.'),
 two('5-6',cherry,offDeok,'5-5','쿵덕 쿵덕, 읏덕읏덕! 바꿔 보자.'),
 one('5-7',berryKung,'2-3','쿵-덕 쿵, 쿵-덕 쿵!'),
 {...mix('5-8',[endCherry,cherryKung,offDeok,berryKung],'5-7','이번에도 너 혼자 쳐 봐.'),voice:false,prac:0},
].map(s=>({bpm:BPM,voice:true,...s}));
/* 보상 연주: 묶음을 마치면 열린다. 도막마다 네 마디 또는 주고받기(jam). 그 묶음까지 배운 리듬만 */
export const SONGS={
 song1:{need:'1',sec:[[pearR],[appleR],'jam',[appleR,appleR,appleL,appleL]]},
 song2:{need:'2',sec:[[pearL,pearL,appleL,appleL],[appleR],[appleL,appleL,cherry,cherry],'jam',[berry,berry,appleL,appleL],[pearL,appleL,cherry,berry]]},
 song3:{need:'3',sec:[[appleB],[restLast],[teum,teum,appleB,appleB],'jam',[dungCherry,dungCherry,restLast,restLast],[berry,berry,teum,teum]]},
 song4:{need:'4',sec:[[kungDeok],[deongKung,deongKung,kungDeong,kungDeong],[kungDeok,kungDeok,deongKung,deongKung],'jam',[deongDeok,deongDeok,appleB,appleB],[kungDeok,deongKung,kungDeong,deongDeok]]},
 song5:{need:'5',sec:[[endCherry],[cherry,cherry,offDeok,offDeok],[cherryKung,cherryKung,berryKung,berryKung],'jam',[teum,teum,endCherry,endCherry],[endCherry,cherryKung,offDeok,berryKung]]}};
/* 기호 만나기: 새 기호가 처음 나오는 계단에서 자동보다 먼저, 기기마다 한 번. pat 치는 것, gap 쉬는 것(악보의 빈칸). 손마다 박 자리 */
export const SIGNS={
 '1-1':[{say:'파란 막대가 선에 오면 덕!',pat:[[],[0]],gap:[[],[]]},{say:'빈칸은 쉬는 거야.',pat:[[],[]],gap:[[],[0]]},{say:'한 번 치고 한 칸 기다려!',pat:[[],[0,2]],gap:[[],[1,3]]}],
 '1-4':[{say:'동그라미는 왼손, 쿵!',pat:[[0],[]],gap:[[],[]]}],
 '2-1':[{say:'빨강 치고 바로 파랑! 쿵덕.',pat:[[0],[.5]],gap:[[],[]]}],
 '2-3':[{say:'쿵은 길게, 덕은 바로!',pat:[[0],[.75]],gap:[[],[]]}],
 '3-1':[{say:'둘이 같이 선에 오면 덩!',pat:[[0],[0]],gap:[[],[]]}],
 '3-2':[{say:'빈칸은 틈!',pat:[[],[]],gap:[[0],[0]]}],
 '5-5':[{say:'반 칸 쉬고 덕!',pat:[[],[.5]],gap:[[],[0]]}]};
/* ── 일곱 리듬(연습)과 연주하기 ── 앞의 서른네 단계와 다섯 곡은 "더 신나게"로 그대로 있다.
   l, r 한 박 안의 자리(왼손 쿵, 오른손 덕). fine: 촘촘한 음의 폭을 좁힌다(notesOf). slow: 박이 절반 빠르기인 마디. 제 빠르기의 앞 두 박이 한 마디에 펴진다 */
const each=(label,l,r)=>Object.assign(bar(label,...[l,r].map(a=>FOUR.flatMap(i=>a.map(x=>i+x)))),{fine:true}),
 slowOf=f=>Object.assign(bar('느린 '+f.label,...f.map(h=>h.filter(x=>x<2).map(x=>x*2))),{slow:f}),T=1/3,
 pearA=bar('배',[0],[2]),appleA=bar('사과',PEAR,[1,3]);
/* name은 부모와 우리끼리의 이름이다. 화면과 소리에는 내보내지 않고 번호(noOf)로 부른다. say 호랑이가 보여 주기 전의 말, air 깔리는 가락(tunes.js. 셋으로 나누는 리듬에는 반 박의 음이 없는 1과 3만), steps [기본] 또는 빠른 넷은 [천천히, 기본]. turn 단순한 변화: 없으면 쿵, 그 리듬, 쿵, 그 리듬 */
const R=(id,name,say,air,f,turn=Object.assign(bar('쿵 '+f.label,...[0,1].map(k=>[...k?[]:PEAR,...f[k].filter(x=>Math.floor(x)%2)].sort((a,b)=>a-b))),{fine:f.fine}))=>({id,name,say,air,steps:[f],turn}),slowFast=(id,name,say,air,l,r)=>{const x=R(id,name,say,air,each(name,l,r));x.steps.unshift(slowOf(x.steps[0]));return x};
export const RHYTHMS=[
 R('p1','배','이번에는 쿵, 덕!',1,pearA,bar('배 바꿔',PEAR,[3])),
 R('p2','사과','쿵 덕 쿵 덕!',2,appleA,bar('사과 바꿔',[0,1,2],[3])),
 R('p3','앵두','쿵덕 쿵덕!',5,each('앵두',[0],[.5])),
 slowFast('p4','딸기','쿵은 길게, 덕은 짧게!',3,[0],[2*T]),
 slowFast('p5','바나나','쿵덕덕!',1,[0],[T,2*T]),
 slowFast('p6','파인애플','쿵덕쿵덕!',4,[0,.5],[.25,.75]),
 slowFast('p7','토마토','쉬고 덕쿵덕!',5,[.5],[.25,.75])];
/* 셋으로 나누는 마디인가(딸기, 바나나). 그 마디에서는 가락과 반주의 반 박도 2/3 자리에서 울린다 */
export const swings=p=>(p.slow||p).flat().some(x=>Math.abs(x%1-2*T)<1e-6);
/* 처음 만날 때 한 번, 한 줄. old는 "더 신나게"에서 이미 배운 표시 */
export const TIPS={rest:{say:'빈칸은 쉬는 거야.',old:['1-1']},dung:{say:'겹쳐 있으면 덩!',old:['3-1']}};
export const rhythm=id=>RHYTHMS.find(r=>r.id===id);
/* ── 연습의 차례 ── 처음 만나는 사람에게 소개하듯: 호랑이가 말하고(say), 크게 보여 주고(near 0 왼쪽, 1 오른쪽, 2 가운데), 같이 친다.
   걸음 하나는 {head 먼저 나오는 마디, pats 아이가 칠 마디, x 칠 마디에 붙는 것(한 손만이면 off), all 같이 연주}. 반 넘게 맞히거나 두 번 치면 다음 걸음.
   meet이면 쿵, 덕, 덩을 그림(pic)과 함께 소개한다. 첫 연습은 언제나, 다른 연습은 아직 기호를 모를 때 */
export const HELLO='안녕! 같이 장구 치자.',MEET=['쿵이야. 쿵은 왼손으로 쳐.','덕이야. 덕은 오른손으로 쳐.','겹치면 덩! 두 손으로 같이 쳐.'],MORE='이어서 쳐 보자!',CHEER=['긴장 풀고 해도 돼.','충분히 좋았어!','박자가 딱 맞을 때 기분이 좋았어!'],JOY='같이 치니까 정말 신난다!';
/* 반을 못 맞혔을 때의 말을 차례로. 셋째는 정말 딱 맞은 음이 있었을 때만. [말, 다음 차례] */
export const cheer=(i,just)=>{if(i===2&&!just)i=0;return[CHEER[i],(i+1)%3]};
/* 한 손만: 첫째와 셋째 박의 것만 남겨 다음 음을 볼 틈을 준다. 그 박에 없으면(사과의 덕) 있는 대로 */
export const oneHand=(f,k)=>{const a=f[k].filter(x=>Math.floor(x)%2===0),h=a.length?a:f[k];return Object.assign(bar((k?'덕만 ':'쿵만 ')+f.label,k?[]:h,k?h:[]),{fine:f.fine})};
export function lesson(p,meet,tips=[]){
 const f=p.steps.at(-1),slow=p.steps[1]&&p.steps[0],v=p.turn,TWO=[bar('쿵만',PEAR,[]),bar('덕만',[],PEAR),bar('덩덩',PEAR,PEAR)],ONLY=[{off:[false,true]},{off:[true,false]},{}],pair=q=>[q,q],
  tell=(say,o)=>({role:'ready',intro:true,say,...o}),show=(pat,near)=>({role:'listen',pat,auto:[true,true],voice:true,near,slow:!!pat.slow}),
  intro=k=>({head:[tell(MEET[k],{pic:k,...ONLY[k]}),tell(MEET[k],{pic:k,...ONLY[k]}),{...show(TWO[k],k),...ONLY[k]},tell(MORE,ONLY[k])],pats:pair(TWO[k]),x:ONLY[k]}),
  hand=k=>({head:[tell(k?'덕만 쳐 보자!':'쿵만 쳐 보자!',ONLY[k])],pats:pair(oneHand(f,k)),x:ONLY[k]}),
  see=[...tips,tell(p.say),show(slow||f,2)],
  both=[...slow?[{head:[tell('천천히 쳐 보자!',{slow:true})],pats:pair(slow)}]:[],{head:[tell(slow?'이제 조금 빠르게!':meet?MORE:'이제 두 손으로!')],pats:pair(f)},{head:[tell('조금 바꿔 볼까?')],pats:pair(v)}],
  first=p.id==='p1',[l,r]=first?TWO:[0,1].map(k=>oneHand(f,k)),end=bar('끝',PEAR,[2]),
  /* 같이 연주: 여덟 마디. 한 손, 기본, 변화를 차례로, 덩으로 끝 */
  all={head:[tell('같이 연주하자!')],pats:first?[l,l,r,r,f,f,v,end]:[l,r,f,f,v,v,f,end],all:true};
 if(meet){both[0].head.unshift(...see);return[{...intro(0),head:[tell(HELLO,{hello:true}),...intro(0).head]},intro(1),...both,intro(2),all]}
 return[{...hand(0),head:[...see,...hand(0).head]},hand(1),...both,all]}
/* ── 연주하기: 노래 둘, 노래마다 도 개 걸 윷 모 ──
   단계는 도막 넷과 끝을 갖고, 노래(TRACKS)가 곡의 흐름에 맞춰 늘어놓는다. 도막은 네 마디이고 [잔잔하게, 자라며, 후렴, 가장 신나게]의 차례로 음이 많아진다. 끝은 한 마디: 쿵, 그리고 곡의 마지막 한 방에 덩.
   딸기, 바나나, 파인애플, 토마토 바로 뒤에는 첫 박이 오른손인 마디를 두지 않는다(오른손이 너무 잇달아 온다) */
const[pear,apple,cher,straw,bana,pine,toma]=RHYTHMS.map(r=>r.steps.at(-1)),pearB=bar('덩배',PEAR,PEAR),end=[bar('끝',PEAR,[2])];
/* add 이 단계에서 들어오는 연습(상자), sec 도막 넷, bpm 없으면 BPM */
export const STEPS=[
 {name:'도',add:['p1','p2'],free:true,sec:[[pear,apple,pear,pear],[pear,apple,pearB,apple],[apple,appleR,apple,appleL],[appleR,appleL,pearB,appleB],end]},
 {name:'개',add:['p3'],sec:[[apple,cher,apple,pear],[appleR,appleL,cher,cher],[cher,apple,cher,cher],[cher,appleB,cher,cher],end]},
 {name:'걸',add:['p4','p5'],sec:[[apple,apple,straw,apple],[appleR,appleL,straw,cher],[bana,bana,cher,appleB],[bana,straw,bana,bana],end]},
 {name:'윷',add:['p6','p7'],sec:[[apple,pear,toma,apple],[appleR,appleL,toma,cher],[pine,pine,cher,appleB],[pine,toma,cher,pine],end]},
 {name:'모',add:[],bpm:75,sec:[[apple,pear,straw,apple],[appleR,appleL,toma,cher],[bana,pine,cher,appleB],[pine,toma,bana,pine],end]}];
/* 노래. air는 반주 파일이 없을 때의 가락(tunes.js).
   parts 노래의 부분들을 차례로. form은 그 부분이 쓰는 도막(STEPS의 sec 가운데 몇째, 4는 끝)의 차례. 노래의 길이는 여기서 정해진다. 두 곡 모두 네 마디마다 부분이 바뀐다:
   꼬마 호랑이는 뒤의 여덟 마디가 후렴, 눈산은 앞 네 마디가 잔잔하고 다섯째 마디부터 북이 들어왔다가 아홉째에서 한 번 가라앉고 끝에서 가장 크다.
   music 반주 파일: {src, at 파일의 첫 소리에서 첫 노래 마디까지의 초, bpm 앱의 박으로 센 빠르기(한 박에 음악 두 박이 들어가는 140이면 70)}. 두 곡은 첫 소리가 바로 마디의 첫 박이다 */
export const TRACKS=[
 {name:'출동! 꼬마 호랑이',air:1,music:{src:'tiger-go.mp3',at:0,bpm:70},parts:[{form:[0]},{form:[1]},{form:[2]},{form:[3,4]}]},
 {name:'눈산 대모험',air:3,music:{src:'snow-adventure.mp3',at:0,bpm:70},parts:[{form:[0]},{form:[2]},{form:[1]},{form:[3,4]}]}];
/* 노래 하나의 한 단계: 칠 마디와, 부분마다 [첫 마디, 끝 다음 마디] */
export const playOf=(t,p)=>{const bars=[],parts=t.parts.map(({form})=>{const a=bars.length;for(const j of form)bars.push(...p.sec[j]);return[a,bars.length]});return{...t,name:t.name+' '+p.name,bpm:p.bpm||BPM,bars,parts}};
/* g1-1(첫 노래의 도) ~ g2-5(둘째 노래의 모) */
export const PLAYS=Object.fromEntries(TRACKS.flatMap((t,n)=>STEPS.map((p,i)=>[`g${n+1}-${i+1}`,{song:n,step:i,...playOf(t,p)}])));
/* 연습의 번호 1-1 ~ 4-2. 앞의 숫자는 그 리듬이 들어오는 단계(도 1, 개 2, 걸 3, 윷 4) */
export const noOf=id=>{const i=STEPS.findIndex(s=>s.add.includes(id));return`${i+1}-${STEPS[i].add.indexOf(id)+1}`};
/* 도는 처음부터, 개 걸 윷은 상자로, 모는 어느 노래든 윷을 끝내면 */
export const stepOpen=(i,{box,pass})=>i<4?!!STEPS[i].free||STEPS[i].add.every(p=>box[p]):TRACKS.some((_,n)=>pass[`g${n+1}-4`]);
export const opened=(id,P)=>!PLAYS[id]||stepOpen(PLAYS[id].step,P);
/* 두 마디를 치면 다음으로 가는 비율, 못 넘겨도 다음으로 가는 묶음 수. 별 둘도 같은 비율 */
export const HALF=.5,TRIES=2,half=g=>g.hit>=g.tot*HALF,
 /* 연주의 별 둘: 반 넘게 맞히고, 헛친 것이 맞힌 것의 절반을 넘지 않는다 */
 played=g=>half(g)&&g.over<=g.hit/2;
/* 악보를 음표로 골랐을 때 달라지는 말. 모양을 부르는 말은 모두 여기에 짝이 있어야 한다 */
export const NOTE={'겹쳐 있으면 덩!':'같이 있으면 덩!','파란 막대가 선에 오면 덕!':'파란 음표가 선에 오면 덕!','동그라미는 왼손, 쿵!':'빨간 건 왼손, 쿵!','빈칸은 쉬는 거야.':'쉼표는 쉬는 거야.','빈칸은 틈!':'쉼표는 틈!'};
/* 통과한 이어 치기 계단을 다시 할 때: 같은 네 마디의 차례만 바꾼다. 딸기의 "기" 바로 뒤에 오른손이 또 나오면(16분 하나) 칠 수 없어 뺀다 */
export function orders(pat){const out=[],seen=new Set([pat.map(nameOf).join()]),rec=(a,b)=>{if(!b.length){const k=a.map(nameOf).join();if(!seen.has(k)){seen.add(k);if(a.every((p,i)=>p!==berry||!a[(i+1)%a.length][1].includes(0)))out.push(a)}}b.forEach((x,i)=>rec([...a,x],b.filter((_,j)=>j!==i)))};rec([],pat);return out}
export const stage=id=>STAGES.find(s=>s.id===id);
/* 맞음 폭(초). 배와 사과만 나오는 묶음 1은 넓다. 딸기의 "기"만 좁다: 스윙(2:1)은 맞고 앵두처럼 고르게 치면 안 맞게. 거의 폭은 nearOf */
export const winOf=id=>id[0]==='1'||['song1','p1','p2'].includes(id)||/^n.-1$/.test(id)?.28:id[0]>='3'&&id[0]<='9'?.17:.18;
/* 이어 맞히기: 4, 8, 16번에서 한 단계씩 신난다. 놓치면 한 단계만 내려간다 */
export const LEVELS=[4,8,16],levelOf=n=>LEVELS.filter(x=>n>=x).length,chain=(n,ok)=>ok?n+1:LEVELS[levelOf(n)-2]??0;
export const nearOf=(win,spb)=>Math.min(win*1.5,spb/2);
const GI=.12;
/* 맞음 폭 안에서 어떻게 보이고 들리나: 딱 0, 빠름 -1, 늦음 1. 맞고 틀림과는 상관없다 */
export const JUST=.07,feel=d=>Math.abs(d)<=JUST+1e-9?0:Math.sign(d);
export const usesHand=(st,k)=>st.pat.some(p=>p[k].length>0);

/* 일곱 리듬에서 옆 음(어느 손이든)이 .35박(0.3초) 안에 있으면 이 폭. 바나나의 오른손 간격 .286초의 절반보다 좁아 옆 음을 잡지 않고, 딸기를 앵두처럼 고르게(.143초 어긋남) 치면 안 맞는다 */
export const TIGHT=.13;
const close=(pat,b)=>pat.flat().some(x=>{const d=Math.abs(x-b);return d>1e-6&&Math.min(d,4-d)<.35});
/* 마디 하나의 음. win은 폭이 다른 음에만 */
export const notesOf=(pat,bar,spb)=>[0,1].flatMap(k=>pat[k].map(b=>({k,bar,beat:b,s:(bar*4+b)*spb,st:null,d:0,...pat.fine?close(pat,b)&&{win:TIGHT}:b%1===.75&&{win:GI}})));

/* 친 것 하나를 가장 가까운 음 하나에 붙인다.
   hit 맞음 / early·late 거의 / extra 음의 반 박 안에 더 침 / rest 그 밖에 침(쉬는 박). 뒤의 둘은 bar로 어느 마디인지 알린다. 3.5박에 헛친 것도 그 마디의 것이다 */
export function judge(notes,k,s,win,near,spb){
 let n=null,c=null;
 for(const x of notes)if(x.k===k){const d=Math.abs(s-x.s);if(!c||d<Math.abs(s-c.s))c=x;if(!x.st&&(!n||d<Math.abs(s-n.s)))n=x}
 if(n){const d=s-n.s,a=Math.abs(d);
  if(a<=(n.win??win)){n.st='hit';n.d=d;return{kind:'hit',note:n,d}}
  if(n===c&&a<=near){n.st=d<0?'early':'late';n.d=d;return{kind:n.st,note:n,d}}}
 return c&&Math.abs(s-c.s)<spb/2-1e-6?{kind:'extra',bar:c.bar}:{kind:'rest',bar:Math.floor((s/spb+.25)/4)};
}
/* 때가 지난 음은 놓친 것 */
export const sweep=(notes,s,near,out=[])=>{for(const n of notes)if(!n.st&&s>n.s+near){n.st='miss';out.push(n)}return out};

/* 마디 하나의 셈. at 칠 박들, hole 놓친 박들. free: 이 계단이 쓰지 않는 손 */
export const newTally=()=>({miss:[0,0],extra:[0,0],rest:[0,0],n:[0,0],at:['',''],hole:[[],[]]});
export function closeBar(t,notes,bar){for(const n of notes)if(n.bar===bar){t.n[n.k]++;t.at[n.k]+=n.beat;if(n.st!=='hit'){t.miss[n.k]++;t.hole[n.k].push(n.beat)}}return t}
/* 이어진 마디들(넷까지)을 함께 볼 때 맞힌 것인가. 손마다
   - 한 마디에 놓침, 더 침, 쉬는 박에 침이 저마다 1번까지. 한 번뿐인 마디의 놓침은 넷에 1번까지
   - 쉬는 박에 친 것은 이웃한 두 마디에 1번까지, 같은 모양의 두 마디에도 1번까지
   - 두 번 치는 마디의 놓침은 같은 모양의 두 마디에 1번까지
   - 같은 모양의 같은 박은 섞인 마디들에서 두 번, 한 모양뿐이면 세 번 놓치면 안 됨. 이것이 없으면 사과를 덩덩덩틈처럼 늘 셋만 쳐도 통과한다
   shortcut: 한 손이 한 마디에 1~4번 치는 계단만 셈. 한 손 8번짜리를 넣을 때 기획 1-2의 표를 더한다 */
export function barsOk(w,free=[false,false]){
 for(const k of[0,1]){if(free[k])continue;let one=0;const same=w.filter(x=>x.at[k]===w[0].at[k]).length===w.length?3:2;
  for(const[i,t]of w.entries()){const p=w[i-1],j=w.slice(0,i).findLastIndex(x=>x.at[k]===t.at[k]),q=w[j];
   if(t.miss[k]>1||t.extra[k]>1||t.rest[k]>1||t.n[k]===1&&(one+=t.miss[k])>1)return false;
   if(p&&t.rest[k]+p.rest[k]>1)return false;
   if(q&&(t.rest[k]+q.rest[k]>1||t.n[k]===2&&t.miss[k]+q.miss[k]>1))return false;
   if(t.hole[k].some(b=>w.filter(x=>x.at[k]===t.at[k]&&x.hole[k].includes(b)).length>=same))return false}}
 return true}
/* 이 마디만 볼 때 맞혔는가. 한 번뿐인 것을 놓친 마디는 이어 맞히기를 끊지는 않아도 맞힌 마디는 아니다 */
export const barOk=(t,free=[false,false])=>barsOk([t],free)&&[0,1].every(k=>free[k]||t.n[k]!==1||!t.miss[k]);
/* 이어 맞힌 마디. 안 되면 앞에서부터 덜어 내고 다시 본다 */
export class Run{constructor(free){this.free=free;this.w=[];this.pass=false}
 add(t){this.w=[...this.w,t].slice(-PASS);while(this.w.length&&!barsOk(this.w,this.free))this.w.shift();
  const ok=barOk(t,this.free);if(ok&&this.w.length===PASS)this.pass=true;return ok}
 cut(){this.w=[]}}
export const PASS=4;
export const median=a=>{const b=[...a].sort((x,y)=>x-y),m=b.length>>1;return b.length?b.length%2?b[m]:(b[m-1]+b[m])/2:0};
export const spread=a=>{if(!a.length)return[0,0];const m=a.reduce((x,y)=>x+y,0)/a.length;return[m,Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length)]};
/* 한 판의 별. 끝까지 하면 하나, 통과하면 둘, 통과하고 거의 다 맞히면 셋. 폭 안이면 빠르든 늦든 맞힌 것이다. over: 음 없이 더 친 수 */
export const FULL=.9;
export const starsOf=({pass,hit,tot,over})=>!pass?1:hit>=tot*FULL&&over<=tot*(1-FULL)?3:2;
/* 막힌 연습 뒤의 도움말 하나 */
export function hint(notes,rests){const c=q=>notes.filter(n=>n.st===q).length,e=c('early'),l=c('late'),m=notes.length>4?3:2;
 return rests>1?'빈칸은 쉬는 거야.':e>=m&&e>=2*l?'조금 기다렸다 쳐 봐.':l>=m&&l>=2*e?'조금만 먼저 쳐 봐.':'괜찮아. 한 번 더!'}
