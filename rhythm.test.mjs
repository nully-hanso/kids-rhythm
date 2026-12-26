/* 연습 마흔 단계의 자료와 흐름, 상자, 연주하기: node rhythm.test.mjs
   앞은 셈만(core.js), 뒤는 무대를 빈 것으로 바꾸고 시계를 손으로 돌려 실제 game.js를 돌린다 */
import{registerHooks}from'node:module';
import assert from'node:assert/strict';
import{readFileSync}from'node:fs';
import*as C from'./core.js';
import{values,drawScore,sizes}from'./score.js';
const{PRACTICE,PLAYS,notesOf,judge,sweep,winOf,nearOf,BPM,TIGHT}=C,SPB=60/BPM,ids=PRACTICE.map(p=>p.id),PARTS=PRACTICE.flatMap(p=>(p.parts||[]).map((x,i)=>({...x,id:p.id,no:p.id.slice(1)+(i?'b':'')}))),P$=Object.fromEntries(PARTS.map(x=>[x.no,x.pat])),STEPSALL=PRACTICE.flatMap(p=>C.lesson(p).map(s=>({id:p.id,...s}))),near=(a,b)=>Math.abs(a-b)<1e-9;
/* ── 설계안의 표 그대로: 마흔 단계, 묶음 열 ── */
const PLAN=`1-1 덕 / 덕 / 덕 / 덕
1-2 덕 / · / 덕 / ·
1-3 쿵 / 쿵 / 쿵 / 쿵 → 쿵 / · / 쿵 / ·
1-4 1-1 + 1-3 ▸ 1-2 + 1-3b ▸ 1-3 + 1-2
1-5 쿵 / 덕 / 쿵 / 덕
1-6 덕 / 쿵 / 덕 / 쿵
1-7 쿵 / 덕 / 덕 / 쿵
1-8 1-5 + 1-3b ▸ 1-5 + 1-7 ▸ 1-6 + 1-2
2-1 쿵 / 쿵 / 덕 / 덕
2-2 쿵 / · / 덕 / ·
2-3 쿵 / 덕 / 덕 / ·
2-4 쿵 / · / 덕 / 덕
2-5 1-5 + 2-2 ▸ 2-1 + 2-3 ▸ 1-5 + 2-4 + 2-3
2-6 덩 / · / 덩 / ·
2-7 덩 / 덕 / 덩 / 덕
2-8 덩 / 덕 / 쿵 / 덕
2-9 2-6 + 1-5 ▸ 2-7 + 1-7 ▸ 2-8 + 2-1 + 2-3
3-1 덕 / 덕 / 덕덕 / 덕 → 쿵 / 쿵 / 쿵쿵 / 쿵
3-2 쿵 / 덕 / 쿵덕 / 쿵
3-3 쿵 / 쿵덕 / 쿵 / 쿵덕
3-4 1-5 + 3-2 ▸ 3-1b + 3-1 + 2-3 ▸ 1-5 + 3-3 + 2-2
3-5 쿵덕 / 쿵덕 / 쿵덕 / 쿵덕
3-6 쿵쿵 / 덕 / 쿵쿵 / 덕
3-7 덩 / 쿵덕 / 덩 / 덕
3-8 1-5 + 3-3 + 3-5 ▸ 3-6 + 2-1 + 3-2 ▸ 3-7 + 2-8 + 2-3
4-1 쿵 / 덕 / ·덕 / 쿵
4-2 쿵 / ·덕 / 쿵 / ·덕
4-3 1-5 + 4-1 + 2-3 ▸ 3-3 + 4-2 + 2-2 ▸ 3-7 + 4-2 + 1-7
4-4 쿵 / 덕 / 쿵덕쿵덕 / 쿵
4-5 쿵덕쿵덕 / 쿵 / 쿵덕쿵덕 / 쿵
4-6 쿵덕쿵덕 / 쿵덕쿵덕 / 쿵덕쿵덕 / 쿵덕쿵덕
4-7 쿵 / ·덕쿵덕 / 쿵 / ·덕쿵덕
4-8 1-5 + 3-5 + 4-4 ▸ 3-3 + 4-5 + 4-2 + 2-3 ▸ 3-7 + 4-7 + 3-6 + 2-2
5-1 쿵 / 덕 / 쿵덕덕 / 쿵
5-2 쿵덕덕 / 쿵 / 쿵덕덕 / 쿵
5-3 쿵덕덕 / 쿵덕덕 / 쿵덕덕 / 쿵덕덕
5-4 1-5 + 5-1 + 1-7 ▸ 2-7 + 5-2 + 2-3 ▸ 1-5 + 5-1 + 5-2 + 5-3
5-5 쿵 / 쿵~덕 / 쿵 / 쿵~덕
5-6 쿵~덕 / 쿵~덕 / 쿵~덕 / 쿵~덕
5-7 1-5 + 5-5 + 5-6 + 2-3 ▸ 2-7 + 5-5 + 5-2 + 2-2 ▸ 2-8 + 5-1 + 5-5 + 5-6`.split('\n');
{const name=pat=>PARTS.find(x=>x.pat===pat)?.no??'?';assert.deepEqual(PRACTICE.map(p=>C.noOf(p.id)+' '+(p.sets?p.sets.map(s=>s.map(name).join(' + ')).join(' ▸ '):p.parts.map(x=>x.pat.label).join(' → '))),PLAN);assert.deepEqual(C.GROUPS.map(g=>g.length),[8,9,8,8,7]);assert.equal(PRACTICE.filter(p=>p.sets).length,10);
 /* 묶음은 앞에서 배운 리듬의 그 마디를 그대로 가리킨다. 도형의 끝은 늘 묶음 */
 PRACTICE.forEach((p,i)=>p.sets?.forEach(s=>s.forEach(pat=>{const at=PRACTICE.findIndex(q=>q.parts?.some(x=>x.pat===pat));assert(at>=0&&at<i,p.id+' 아직 안 배운 리듬')})));assert(C.GROUPS.every(g=>C.practice(g.at(-1)).sets));
 /* 같은 리듬이 두 번 새로 나오지 않는다 */
 assert.equal(new Set(PARTS.map(x=>JSON.stringify(x.pat))).size,PARTS.length);
 const T=1/3,b=(s,l,r)=>[l,r].forEach((h,k)=>{const g=C.beats(s)[k];assert(g.length===h.length&&g.every((x,i)=>near(x,h[i])),s)});b('덩 / · / ·덕 / 쿵~덕',[0,3],[0,2.5,3+2*T]);b('쿵덕쿵덕 / ·덕쿵덕 / 쿵덕덕 / 쿵쿵',[0,.5,1.5,2,3,3.5],[.25,.75,1.25,1.75,2+T,2+2*T])}
/* ── 노래 둘, 도 개 걸 윷 모 ── */
const barsOf=x=>x.bars,ALL=Object.keys(PLAYS).filter(x=>x[0]==='g'),MINI=Object.keys(PLAYS).filter(x=>x[0]==='s'),NEED=['1-1 1-3 1-5 2-2 2-6','1-1 1-3 1-5 2-2 2-6 3-5','1-1 1-3 1-5 2-6 3-5 5-3 5-6','1-1 1-3 1-5 2-2 2-6 3-5 4-6 4-7','1-1 1-3 1-5 2-2 2-6 3-5 4-6 4-7 5-3 5-6'].map(s=>s.split(' ').map(x=>'n'+x));
assert.equal(ALL.join(),[1,2].flatMap(n=>[1,2,3,4,5].map(i=>`g${n}-${i}`)).join());assert.equal(C.STEPS.map(s=>s.name).join(''),'도개걸윷모');assert.deepEqual(C.NEED,NEED);assert.equal(C.TRACKS.map(t=>t.name).join(),'출동! 꼬마 호랑이,눈산 대모험');
const sizesOf={};
for(const id of ALL){const x=PLAYS[id],bs=x.bars,i=x.step,spb=60/x.bpm,F=['2-2','1-5','3-5','5-6','5-3','4-6','·덕쿵덕'].map(x=>P$[x]||C.STEPS[3].sec.flat().find(p=>p.label.startsWith(x))),used=new Set(bs.map(p=>F.indexOf(p)).filter(k=>k>=0));assert.equal(bs.length,17,id);assert.deepEqual(x.parts,[[0,4],[4,8],[8,12],[12,17]]);
 /* 같은 두 마디가 곧바로 되풀이되지 않고, 곡이 커지는 차례로 음이 많아지고 끝 부분이 가장 많다 */
 {const nm=bs.map(p=>p[0]+'/'+p[1]),c=x.parts.map(([a])=>bs.slice(a,a+4).flat(2).length);for(let j=0;j<13;j++)assert(nm[j]!==nm[j+2]||nm[j+1]!==nm[j+3],id+' 되풀이 '+j);const o=x.song?[0,2,1,3]:[0,1,2,3];assert(o.every((k,j)=>!j||c[k]>c[o[j-1]]),id+' 신나는 차례 '+c);sizesOf[x.name]=c.join(' ')}
assert(i===4?x.bpm>BPM:x.bpm===BPM);
 /* 나올 수 있는 리듬만, 새로 들어온 것은 반드시. 모에는 일곱 모두 */
 const max=[1,2,4,6,6][i];assert([...used].every(k=>k<=max),id+' 아직인 리듬');for(let k=[0,2,3,5,0][i];k<=max;k++)assert(used.has(k),id+' 새 리듬이 없음 '+k);
 assert(bs.some(p=>!p[0].length)&&bs.some(p=>!p[1].length)&&bs.some(p=>p[0].length===4&&p[0].join()===p[1].join()),id+' 한 손, 두 손 함께');assert.deepEqual([...bs[16]],[[0,2],[2]],id+' 덩으로 끝');
 /* 맞음 폭은 같은 손의 옆 음과 겹치지 않는다. 연습의 걸음도 함께 */
 for(const[win,list,q]of[[winOf(id),bs,spb],...(id==='g1-1'?STEPSALL.map(x=>[winOf(x.id),[...x.again.map(h=>h.pat),...x.pats],SPB]):[])]){const ns=list.flatMap((p,i)=>notesOf(p,i,q));for(const k of[0,1]){const h=ns.filter(n=>n.k===k).sort((a,b)=>a.s-b.s);h.forEach((n,i)=>{if(i){const p=h[i-1];/* 마디가 바뀌는 곳(쿵~덕 뒤의 덩)만 0.024초 겹친다. 그때는 더 가까운 음에 붙는다 */assert((n.win??win)+(p.win??win)<n.s-p.s-1e-9+(p.bar<n.bar?.025:0),`${id} 폭이 겹침 ${n.bar} ${n.beat}`);assert(n.s-p.s>.26)}})}}}
