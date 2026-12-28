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
/* ── 연습 마흔 단계 ── 설계는 진도-설계안. 앞의 서른네 단계와 다섯 곡은 "더 신나게"로 그대로 있다.
   치는 것은 네 박을 ' / '로 나눠 적는다. 한 박 안의 글자 수만큼 고르게 나눈다: 쿵 왼손, 덕 오른손, 덩 두 손, · 쉼, ~ 앞의 음이 이어짐(쿵~덕은 셋으로 나눈 스윙) */
export const beats=s=>{const h=[[],[]];s.split(' / ').forEach((b,i)=>[...b].forEach((c,j)=>{if('쿵덩'.includes(c))h[0].push(i+j/b.length);if('덕덩'.includes(c))h[1].push(i+j/b.length)}));return Object.assign(bar(s,...h),{fine:true,rests:s.includes('·')})};
/* 셋으로 나누는 마디인가. 그 마디에서는 반주의 반 박도 2/3 자리에서 울린다 */
export const swings=p=>p.flat().some(x=>Math.abs(x%1-2/3)<1e-6);
/* 처음 만날 때 한 번, 한 줄. old는 "더 신나게"에서 이미 배운 표시 */
export const TIPS={dung:{say:'겹쳐 있으면 덩!',old:['3-1']}};
export const HELLO='안녕! 같이 장구 치자.',MIX='배운 걸 이어서 쳐 보자!',TURN='네 차례야, 준비해!',CUES=['준비됐지?','실력을 뽐내 봐!','준비!'],CHEER=['긴장 풀고 해도 돼.','충분히 좋았어!','박자가 딱 맞을 때 기분이 좋았어!'],JOY='같이 치니까 정말 신난다!';
/* 반을 못 맞혔을 때의 말을 차례로. 셋째는 정말 딱 맞은 음이 있었을 때만. [말, 다음 차례] */
export const cheer=(i,just)=>{if(i===2&&!just)i=0;return[CHEER[i],(i+1)%3]};
/* one 새 리듬: [소개 한 줄, 치는 것, 붙는 것(pic 그림 0 쿵 1 덕 2 덩)]. 둘이면 이어서 하나 더(묶음에서는 번호 뒤에 b).
   mix 묶음 연습: 앞에서 배운 번호만 적는다. 앞에 없는 번호면 여기서 바로 멈춘다 */
const PAT={},one40=(no,...parts)=>({id:'n'+no,parts:parts.map(([say,s,o],i)=>({say,text:s,pat:PAT[no+(i?'b':'')]=beats(s),...o}))}),
 mix40=(no,...sets)=>({id:'n'+no,sets:sets.map(s=>s.split(' + ').map(r=>{if(!PAT[r])throw Error(no+': 아직 안 배운 '+r);return PAT[r]}))});
export const PRACTICE=[
 one40('1-1',['덕이야. 덕은 오른손으로 쳐.','덕 / 덕 / 덕 / 덕',{pic:1}]),
 one40('1-2',['빈칸은 쉬는 거야.','덕 / · / 덕 / ·']),
 one40('1-3',['쿵이야. 쿵은 왼손으로 쳐.','쿵 / 쿵 / 쿵 / 쿵',{pic:0}],['쉬기도 해 봤지?','쿵 / · / 쿵 / ·']),
 mix40('1-4','1-1 + 1-3','1-2 + 1-3b','1-3 + 1-2'),
 one40('1-5',['이번에는 쿵, 덕!','쿵 / 덕 / 쿵 / 덕']),
 one40('1-6',['이번에는 덕부터!','덕 / 쿵 / 덕 / 쿵']),
 one40('1-7',['쿵, 덕, 덕, 쿵!','쿵 / 덕 / 덕 / 쿵']),
 mix40('1-8','1-5 + 1-3b','1-5 + 1-7','1-6 + 1-2'),
 one40('2-1',['쿵, 쿵, 덕, 덕!','쿵 / 쿵 / 덕 / 덕']),
 one40('2-2',['쿵 쉬고, 덕 쉬고!','쿵 / · / 덕 / ·']),
 one40('2-3',['끝에서 쉬어 보자!','쿵 / 덕 / 덕 / ·']),
 one40('2-4',['쿵 하고 쉬어 보자!','쿵 / · / 덕 / 덕']),
 mix40('2-5','1-5 + 2-2','2-1 + 2-3','1-5 + 2-4 + 2-3'),
 one40('2-6',['겹치면 덩! 두 손으로 같이 쳐.','덩 / · / 덩 / ·',{pic:2,tip:'dung'}]),
 one40('2-7',['덩, 덕, 덩, 덕!','덩 / 덕 / 덩 / 덕']),
 one40('2-8',['덩, 덕, 쿵, 덕!','덩 / 덕 / 쿵 / 덕']),
 mix40('2-9','2-6 + 1-5','2-7 + 1-7','2-8 + 2-1 + 2-3'),
 one40('3-1',['덕, 덕, 덕덕, 덕!','덕 / 덕 / 덕덕 / 덕'],['왼손도 해 보자!','쿵 / 쿵 / 쿵쿵 / 쿵']),
 one40('3-2',['쿵, 덕, 쿵덕, 쿵!','쿵 / 덕 / 쿵덕 / 쿵']),
 one40('3-3',['쿵, 쿵덕, 쿵, 쿵덕!','쿵 / 쿵덕 / 쿵 / 쿵덕']),
 mix40('3-4','1-5 + 3-2','3-1b + 3-1 + 2-3','1-5 + 3-3 + 2-2'),
 one40('3-5',['쿵덕 쿵덕, 계속 가 보자!','쿵덕 / 쿵덕 / 쿵덕 / 쿵덕']),
 one40('3-6',['쿵쿵, 덕, 쿵쿵, 덕!','쿵쿵 / 덕 / 쿵쿵 / 덕']),
 one40('3-7',['덩, 쿵덕, 덩, 덕!','덩 / 쿵덕 / 덩 / 덕']),
 mix40('3-8','1-5 + 3-3 + 3-5','3-6 + 2-1 + 3-2','3-7 + 2-8 + 2-3'),
 one40('4-1',['살짝 쉬고 덕!','쿵 / 덕 / ·덕 / 쿵']),
 one40('4-2',['쿵, 쉬고 덕!','쿵 / ·덕 / 쿵 / ·덕']),
 mix40('4-3','1-5 + 4-1 + 2-3','3-3 + 4-2 + 2-2','3-7 + 4-2 + 1-7'),
 one40('4-4',['빠르게 쿵덕쿵덕!','쿵 / 덕 / 쿵덕쿵덕 / 쿵']),
 one40('4-5',['쿵덕쿵덕, 쿵!','쿵덕쿵덕 / 쿵 / 쿵덕쿵덕 / 쿵']),
 one40('4-6',['쿵덕쿵덕, 계속 가 보자!','쿵덕쿵덕 / 쿵덕쿵덕 / 쿵덕쿵덕 / 쿵덕쿵덕']),
 one40('4-7',['쿵, 쉬고 덕쿵덕!','쿵 / ·덕쿵덕 / 쿵 / ·덕쿵덕']),
 mix40('4-8','1-5 + 3-5 + 4-4','3-3 + 4-5 + 4-2 + 2-3','3-7 + 4-7 + 3-6 + 2-2'),
 one40('5-1',['한 박에 쿵덕덕!','쿵 / 덕 / 쿵덕덕 / 쿵']),
 one40('5-2',['쿵덕덕, 쿵!','쿵덕덕 / 쿵 / 쿵덕덕 / 쿵']),
 one40('5-3',['쿵덕덕, 계속 가 보자!','쿵덕덕 / 쿵덕덕 / 쿵덕덕 / 쿵덕덕']),
 mix40('5-4','1-5 + 5-1 + 1-7','2-7 + 5-2 + 2-3','1-5 + 5-1 + 5-2 + 5-3'),
 one40('5-5',['쿵은 길게, 덕은 짧게!','쿵 / 쿵~덕 / 쿵 / 쿵~덕']),
 one40('5-6',['쿵-덕 쿵-덕, 계속 가 보자!','쿵~덕 / 쿵~덕 / 쿵~덕 / 쿵~덕']),
 mix40('5-7','1-5 + 5-5 + 5-6 + 2-3','2-7 + 5-5 + 5-2 + 2-2','2-8 + 5-1 + 5-5 + 5-6')];
export const practice=id=>PRACTICE.find(p=>p.id===id);
/* 화면에서는 작은 연습 1 ~ 40. 도형마다의 연습은 저장 이름의 앞 숫자(1 세모 ~ 5 하트) */
export const noOf=id=>PRACTICE.findIndex(p=>p.id===id)+1,groupOf=id=>id[1]-1,GROUPS=[0,1,2,3,4].map(g=>PRACTICE.filter(p=>groupOf(p.id)===g).map(p=>p.id)),
 /* 작은 연습의 다섯 무리: 이름과, 거기서 배우는 한 마디 */
 SMALL=[['쿵과 덕','쿵 / 덕 / 쿵 / 덕'],['쉬기와 덩','덩 / · / 덩 / ·'],['한 박에 두 번','쿵 / 덕 / 쿵덕 / 쿵'],['빠른 손','쿵 / 덕 / 쿵덕쿵덕 / 쿵'],['한 박에 세 번','쿵 / 덕 / 쿵덕덕 / 쿵']];
/* 깔리는 가락(tunes.js). 셋으로 나누는 하트에는 반 박의 음이 없는 것(1이나 3)만 */
export const airOf=id=>[1,2,5,4,3][groupOf(id)];
/* 작은 연습의 차례. 걸음 하나는 {head 말과 호랑이의 시범, again 다시 보여 줄 시범, pats 아이가 칠 마디, x 모든 마디에 붙는 것(안 쓰는 손 off, 가락 mel)}.
   새 리듬은 시범 한 마디에 아이 네 마디, 묶음은 시범 한 번에 아이 두 번. 누르는 말은 맨 앞에만 있고, 가운데의 말은 박을 타고 지나간다(soft) */