/* 노래의 길이와 부분은 자료로 바꾼다: 세 부분, 마흔여덟 마디 */
{const x=C.playOf({name:'긴',parts:[{form:[0,1]},{form:[0,1,2,1,0,1]},{form:[0,1,2,3]}]},C.STEPS[1]);assert(x.bars.length===48);assert.deepEqual(x.parts,[[0,8],[8,32],[32,48]])}
for(const i of[0,1,2,3,4])assert.equal(new Set([1,2].map(n=>PLAYS[`g${n}-${i+1}`].bars.map(C.nameOf).join())).size,2,'노래마다 차례가 다름');
{const o=(id,box,pass={},had)=>C.opened(id,{box:Object.fromEntries(box.map(x=>[x,1])),pass,had});assert(o('2-1',[]));
 /* 여는 연습 하나만 마치면 열리고, 나머지를 다 해도 그것이 없으면 닫혀 있다. 긴 노래는 앞의 판에서 열렸거나 끝낸 적이 있으면 그대로 */
 const WANT={'s1-1':'1-4','s1-2':'1-8','s2-1':'2-5','s2-2':'2-9','s3-1':'3-4','s3-2':'3-8','s4-1':'4-3','s4-2':'4-8','g2-4':'4-8','s5-1':'5-4','s5-2':'5-7','g1-5':'5-7'};assert.deepEqual(C.SHOWN,Object.keys(WANT));
 for(const[id,n]of Object.entries(WANT))assert(o(id,['n'+n])&&!o(id,ids.filter(x=>x!=='n'+n)),id+' 여는 조건');assert(o('g2-4',[],{'g2-1':1})&&!o('g2-4',[],{'g1-1':1})&&o('g1-5',[],{},{4:true})&&!o('s1-1',[],{'s1-1':1},{0:true}))}
/* ── 짧은 연주 열 곡 ── 마디의 수, 도막과 리듬, 그때까지 배운 리듬, 음악 파일 */
{const LEN=[12,8,8,8,16,16,16,16,16,16],SONG=['작은 별','환희의 송가','메리의 어린 양','나비야','놀람 교향곡','캉캉','라데츠키 행진곡','윌리엄 텔','호두까기 인형 행진곡','성자의 행진'];assert.deepEqual(MINI.map(id=>PLAYS[id].name),SONG);
 MINI.forEach((id,i)=>{const x=PLAYS[id],bs=x.bars,at=ids.indexOf(x.need),known=PARTS.filter(p=>ids.indexOf(p.id)<at),body=bs.slice(0,-1),cells=new Set(known.flatMap(p=>p.pat.label.split(' / ')));
  assert.equal(bs.length,LEN[i]+1,id+' 마디 수');assert(x.parts[0][0]===0&&x.parts.at(-1)[1]===LEN[i]&&x.parts.every(([a,b],j)=>b>a&&(!j||x.parts[j-1][1]===a)),id+' 도막');
  assert(body.every(p=>known.some(k=>k.pat===p)),id+' 아직인 리듬');assert(bs.at(-1).label.split(' / ').every(c=>cells.has(c)),id+' 끝 마디');assert.equal(bs.at(-1).label,i<3?'쿵 / · / · / ·':i<4?'덩 / · / · / ·':'쿵덕 / 덩 / · / ·');
  assert(new Set(x.parts.map(([a,b])=>bs.slice(a,b).map(C.nameOf).join())).size>1||x.name==='놀람 교향곡',id+' 도막마다 같은 리듬');assert(!body.some(C.swings),id+' 셋으로 나눔');
  const f=new URL(x.music.src,import.meta.url);assert(readFileSync(f).length>8e5,id+' 음악 파일');assert(x.bpm===70&&x.music.bpm===70&&x.music.at>2.9&&x.music.at<=4*SPB);
  const ns=bs.flatMap((p,j)=>notesOf(p,j,SPB));for(const k of[0,1]){const h=ns.filter(n=>n.k===k).sort((a,b)=>a.s-b.s);h.forEach((n,j)=>{if(j){const p=h[j-1];assert((n.win??winOf(id))+(p.win??winOf(id))<n.s-p.s-1e-9&&n.s-p.s>.26,`${id} 폭이 겹침 ${n.bar} ${n.beat}`)}})}
  assert(values(bs.at(-1)))})}
/* 음마다의 폭: 옆 음이 0.3초 안이면 좁게 */
{const w=(p,k,b)=>notesOf(p,0,SPB).find(n=>n.k===k&&near(n.beat,b)).win,f=i=>P$[['2-2','1-5','3-5','5-6','5-3','4-6'][i]];assert(w(f(2),1,.5)===undefined&&w(f(3),1,2/3)===TIGHT&&w(f(3),0,0)===TIGHT&&w(f(4),1,1/3)===TIGHT&&w(f(5),1,.75)===TIGHT);
 /* 딸기를 앵두처럼 고르게 치면 덕은 안 맞고, 바나나의 덕 하나를 0.12초 늦게 쳐도 그 음에 붙는다 */
 assert.notEqual(judge(notesOf(f(3),0,SPB),1,.5*SPB,.18,.27,SPB).kind,'hit');const j=judge(notesOf(f(4),0,SPB),1,SPB/3+.12,.18,.27,SPB);assert(j.kind==='hit'&&near(j.note.beat,1/3))}
/* 셋으로 나누는 리듬의 연습과 연습곡에는 반 박의 음이 없는 가락만(부딪히지 않게) */
{const{TUNES}=await import('./tunes.js');for(const id of C.GROUPS[4])assert(TUNES[C.airOf(id)].bars.every(b=>[1,3,5,7].every(h=>b[h]==='-')),id+' 가락')}
/* 음표: 모두 적을 수 있고 네 박이 찬다. 쉼을 배우는 마디는 쉼표로 적는다 */
{const no=[];for(const p of[...PARTS.map(x=>x.pat),...Object.values(PLAYS).flatMap(barsOf)]){const v=values(p);if(!v){no.push(C.nameOf(p));continue}assert(near(v.reduce((a,x)=>a+x.len,0),4),C.nameOf(p));assert.deepEqual(v.filter(x=>!x.rest).map(x=>x.b),[...new Set(p.flat())].sort((a,b)=>a-b),C.nameOf(p))}assert.equal([...new Set(no)].sort().join(),'');assert.deepEqual(PARTS.filter(x=>C.swings(x.pat)).map(x=>x.no),['5-1','5-2','5-3','5-5','5-6']);for(const x of['1-2','1-3b','2-2','2-6'])assert.equal(values(P$[x]).filter(v=>v.rest).length,2,x+' 쉼표')}
/* 연주의 별: 헛친 것이 맞힌 것의 절반을 넘으면 하나 */
{const s=(hit,over)=>C.starsOf({hit,tot:20,over,pass:C.played({hit,tot:20,over})});assert.deepEqual([s(9,0),s(10,5),s(10,6),s(20,1),s(20,3),s(20,11)],[1,2,1,3,2,1])}
/* 아이 화면의 말: 난도를 말하지 않는다. 연습에서는 다시 하라거나 못했다고 하지 않는다 */
{const src=['core.js','game.js','index.html'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8').replace(/\/\*[^]*?\*\/|<!--[^]*?-->/g,'')).join('\n').replace(/^function adult\(\)[^]*?<\/div>`;/m,'');assert(!/쉬워|쉬운|어려|어렵|난이도|난도|더 치기/.test(src),'쓰지 않는 말');for(const r of PARTS)assert(!/다시|못/.test(r.say))}
/* 과일 이름은 부모와 우리끼리만: 아이에게 나가는 말에도, 화면의 틀에도 없다. 돌리는 동안 나온 글은 play와 끝의 검사에서 본다 */
const STEP=/(^|[^가-힣])[도개걸윷모]([^가-힣]|[이가을를은는]([^가-힣]|$)|$)/;
const FRUIT=/사과|앵두|앵은|딸기|딸-|딸은|바나나|파인애플|토마토|(^|[^가-힣])배([^가-힣]|는|가|도|$)/;
{const says=[...C.STAGES.map(s=>s.say),...PARTS.map(r=>r.say),...Object.values(C.SIGNS).flat().map(s=>s.say),C.HELLO,C.MIX,C.ASK,C.TURN,...C.LV.sets.flatMap(x=>[x.say,x.done,...x.rows.flatMap(r=>r.cue||[])]),...MINI.map(x=>PLAYS[x].name+'! 이제 노래야!'),...C.CUES,...C.CHEER,C.JOY,...Object.values(C.TIPS).map(s=>s.say),...Object.entries(C.NOTE).flat()];for(const x of says)assert(!FRUIT.test(x),'과일 이름 '+x);assert(!FRUIT.test(readFileSync(new URL('index.html',import.meta.url),'utf8')));
 assert(FRUIT.test('배 시작')&&FRUIT.test('딸-기.')&&!FRUIT.test('둘 다 배웠어'));
 /* 격려하는 말은 차례로, 딱 맞은 음이 없으면 셋째를 건너뛴다. 못했다거나 다시 하라는 뜻이 없다 */
 const seq=just=>{let i=0,o=[];for(let n=0;n<5;n++){const[x,k]=C.cheer(i,just);o.push(C.CHEER.indexOf(x));i=k}return o.join('')};assert.equal(seq(true),'01201');assert.equal(seq(false),'01010');for(const x of C.CHEER)assert(!/못|다시|한 번 더|틀/.test(x))}
/* 글이 떠 있는 동안의 악보에는 기호도 쉼표도 그리지 않는다 */
for(const look of['정간보','음표'])for(const clear of[false,true]){let n=0;const g=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{if(['arc','ellipse','fillText','stroke'].includes(k))n++},set:(o,k,v)=>(o[k]=v,true)}),p=P$['3-5'],b={i:0,pat:p,vs:values(p),auto:[false,false]};drawScore(g,900,{top:0,h:300,beat:180,at:135,y:150,z:sizes(180,300)},{look,clear,beat:0,spb:.8,t:0,notes:notesOf(p,0,.8).map(x=>({...x,b})),bars:[b]});globalThis.drawn??={};drawn[look+clear]=n}
assert(drawn['정간보true']<drawn['정간보false']&&drawn['음표true']<drawn['음표false']&&drawn['정간보true']===drawn['음표true']);