export const pass=(cue,x)=>({role:'count',cue,soft:true,...x});
export function lesson(p){
 const tell=(say,o)=>({role:'ready',intro:true,say,...o}),step=(says,show,pats,mel)=>{const x={off:[0,1].map(k=>!pats.some(q=>q[k].length)),mel},again=show.map(pat=>({role:'listen',pat,auto:[true,true],voice:true,...x}));return{head:[...says.map(s=>({...s,...x})),...again],again,pats,x}};
 return p.sets?p.sets.map((s,i)=>step(i?[]:[tell(MIX)],s,[...s,...s],true)):p.parts.map(({say,pat,...o},i)=>step(i?[pass(say)]:[...p.id==='n1-1'?[tell(HELLO,{hello:true})]:[],tell(say,o)],[pat],[pat,pat,pat,pat],false))}
/* 끝의 덩. 두 북이 다 보이고, 이 연습에서 쓰지 않는 손은 호랑이가 친다 */
export const lessonEnd=({off})=>({role:'prac',pat:beats(DUNG),end:true,ask:true,auto:off});
/* ── 연주하기: 노래 둘, 노래마다 도 개 걸 윷 모 ──
   단계는 도막 넷과 끝을 갖고, 노래(TRACKS)가 곡의 흐름에 맞춰 늘어놓는다. 도막은 네 마디이고 [잔잔하게, 자라며, 후렴, 가장 신나게]의 차례로 음이 많아진다. 끝은 한 마디: 쿵, 그리고 곡의 마지막 한 방에 덩.
   딸기, 바나나, 파인애플, 토마토 바로 뒤에는 첫 박이 오른손인 마디를 두지 않는다(오른손이 너무 잇달아 온다) */
const[pear,apple,cher,straw,bana,pine,pearB]=['2-2','1-5','3-5','5-6','5-3','4-6','2-6'].map(no=>PAT[no]),toma=beats('·덕쿵덕 / ·덕쿵덕 / ·덕쿵덕 / ·덕쿵덕'),end=[bar('끝',PEAR,[2])];
/* sec 도막 넷과 끝, bpm 없으면 BPM */
export const STEPS=[
 {name:'도',sec:[[pear,apple,pear,pear],[pear,apple,pearB,apple],[apple,appleR,apple,appleL],[appleR,appleL,pearB,appleB],end]},
 {name:'개',sec:[[apple,cher,apple,pear],[appleR,appleL,cher,cher],[cher,apple,cher,cher],[cher,appleB,cher,cher],end]},
 {name:'걸',sec:[[apple,apple,straw,apple],[appleR,appleL,straw,cher],[bana,bana,cher,appleB],[bana,straw,bana,bana],end]},
 {name:'윷',sec:[[apple,pear,toma,apple],[appleR,appleL,toma,cher],[pine,pine,cher,appleB],[pine,toma,cher,pine],end]},
 {name:'모',bpm:75,sec:[[apple,pear,straw,apple],[appleR,appleL,toma,cher],[bana,pine,cher,appleB],[pine,toma,bana,pine],end]}];
/* 노래. air는 반주 파일이 없을 때의 가락(tunes.js).
   parts 노래의 부분들을 차례로. form은 그 부분이 쓰는 도막(STEPS의 sec 가운데 몇째, 4는 끝)의 차례. 노래의 길이는 여기서 정해진다. 두 곡 모두 네 마디마다 부분이 바뀐다:
   꼬마 호랑이는 뒤의 여덟 마디가 후렴, 눈산은 앞 네 마디가 잔잔하고 다섯째 마디부터 북이 들어왔다가 아홉째에서 한 번 가라앉고 끝에서 가장 크다.
   music 반주 파일: {src, at 파일의 첫 소리에서 첫 노래 마디까지의 초, bpm 앱의 박으로 센 빠르기(한 박에 음악 두 박이 들어가는 140이면 70)}. 두 곡은 첫 소리가 바로 마디의 첫 박이다 */
export const TRACKS=[
 {name:'출동! 꼬마 호랑이',pic:'tiger-go',air:1,music:{src:'tiger-go.mp3',at:0,bpm:70},parts:[{form:[0]},{form:[1]},{form:[2]},{form:[3,4]}]},
 {name:'눈산 대모험',pic:'snow-adventure',air:3,music:{src:'snow-adventure.mp3',at:0,bpm:70},parts:[{form:[0]},{form:[2]},{form:[1]},{form:[3,4]}]}];
/* 노래 하나의 한 단계: 칠 마디와, 부분마다 [첫 마디, 끝 다음 마디] */
export const playOf=(t,p)=>{const bars=[],parts=t.parts.map(({form})=>{const a=bars.length;for(const j of form)bars.push(...p.sec[j]);return[a,bars.length]});return{...t,name:t.name+' '+p.name,bpm:p.bpm||BPM,bars,parts}};
/* g1-1(첫 노래의 도) ~ g2-5(둘째 노래의 모) */
export const PLAYS=Object.fromEntries(TRACKS.flatMap((t,n)=>STEPS.map((p,i)=>[`g${n+1}-${i+1}`,{song:n,step:i,...playOf(t,p)}])));
/* ── 짧은 연주 열 곡 ── 도형마다 둘. 가운데 묶음 연습을 마치면 첫 곡, 끝 묶음을 마치면 둘째 곡이 열린다(need).
   form은 노래의 도막 차례이고 도막마다 치는 리듬을 연습 번호로 적는다: 같은 가락에는 같은 리듬. 앞에 없는 번호면 여기서 바로 멈춘다. 끝 마디는 노래의 마지막 울림과 함께 친다(뒤의 여섯 곡은 "짠짠 짠").
   파일은 여는 마디 하나, 노래, 끝 마디 하나. at은 파일의 첫 소리에서 첫 노래 마디까지의 초: 3.4286 - 첫 소리의 때(곡마다 잰 값, sound.js의 head와 같은 방법).
   노래들은 반 박이 고르게 나뉘어 있어 셋으로 나누는 리듬(5-1~5-6)은 가락과 부딪힌다. 그래서 하트의 두 곡도 육각형까지의 리듬만 쓴다 */