/* ── 아무렇게나 두드리면: 두 마디 묶음에서 반을 넘는 비율(%), 네 마디 안에 한 번이라도 넘는 비율, 곡의 별 ── */
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,gauss=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(6.28318*rnd());
const run=(pats,win,taps)=>{const nr=nearOf(win,SPB),ns=pats.flatMap((p,i)=>notesOf(p,i,SPB)),len=pats.length*4*SPB;let over=0;for(const[k,s]of taps(ns,len).sort((a,b)=>a[1]-b[1])){sweep(ns,s,nr);if(!judge(ns,k,s,win,nr,SPB).note)over++}sweep(ns,1e9,nr);return{hit:ns.filter(n=>n.st==='hit').length,tot:ns.length,over}};
const at=(r,len,k)=>{const o=rnd()/r,a=[];for(let i=0;o+i/r<len;i++)a.push([k?k(i):rnd()<.5?0:1,o+i/r]);return a};
const WILD={'아무 때나 초당 2':(n,l)=>Array.from({length:2*l|0},()=>[rnd()<.5?0:1,rnd()*l]),'초당 4':(n,l)=>Array.from({length:4*l|0},()=>[rnd()<.5?0:1,rnd()*l]),'초당 7':(n,l)=>Array.from({length:7*l|0},()=>[rnd()<.5?0:1,rnd()*l]),'번갈아 고르게 초당 4':(n,l)=>at(4,l,i=>i%2),'번갈아 고르게 초당 7':(n,l)=>at(7,l,i=>i%2),'두 손 함께 초당 4':(n,l)=>at(4,l,()=>0).flatMap(([,s])=>[[0,s],[1,s]]),'왼손만 제때':n=>n.filter(x=>!x.k).map(x=>[0,x.s])};
const CHILD={'아이 45ms':.045,'아이 80ms':.08,'아이 120ms':.12};for(const[n,sd]of Object.entries(CHILD))WILD[n]=ns=>ns.map(x=>[x.k,x.s+gauss()*sd]);
const N=200,table={},stars={};
for(const x of STEPSALL){const nm=x.id+(table[x.id]?table[x.id+'b']?'c':'b':''),row=table[nm]={};for(const[n,f]of Object.entries(WILD)){let c=0;for(let j=0;j<N;j++)c+=C.half(run(x.pats,winOf(x.id),f));row[n]=Math.round(c/N*100)}}
for(const[id,x]of Object.entries(PLAYS)){const row=stars[x.name]={};for(const[n,f]of Object.entries(WILD)){const c=[0,0,0];for(let j=0;j<300;j++){const g=run(barsOf(x),winOf(id),f);c[C.starsOf({...g,pass:C.played(g)})-1]++}row[n]=c.map(v=>Math.round(v/3)).join('/')}}
console.log('걸음 하나에서 반을 넘는 비율(%)');console.table(table);console.log('별 하나/둘/셋(%)');console.table(stars);
for(const x of Object.values(table))assert(x['아이 80ms']>=95);
for(const x of Object.values(stars))for(const n of Object.keys(WILD).slice(0,6))assert(x[n].endsWith('/0'),'마구 두드려 별 셋 '+n);

/* ── 흐름 ── 느려서 다섯으로 나눠 함께 돌릴 수 있다: node rhythm.test.mjs 1 … 5 (없으면 모두). 1 마흔 단계, 2 말과 멈춤, 3 연주하기와 준비 말, 4 반주 파일, 5 레벨 한 판 */
const ON=k=>!process.argv[2]||process.argv[2]===k;
const el=()=>{const c=new Set(),o={hidden:true,textContent:'',innerHTML:'',style:{setProperty(){}},dataset:{},attr:{},setAttribute(k,v){o.attr[k]=v},toggleAttribute(){},offsetWidth:100,querySelectorAll:()=>[],addEventListener(){},insertAdjacentHTML(p,h){o.innerHTML=h},remove(){},scrollTo(){},classList:{toggle:(k,v=!c.has(k))=>{v?c.add(k):c.delete(k)},add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)}};return o};
const els={},W=globalThis,KEEP={},OLD={pass:{'1-1':true,'2-1':true,song1:true,'g1-1':true},star:{'1-1':3,'2-1':2,song1:1,'g1-1':2,'g2-1':1},box:{p1:true,p2:true},seen:{'1-1':true},fails:{'2-2':1},inst:{},sign:{'1-1':true,'1-4':true},look:'음표',log:[{id:'1-1'}]};
KEEP['teumtak-5']=JSON.stringify(OLD);KEEP['drum-calib']='0.12';
W.window=W;W.location={search:'?test',hostname:'localhost'};W.innerWidth=1180;W.innerHeight=820;W.addEventListener=()=>{};W.requestAnimationFrame=()=>{};W.setInterval=()=>{};W.setTimeout=()=>{};W.matchMedia=()=>({matches:false});W.getComputedStyle=()=>({});W.localStorage={getItem:k=>KEEP[k]??null,setItem:(k,v)=>{KEEP[k]=v},removeItem(){}};W.document={documentElement:el(),getElementById:i=>els[i]??=el(),addEventListener(){}};
const V=W.stub={arms:[{},{}],hits:[],away:[],cuts:[]};const STUB=`const s=globalThis.stub;export const arms=s.arms,strike=(k,t)=>s.hits.push([k,t]),struck=()=>{},mood=()=>{},setPads=()=>{},press=()=>{},layout=()=>{},away=k=>s.away.push(k),setInst=()=>{},CUT={full:.4,hold:.5,end:.95},cut=e=>s.cuts.push(e),grow=a=>{s.grow=a},hitInst=()=>{},hatY=()=>200,join=()=>{},draw=(t,B,w,b,sc)=>{s.sc=sc},loadTiger=async()=>{}`;
registerHooks({resolve:(s,c,n)=>s==='./stage.js'?{url:'stub:stage',format:'module',shortCircuit:true}:n(s,c),load:(u,c,n)=>u==='stub:stage'?{format:'module',source:STUB,shortCircuit:true}:u.endsWith('.js')?n(u,{...c,format:'module'}):n(u,c)});
/* 움직임이 끝나면 투명한 채로 남는 것까지 흉내 낸다 */
{const e=els.num=el();e.live=0;e.animate=()=>{e.live++;return{cancel(){e.live--}}}}
await import('./game.js');const G=window.game,T=G.snd.test,DT=1/60;T.t=1000;
/* 옛 진도: 별과 통과와 옛 상자가 그대로. 열려 있던 노래도 */
assert.deepEqual([G.P.pass,G.P.star,G.P.look,G.P.calib,G.P.box],[OLD.pass,OLD.star,'음표',.12,OLD.box]);assert.deepEqual(G.P.had,{0:true});
{const p=[1,2,3,4,5,6,7],o=(b,pass={},new_=[])=>{const box=Object.fromEntries([...b.map(x=>['p'+x,true]),...new_.map(x=>[x,true])]);return[0,1,2,3,4].map(i=>+C.stepOpen(i,{box,pass,had:C.hadOf({box,pass})})).join('')};assert.deepEqual([o([]),o([1,2,3]),o([4,5]),o(p),o(p,{'g2-4':true})],['10000','11000','10100','11110','11111']);assert.deepEqual(C.hadOf({pass:{}}),{});
 const n=k=>{const box=Object.fromEntries(ids.slice(0,k).map(x=>[x,true]));return[0,1,2,3,4].map(i=>+C.stepOpen(i,{box,pass:{}})).join('')};const at=x=>ids.indexOf(x);assert.deepEqual([n(0),n(at('n2-6')),n(at('n2-7')),n(at('n3-6')),n(at('n4-7')),n(at('n4-8')),n(at('n5-6')),n(40)],['00000','00000','10000','11000','11000','11010','11010','11110'])}
/* 첫 화면에서 연습, 연주하기, 더 신나게로. 집 단추로 돌아온다. 앞의 판에서 쌓은 번호와 별이 그대로 보인다 */
const press=d=>els.menu.onclick({target:{closest:()=>({dataset:d})}}),tabTo=t=>{T.t+=1;els.home.onclick();if(!els.home.hidden)els.home.onclick();assert(els.home.hidden&&!els.adultBtn.hidden&&els.title.hidden&&els.map.hidden&&els.main.hidden&&!els.menu.hidden);way(t)},way=t=>{if(t==='play')press({go:t});else{G.setTab(t);G.enter('home')}}, /* 마흔 단계와 더 신나게는 첫 화면에 단추가 없다 */
 next=()=>els.say.onclick({target:{closest:x=>x==='#next'},timeStamp:0}),settle=()=>{T.t+=.5;if(els.say.textContent===C.JOY&&!els.say.classList.contains('no'))next();for(let i=0;i<360;i++){T.t+=DT;G.step(T.t)}};
assert(['data-go="prac"','data-go="play"'].every(x=>els.menu.innerHTML.includes(x))&&!els.menu.innerHTML.includes('신나게')&&els.menu.innerHTML.split('<button').length===3,'첫 화면에는 단추 둘');tabTo('prac');
{const n=()=>[...els.menu.innerHTML.matchAll(/class="num([^"]*)" data-id="(n[\d-]+)".*?>([\d-]+)</g)].map(x=>x[3]+x[1]),s=()=>(els.menu.innerHTML.match(/class="shape"/g)||[]).length;
 /* 도형 다섯이 먼저, 고르면 그 도형의 번호만. 집 단추로 한 칸씩 돌아온다 */
 assert(s()===5&&!n().length&&els.title.textContent==='연습'&&!els.home.hidden&&els.adultBtn.hidden&&G.sel==='n1-1');texts();press({shape:'1'});assert.deepEqual(n(),['2-1','2-2','2-3','2-4','2-5 mix','2-6','2-7','2-8','2-9 mix']);assert.equal(s(),0);texts();way('prac');press({shape:'0'});assert.deepEqual(n(),['1-1 next','1-2','1-3','1-4 mix','1-5','1-6','1-7','1-8 mix']);
 T.t+=1;els.home.onclick();assert(s()===5&&!els.home.hidden);els.home.onclick();assert(els.home.hidden)}
const locked=()=>els.menu.innerHTML.split('<button').slice(1).map(x=>x.includes('disabled')?'x':x.includes('data-shape')?x.match(/>([\d-]+)</)[1]+'@'+x.match(/data-shape="(\d)"/)[1]:'o');
/* 긴 노래의 그림과 그 아래 도형 다섯, 두 벌. 앞의 판에서 친 꼬마 호랑이는 열려 있다 */
press({go:'play'});{assert.deepEqual(locked(),['o','1-4@0',...Array(10).fill('x')]);texts()}
/* 다음에 열릴 곡 하나에만 다음에 할 번호: 그 번호를 누르면 그 연습이 있는 곳으로 */
{const was=G.P;G.P=G.fresh();G.goHome();tabTo('play');assert.deepEqual(locked(),['x','1-4@0',...Array(10).fill('x')]);G.P.box=Object.fromEntries(ids.slice(0,ids.indexOf('n4-1')).map(x=>[x,true]));G.P.star={'s1-1':2};G.goHome();assert.deepEqual(locked(),['x','o','o','o','4-3@3','x','x','o','o','o','x','x']);assert.equal(els.menu.innerHTML.split('<button')[2].split('class="gold"').length,3);press({shape:'3'});assert(els.title.textContent==='연습'&&els.menu.innerHTML.includes('>4-3<'));G.P=was;tabTo('play')}
way('prac');assert.equal(els.title.textContent,'연습');tabTo('more');assert(els.map.innerHTML.includes('data-id="5-8"')&&G.sel==='1-2'&&!els.main.hidden&&els.menu.hidden&&els.go.innerHTML==='시작');texts();await G.start('g1-2');assert.equal(G.mode,'home','닫힌 단계');tabTo('prac');press({shape:'0'});press({id:'n1-2'});await null;await null;assert(G.mode==='play'&&G.run.id==='n1-2','번호를 누르면 바로 시작');G.goHome();assert(els.menu.innerHTML.includes('>1-2<'),'나오면 그 도형의 번호로');
/* 화면과 화면 읽기에 나가는 글 모두 */
function texts(){for(const[k,e]of Object.entries(els))for(const x of[e.textContent,e.innerHTML,...Object.values(e.attr)].map(String))assert(!FRUIT.test(x.replace(/<h2>알아[^]*/,'')),k+'에 과일 이름 '+x.match(FRUIT));
 /* 단계 이름 도개걸윷모는 어른 화면에만 */
 for(const[k,e]of Object.entries(els))if(k!=='adult')for(const x of[e.textContent,e.innerHTML,...Object.values(e.attr)].map(String))assert(!STEP.test(x),k+'에 단계 이름 '+x.match(STEP))}
assert(['걸이 열렸어!','호랑이 도 시작','>모<','윷을 끝내면'].every(x=>STEP.test(x)));
/* 한 판. how(음) → 어긋남 또는 null. more 걸음마다 더 치기를 몇 번 누르나. 말과 두 단추에서만 서고, 음은 늘 화면 오른쪽 끝에서 들어온다 */
let gone=-9;
/* wait: 말풍선마다 기다렸다 누르는 초. 기다린 만큼 앞의 소리의 때를 밀어, 소리와 음을 노래의 때로 견준다 */
let taps=0,wait=.5,more=0,before=0;const pickOf=c=>els.say.onclick({target:{closest:x=>x==='[data-c]'&&{dataset:{c}}},timeStamp:0});
async function play(id,how,each){taps=0;let z=null,picks=0,left=more;const cues=new Set(),known=before=ids.filter(x=>G.P.box[x]).length;const slide=r=>{if(z!=null&&r.t0!==z){for(const x of T.log)x[1]+=r.t0-z;for(const x of V.hits)x[1]+=r.t0-z}z=r.t0};if(G.mode!=='home')G.goHome();T.log.length=0;await G.start(id);const t0=T.t,bars=[],says=new Set(),seen=new Set(),done=new Set();let last=null,pop=9;
 while(G.mode==='play'&&T.t<t0+(wait>9?9999:400)){T.t+=DT;G.step(T.t);if(await each?.(T.t,G)){seen.clear();done.clear();z=null;continue}const r=G.run;if(!r||G.mode!=='play')break;if(r.halt){const h=r.halt,n=T.log.length,bar=r.last,sum=JSON.stringify(r.g),x=els.say;assert(r.plan&&r.bars[bar].ask&&x.textContent===C.ASK&&!x.classList.contains('no')&&x.classList.contains('slim')&&x.innerHTML.split('data-c=').length===3&&els.main.hidden&&els.skip.hidden,'두 단추');says.add(C.ASK);hear();
   pickOf('next');assert(r.halt===h,'뜨자마자 넘어감');for(let i=0;i<(wait>9?wait:1);i++)G.step(T.t+=wait>9?1:.5);G.tap(0,T.t);G.tap(1,T.t);next();assert(r.halt===h&&r.last===bar&&JSON.stringify(r.g)===sum&&T.log.slice(n).every(l=>!['박','쿵','덕','가락','베이스'].includes(l[0])),'두 단추에서 저절로 넘어감');
   picks++;const c=left-->0?'more':(left=more,'next');bars.push(c);pickOf(c);assert(!r.halt&&(c==='more')===(r.bars[bar+1].role==='count'));gone=T.t;last=null;slide(r);seen.clear();done.clear();continue}
  slide(r);if(r.ended!==1&&r.last>=0&&!r.q.length&&T.t-r.t0>(r.last+1)*4*r.spb-.05){r.ended=1;hear()}const s=T.t-r.t0;assert.equal(els.skip.hidden,!(r.talk&&r.plan&&r.cur.role==='ready'&&!r.cur.turn),'건너뛰기는 연습에서 말이 떠 있을 때만');if(r.cur&&r.cur!==last){last=r.cur;if(!(last.role==='prac'&&last.ask&&/^(more|next)$/.test(bars.at(-1))))bars.push(last.role)}
  assert(els.num.live===+/\d/.test(els.num.textContent),'앞 숫자의 움직임이 남아 글이 안 보임');
  /* 신호가 뜬 마디: 마친 연습이 0이면 말, 1~3이면 숫자 자리의 짧은 말, 4부터는 숫자만. 북은 이미 제 색 */
  if(r.cur?.turn?r.talk&&els.say.textContent===C.TURN:r.cur?.cue?els.num.textContent===r.cur.cue:r.cur?.role==='count'&&els.num.textContent==='3'&&bars.at(-2)==='listen'){cues.add(r.cur.i);assert(!G.btns.includes(0)&&(r.cur.turn?known===0:known>0&&r.cur.cue===C.CUES[known-1]),'신호의 북과 꼴 '+known)}
  if(!els.say.classList.contains('no'))says.add(els.say.textContent);if((!els.say.classList.contains('no')||els.num.textContent)&&r.notes.some(n=>!n.st&&G.childs(n)&&n.bar>=(r.resume??0)&&Math.abs(n.s-s)<=(n.win??r.win)))assert.fail('칠 때 글이 가림');
  /* 글과 기호는 함께 있지 않는다: 글이 떠 있으면 지난 음은 그리지 않고(clear), 올 음은 아직 화면 오른쪽 밖에 있다(보이는 것은 앞으로 4.25박 + 음의 반) */
  {const text=!els.say.classList.contains('no')||!!els.num.textContent;assert.equal(!!V.sc.clear,text,'글이 있는데 기호를 그림');if(text)gone=T.t;else if(T.t-gone<.2)for(const n of V.sc.notes)assert(n.s<s||(n.s-s)/r.spb>4.27,`글이 옅어지는 동안(.2초) 기호가 들어옴 ${n.b.role} ${(n.s-s)/r.spb}`);if(text)for(const n of V.sc.notes)assert(n.s<s||(n.s-s)/r.spb>4.5,`글과 기호가 함께 ${els.say.textContent}${els.num.textContent} ${n.b.role} ${(n.s-s)/r.spb}`)}
  if(r.talk){const k=r.talk,n=T.log.length;assert(els.say.innerHTML.includes('id="next"')&&els.say.classList.contains('slim')&&!els.say.classList.contains('no')&&!r.hold);G.tap(1,k.t+.3);assert(r.talk===k,'뜨자마자 넘어감');if(T.t-k.t>=wait){const x=JSON.stringify(r.cur.tally);G.tap(0,T.t);G.tap(1,T.t);taps++;assert(!r.talk&&T.log.length===n&&JSON.stringify(r.cur.tally)===x&&els.say.classList.contains('no'),'넘긴 터치를 침');slide(r);gone=T.t}else if(wait>9)T.t+=1;continue}
  for(const n of V.sc.notes)if(!V.sc.clear&&!seen.has(n)){seen.add(n);if(r.cur&&!n.st&&s>1)pop=Math.min(pop,(n.s-s)/r.spb)}
  for(const n of r.notes){if(n.st||done.has(n)||!G.childs(n)||n.bar<(r.resume??0))continue;const d=how(n);if(d!=null&&s>=n.s+d-1e-6){done.add(n);G.tap(n.k,Math.max(r.t0+n.s+d,T.t-DT))}}}
 if(C.practice(id)){const b=bars.join(' ');assert(!/listen (in )?prac|ready in prac/.test(b)&&(G.mode!=='result'||(b.match(/count in prac/g)||[]).length>=cues.size),id+' 숫자 없이 아이 차례 '+b);assert.equal(cues.size,b.split(/listen (?!listen)/).length-1,id+' 신호의 수 '+b)}
 texts();return{mode:G.mode,cues:[...cues],bars:bars.join(' '),says:[...says],sec:+(T.t-t0).toFixed(1),pop,picks,log:G.P.log.at(-1),mo:!!G.res?.mo}}