const ONCE='쿵 / · / · / ·',DUNG='덩 / · / · / ·',TA='쿵덕 / 덩 / · / ·',minis=[[],[],[],[],[]],
 mini=(g,name,src,head,form,sec,fin)=>{const n=minis[g].length,mix=GROUPS[g].filter(id=>practice(id).sets),need=mix[n?mix.length-1:0],known=PRACTICE.slice(0,PRACTICE.findIndex(p=>p.id===need)).flatMap(p=>(p.parts||[]).map(x=>x.pat)),bars=[],parts=[];
  for(const c of form){const a=bars.length;for(const no of sec[c].split(' ')){if(!known.includes(PAT[no]))throw Error(name+': 아직 안 배운 '+no);bars.push(PAT[no])}parts.push([a,bars.length])}bars.push(beats(fin));
  minis[g].push([`s${g+1}-${n+1}`,{mini:true,need,step:g,name,bpm:BPM,air:airOf(need),music:{src:`songs/${src}.mp3`,at:4*60/BPM-head,bpm:BPM,g:.83},bars,parts}])}; /* g 두 긴 노래보다 3데시벨쯤 작게 녹음되어 그만큼 키운다 */
mini(0,'작은 별','twinkle',.0106,'aba',{a:'1-3 1-2 1-3 1-2',b:'1-2 1-3b 1-2 1-3b'},ONCE);
mini(0,'환희의 송가','joy',.4374,'abmb',{a:'1-5 1-7',b:'1-5 1-3b',m:'1-6 1-2'},ONCE);
mini(1,'메리의 어린 양','mary',.0123,'abab',{a:'2-1 2-3',b:'1-5 2-2'},ONCE);
mini(1,'나비야','butterfly',.0141,'abmb',{a:'2-7 1-7',b:'2-7 2-3',m:'2-8 2-1'},DUNG);
mini(2,'놀람 교향곡','surprise',.0123,'aaaa',{a:'1-5 3-2 1-5 2-2'},TA);
mini(2,'캉캉','cancan',.0284,'abaa',{a:'3-7 3-3 3-7 2-3',b:'3-6 2-1 3-6 3-5'},TA);
mini(3,'라데츠키 행진곡','radetzky',.0566,'rxryrxry',{r:'3-3 4-2',x:'3-6 4-1',y:'3-7 2-3'},TA);
mini(3,'윌리엄 텔','tell',.0125,'aamdccaa',{a:'3-3 4-4',m:'4-2 3-2',d:'3-7 2-1',c:'4-7 3-6'},TA);
mini(4,'호두까기 인형 행진곡','nutcracker',.0125,'abaa',{a:'3-2 3-2 3-3 4-1',b:'3-2 3-2 3-7 4-4'},TA);
mini(4,'성자의 행진','saints',.0141,'abcdabcd',{a:'3-3 4-4',b:'3-7 2-3',c:'3-6 3-2',d:'3-5 4-5'},TA);
Object.assign(PLAYS,Object.fromEntries(minis.flat()));
/* 틈틈 퍼레이드: 우리 노래. 음악은 1분에 128박이고 앱의 한 박이 음악의 두 박이라 64, 앱의 한 마디는 3.75초. 음악의 반 박이 셋 나눔(긴-짧은)이라 한 박을 둘로 나눈 리듬까지만 맞는다.
   파일의 짜임은 다른 곡과 같다: 여는 마디(북만), 노래 열여덟 마디, 끝 마디. 바장조라 끝 화음(end)도 바장조 */
const PARADE={mini:true,name:'틈틈 퍼레이드',bpm:64,air:airOf('n3-1'),music:{src:'songs/parade.mp3',at:4*60/64-.005,bpm:64,g:.75,end:[53,65,69,72,77]},bars:[beats(DUNG)],parts:[[0,2],[2,6],[6,10],[10,14],[14,18]]};
export const LONG=['g1-5','g2-4'];PLAYS['g2-4'].need=GROUPS[3].at(-1);PLAYS['g1-5'].need=GROUPS[4].at(-1);
/* ── 곡 연습: 레벨 열다섯, 저마다 연습 셋 ── 노래의 두 마디 구간을 하나씩 배우고, 잇고, 끝까지 친다. 한 연습 안에서는 시작의 말 뒤로 누를 것이 없고 박이 멈추지 않는다.
   말의 번호에는 줄이 '13-'에서 바뀌지 않게 하는 글자(\u2060)가 있다. order 구간의 차례(같은 가락은 같은 글자, 같은 리듬). 구간의 자리는 그 글자가 처음 나오는 곳. play 완주하면 열리는 연주: 여덟은 위의 악보를 그대로 나눠 쓰고, 구간마다 리듬을 적은 것은 그것으로 배운다. 그 가운데 위에 없는 연주 여섯은 여기서 만든다.
   레벨 1의 리듬은 먼저 정한 것이라 연주 s1-1의 악보와 다르다.
   sets의 rows 차례: learn 배우기(호랑이 한 번, 아이 두 번), join 이어 치기(order 안에서 이어지는 자리여야 한다), whole 한 곡 전체(박 소리 없이 노래만). 연습마다 마지막 차례 뒤에 노래의 끝 마디와 덩이 온다. done 끝의 말
   up 끝 마디를 키우는 배수: 작은 별은 마지막 울림이 앞 마디보다 9데시벨 작다. 다른 곡은 그대로 크다. pic 카드의 그림(img/) */