const len=[],BOX=Object.fromEntries(ids.map(x=>[x,true])),BYE=' bye bye',KNOW={sign:{dung:true}},fresh=()=>Object.assign(G.fresh(),structuredClone(KNOW));
/* 자료(lesson)에서 기다리는 차례. miss 반을 못 맞힘: 격려, 다시 보기, 한 번 더. more 더 치기의 수 */
const want=(id,{miss,more=0}={})=>C.lesson(C.practice(id)).flatMap(x=>{const again=['in',...x.again.map(()=>'listen'),...before<1?['ready']:[],'count','in'],p=x.pats.map(()=>'prac');return[...x.head.filter(h=>h.say).map(()=>'ready'),...again,...p,...miss?['ready',...again,...p]:[],...Array(more).fill(['more','count','in',...p]).flat(),'next']}).join(' ')+BYE;
const heads=id=>[...new Set([...C.lesson(C.practice(id)).flatMap(x=>x.head.map(h=>h.say).filter(Boolean)),...before<1?[C.TURN]:[],C.ASK,C.JOY])];
/* 새 리듬은 소개 한 줄, 시범 한 마디, 아이 네 마디. 묶음은 시범 한 번, 아이 두 번 */
for(const p of PRACTICE){const L=C.lesson(p);assert.equal(L.length,p.sets?3:p.parts.length);L.forEach((x,i)=>{const s=x.head.filter(h=>h.say).map(h=>h.say);if(p.sets){assert.deepEqual(s,i?[]:[C.MIX]);assert.deepEqual(x.pats,[...p.sets[i],...p.sets[i]]);assert.deepEqual(x.again.map(h=>h.pat),p.sets[i])}else{assert.deepEqual(s,[...p.id==='n1-1'?[C.HELLO]:[],p.parts[i].say]);assert(x.again.length===1&&x.pats.length===4&&x.pats.every(q=>q===p.parts[i].pat))}})}
/* 처음 만나는 말은 덕, 쉬기, 쿵, 덩에 한 번씩. 나머지 소개에는 없다 */
{const f=re=>PARTS.filter(x=>re.test(x.say)).map(x=>x.no).join();assert.deepEqual([f(/덕이야/),f(/쿵이야/),f(/빈칸/),f(/겹치면 덩/),f(/해 봤지/)],['1-1','1-3','1-2','2-6','1-3b']);assert.deepEqual(PARTS.filter(x=>x.pic!=null).map(x=>x.no+':'+x.pic),['1-1:1','1-3:0','2-6:2'])}
/* 반주와 가락과 박 소리가 치는 음과 맞는가: 마디 안의 자리를 모아, 허락된 자리에서 가장 멀리 벗어난 것(초)과 마디마다의 박 소리 수 */
const fit={};function hear(kind){const r=G.run;if(!r)return;for(const[n,at]of T.log){if(!['박','센다','가락','베이스','북','징','꽹과리'].includes(n))continue;const x=(at-r.t0)/r.spb,i=Math.floor(x+1e-6),B=r.bars[i>>2];if(!B||x<0)continue;
  const y=x-(i>>2)*4,slots=C.swings(B.pat)?[0,2/3,1]:[0,.5,1],f=y-Math.floor(y+1e-6),d=Math.min(...slots.map(s=>Math.abs(f-s)))*r.spb;const k=B.pat.label;const o=fit[k||'빈 마디']??={'가장 어긋남(초)':0,소리:0,박:new Set()};o['가장 어긋남(초)']=Math.max(o['가장 어긋남(초)'],+d.toFixed(4));o.소리++;if(n==='박')o.박.add(+y.toFixed(2))}}