const obj=s=>s+((s.charCodeAt(s.length-1)-0xAC00)%28?'을':'를');
/* 구간 수에 따라 연습 셋으로: 둘 [a 한 번 더][b 잇기](한 번 더는 끝의 덩이 내려올 틈을 준다), 셋 [a b 잇기][c 잇기], 넷 [a b 잇기][c d 잇기], 그리고 완주. all 셋일 때 이어 칠 자리 */
const setsOf=(n,all,own)=>[...own||(n===2?[[{learn:'a'},{join:'a',times:1,cue:'한 번 더!'}],[{learn:'b'},{join:'ab'}]]:[[{learn:'a'},{learn:'b'},{join:'ab'}],n===3?[{learn:'c'},{join:all}]:[{learn:'c'},{learn:'d'},{join:'cd'}]])].map(r=>r.map(x=>x.join?{times:2,cue:'이어서!',...x}:x));
export const SONGLV=[
 ['작은 별','twinkle',0,'abccab','s1-1',{a:'1-1 1-2',b:'1-3 1-3b',c:'1-5 2-2'}],
 ['환희의 송가','joy',0,'abcb','s1-2'],
 ['메리의 어린 양','mary',0,'abab','s1-3',{a:'1-6 1-7',b:'1-6 1-3b'}],
 ['작은 별','twinkle',1,'abccab','s2-3',{a:'2-1 2-2',b:'1-5 2-3',c:'2-6 2-3'}],
 ['나비야','butterfly',1,'abcb','s2-2'],
 ['환희의 송가','joy',1,'abcb','s2-4',{a:'2-8 2-4',b:'2-8 2-2',c:'2-1 2-7'}],
 ['놀람 교향곡','surprise',2,'abababab','s3-1'],
 ['캉캉','cancan',2,'abcdabab','s3-2'],
 ['나비야','butterfly',2,'abcb','s3-3',{a:'3-6 3-2',b:'3-6 2-3',c:'3-1 3-7'}],
 ['라데츠키 행진곡','radetzky',3,'abacabac','s4-1'],
 ['윌리엄 텔','tell',3,'aabcddaa','s4-2'],
 ['캉캉','cancan',3,'abcdabab','s4-3',{a:'4-7 3-3',b:'4-7 4-4',c:'4-5 3-7',d:'4-5 4-1'}],
 ['호두까기 인형 행진곡','nutcracker',4,'abacabab','s5-1'],
 ['성자의 행진','saints',4,'abcdabcd','s5-2'],
 ['작은 별','twinkle',4,'abccab','s5-3',{a:'4-2 4-4',b:'4-7 3-7',c:'4-5 4-6'}],
 /* 들머리 e(뒤의 세 번은 북이 대답하는 자리), 첫째 cc, 후렴 ab(a의 마디마다 끝의 두 번이 손뼉 자리), 가운데 dd, 후렴. 후렴부터 배운다. e는 작은 연습에서 배운 한 마디라 따로 배우지 않는다 */
 ['틈틈 퍼레이드','parade',2,'eccabddab','s3-4',{a:'3-3 3-3',b:'3-5 3-7',c:'1-5 3-2',d:'2-6 2-8',e:'3-6 3-6'},{
  says:[['손뼉 치는 데부터 배워 보자.','손뼉 자리를 다 배웠어!'],['나머지도 배워 보자.']],
  rows:[[{learn:'a'},{learn:'b'},{join:'ab'}],[{learn:'c'},{learn:'d'},{join:'abdd',times:1}]]}]].map(([name,pic,shape,order,play,units,own],i)=>{
  let bars=PLAYS[play]?.bars;
  if(units){bars=[...order].flatMap(k=>units[k].split(' ').map(no=>PAT[no]));if(!PLAYS[play]){const was=[...Object.values(PLAYS),PARADE].find(x=>x.name===name),all=PRACTICE.filter(p=>groupOf(p.id)<=shape).flatMap(p=>(p.parts||[]).map(x=>x.pat));if(bars.some(b=>!all.includes(b)))throw Error(name+': 아직 안 배운 리듬');
   PLAYS[play]={...was,need:null,step:shape,bars:[...bars,was.bars.at(-1)]}}}
  const part={},no=k=>`${i+1}-${k+1}`,n=new Set(order).size,len=order.length*2;if(PLAYS[play].bars.length!==len+1)throw Error(name+': 길이');
  [...order].forEach((k,j)=>{const two=bars.slice(j*2,j*2+2);part[k]??=[j*2,two];if(two.length<2||part[k][1].some((b,h)=>b!==two[h]))throw Error(name+': 같은 가락에 다른 리듬 '+k+j)});
  const L={name,pic,shape,order,play,bars:len,part,up:name==='작은 별'?2.8:1},all=order.slice(0,order.indexOf('c')+1),
   says=[['앞부분부터 배워 보자.','앞부분을 다 배웠어!'],[n===4?'뒷부분도 배워 보자.':'새로 하나 배우고 이어 보자.','이제 한 곡을 칠 수 있어!'],['한 곡을 다 쳐 보자.',obj(name)+' 끝까지 쳤어!']];
  own?.says.forEach((x,k)=>Object.assign(says[k],x));
  if(!i)says[0][0]='덕은 오른손, 쿵은 왼손! 마지막은 두 손으로 덩!';
  L.sets=[...setsOf(n,all,own?.rows),[{join:order,times:1,cue:'처음부터 끝까지!',whole:true}]].map((rows,k)=>({id:'lv'+no(k),no:no(k),level:L,say:`${name} ${i+1}\u2060-\u2060${k+1}! ${says[k][0]}`,done:says[k][1],rows}));return L});
/* 연주하기에 보이는 것의 차례: 레벨 열다섯의 곡, 그 뒤에 레벨에 없는 메리의 어린 양 네모(전에 받은 별이 있을 수 있다)와 긴 노래 둘. 긴 노래의 다른 단계는 자료로만 남아 있다 */
export const SHOWN=[...SONGLV.map(l=>l.play),'s2-1',...LONG];
/* 고르는 화면의 묶음: 같은 곡은 한 묶음. 차례는 레벨에서 처음 나오는 차례. 레벨의 번호와 저장 이름과는 상관없다 */
export const PILES=[...new Set(SONGLV.map(l=>l.name))].map(n=>SONGLV.filter(l=>l.name===n));
export const LVSETS=SONGLV.flatMap(l=>l.sets),lvOf=id=>LVSETS.find(x=>x.id===id),
 /* 곡을 누르면 갈 연습: 아직 안 한 번호, 다 했으면 처음 */
 lvNext=(l,P)=>(l.sets.find(x=>!P.box[x.id])||l.sets[0]).id,
 /* 완주한 뒤 권할 연습: 다음 곡부터 돌아가며 아직 남은 것. 없으면 없다 */
 songNext=(l,P)=>{const i=SONGLV.indexOf(l);return[...SONGLV.slice(i+1),...SONGLV.slice(0,i)].flatMap(x=>x.sets).find(x=>!P.box[x.id])},
 learns=rows=>rows.filter(r=>r.learn).length;
/* 작은 연습의 묶음을 마치면 이어지는 곡(그 곡의 연주 이름으로). 그 묶음까지 배운 리듬만 쓰는 곡이다. 하트의 셋으로 나누는 리듬을 쓰는 곡은 없어 비워 둔다. 짝은 여기에만 둔다 */
export const WITH=['s1-2','s2-3','s3-2','s4-2',null],songOf=g=>SONGLV.find(l=>l.play===WITH[g]);
/* 차례 하나의 마디들. 음이 들어오는 빈 마디(in)에는 노래의 여는 마디(-1)가 나와 노래가 멈추지 않는다.
   n 앞서 배운 연습과 구간의 수. 시범 다음의 신호가 그만큼 짧다: 말 넷을 차례로, 그다음부터는 숫자만. fin 이 연습의 마지막 차례인가.
   clip은 그 마디부터 트는 노래의 자리 [노래의 몇째 마디, 몇 마디, 크기의 배수]. ask 여기까지 치면 다음 차례를 정한다: 아이가 친 마디의 수.
   끝 마디(end)에서는 노래의 끝 마디와 함께 앱의 악기가 같은 화음을 길게 울린다(열 곡 모두 다장조) */
export function levelQ(l,row,n,fin){const pats=k=>l.part[k][1];
 /* 여는 마디에서 구간의 처음까지 이어지면 한 번에, 아니면 여는 마디 하나를 튼 뒤 구간을 튼다. times번 되풀이 */
 const part=(at,ps,o,times=1)=>{const N=ps.length,flow=at===0;return[{role:'in',of:o.role,intro:true,...o.off&&{off:o.off},clip:flow?[-1,N+1]:[-1,1]},...Array.from({length:N*times},(_,i)=>({...o,pat:ps[i%N],...i%N===0&&(i||!flow)&&{clip:[at,N]}}))]};
 if(row.learn){const k=row.learn,p=pats(k),at=l.part[k][0],off=[0,1].map(h=>!p.some(q=>q[h].length)),cue=[TURN,...CUES][n],mine=part(at,p,{role:'prac',voice:true,off},2);mine.at(-1).ask=4;
  return[...part(at,p,{role:'listen',voice:true,auto:[true,true],off}),{role:'count',cue,off},...mine]}
 const one=[...row.join].flatMap(pats),q=[{role:'count',cue:row.cue},...part(l.order.indexOf(row.join)*2,one,{role:row.whole?'song':'prac'},row.times)];
 if(fin)q.push({role:'song',pat:beats(DUNG),end:true,clip:[l.bars,1,l.up]});q.at(-1).ask=one.length*row.times+!!fin;return q}