if(ON('1')){
/* 마흔 단계를 차례로: 말과 단추, 상자에서 번호, 새 단계가 열리면 도형, 그다음에야 단추. 도전하기는 다음 연습 */
G.P=fresh();const NEWAT=Object.fromEntries(PRACTICE.filter(p=>p.sets).map(p=>[p.id,['세모','네모','오각형','육각형','하트'][C.groupOf(p.id)]]));
for(const[i,id]of ids.entries()){const mix=C.practice(id).sets;
 for(const[kind,how]of[['잘함',()=>0],['0.1초 늦음',()=>.1],['안 침',()=>null]]){if(kind!=='안 침'&&G.P.box[id])delete G.P.box[id];more=kind==='0.1초 늦음'?1:0;let zoom=new Set(),bad=0;const a=await play(id,how,(t,G)=>{const b=G.run?.cur;if(!b||G.run.halt)return;const g=[0,1].filter(k=>V.grow[k]).join('');if(g)zoom.add(b.role+g);if(b.role!=='in'&&g!==(b.role==='listen'?[0,1].filter(k=>b.pat[k].length).join(''):''))bad++});
  assert.equal(a.bars,want(id,{miss:kind==='안 침',more}),id+kind);more=0;assert(!bad&&!V.grow.some(Boolean)&&[...zoom].every(x=>/^(in|listen)/.test(x)),id+' 북이 커지는 때 '+[...zoom]);
  assert(a.mode==='result'&&G.P.box[id]&&!els.home.hidden&&els.main.hidden&&els.box.hidden&&els.say.textContent===C.JOY&&!els.say.classList.contains('no')&&els.say.innerHTML.includes('id="next"'));
  assert(a.pop>4,id+' 음이 갑자기 나타남 '+a.pop);{const s=new Set(a.says);assert(heads(id).every(x=>s.delete(x))&&[...s].every(x=>kind==='안 침'&&C.CHEER.slice(0,2).includes(x))&&(kind!=='안 침'||s.size),id+' 말 '+a.says)}assert(!G.P.star[id]&&!G.P.pass[id]);if(kind!=='안 침')assert(a.log.hit===a.log.tot,id+JSON.stringify(a.log));
  const shape=kind==='안 침'?null:NEWAT[id];
  /* 즐겁다는 말은 누를 때까지 몇 분이고 기다린다. 뜨자마자 누른 것은 세지 않는다 */
  next();for(let i=0;i<300;i++)G.step(T.t+=1);assert(els.box.hidden&&els.main.hidden&&!els.say.classList.contains('no'),'즐겁다는 말이 저절로 넘어감');next();assert(els.say.classList.contains('no'));{const o=[];for(let i=0;i<360;i++){T.t+=DT;G.step(T.t);const x=[!els.box.hidden?els.box.innerHTML.match(/>([\d-]+)</)[1]:'',els.box.hidden?'':els.box.innerHTML.match(/badge" .*?aria-label="(.*?)"/)?.[1]??'',els.main.hidden?'':'단추'].join('');if(x!==o.at(-1))o.push(x)}const no=C.noOf(id);assert.deepEqual(o,shape?['',no,no+shape,no+shape+'단추']:['',no,no+'단추'],id);assert(els.box.innerHTML.includes('num mix')===!!mix)}
  assert(!els.prac.hidden&&els.prac.innerHTML.endsWith('성장하기')&&els.go.innerHTML.startsWith('도전하기')&&(els.say.textContent==='새 연주가 열렸어!'&&!els.say.classList.contains('no'))===!!shape&&els.stars.hidden,id+' 상자 '+els.say.textContent);
  if(kind==='0.1초 늦음')continue;(len[i]??={번호:C.noOf(id)})[kind]=a.sec}
 for(let i=0;i<300;i++)G.step(T.t+=1);assert(G.mode==='result','저절로 넘어감');els.go.onclick();await null;await null;assert(G.mode==='play'&&G.run.id===(ids[i+1]||'s1-1'),id+' 도전하기 '+G.run.id);G.goHome();assert(JSON.parse(KEEP['teumtak-5']).box[id])}
}
if(ON('2')){
/* 성장하기는 했던 것 다시. 상자와 진도는 그대로. 끝까지 다 해도 앞의 판의 것은 남는다 */
{await play('n3-2',()=>0);const was=JSON.stringify([G.P.box,G.P.pass,G.P.star]);settle();els.prac.onclick();await null;await null;assert(G.mode==='play'&&G.run.id==='n3-2','성장하기');await play('n3-2',()=>null);assert.equal(JSON.stringify([G.P.box,G.P.pass,G.P.star]),was);G.goHome()}
/* 첫 화면으로. 단추가 나오기 전에는 북을 쳐도 넘어가지 않는다 */
{G.P=fresh();await play('n1-1',()=>0);T.t+=.5;els.go.onclick();await null;assert.equal(G.mode,'result');els.home.onclick();assert(G.mode==='home'&&els.home.hidden&&els.box.hidden&&G.sel==='n1-2'&&els.say.classList.contains('no'));
 /* 마지막 가락이 울리는 동안 눌러도 가락은 끝까지 가고, 말은 다시 뜨지 않고, 상자는 악보가 비켜난 뒤에 */
 let k=0;const a=await play('n1-1',()=>0,(t,G)=>{const b=G.run?.cur;if(!k&&b?.leave===undefined&&b?.role==='bye'&&t-G.run.t0-b.i*4*G.run.spb>1){k=1;next();assert(els.say.classList.contains('no'));return true}else if(k)assert(els.say.classList.contains('no')&&els.box.hidden,'다시 뜸')});assert(k&&a.mode==='result'&&a.bars.endsWith('bye bye')&&els.say.classList.contains('no'));for(let i=0;i<120;i++)G.step(T.t+=DT);assert(!els.main.hidden&&!els.box.hidden)}
/* 그 걸음만 반을 못 맞히면 그 걸음에서만 격려. 반을 딱 맞히면 격려 없이. 더 치기에서는 못 맞혀도 바로 두 단추 */
{G.P=fresh();const L=C.lesson(C.practice('n1-3')),a=await play('n1-3',n=>G.run.step?0:null),[p,q]=want('n1-3').split(/(?<=next) /),r=want('n1-3',{miss:true}).split(/(?<=next) /);assert.equal(a.bars,[r[0],q,want('n1-3').split(/(?<=next) /)[2]].filter(Boolean).join(' '));assert.equal((await play('n1-5',n=>n.k?null:0)).bars,want('n1-5'));
 more=2;const m=await play('n2-1',n=>G.run.again?null:0);assert.equal(m.bars,want('n2-1',{more:2}));more=0}
/* 셋째 말은 딱 맞은 음이 있을 때만: 걸음마다 첫 음 하나만 딱, 또는 늦게 */
for(const[d,on]of[[0,true],[.1,false]]){G.P=fresh();const a=[];for(const id of['n1-4','n2-5'])a.push(...(await play(id,n=>n.b.role==='prac'&&!n.b.no&&n.beat<1?d:null)).says);assert.equal(a.includes(C.CHEER[2]),on,'딱 맞을 때 '+d)}
/* 넘어가기: 말이 떠 있을 때 바로 아이 차례로. 연습을 건너뛰어 상자가 열리지는 않는다 */
{let k=0;const a=await play('n1-3',()=>0,(t,G)=>{if(G.run?.talk){k++;els.skip.onclick();assert(!G.run.talk&&els.skip.hidden);return true}});assert(k===2&&a.picks===2&&a.mode==='result'&&!a.bars.includes('listen')&&a.bars.split('prac').length===9&&a.log.hit===a.log.tot,'넘어가기 '+a.bars)}
/* 말풍선과 두 단추마다 5분을 기다려도 박, 가락, 음이 그대로 맞고 점수에 세지 않는다. 기다리는 동안 소리는 없다 */
{const n=[];for(const id of['n1-1','n1-3','n1-4','n5-7','g1-1','g2-2']){G.P=Object.assign(fresh(),{box:/^n1-[13]/.test(id)?{}:BOX});let len=0,k=null;const b=await play(id,()=>0),c=taps+b.picks;wait=300;if(/^n1-[13]/.test(id))G.P.box={};const e=await play(id,()=>0,(t,G)=>{const x=G.run?.talk;if(x&&x===k)assert.equal(T.log.length,len,'기다리는 동안 소리');k=x;len=T.log.length});wait=.5;assert(taps+e.picks===c&&e.bars===b.bars&&e.log.hit===e.log.tot&&e.mode==='result'&&e.sec>c*300&&Math.abs(e.log.m)<.02,id+' 5분씩 '+JSON.stringify(e));n.push([id,c])}console.log('누르는 횟수(잘 칠 때)',n.join(' / '))}
/* 말풍선과 두 단추에서 멈춤, 다른 앱에 다녀오기 */
{G.P=fresh();const b=await play('n1-3',()=>0);G.P.box={};let k=0;const e=await play('n1-3',()=>0,async(t,G)=>{const x=G.run?.talk||G.run?.halt;if(x&&!x.went){x.went=1;k++;const w=els.say.textContent;G.pause();G.tap(0,t+1);if(G.run.halt)pickOf('next');assert((G.run.talk||G.run.halt)===x);T.t+=9;await G.resume();G.step(T.t+=DT);assert((G.run.talk||G.run.halt)===x&&els.say.textContent===w&&!els.say.classList.contains('no'),'그 자리에서 이어짐');T.log.length=0;return true}});assert(k===6&&e.picks===2&&e.log.hit===e.log.tot&&e.bars===b.bars,'멈춤 '+JSON.stringify([k,e]))}
for(const role of['ready','listen','prac','bye']){G.P=G.fresh();let k=0;const a=await play('n1-1',()=>0,async(t,G)=>{const r=G.run;if(!k&&r?.cur?.role===role&&!r.halt&&t-r.t0-r.cur.i*4*r.spb>1){k=1;G.pause();T.t+=9;await G.resume();T.log.length=0;return true}});assert(k&&a.mode==='result'&&G.P.box['n1-1'],role+' 멈춤')}
/* 덩을 연습에서 만났으면 노래에서 다시 소개하지 않는다 */
{const box=BOX;G.P=Object.assign(G.fresh(),{box});let a=await play('g1-1',()=>0);assert.deepEqual(a.says,[C.TIPS.dung.say,'이제 노래야!']);a=await play('g1-1',()=>0);assert.deepEqual(a.says,['이제 노래야!']);assert(a.bars.startsWith('song song song song'));G.P=Object.assign(G.fresh(),{box});await play('n2-6',()=>0);assert.deepEqual((await play('g1-1',()=>0)).says,['이제 노래야!'])}
/* 연습의 끝: 가락이 끊기지 않고, 호랑이의 덩과 즐겁다는 말, 그다음 악보가 비켜난 뒤 상자 */
{G.P=fresh();V.away.length=0;let R;const a=await play('n1-1',()=>0,(t,G)=>{R=G.run??R}),B=Object.values(R.bars).filter(b=>b.role==='bye'),at=(n,x)=>T.log.some(l=>l[0]===n&&Math.abs(l[1]-x)<1e-6),t=i=>R.t0+i*4*R.spb;assert.equal(B.length,2);
 for(const b of B)assert(at('베이스',t(b.i))&&at('가락',t(b.i))&&at('박',t(b.i)),'마무리의 가락');assert(at('쿵',t(B[0].i))&&at('덕',t(B[0].i))&&V.hits.some(([k,x])=>Math.abs(x-t(B[0].i))<1e-6));
 assert(V.away[0]<.01&&V.away.at(-1)===1&&V.away.every((x,i)=>!i||x>=V.away[i-1])&&a.mode==='result','악보가 비켜남');assert(els.say.textContent===C.JOY)}
/* 시범에 바로 이어지는 첫 음은 조금 빨리 쳐도 맞는다 */
G.P=fresh();for(const id of['n1-1','n5-6','n5-7'])for(const d of[-.1,.1]){const a=await play(id,()=>d);assert(a.log.hit===a.log.tot,id+' 첫 음 '+d+JSON.stringify(a.log))}
/* 호랑이는 늘 정박: 아이가 제때, 늦게, 마구 치든 안 치든 악보의 음마다 한 번, 그때에 친다. 북소리는 새로 나지 않는다 */
{const at=async(id,how)=>{G.P=Object.assign(fresh(),{box:BOX,pass:{'g1-4':true}});V.hits.length=0;let R;const a=await play(id,how,(t,G)=>{R=G.run??R}),rel=(k,t)=>k+' '+t.toFixed(4),want=R.notes.filter(n=>!n.b.hide||n.b.out!=null).map(n=>rel(n.k,n.s)).sort(),got=V.hits.map(([k,t])=>rel(k,t-R.t0)).sort();assert.deepEqual(got,want,id+' 정박');return got};
 for(const id of['g1-1','g2-3','g2-4','g1-5']){const a=await at(id,()=>0);for(const how of[()=>null,()=>.2,n=>(n.beat*7.3%1-.5)*.3])assert.deepEqual(await at(id,how),a,id+' 터치에 따라 달라짐')}
 for(const id of ids)await at(id,()=>null);await at('g1-3',()=>null);assert(!T.log.some(x=>['쿵','덕'].includes(x[0])),'안 친 북소리')}
/* 멈췄다 이어도, 멈추고 나가도 */
for(const at of[.5,1.5,2.4,3.96,4.5]){let k=0;const a=await play('n4-6',()=>0,async(t,G)=>{const r=G.run;if(!k&&r&&(t-r.t0)/(4*r.spb)>=at){k=1;G.pause();T.t+=30;await G.resume();return true}});assert(k&&a.mode==='result'&&a.log.hit===a.log.tot,'멈춤 '+at+JSON.stringify(a))}
{G.P=fresh();let k=0;await play('n1-1',()=>0,(t,G)=>{if(!k&&G.run?.cur?.role==='prac'){k=1;G.pause();G.goHome()}});assert(!G.P.box['n1-1']&&G.mode==='home','나가면 상자가 없다')}
}
if(ON('3')){
/* 짧은 곡: 별과 길이. 도전하기는 바로 다음 곡, 아직 닫혔으면 다음 연습. 다 치면 첫 곡으로 */
G.P=Object.assign(fresh(),{box:{...BOX}});{const sec={};for(const[i,id]of C.SHOWN.entries()){const X=PLAYS[id],a=await play(id,()=>0);assert(a.mode==='result'&&G.P.star[id]===3&&G.P.pass[id]&&a.log.hit===a.log.tot&&a.pop>4,id+JSON.stringify(a));assert.deepEqual(a.says,[(X.mini?X.name+'! ':'')+'이제 노래야!']);sec[X.name]=a.sec;settle();els.go.onclick();await null;await null;assert.equal(G.run.id,C.SHOWN[i+1]||'s1-1');G.goHome()}console.log('연주하기의 길이(초)',sec)}
G.P=Object.assign(fresh(),{box:{'n1-4':true}});await play('s1-1',()=>null);assert(G.P.star['s1-1']===1);settle();els.go.onclick();await null;await null;assert.equal(G.run.id,'n1-1');G.goHome();
/* 덩이 없는 곡에서는 덩을 소개하지 않는다 */
{G.P=Object.assign(G.fresh(),{box:{...BOX}});assert.deepEqual((await play('s1-1',()=>0)).says,['작은 별! 이제 노래야!']);assert.deepEqual((await play('s2-2',()=>0)).says,[C.TIPS.dung.say,'나비야! 이제 노래야!'])}
/* 준비 말: 마친 연습 0, 1, 2, 3, 4개. 못 맞혀서 다시 보여 준 뒤도 같고, 신호마다 숫자가 있다 */
for(let n=0;n<=5;n++)for(const how of[()=>0,()=>null]){G.P=Object.assign(fresh(),{box:Object.fromEntries(ids.slice(10,10+n).map(x=>[x,true]))});const got=new Set(),nums=new Set();const a=await play('n1-4',how,(t,G)=>{const c=G.run?.cur;if(c?.turn)got.add(c.say);if(c?.role==='count'){nums.add(c.i);if(els.num.textContent&&!/^(\d|시작)$/.test(els.num.textContent))got.add(els.num.textContent)}});
 assert.deepEqual([...got],[['네 차례야, 준비해!'],['준비됐지?'],['실력을 뽐내 봐!'],['준비!'],[],[]][n],'준비 말 '+n);assert(nums.size===(how()===0?3:6),'숫자 '+n+' '+nums.size)}
/* 긴 노래의 다른 단계도 끝까지 */
G.P=Object.assign(fresh(),{box:{...BOX}});const songs={};for(const id of ALL.filter(x=>x[3]<5)){const a=await play(id,()=>0),mo=false;assert(a.mode==='result'&&G.P.star[id]===3&&G.P.pass[id],id+JSON.stringify(a));songs[PLAYS[id].name]=a.sec;assert(els.go.innerHTML.startsWith('도전하기')&&(els.say.textContent==='새 연주가 열렸어!'&&!els.say.classList.contains('no'))===mo&&els.prac.innerHTML.endsWith('성장하기')&&els.box.hidden);G.goHome()}
for(const[id,how,star]of[['g1-5',()=>null,1],['g2-5',n=>n.bar%3?0:null,2],['g2-5',()=>0,3]]){const a=await play(id,how);assert(G.P.star[id]===star&&a.mode==='result',id+' 별 '+G.P.star[id]);songs[PLAYS[id].name]=a.sec}
assert(Object.values(songs).every(x=>x>45&&x<75));
console.log(songs)}
if(ON('4')){
/* 반주 파일: 첫 노래 마디에 파일의 첫 박이 오고, 어디서 멈췄다 이어도(머리, 가운데, 끝 마디) 그 마디의 자리부터 다시 튼다. 마지막 덩은 파일의 마지막 한 방(음악 132박)에.
   앱의 가락과 악기, 맞힌 음에 얹는 소리는 빠지고 장구와 숫자는 그대로. 노래가 나오기 전의 마디에도 박은 이어진다 */
G.P=Object.assign(fresh(),{box:BOX,pass:{'g1-4':true}});
for(const id of[...MINI,...ALL])for(const stops of['g1-5','g2-2','s1-2','s4-2'].includes(id)?[[.4],[2.5],[3.2],[5.5,11.3],[id==='s1-2'?11.2:19.2]]:[[]]){let R,k=0,seen=0;const X=PLAYS[id],mu=X.music,rate=X.bpm/mu.bpm,q=new Set(),got=[];
 const a=await play(id,()=>0,async(t,G)=>{const r=G.run;if(!r)return;R=r;const m=T.log.filter(x=>x[0]==='반주');for(;seen<m.length;seen++){const[,x,[from,rt]]=m[seen];got.push(from);assert(near(rt,rate)&&Math.abs(from+(r.t0+r.m0*4*r.spb-x)*rate-mu.at)<1e-6,id+' 노래와 악보가 어긋남 '+[stops,from])}
  for(const n of r.notes)if(n.bar>=r.m0&&n.beat%1===0)q.add(((n.s-r.m0*4*r.spb)*rate+mu.at)/(30/70)/2);
  if(k<stops.length&&(t-r.t0)/(4*r.spb)>=stops[k]){k++;G.pause();T.t+=9;await G.resume();return true}});
 assert(k===stops.length&&got.length===k+1&&a.mode==='result'&&a.log.hit===a.log.tot,id+' 끝까지 '+[stops,got]);assert((X.mini||[...q].every(x=>Math.abs(x-Math.round(x))<1e-6))&&(PLAYS[id].mini||Math.abs(Math.max(...q)-66)<1e-6),id+' 마지막 한 방 '+Math.max(...q));
 assert(!T.log.some(x=>['가락','베이스','북','징','꽹과리','빛','딱'].includes(x[0])&&x[1]<R.t0+R.bars.length*4*R.spb)&&T.log.some(x=>x[0]==='쿵'),id+' 북만');if(!stops.length)for(let b=0;b<R.m0*4;b++)if(!(R.bars[b>>2].say&&b%4))assert(T.log.some(x=>['박','센다'].includes(x[0])&&Math.abs(x[1]-R.t0-b*R.spb)<1e-6),id+' 머리의 박 '+b)}
/* 파일이 아직 안 풀려도 바로 시작한다. 노래의 첫 박 전에 풀리면 틀고, 늦으면 끝까지 앱의 가락으로(가운데서 끼어들지 않는다) */
for(const[late,on]of[[0,true],[2.5,true],[3.5,false],[99,false]]){T.wait=true;let c=0;const t=T.t;G.goHome();G.start('g1-3');for(let i=0;i<9;i++)await null;assert(G.mode==='play'&&T.t===t,'시작이 막힘');const a=await play('g1-3',()=>0,(t,G)=>{const r=G.run;if(r&&(t-r.t0)/(4*r.spb)>=late)T.wait=false});T.wait=false;const has=n=>T.log.some(x=>x[0]===n);assert(a.mode==='result'&&a.log.hit===a.log.tot&&has('반주')===on&&has('가락')===!on&&has('쿵'),'늦게 풀림 '+late)}
/* 긴 노래도 끝까지: 세 배 길이로 갈아 끼워 본다 */
{const X=PLAYS['g1-3'],was=X.bars;X.bars=[...was,...was,...was];const a=await play('g1-3',()=>0,undefined);assert(a.mode==='result'&&G.P.star['g1-3']===3&&a.sec>183&&a.sec<187,JSON.stringify(a));X.bars=was}
}
if(ON('1')){const T1={};for(const[k,o]of Object.entries(fit)){T1[k]={...o,박:[...o.박].sort().join(' ')};assert(o['가장 어긋남(초)']<1e-3,k+' 반주가 어긋남')}console.log('반주, 가락, 박 소리의 자리');console.table(T1);assert(PARTS.every(x=>fit[x.pat.label]))}
els.adultBtn.onclick();texts();
console.log('부분마다 음의 수',sizesOf);if(len.length)console.table(len);/* ── 레벨 1 작은 별: 연습 셋 ── */
if(ON('5')){
const LV=C.LV,[I1,I2,I3]=LV.sets.map(x=>x.id),BAR=4*SPB,A=['덕 / 덕 / 덕 / 덕','덕 / · / 덕 / ·'],B=['쿵 / 쿵 / 쿵 / 쿵','쿵 / · / 쿵 / ·'],CC=['쿵 / 덕 / 쿵 / 덕','쿵 / · / 덕 / ·'],WHOLE=[...A,...B,...CC,...CC,...A,...B],END='덩 / · / · / ·',before=id=>Object.fromEntries(LV.sets.slice(0,LV.sets.findIndex(x=>x.id===id)).map(x=>[x.id,true]));
assert.deepEqual(LV.sets.map(x=>x.no),['1-1','1-2','1-3']);
/* 처음부터 끝까지 한 연습. 첫 화면의 연습을 눌러 들어가고, 누르는 것은 맨 앞의 시작 한 번. how(음)은 어긋남 또는 null, act는 가운데 멈춤 */
async function level(id,how,{act,box={}}={}){const L=C.lvOf(id);G.P=Object.assign(fresh(),{box:{...before(id),...box}});G.setTab('top');G.goHome();T.log.length=0;V.away.length=V.cuts.length=0;press({go:'prac'});await null;await null;assert(G.mode==='play'&&G.run.id===id,'연습을 누르면 '+id);
 let R=G.run,cur,taps=0,said='',t0=null,moved=0;const seq=[],texts0=[],done=new Set();
 for(let i=0;i<60*400&&G.mode==='play';i++){T.t+=DT;G.step(T.t);if(G.mode!=='play')break;const r=G.run,s=T.t-r.t0;
  if(r.talk){assert(!taps&&els.say.textContent.includes('작은 별 '+L.no+'!')&&els.say.innerHTML.includes('시작'),'말칸은 번호와 시작 하나뿐');if(T.t-r.talk.t>.6){G.tap(1,T.t);taps++;t0=r.t0;T.log.length=0}continue}
  if(!taps)continue;assert(!r.halt&&!r.hold,'멈춤');if(act&&await act(r,s)){t0=r.t0;moved++;done.clear();T.log.length=0}assert(Math.abs(r.t0-t0)<1e-9,'박이 멈추거나 밀림');
  if(r.cur&&r.cur!==cur){cur=r.cur;seq.push(cur)}
  assert(els.say.classList.contains('no'),'놀이 중의 말칸');
  const text=els.num.textContent;if(text&&text!==said)texts0.push(text);said=text;
  if(text)for(const n of V.sc.notes)assert(n.s<s||(n.s-s)/r.spb>4.27,'글과 기호가 함께 '+text);
  for(const n of r.notes)if(!n.st&&!done.has(n)&&G.childs(n)&&n.bar>=(r.resume??0)){const d=how(n,r);if(d!=null&&s>=n.s+d-1e-6){done.add(n);G.tap(n.k,r.t0+n.s+d)}}}
 return{L,R,seq,taps,texts:texts0,log:[...T.log],t0,moved,end:T.t}}
const name=b=>['in','count','ready'].includes(b.role)?b.role:(b.role==='listen'?'호:':'아:')+b.pat.label,sh=a=>a.map(x=>'호:'+x),me=a=>a.map(x=>'아:'+x),names=x=>{const g=x.seq.map(name);return g[0]==='ready'?g:['ready',...g]},
 learn=a=>['in',...sh(a),'count','in',...me(a),...me(a)],join=(...a)=>['count','in',...me(a.flat()),'아:'+END],AB=[...A,...B],ABC=[...AB,...CC],
 PLAN={[I1]:['ready',...learn(A),...learn(B),...join(AB,AB)],[I2]:['ready',...learn(CC),...join(ABC,ABC)],[I3]:['ready',...join(WHOLE)]},
 CLIPS={[I1]:[[-1,3],[-1,3],[0,2],[-1,1],[2,2],[-1,1],[2,2],[2,2],[-1,5],[0,4],[12,1]],[I2]:[[-1,1],[4,2],[-1,1],[4,2],[4,2],[-1,7],[0,6],[12,1]],[I3]:[[-1,13],[12,1]]};
/* 노래의 자리: 틀기 시작하는 마디와 파일의 자리. 파일은 여는 마디 하나 뒤에 노래의 첫 마디(at) */
const at=PLAYS['s1-1'].music.at,spots=x=>x.log.filter(l=>l[0]==='반주').map(([,t,[from,rate,len]])=>{assert(rate===1);const bar=(t-x.t0)/BAR;assert(Math.abs(bar-Math.round(bar))<1e-6,'마디의 첫 박');return[Math.round(bar),+((from-at)/BAR).toFixed(4),+(len/BAR).toFixed(4)]});
/* 앞서 마친 연습 0, 1, 2개와 모두. 준비 말은 셋을 지나며 이어서 줄어든다: 1-1의 a, b 다음이 1-2의 c */
const WORD=[C.TURN,...C.CUES],T1=i=>WORD[i]?[WORD[i],'1','시작']:['3','2','1','시작'],J=c=>[c,'1','시작'];
for(const known of[0,1,2,40])for(const id of[I1,I2,I3]){const x=await level(id,()=>0,{box:Object.fromEntries(ids.slice(0,known).map(k=>[k,true]))}),last=id===I3;assert.equal(x.taps,1);assert.deepEqual(names(x),PLAN[id],'차례 '+id);const bars=Object.values(x.R.bars);
 /* 아이와 호랑이가 치는 모든 마디에 맞는 노래의 자리, 빈 마디마다 여는 마디 */
 const sp=spots(x);assert.deepEqual(sp.map(q=>q.slice(1)),CLIPS[id],'노래의 자리 '+id);
 for(const b of bars.filter(b=>b.role==='in'))assert(b.clip?.[0]===-1&&sp.some(q=>q[0]===b.i&&q[1]===-1),'빈 마디의 노래 '+b.i);
 for(const b of bars.filter(b=>['listen','prac','song'].includes(b.role))){const q=sp.findLast(q=>q[0]<=b.i);assert(q&&b.i<q[0]+q[2],'노래 없는 마디');assert.equal(b.pat.label,[...WHOLE,END][q[1]+b.i-q[0]],'마디와 노래 '+b.i)}
 /* 박: 시작부터 덩까지 박마다 박 소리, 숫자, 노래 가운데 하나는 있다 */
 const lastBar=bars.at(-1).i,ding=x.t0+lastBar*BAR,on=b=>sp.some(q=>b/4>=q[0]&&b/4<q[0]+q[2]),hit=new Set(x.log.filter(l=>['박','센다'].includes(l[0])).map(l=>Math.round((l[1]-x.t0)/SPB*1e3)/1e3));for(let b=4;b<=lastBar*4;b++)assert(on(b)||hit.has(b),'박이 빔 '+b/4);
 for(let i=1;i<lastBar;i++)if(bars[i].role!=='song')for(let b=0;b<4;b++)assert(hit.has(i*4+b),'박 소리 '+i);
 /* 끝: 덩에 호랑이의 북 둘, 베이스 하나, 가락 넷. 그 뒤로 새 소리는 없다 */
 assert(!x.log.some(l=>l[1]>ding+.1),'덩 뒤의 소리');{const m=x.log.filter(l=>['가락','베이스','북','징','꽹과리','빛'].includes(l[0]));assert(m.length===5&&m.every(l=>Math.abs(l[1]-ding)<1e-6),'끝 화음 '+m.length);for(const k of['쿵','덕'])assert(x.log.some(l=>l[0]===k&&Math.abs(l[1]-ding)<1e-6),'호랑이의 덩')}
 const n=known+(id===I2?2:0);assert.deepEqual(x.texts,id===I1?[...T1(n),...T1(n+1),...J('이어서!')]:id===I2?[...T1(n),...J('이어서!')]:J('처음부터 끝까지!'),'글 '+id);
 /* 컷: 악보를 미는 움직임은 없고, 북면이 덮은 때에 장면이 바뀐다. 말은 덩에서 3초쯤, 상자는 1-3에서만, 그다음 단추 */
 assert(!V.away.length,'악보가 밀려 나감');assert(G.mode==='result'&&x.end-ding>.69&&x.end-ding<.75,'장면이 바뀌는 때 '+(x.end-ding));assert(V.cuts[0]<.05&&V.cuts.every((e,i)=>!i||e>=V.cuts[i-1]-DT));assert(els.say.classList.contains('no')&&els.box.hidden&&els.main.hidden);
 let word,open,two;for(let i=0;i<400;i++){G.step(T.t+=DT);const e=T.t-ding;if(!els.say.classList.contains('no'))word??=e;if(!els.box.hidden)open??=e;if(!els.main.hidden)two??=e}
 assert(V.cuts.at(-1)>=.95,'북면이 다 열림');const cuts=V.cuts.length;G.step(T.t+=DT);assert.equal(V.cuts.length,cuts);
 assert(word>2.8&&word<3.2&&els.say.textContent===x.L.done,'말의 때 '+word);assert(last?open>word+.8&&two>open+1&&two<6:open===undefined&&two>word+.8&&two<4.5,'상자와 단추의 때 '+[open,two]);
 assert(els.prac.innerHTML.endsWith('한 번 더')&&els.home.hidden&&(last?els.go.innerHTML==='처음 화면으로'&&els.box.innerHTML.includes('chest')&&els.box.innerHTML.includes('세모'):els.go.innerHTML.startsWith('다음 '+LV.sets[LV.sets.indexOf(x.L)+1].no)));texts();
 const g=G.P.log.at(-1);assert(G.P.box[id]&&g.id===id&&g.hit===g.tot&&C.opened('s1-1',G.P)===(last||known>=8),'작은 별은 1-3을 마치면 열림');if(!known)console.log('레벨 '+x.L.no+'(초)',+(ding-x.t0).toFixed(1),'마디',x.R.last+1);
 /* 한 번 더는 같은 번호, 다음은 적힌 번호, 마지막은 첫 화면 */
 els.prac.onclick();await null;await null;assert(G.mode==='play'&&G.run.id===id,'한 번 더');G.run.end();for(let i=0;i<400;i++)G.step(T.t+=DT);els.go.onclick();await null;await null;assert(last?G.mode==='home'&&els.title.hidden&&!els.menu.hidden:G.mode==='play'&&G.run.id===LV.sets[LV.sets.indexOf(x.L)+1].id,'다음')}
/* 다시 들어올 때: 아직 안 한 번호, 셋을 다 했으면 1-1. 앞의 3분짜리(lv1)를 마친 기기도 1-1부터이고, 열린 작은 별은 그대로 */
for(const[box,to]of[[{},I1],[{lv1:true},I1],[{[I1]:true},I2],[{[I1]:true,[I2]:true},I3],[{[I2]:true},I1],[{[I1]:true,[I2]:true,[I3]:true},I1]]){G.P=Object.assign(fresh(),{box});G.setTab('top');G.goHome();press({go:'prac'});await null;await null;assert.equal(G.run.id,to)}assert(C.opened('s1-1',{box:{lv1:true},pass:{}})&&!C.opened('s1-1',{box:{[I2]:true},pass:{}}));
/* 하나도 안 치면 배우는 구간마다 한 번만 다시. 이어 치기는 그대로. b만 못 하면 b만 */
{const twice=a=>[...learn(a),...learn(a)],w=(a,b)=>['ready',...a,...b,...join(AB,AB)],q=async(id,how)=>names(await level(id,how,{box:BOX}));
 assert.deepEqual(await q(I1,()=>null),w(twice(A),twice(B)));assert(G.mode==='result'&&G.P.box[I1],'못 쳐도 끝까지');assert.deepEqual(await q(I2,()=>null),['ready',...twice(CC),...join(ABC,ABC)]);assert.deepEqual(await q(I3,()=>null),PLAN[I3]);
 assert.deepEqual(await q(I1,(n,r)=>r.row===1?null:0),w(learn(A),twice(B)));assert.deepEqual(await q(I1,(n,r)=>r.row===1&&!r.again?null:0),w(learn(A),twice(B)));assert.deepEqual(await q(I1,n=>n.beat<2?0:null),w(learn(A),learn(B)),'꼭 반이면 다시 안 함');
 /* 덩을 늦게 쳐도 맞는다 */
 await level(I3,n=>n.b.end?.25:0);assert.equal(G.P.log.at(-1).hit,G.P.log.at(-1).tot,'늦은 덩')}
/* 멈췄다 이으면 그 마디의 노래부터. 북면이 커지는 사이에 멈추면 이을 때 바로 격려 장면. 파일이 늦으면 그 구간만 앱의 가락 */
{let k=0;const x=await level(I3,()=>0,{act:async(r,s)=>{if(!k&&r.cur?.role==='song'&&s/BAR>r.cur.i+.5&&r.cur.i>5){k=r.cur.i;G.pause();T.t+=5;await G.resume();return true}}});assert(k&&x.moved===1);const q=spots(x).at(-2),b=Object.values(x.R.bars).find(b=>b.clip?.[1]===13);assert.deepEqual(q,[k,k-b.i-1,13-(k-b.i)],'이어 할 자리');assert(G.mode==='result');
 let z=0;await level(I1,()=>0,{act:async(r,s)=>{if(!z&&r.cur?.end&&s-r.cur.i*BAR>.45){z=1;G.pause();for(let i=0;i<60;i++)G.step(T.t+=DT);assert(G.mode==='play'&&V.cuts.at(-1)<.4,'멈춘 동안 북면도 멈춤');await G.resume();assert(G.mode==='result','이으면 격려 장면');G.step(T.t);assert(V.cuts.at(-1)>=.39)}}}).catch(e=>{if(!/null|undefined/.test(e.message))throw e});assert(z);
 /* 북면이 커지는 사이에 그만두면 북면도 사라진다 */
 z=0;await level(I1,()=>0,{act:async(r,s)=>{if(!z&&r.cur?.end&&s-r.cur.i*BAR>.45){z=1;G.pause();G.goHome();assert(V.cuts.at(-1)===null&&G.mode==='home')}}}).catch(e=>{if(!/null|undefined/.test(e.message))throw e});assert(z);
 T.wait=true;const y=await level(I1,()=>0,{box:BOX,act:(r,s)=>{if(s/BAR>4)T.wait=false}});T.wait=false;assert(y.log.some(l=>l[0]==='베이스'));assert.deepEqual(spots(y).map(q=>q.slice(1)).slice(0,3),[[-1,3],[0,2],[-1,1]]);assert(G.mode==='result')}
}
console.log('연습 마흔 단계 모두 통과',process.argv[2]||'');