/* 노래의 단계가 쓰는 연습. 덩덩덩덩과 네 박짜리 ·덕쿵덕은 꼭 같은 연습이 없어 가장 가까운 것 */
const NEAR=new Map([[appleB,'n2-6'],[toma,'n4-7']]),same=(a,b)=>[0,1].every(k=>a[k].length===b[k].length&&a[k].every((x,i)=>Math.abs(x-b[k][i])<1e-6));
const learn=pat=>NEAR.get(pat)||PRACTICE.find(p=>p.parts?.some(x=>same(x.pat,pat)))?.id;
export const NEED=STEPS.map(s=>{const n=new Set(s.sec.flat().map(learn));return PRACTICE.map(p=>p.id).filter(id=>n.has(id))});
/* 쓰는 리듬을 다 배우면 열린다. 모는 어느 노래든 윷도 끝내야. 앞의 판에서 이미 열렸던 것(had)은 닫지 않는다 */
export const missing=(i,{box})=>NEED[i].filter(id=>!box[id]),
 stepOpen=(i,P)=>!!P.had?.[i]||!missing(i,P).length&&(i<4||TRACKS.some((_,n)=>P.pass[`g${n+1}-4`]));
/* 앞의 판(일곱 리듬)의 저장 자료에서 열려 있던 단계. 도는 처음부터 열려 있었다 */
export const hadOf=({box,pass={}})=>box?Object.fromEntries([[],['p3'],['p4','p5'],['p6','p7']].map((a,i)=>[i,a.every(p=>box[p])]).concat([[4,!!(pass['g1-4']||pass['g2-4'])]]).filter(x=>x[1])):{};
/* 긴 노래는 앞의 판에서 이미 열렸거나 어느 단계든 끝낸 적이 있으면 닫지 않는다 */
export const opened=(id,P)=>{const x=PLAYS[id],l=SONGLV.find(l=>l.play===id);return!x||!!l&&!!P.box[l.sets.at(-1).id]||id==='s1-1'&&!!P.box.lv1||(x.mini||x.need?!!P.box[x.need]||!x.mini&&(!!P.had?.[x.step]||STEPS.some((_,i)=>P.pass[id.slice(0,3)+(i+1)])):stepOpen(x.step,P))};
/* 넘으면 격려 없이 두 단추로 가는 비율. 별 둘도 같은 비율 */
export const HALF=.5,half=g=>g.hit>=g.tot*HALF,
 /* 연주의 별 둘: 반 넘게 맞히고, 헛친 것이 맞힌 것의 절반을 넘지 않는다 */
 played=g=>half(g)&&g.over<=g.hit/2;
/* 악보를 음표로 골랐을 때 달라지는 말. 모양을 부르는 말은 모두 여기에 짝이 있어야 한다 */
export const NOTE={'겹쳐 있으면 덩!':'같이 있으면 덩!','파란 막대가 선에 오면 덕!':'파란 음표가 선에 오면 덕!','동그라미는 왼손, 쿵!':'빨간 건 왼손, 쿵!','빈칸은 쉬는 거야.':'쉼표는 쉬는 거야.','빈칸은 틈!':'쉼표는 틈!'};
/* 통과한 이어 치기 계단을 다시 할 때: 같은 네 마디의 차례만 바꾼다. 딸기의 "기" 바로 뒤에 오른손이 또 나오면(16분 하나) 칠 수 없어 뺀다 */
export function orders(pat){const out=[],seen=new Set([pat.map(nameOf).join()]),rec=(a,b)=>{if(!b.length){const k=a.map(nameOf).join();if(!seen.has(k)){seen.add(k);if(a.every((p,i)=>p!==berry||!a[(i+1)%a.length][1].includes(0)))out.push(a)}}b.forEach((x,i)=>rec([...a,x],b.filter((_,j)=>j!==i)))};rec([],pat);return out}
export const stage=id=>STAGES.find(s=>s.id===id);
/* 맞음 폭(초). 정박만 나오는 묶음 1과 연습의 세모, 네모는 넓다. 딸기의 "기"만 좁다: 스윙(2:1)은 맞고 앵두처럼 고르게 치면 안 맞게. 거의 폭은 nearOf */
export const winOf=id=>id[0]==='1'||id==='song1'||/^([ns][12]|lv[1-6]-)/.test(id)?.28:id[0]>='3'&&id[0]<='9'?.17:.18;
/* 이어 맞히기: 4, 8, 16번에서 한 단계씩 신난다. 놓치면 한 단계만 내려간다 */
export const LEVELS=[4,8,16],levelOf=n=>LEVELS.filter(x=>n>=x).length,chain=(n,ok)=>ok?n+1:LEVELS[levelOf(n)-2]??0;
export const nearOf=(win,spb)=>Math.min(win*1.5,spb/2);
const GI=.12;
/* 맞음 폭 안에서 어떻게 보이고 들리나: 딱 0, 빠름 -1, 늦음 1. 맞고 틀림과는 상관없다 */
export const JUST=.07,feel=d=>Math.abs(d)<=JUST+1e-9?0:Math.sign(d);
export const usesHand=(st,k)=>st.pat.some(p=>p[k].length>0);

/* 연습에서 옆 음(어느 손이든)이 .35박(0.3초) 안에 있으면 이 폭. 바나나의 오른손 간격 .286초의 절반보다 좁아 옆 음을 잡지 않고, 딸기를 앵두처럼 고르게(.143초 어긋남) 치면 안 맞는다 */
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

/* ── 고르게 흐르는 때 ── 화면이 바뀌는 간격은 고른데 iPad에서는 그리라는 부름이 12~30ms로 들쭉날쭉 온다. 부른 때를 그대로 쓰면 악보가 떨린다.
   화면 간격의 배수만큼만 나아가고, 진짜 때 t와의 차이는 천천히 줄인다. 그리는 데만 쓰고 판정에는 쓰지 않는다 */
export function flow(){let at=null,was=null,gaps=[];return t=>{const d=t-(was??t);was=t;if(d>0&&d<.05)gaps=[...gaps,d].slice(-31);
 const p=median(gaps);if(at==null||!p||d>.1||d<0||Math.abs(t-at)>.05)return at=t;
 at+=Math.max(1,Math.round((t-at)/p))*p;return at+=(t-at)*.08}}

/* ── 기록 옮기기 ── 어른 화면의 복사와 붙여넣기. 옮기는 것은 진도와 log. 막힌 횟수(fails, inst), 악보, 맞춘 소리(calib)는 옮기지 않는다 */
const PLAYED=[...STAGES.map(s=>s.id),...Object.keys(SONGS),...Object.keys(PLAYS)],BOXED=['lv1',...LVSETS.map(x=>x.id),...PRACTICE.map(p=>p.id)],
 DONE={pass:new Set(PLAYED),box:new Set(BOXED),seen:new Set(STAGES.map(s=>s.id)),sign:new Set([...Object.keys(SIGNS),...Object.keys(TIPS)]),had:new Set(['0','1','2','3','4'])},LOGGED=new Set([...PLAYED,...BOXED]),
 plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x),
 /* log의 숫자 칸마다 [작게, 크게, 정수인가] */
 NUMS={hit:[0,5000,1],tot:[1,5000,1],m:[-2,2],sd:[0,2],tutS:[0,36e3],pracS:[0,36e3],join:[0,5000,1],star:[1,3,1],good:[0,5000,1],assist:[0,5000,1],bpm:[30,300],retry:[0,1e7]};
const rowOf=(x,now)=>{if(!plain(x)||!LOGGED.has(x.id)||typeof x.at!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(x.at))return null;const t=Date.parse(x.at+'Z');if(!(t>Date.UTC(2026,0)&&t<now+864e5))return null; /* 앞날의 줄은 300개에서 진짜 기록을 밀어낸다 */
 const o={at:x.at,id:x.id};for(const k in NUMS){const v=x[k],[a,b,int]=NUMS[k];if(typeof v==='number'&&v>=a&&v<=b&&(!int||Number.isInteger(v)))o[k]=v}for(const k of['pass','prac'])if(typeof x[k]==='boolean')o[k]=x[k];
 return o.prac&&x.tot===undefined||o.hit<=o.tot?o:null};
/* 같은 줄인가. 다시 시작하기까지의 초(retry)는 나중에 붙으므로 보지 않는다 */
const keyOf=x=>JSON.stringify([x.at,x.id,x.hit,x.tot,x.m,x.sd]);
export const packRecord=P=>JSON.stringify({app:'gideokkung',v:1,...Object.fromEntries([...Object.keys(DONE),'star','log'].map(k=>[k,P[k]]))});
/* 붙여넣은 글은 믿지 않는다. 아는 이름과 맞는 값만 새로 담고, 하나도 없으면 null */
export function readRecord(text,now=Date.now()){let s;if(typeof text!=='string'||text.length>5e5)return null;try{s=JSON.parse(text)}catch{return null}if(!plain(s)||s.app!=='gideokkung'||s.v!==1)return null;
 const o={star:{},log:Array.isArray(s.log)?s.log.map(x=>rowOf(x,now)).filter(Boolean):[]};
 for(const k in DONE)o[k]=Object.fromEntries(Object.entries(plain(s[k])?s[k]:{}).filter(([id,v])=>v===true&&DONE[k].has(id)));
 for(const[id,v]of Object.entries(plain(s.star)?s.star:{}))if(DONE.pass.has(id)&&[1,2,3].includes(v))o.star[id]=v;
 return Object.values(o).some(x=>Object.keys(x).length)?o:null}
/* 지금 기록 P에 읽은 것 r을 합친 새 기록. P는 그대로 둔다. 몇 번을 합쳐도 같다 */
export function mergeRecord(P,r){const o={...P,star:{...P.star}},rows=new Map();for(const k in DONE)o[k]={...P[k],...r[k]};
 for(const id in r.star)o.star[id]=Math.max(o.star[id]||0,r.star[id]);
 for(const x of[...P.log,...r.log]){const k=keyOf(x);if(!rows.has(k))rows.set(k,x)}
 o.log=[...rows].sort(([a,x],[b,y])=>(x.at||'')<(y.at||'')?-1:(x.at||'')>(y.at||'')?1:a<b?-1:1).map(x=>x[1]).slice(-300);return o}
