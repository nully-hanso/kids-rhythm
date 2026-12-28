/* 연습 마흔 단계의 자료와 흐름, 상자, 연주하기: node rhythm.test.mjs
   앞은 셈만(core.js), 뒤는 무대를 빈 것으로 바꾸고 시계를 손으로 돌려 실제 game.js를 돌린다 */
import{registerHooks}from'node:module';
import assert from'node:assert/strict';
import{existsSync,readFileSync}from'node:fs';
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
{const name=pat=>PARTS.find(x=>x.pat===pat)?.no??'?';assert.deepEqual(PRACTICE.map(p=>p.id.slice(1)+' '+(p.sets?p.sets.map(s=>s.map(name).join(' + ')).join(' ▸ '):p.parts.map(x=>x.pat.label).join(' → '))),PLAN);assert.deepEqual(ids.map(C.noOf),ids.map((_,i)=>i+1),'화면의 번호는 1부터 40까지');assert.deepEqual(C.GROUPS.map(g=>g.length),[8,9,8,8,7]);assert.equal(PRACTICE.filter(p=>p.sets).length,10);
 /* 묶음은 앞에서 배운 리듬의 그 마디를 그대로 가리킨다. 도형의 끝은 늘 묶음 */
 PRACTICE.forEach((p,i)=>p.sets?.forEach(s=>s.forEach(pat=>{const at=PRACTICE.findIndex(q=>q.parts?.some(x=>x.pat===pat));assert(at>=0&&at<i,p.id+' 아직 안 배운 리듬')})));assert(C.GROUPS.every(g=>C.practice(g.at(-1)).sets));
 /* 같은 리듬이 두 번 새로 나오지 않는다 */
 assert.equal(new Set(PARTS.map(x=>JSON.stringify(x.pat))).size,PARTS.length);
 const T=1/3,b=(s,l,r)=>[l,r].forEach((h,k)=>{const g=C.beats(s)[k];assert(g.length===h.length&&g.every((x,i)=>near(x,h[i])),s)});b('덩 / · / ·덕 / 쿵~덕',[0,3],[0,2.5,3+2*T]);b('쿵덕쿵덕 / ·덕쿵덕 / 쿵덕덕 / 쿵쿵',[0,.5,1.5,2,3,3.5],[.25,.75,1.25,1.75,2+T,2+2*T])}
/* ── 노래 둘, 도 개 걸 윷 모 ── */
const barsOf=x=>x.bars,ALL=Object.keys(PLAYS).filter(x=>x[0]==='g'),MINI=Object.keys(PLAYS).filter(x=>x[0]==='s'&&PLAYS[x].need),NEWS=Object.keys(PLAYS).filter(x=>x[0]==='s'&&!MINI.includes(x)),NEED=['1-1 1-3 1-5 2-2 2-6','1-1 1-3 1-5 2-2 2-6 3-5','1-1 1-3 1-5 2-6 3-5 5-3 5-6','1-1 1-3 1-5 2-2 2-6 3-5 4-6 4-7','1-1 1-3 1-5 2-2 2-6 3-5 4-6 4-7 5-3 5-6'].map(s=>s.split(' ').map(x=>'n'+x));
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
 const WANT={'s1-1':'1-4','s1-2':'1-8','s2-1':'2-5','s2-2':'2-9','s3-1':'3-4','s3-2':'3-8','s4-1':'4-3','s4-2':'4-8','g2-4':'4-8','s5-1':'5-4','s5-2':'5-7','g1-5':'5-7'};assert.deepEqual(C.SHOWN,[...C.SONGLV.map(l=>l.play),'s2-1','g1-5','g2-4']);assert.deepEqual([...C.SHOWN].filter(x=>PLAYS[x].need).sort(),Object.keys(WANT).sort());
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
{const src=['core.js','game.js','index.html'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8').replace(/\/\*[^]*?\*\/|<!--[^]*?-->/g,'')).join('\n').replace(/^function adult\(\)[^]*?<\/div>`;/m,'');assert(!/쉬워|쉬운|어려|어렵|난이도|난도|더 치기|도전하기|성장하기/.test(src),'쓰지 않는 말');for(const r of PARTS)assert(!/다시|못/.test(r.say))}
/* 과일 이름은 부모와 우리끼리만: 아이에게 나가는 말에도, 화면의 틀에도 없다. 돌리는 동안 나온 글은 play와 끝의 검사에서 본다 */
const STEP=/(^|[^가-힣])[도개걸윷모]([^가-힣]|[이가을를은는]([^가-힣]|$)|$)/;
const FRUIT=/사과|앵두|앵은|딸기|딸-|딸은|바나나|파인애플|토마토|(^|[^가-힣])배([^가-힣]|는|가|도|$)/;
{const says=[...C.STAGES.map(s=>s.say),...PARTS.map(r=>r.say),...Object.values(C.SIGNS).flat().map(s=>s.say),C.HELLO,C.MIX,C.TURN,...C.LVSETS.flatMap(x=>[x.say,x.done,...x.rows.flatMap(r=>r.cue||[])]),...C.SONGLV.map(x=>x.name),...MINI.map(x=>PLAYS[x].name+'! 이제 노래야!'),...C.CUES,...C.CHEER,C.JOY,...Object.values(C.TIPS).map(s=>s.say),...Object.entries(C.NOTE).flat()];for(const x of says)assert(!FRUIT.test(x),'과일 이름 '+x);assert(!FRUIT.test(readFileSync(new URL('index.html',import.meta.url),'utf8')));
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

/* ── 흐름 ── 느려서 여섯으로 나눠 함께 돌릴 수 있다: node rhythm.test.mjs 1 … 6 (없으면 모두). 1 마흔 단계, 2 말과 멈춤, 3 연주하기와 준비 말, 4 반주 파일, 5 레벨 1, 6 레벨 열다섯 */
const ON=k=>!process.argv[2]||process.argv[2]===k;
const el=()=>{const c=new Set(),o={hidden:true,textContent:'',innerHTML:'',style:{setProperty(){}},dataset:{},attr:{},setAttribute(k,v){o.attr[k]=v},toggleAttribute(){},offsetWidth:100,querySelectorAll:()=>[],addEventListener(){},insertAdjacentHTML(p,h){o.innerHTML=h},remove(){},scrollTo(){},classList:{toggle:(k,v=!c.has(k))=>{v?c.add(k):c.delete(k)},add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)}};return o};
const els={},W=globalThis,KEEP={},OLD={pass:{'1-1':true,'2-1':true,song1:true,'g1-1':true},star:{'1-1':3,'2-1':2,song1:1,'g1-1':2,'g2-1':1},box:{p1:true,p2:true},seen:{'1-1':true},fails:{'2-2':1},inst:{},sign:{'1-1':true,'1-4':true},look:'음표',log:[{id:'1-1'}]};
KEEP['teumtak-5']=JSON.stringify(OLD);KEEP['drum-calib']='0.12';
W.window=W;W.location={search:'?test',hostname:'localhost'};W.innerWidth=1180;W.innerHeight=820;W.addEventListener=()=>{};W.requestAnimationFrame=()=>{};W.setInterval=()=>{};W.setTimeout=()=>{};W.matchMedia=()=>({matches:false});W.getComputedStyle=()=>({});W.localStorage={getItem:k=>KEEP[k]??null,setItem:(k,v)=>{KEEP[k]=v},removeItem(){}};W.document={documentElement:el(),getElementById:i=>els[i]??=el(),addEventListener(){}};
const V=W.stub={arms:[{},{}],hits:[],cuts:[]};const STUB=`const s=globalThis.stub;export const arms=s.arms,strike=(k,t)=>s.hits.push([k,t]),struck=()=>{},mood=()=>{},setPads=()=>{},press=()=>{},layout=()=>{},setInst=()=>{},CUT={full:.4,hold:.5,end:.95},leave=q=>{s.gone=q},openChest=e=>{s.chest=e},cut=e=>s.cuts.push(e),lift=a=>{s.lift=a},hitInst=()=>{},hatY=()=>200,join=()=>{},draw=(t,B,w,b,sc)=>{s.sc=sc},loadTiger=async()=>{}`;
registerHooks({resolve:(s,c,n)=>s==='./stage.js'?{url:'stub:stage',format:'module',shortCircuit:true}:n(s,c),load:(u,c,n)=>u==='stub:stage'?{format:'module',source:STUB,shortCircuit:true}:u.endsWith('.js')?n(u,{...c,format:'module'}):n(u,c)});
/* 움직임이 끝나면 투명한 채로 남는 것까지 흉내 낸다 */
{const e=els.num=el();e.live=0;e.animate=()=>{e.live++;return{cancel(){e.live--}}}}
await import('./game.js');const G=window.game,T=G.snd.test,DT=1/60;T.t=1000;
/* 옛 진도: 별과 통과와 옛 상자가 그대로. 열려 있던 노래도 */
assert.deepEqual([G.P.pass,G.P.star,G.P.look,G.P.calib,G.P.box],[OLD.pass,OLD.star,'음표',.12,OLD.box]);assert.deepEqual(G.P.had,{0:true});
{const p=[1,2,3,4,5,6,7],o=(b,pass={},new_=[])=>{const box=Object.fromEntries([...b.map(x=>['p'+x,true]),...new_.map(x=>[x,true])]);return[0,1,2,3,4].map(i=>+C.stepOpen(i,{box,pass,had:C.hadOf({box,pass})})).join('')};assert.deepEqual([o([]),o([1,2,3]),o([4,5]),o(p),o(p,{'g2-4':true})],['10000','11000','10100','11110','11111']);assert.deepEqual(C.hadOf({pass:{}}),{});
 const n=k=>{const box=Object.fromEntries(ids.slice(0,k).map(x=>[x,true]));return[0,1,2,3,4].map(i=>+C.stepOpen(i,{box,pass:{}})).join('')};const at=x=>ids.indexOf(x);assert.deepEqual([n(0),n(at('n2-6')),n(at('n2-7')),n(at('n3-6')),n(at('n4-7')),n(at('n4-8')),n(at('n5-6')),n(40)],['00000','00000','10000','11000','11000','11010','11010','11110'])}
/* 첫 화면에서 곡 연습, 연주하기, 작은 연습으로. 뒤로 단추로 돌아온다. 앞의 판에서 쌓은 별이 그대로 보인다 */
const press=d=>els.menu.onclick({target:{closest:()=>({dataset:d})}}),tabTo=t=>{T.t+=1;while(!els.home.hidden){els.home.onclick();T.t+=1}assert(els.home.hidden&&!els.adultBtn.hidden&&els.title.hidden&&els.map.hidden&&els.main.hidden&&!els.menu.hidden);way(t)},way=t=>{if(t==='more'){G.setTab(t);G.enter('home')}else press({go:t})}, /* 앞의 서른네 단계는 첫 화면에 단추가 없다 */
 next=()=>els.say.onclick({target:{closest:x=>x==='#next'},timeStamp:0}),settle=()=>{for(let i=0;i<400;i++){T.t+=DT;G.step(T.t)}},hush=()=>els.say.classList.contains('no');
{const h=els.menu.innerHTML;assert(['data-go="lv"','data-go="play"','data-go="small"','곡 연습','연주하기','작은 연습'].every(x=>h.includes(x))&&h.split('<button').length===4&&!h.includes(' now')&&hush(),'첫 화면의 단추 셋. 기록이 있으면 첫 인사가 없다')}
/* 곡 연습: 같은 곡은 한 묶음이라 열하나. 맨 위 카드만 눌리고, 뒤에는 남은 카드의 수만큼 보인다. 노란 테는 다음에 할 곡 하나, 세 칸은 맨 위 카드의 것 */
{const piles=()=>els.menu.innerHTML.split('<div class="pile"').slice(1),was=G.P,lvs=()=>piles().map(x=>+x.match(/data-lv="(\d+)"/)[1]);tabTo('lv');assert(els.title.textContent==='곡 연습'&&!els.home.hidden&&els.adultBtn.hidden);texts();
 G.P=Object.assign(G.fresh(),{log:[{id:'n1-1'}]});G.goHome();
 const c=piles();assert.deepEqual(c.map(x=>x.match(/<b(?: class="long")?>(.*?)</)[1]+' '+x.match(/badge.*?aria-label="(.*?)"/)[1]+' '+(x.split('class="under"').length-1)+(x.split('class="turn"').length-1)),['작은 별 세모 21','환희의 송가 세모 11','메리의 어린 양 세모 00','나비야 네모 11','놀람 교향곡 오각형 00','캉캉 오각형 11','라데츠키 행진곡 육각형 00','윌리엄 텔 육각형 00','호두까기 인형 행진곡 하트 00','성자의 행진 하트 00','틈틈 퍼레이드 오각형 00']);
 assert(C.PILES.flat().length===C.SONGLV.length&&new Set(C.PILES.flat()).size===C.SONGLV.length,'빠진 카드');assert(!els.menu.innerHTML.includes('레벨')&&!els.menu.innerHTML.includes('disabled'));for(const x of[...C.SONGLV,...C.TRACKS])assert(x.pic&&existsSync(new URL(`img/${x.pic}.webp`,import.meta.url)),x.pic);
 /* 옆 단추는 그 묶음만 돌리고 세 번이면 처음으로. 시작하지 않는다 */
 const first=lvs();for(const n of[3,14,0]){press({turn:'0'});assert.deepEqual(lvs(),[n,...first.slice(1)]);assert.equal(G.mode,'home')}
 press({turn:'0'});G.setTab('top');G.goHome();press({go:'lv'});assert.deepEqual(lvs(),first,'다시 들어오면 권하는 것부터');
 const done=k=>Object.fromEntries(C.SONGLV.slice(0,k).flatMap(l=>l.sets.map(x=>[x.id,true]))),look=(box,...ids)=>{G.P=Object.assign(G.fresh(),{box,log:ids.map(id=>({id}))});G.setTab('lv');G.goHome();return piles()};
 for(let k=0;k<4;k++){const c=look(Object.fromEntries([1,2,3].slice(0,k).map(i=>['lv1-'+i,true])),'n1-1');assert.equal(c[0].split('class="on"').length-1,k);assert.deepEqual(c.map(x=>+x.includes('lv now')),c.map((_,i)=>+(i===(k<3?0:1))))}
 look(done(3),'lv1-1');assert.equal(lvs()[0],3,'권하는 다음 것이 앞');look(done(4),'lv4-1','lv15-2','n1-1');assert.equal(lvs()[0],14,'마지막으로 친 것이 앞');look(done(16),'s1-1');assert.equal(lvs()[0],0);assert(!els.menu.innerHTML.includes(' now'));
 G.P=was;G.setTab('lv');G.goHome()}
/* 연주하기: 곡 연습과 같은 차례의 카드 열여섯, 그 뒤에 긴 노래 둘. 못 여는 곡은 눌리지 않고, 앞의 판에서 친 꼬마 호랑이는 열려 있다. 별은 받은 만큼 */
const cardsOf=()=>els.menu.innerHTML.split('<button').slice(1),openIds=()=>cardsOf().flatMap(x=>x.includes('disabled')?[]:[x.match(/data-id="(.*?)"/)[1]]);
tabTo('play');assert.deepEqual(openIds(),['g1-5']);assert.equal(cardsOf().length,19);assert(cardsOf().every(x=>x.includes('background-image')),'그림 없는 카드');texts();
{const was=G.P;G.P=Object.assign(G.fresh(),{log:[1]});G.goHome();tabTo('play');assert.deepEqual(openIds(),[]);G.P.box={...Object.fromEntries(ids.slice(0,ids.indexOf('n4-1')).map(x=>[x,true])),'lv3-3':true};G.P.star={'s1-2':2};G.goHome();assert.deepEqual(openIds(),['s1-1','s1-2','s1-3','s2-2','s3-1','s3-2','s2-1']);assert.deepEqual(cardsOf().map(x=>x.match(/data-id="(.*?)"/)?.[1]).filter(Boolean),openIds());assert.deepEqual(cardsOf().map(x=>x.split('class="on"').length-1),[0,2,...Array(17).fill(0)]);press({id:'s1-3'});await null;await null;assert(G.mode==='play'&&G.run.id==='s1-3');G.goHome();G.P=was}
tabTo('more');assert(els.map.innerHTML.includes('data-id="5-8"')&&G.sel==='1-2'&&!els.main.hidden&&els.menu.hidden&&els.go.innerHTML==='시작');texts();await G.start('g1-2');assert.equal(G.mode,'home','닫힌 단계');
/* 작은 연습: 다섯 무리에서 하나를 누르면 그 번호들, 번호를 누르면 바로 시작. 뒤로는 다섯 무리로, 거기서 뒤로는 첫 화면으로. 노란 테는 다음에 할 것 하나 */
{const was=G.P,now=()=>cardsOf().flatMap((x,i)=>/class="lv[^"]* now"/.test(x)?[i]:[]),nos=()=>cardsOf().map(x=>+x.match(/<b[^>]*>(\d+)</)[1]);
 for(const[n,g,k]of[[0,0,0],[1,0,1],[10,1,2],[27,3,2],[40,null]]){G.P=Object.assign(G.fresh(),{box:Object.fromEntries(ids.slice(0,n).map(x=>[x,true])),log:[1]});G.setTab('top');G.goHome();press({go:'small'});
  assert.equal(els.title.textContent,'작은 연습');let c=cardsOf();assert.deepEqual(c.map(x=>x.match(/<em>(.*?)<.*?<b[^>]*>(.*?)</).slice(1).join(' ')),['1~8 쿵과 덕','9~17 쉬기와 덩','18~25 한 박에 두 번','26~33 빠른 손','34~40 한 박에 세 번']);assert.equal(c.reduce((a,x)=>a+x.split('class="on"').length-1,0),n);assert.deepEqual(now(),g==null?[]:[g]);texts();
  const at=g??4;press({g:''+at});assert(G.mode==='home'&&els.title.textContent===C.SMALL[at][0]&&els.home.attr['aria-label']==='뒤로, 작은 연습');assert.deepEqual(nos(),C.GROUPS[at].map(C.noOf));assert.deepEqual(now(),g==null?[]:[k]);assert(cardsOf().every((x,i)=>x.includes('이어 치기')===!!C.practice(C.GROUPS[at][i]).sets));texts();
  const id=C.GROUPS[at][k??0];press({id});await null;await null;assert(G.mode==='play'&&G.run.id===id,'작은 연습 '+G.run?.id);G.goHome();assert.equal(els.title.textContent,C.SMALL[at][0]);T.t+=1;els.home.onclick();assert.equal(els.title.textContent,'작은 연습');els.home.onclick();assert(els.title.hidden&&els.home.attr['aria-label']==='뒤로, 첫 화면')}G.P=was}
/* 화면과 화면 읽기에 나가는 글 모두 */
function texts(){for(const[k,e]of Object.entries(els))for(const x of[e.textContent,e.innerHTML,...Object.values(e.attr)].map(String))assert(!FRUIT.test(x.replace(/<h2>알아[^]*/,'')),k+'에 과일 이름 '+x.match(FRUIT));
 /* 단계 이름 도개걸윷모는 어른 화면에만 */
 for(const[k,e]of Object.entries(els))if(k!=='adult')for(const x of[e.textContent,e.innerHTML,...Object.values(e.attr)].map(String))assert(!STEP.test(x.replace('배운 걸','')),k+'에 단계 이름 '+x.match(STEP))}
assert(['걸이 열렸어!','호랑이 도 시작','>모<','윷을 끝내면'].every(x=>STEP.test(x)));
/* 한 판. how(음) → 어긋남 또는 null. 말에서만 서고, 음은 늘 화면 오른쪽 끝에서 들어온다 */
let gone=-9;
/* wait: 말풍선마다 기다렸다 누르는 초. 기다린 만큼 앞의 소리의 때를 밀어, 소리와 음을 노래의 때로 견준다 */
let taps=0,wait=.5,before=0;
async function play(id,how,each){taps=0;let z=null,R;const cues=new Set(),known=before=ids.filter(x=>G.P.box[x]).length;const slide=r=>{if(z!=null&&r.t0!==z){for(const x of T.log)x[1]+=r.t0-z;for(const x of V.hits)x[1]+=r.t0-z}z=r.t0};if(G.mode!=='home')G.goHome();T.log.length=0;await G.start(id);const t0=T.t,bars=[],says=new Set(),seen=new Set(),done=new Set();let last=null,pop=9;
 while(G.mode==='play'&&T.t<t0+(wait>9?9999:400)){T.t+=DT;G.step(T.t);if(await each?.(T.t,G)){seen.clear();done.clear();z=null;continue}const r=G.run;if(!r||G.mode!=='play')break;assert(!r.halt,'단추로 끊김');
  slide(r);R=r;const s=T.t-r.t0;assert.equal(els.skip.hidden,!(r.talk&&r.plan&&r.cur.role==='ready'),'건너뛰기는 연습에서 말이 떠 있을 때만');if(r.cur&&r.cur!==last){last=r.cur;bars.push(last.role)}
  assert(els.num.live===+/\d/.test(els.num.textContent),'앞 숫자의 움직임이 남아 글이 안 보임');
  /* 신호가 뜬 마디: 마친 연습이 0~3이면 숫자 자리의 말, 4부터는 숫자만. 북은 이미 제 색. 박을 타고 지나가는 말(soft)은 네 박 내내 그 말 */
  if(r.cur?.role==='count'){const x=els.num.textContent,q=r.cur.cue;if(r.cur.soft){assert(!x||x===q,'지나가는 말 '+x);if(x)says.add(x)}else if(q?x===q:x==='3'&&bars.at(-2)==='listen'){cues.add(r.cur.i);assert(!G.btns.includes(0)&&q===[C.TURN,...C.CUES][known],'신호의 북과 꼴 '+known)}}
  if(!els.say.classList.contains('no'))says.add(els.say.textContent);if((!els.say.classList.contains('no')||els.num.textContent)&&r.notes.some(n=>!n.st&&G.childs(n)&&n.bar>=(r.resume??0)&&Math.abs(n.s-s)<=(n.win??r.win)))assert.fail('칠 때 글이 가림');
  /* 글과 기호는 함께 있지 않는다: 글이 떠 있으면 지난 음은 그리지 않고(clear), 올 음은 아직 화면 오른쪽 밖에 있다(보이는 것은 앞으로 4.25박 + 음의 반) */
  {const text=!els.say.classList.contains('no')||!!els.num.textContent;assert.equal(!!V.sc.clear,text,'글이 있는데 기호를 그림');if(text)gone=T.t;else if(T.t-gone<.2)for(const n of V.sc.notes)assert(n.s<s||(n.s-s)/r.spb>4.27,`글이 옅어지는 동안(.2초) 기호가 들어옴 ${n.b.role} ${(n.s-s)/r.spb}`);if(text)for(const n of V.sc.notes)assert(n.s<s||(n.s-s)/r.spb>4.5,`글과 기호가 함께 ${els.say.textContent}${els.num.textContent} ${n.b.role} ${(n.s-s)/r.spb}`)}
  if(r.talk){const k=r.talk,n=T.log.length;assert(els.say.innerHTML.includes('id="next"')&&els.say.classList.contains('slim')&&!els.say.classList.contains('no')&&!r.hold);G.tap(1,k.t+.3);assert(r.talk===k,'뜨자마자 넘어감');if(T.t-k.t>=wait){const x=JSON.stringify(r.cur.tally);G.tap(0,T.t);G.tap(1,T.t);taps++;assert(!r.talk&&T.log.length===n&&JSON.stringify(r.cur.tally)===x&&els.say.classList.contains('no'),'넘긴 터치를 침');slide(r);gone=T.t}else if(wait>9)T.t+=1;continue}
  for(const n of V.sc.notes)if(!V.sc.clear&&!seen.has(n)){seen.add(n);if(r.cur&&!n.st&&s>1)pop=Math.min(pop,(n.s-s)/r.spb)}
  for(const n of r.notes){if(n.st||done.has(n)||!G.childs(n)||n.bar<(r.resume??0))continue;const d=how(n);if(d!=null&&s>=n.s+d-1e-6){done.add(n);G.tap(n.k,Math.max(r.t0+n.s+d,T.t-DT))}}}
 hear(R);
 if(C.practice(id)){const b=bars.join(' ');assert(!/listen (in )?prac|ready in prac/.test(b)&&(G.mode!=='result'||(b.match(/count in prac/g)||[]).length>=cues.size),id+' 숫자 없이 아이 차례 '+b);assert.equal(cues.size,b.split(/listen (?!listen)/).length-1,id+' 신호의 수 '+b)}
 texts();return{mode:G.mode,cues:[...cues],bars:bars.join(' '),says:[...says],sec:+(T.t-t0).toFixed(1),pop,log:G.P.log.at(-1)}}
const len=[],BOX=Object.freeze(Object.fromEntries(ids.map(x=>[x,true]))),KNOW={sign:{dung:true}},fresh=()=>Object.assign(G.fresh(),structuredClone(KNOW));
/* 자료(lesson)에서 기다리는 차례. miss(걸음) 반을 못 맞힘: 지나가는 격려, 다시 보기, 한 번 더. 맨 끝의 prac은 덩 */
const want=(id,miss=()=>false)=>C.lesson(C.practice(id)).flatMap((x,i)=>{const again=['in',...x.again.map(()=>'listen'),'count','in',...x.pats.map(()=>'prac')];return[...x.head.filter(h=>h.say||h.cue).map(h=>h.role),...again,...miss(i)?['count',...again]:[]]}).join(' ')+' prac';
const heads=id=>[...new Set(C.lesson(C.practice(id)).flatMap(x=>x.head.map(h=>h.say||h.cue).filter(Boolean)))];
/* 새 리듬은 소개 한 줄, 시범 한 마디, 아이 네 마디. 묶음은 시범 한 번, 아이 두 번 */
for(const p of PRACTICE){const L=C.lesson(p);assert.equal(L.length,p.sets?3:p.parts.length);L.forEach((x,i)=>{const s=x.head.map(h=>h.say||h.cue).filter(Boolean);assert(x.head.every(h=>!h.say||!i),'가운데에서 누를 말');if(p.sets){assert.deepEqual(s,i?[]:[C.MIX]);assert.deepEqual(x.pats,[...p.sets[i],...p.sets[i]]);assert.deepEqual(x.again.map(h=>h.pat),p.sets[i])}else{assert.deepEqual(s,[...p.id==='n1-1'?[C.HELLO]:[],p.parts[i].say]);assert(x.again.length===1&&x.pats.length===4&&x.pats.every(q=>q===p.parts[i].pat))}})}
/* 처음 만나는 말은 덕, 쉬기, 쿵, 덩에 한 번씩. 나머지 소개에는 없다 */
{const f=re=>PARTS.filter(x=>re.test(x.say)).map(x=>x.no).join();assert.deepEqual([f(/덕이야/),f(/쿵이야/),f(/빈칸/),f(/겹치면 덩/),f(/해 봤지/)],['1-1','1-3','1-2','2-6','1-3b']);assert.deepEqual(PARTS.filter(x=>x.pic!=null).map(x=>x.no+':'+x.pic),['1-1:1','1-3:0','2-6:2'])}
/* 반주와 가락과 박 소리가 치는 음과 맞는가: 마디 안의 자리를 모아, 허락된 자리에서 가장 멀리 벗어난 것(초)과 마디마다의 박 소리 수 */
const fit={};function hear(r){if(!r)return;for(const[n,at]of T.log){if(!['박','센다','가락','베이스','북','징','꽹과리'].includes(n))continue;const x=(at-r.t0)/r.spb,i=Math.floor(x+1e-6),B=r.bars[i>>2];if(!B||x<0)continue;
  const y=x-(i>>2)*4,slots=C.swings(B.pat)?[0,2/3,1]:[0,.5,1],f=y-Math.floor(y+1e-6),d=Math.min(...slots.map(s=>Math.abs(f-s)))*r.spb;const k=B.pat.label;const o=fit[k||'빈 마디']??={'가장 어긋남(초)':0,소리:0,박:new Set()};o['가장 어긋남(초)']=Math.max(o['가장 어긋남(초)'],+d.toFixed(4));o.소리++;if(n==='박')o.박.add(+y.toFixed(2))}}
if(ON('1')){
/* 마흔 단계를 차례로: 누르는 것은 맨 앞의 말뿐. 끝은 덩, 장면이 바뀐 뒤 말, 도형의 마지막 연습에서만 상자, 그다음 단추 둘. 다음은 적힌 번호 */
const songNo=g=>C.songOf(g);G.P=fresh();const SHAPES=['세모','네모','오각형','육각형','하트'];
for(const[i,id]of ids.entries()){const mix=C.practice(id).sets,g=C.groupOf(id),chest=C.GROUPS[g].at(-1)===id;
 for(const[kind,how]of[['잘함',()=>0],['0.1초 늦음',()=>.1],['안 침',()=>null]]){if(kind!=='안 침')delete G.P.box[id];let zoom=new Set(),bad=0,R;V.cuts.length=0;const a=await play(id,how,(t,G)=>{R=G.run??R;const b=G.run?.cur;if(!b)return;const g=[0,1].filter(k=>V.lift[k]).join('');if(G.run.talk){if(g)bad++;return}if(g)zoom.add(b.role+g);if(b.role!=='in'&&g!==(b.role==='listen'?[0,1].filter(k=>!b.off[k]).join(''):''))bad++;/* 아이의 첫 박 한 박 전에는 이미 내려오고 있다 */if(g&&G.run.notes.some(n=>!n.st&&G.childs(n)&&n.s-(t-G.run.t0)<G.run.spb))bad++});
  assert.equal(a.bars,want(id,()=>kind==='안 침'),id+kind);assert.equal(taps,heads(id).length-(mix?0:C.practice(id).parts.length-1),id+' 누르는 횟수');assert(!bad&&!V.lift.some(Boolean)&&[...zoom].every(x=>/^(in|listen)/.test(x)),id+' 북이 올라가는 때 '+[...zoom]);
  assert(a.pop>4,id+' 음이 갑자기 나타남 '+a.pop);{const s=new Set(a.says);assert(heads(id).every(x=>s.delete(x))&&[...s].every(x=>kind==='안 침'&&C.CHEER.slice(0,2).includes(x))&&(kind!=='안 침'||s.size),id+' 말 '+a.says)}assert(!G.P.star[id]&&!G.P.pass[id]);if(kind!=='안 침')assert(a.log.hit===a.log.tot,id+JSON.stringify(a.log));
  /* 끝의 덩: 두 손, 쓰지 않는 손은 호랑이가. 화음은 다섯 음, 그 뒤로 새 소리는 없다. 덩에서 .7초에 장면이 바뀐다 */
  const B=Object.values(R.bars).at(-1),ding=R.t0+B.i*4*R.spb,snd=T.log.filter(l=>['가락','베이스','박','쿵','덕'].includes(l[0])&&l[1]>ding-.01&&l[1]<ding+.09);assert(B.end&&B.pat.label.startsWith('덩')&&snd.filter(l=>l[0]==='가락').length===4&&snd.filter(l=>l[0]==='베이스').length===1&&['쿵','덕'].every(k=>snd.some(l=>l[0]===k))&&!T.log.some(l=>l[1]>ding+.13),id+' 끝 화음 '+JSON.stringify(snd));
  assert(a.mode==='result'&&G.P.box[id]&&T.t-ding>.69&&T.t-ding<.75&&els.home.hidden&&els.main.hidden&&els.box.hidden&&hush(),id+' 장면이 바뀌는 때 '+(T.t-ding));
  let word,open,two,left;for(let j=0;j<500;j++){G.step(T.t+=DT);const e=T.t-ding;if(!hush())word??=e;if(chest&&V.gone>=1)left??=e;if(!els.box.hidden)open??=e;if(!els.main.hidden)two??=e}
  assert(word>2.8&&word<3.2&&(chest?left>word+2&&open>=left&&open<left+.2&&V.chest>1.4&&two>open+1.4&&two<7.3:open===undefined&&two>word+.8&&two<4.5),id+' 말, 호랑이가 물러남, 상자, 단추의 때 '+[word,left,open,two]);assert(V.cuts.at(-1)>=.95);if(chest)assert(els.box.innerHTML.includes(SHAPES[g]));
  assert.equal(els.say.textContent,mix&&kind!=='안 침'?'새 연주가 열렸어!':C.JOY,id+kind);const to=ids[i+1];assert(els.prac.innerHTML.endsWith('한 번 더')&&els.stars.hidden&&!els.home.hidden&&els.home.attr['aria-label'].startsWith('뒤로, ')&&(to?els.go.innerHTML.startsWith(`<span>다음 ${chest&&songNo(g)?songNo(g).name:i+2}</span>`):els.go.innerHTML==='처음 화면으로'),id+' 단추 '+els.go.innerHTML);texts();
  if(kind!=='0.1초 늦음')(len[i]??={번호:C.noOf(id)})[kind]=a.sec}
 for(let i=0;i<300;i++)G.step(T.t+=1);assert(G.mode==='result','저절로 넘어감');els.go.onclick();await null;await null;assert(ids[i+1]?G.mode==='play'&&G.run.id===(chest&&songNo(g)?.sets[0].id||ids[i+1]):G.mode==='home'&&els.title.hidden,id+' 다음 '+G.run?.id);G.goHome();assert(JSON.parse(KEEP['teumtak-5']).box[id])}
/* 처음 온 기기: 첫 인사, 누르면 작은 연습이 도드라진다. 인사를 안 넘기고 단추를 눌러도 된다. 세모를 마치면 한 번만 곡 이야기를 한다 */
{const HI='처음이지? 작은 연습부터 해 보자!',lit=()=>/class="line now"/.test(els.menu.innerHTML),home=()=>{G.setTab('top');G.goHome()};G.P=G.fresh();home();assert(els.say.textContent.replace('\n',' ')===HI&&!hush()&&els.say.innerHTML.includes('id="next"')&&!lit());texts();for(let i=0;i<60;i++)G.step(T.t+=1);assert(!hush(),'누를 때까지');next();assert(hush()&&lit());home();assert(hush()&&lit(),'인사는 한 번');
 for(const direct of[false,true]){G.P=G.fresh();home();if(!direct)next();press({go:'small'});assert(hush());press({g:'0'});press({id:'n1-1'});await null;await null;assert(G.run.id==='n1-1');G.goHome();G.setTab('top');assert.equal(G.P.hi,true);
  for(const id of C.GROUPS[0]){await play(id,()=>0);settle();const last=id===C.GROUPS[0].at(-1);assert.equal(els.say.textContent==='이제 곡도 칠 수 있어!',last,id);if(last)assert(els.go.innerHTML.startsWith('<span>다음 환희의 송가</span>')&&!els.home.hidden&&!els.box.hidden)}
  await play('n1-8',()=>0);settle();assert(els.say.textContent===C.JOY&&els.go.innerHTML.startsWith('<span>다음 환희의 송가</span>'),'말은 한 번만')}
 /* 기록이 하나라도 있는 기기에는 인사도 안내도 없다 */
 for(const p of[{box:{'lv1-1':true}},{pass:{'g1-1':true}},{log:[{id:'1-1'}]},{box:{'n1-1':true}}]){G.P=Object.assign(G.fresh(),p);home();assert(hush()&&!lit(),'기록이 있는데 인사')}
 G.P=Object.assign(G.fresh(),{box:Object.fromEntries(ids.slice(0,7).map(x=>[x,true]))});await play('n1-8',()=>0);settle();assert.equal(els.say.textContent,'새 연주가 열렸어!')}
}
if(ON('1')){
/* 묶음과 곡의 짝: 그 묶음까지 배운 리듬만, 그 묶음의 리듬을 적어도 하나. 하트는 비어 있고, 정말로 쓸 곡이 없다 */
const at=pat=>C.PRACTICE.findIndex(p=>p.parts?.some(x=>x.pat.label===pat.label)),uses=l=>Object.values(l.part).flatMap(([,b])=>b.map(at)),grpOf=i=>C.groupOf(ids[i]);
for(let g=0;g<5;g++){const l=C.songOf(g);if(g===4)assert(!l&&!C.SONGLV.some(x=>uses(x).some(i=>grpOf(i)===4)),'하트의 곡');else assert(uses(l).every(i=>i>=0&&grpOf(i)<=g)&&uses(l).some(i=>grpOf(i)===g),'짝 '+g)}assert.equal(new Set(C.WITH).size,5);
const boxOf=a=>Object.fromEntries(a.map(x=>[x,true])),fin=async(id,box)=>{G.P=Object.assign(G.fresh(),{box:boxOf(box),log:[{id:'1-1'}]});await play(id,()=>0);settle();return els.go.innerHTML.match(/^<span>(.*?)</)?.[1]},go=async()=>{els.go.onclick();await null;await null;return G.run?.id},ended=async()=>{for(let i=0;i<60*400&&G.mode==='play';i++){T.t+=DT;G.step(T.t);if(G.run?.talk&&T.t-G.run.talk.t>.6)G.tap(1,T.t)}assert.equal(G.mode,'result');settle();return els.go.innerHTML.match(/^<span>(.*?)</)?.[1]},T1=C.GROUPS[0];
/* 묶음을 마치면 곡의 연습 셋, 그다음 작은 연습의 다음 번호 */
assert.equal(await fin('n1-8',T1.slice(0,-1)),'다음 환희의 송가');assert.equal(await go(),'lv2-1');assert.equal(await ended(),'다음 2-2');assert.equal(await go(),'lv2-2');assert.equal(await ended(),'다음 2-3');assert.equal(await go(),'lv2-3');assert.equal(await ended(),'다음 작은 연습 9');texts();assert.equal(await go(),'n2-1');G.goHome();
/* 곡을 안 해도 번호는 모두 눌린다. 하다 만 곡은 남은 연습부터, 끝낸 곡은 건너뛰고 다음 번호 */
G.P=Object.assign(G.fresh(),{box:boxOf(T1),log:[{id:'1-1'}]});G.setTab('top');G.goHome();press({go:'small'});assert(cardsOf().every(x=>!x.includes('disabled'))&&/ now"/.test(cardsOf()[1]));press({g:'1'});assert(cardsOf().length===9&&cardsOf().every(x=>!x.includes('disabled')));press({id:'n2-1'});await null;await null;assert.equal(G.run.id,'n2-1');G.goHome();
assert.equal(await fin('n1-8',[...T1,'lv2-1']),'다음 환희의 송가');assert.equal(await go(),'lv2-2');G.goHome();assert.equal(await fin('n1-8',[...T1,'lv2-1','lv2-2','lv2-3']),'다음 9');
/* 차례를 건너 마쳐도 묶음이 다 차는 때에. 아직 덜 찼으면 다음 번호 */
assert.equal(await fin('n1-3',T1.filter(x=>x!=='n1-3')),'다음 환희의 송가');assert.equal(await fin('n1-8',[]),'다음 9');assert.equal(await fin('n1-3',T1),'다음 4');
/* 곡 연습에서 고른 곡은 앞에서처럼 다음 곡으로. 작은 연습에서 이어 온 것이 남지 않는다 */
assert.equal(await fin('n1-8',[...T1,'lv2-1','lv2-2']),'다음 환희의 송가');assert.equal(await go(),'lv2-3');G.goHome();G.setTab('top');G.goHome();press({go:'lv'});press({lv:'1'});await null;await null;assert.equal(G.run.id,'lv2-3');assert.equal(await ended(),'다음 3-1');G.goHome()}
if(ON('2')){
/* 한 번 더는 했던 것 다시. 상자와 진도는 그대로. 끝까지 다 해도 앞의 판의 것은 남는다 */
{await play('n3-2',()=>0);const was=JSON.stringify([G.P.box,G.P.pass,G.P.star]);settle();els.prac.onclick();await null;await null;assert(G.mode==='play'&&G.run.id==='n3-2','한 번 더');await play('n3-2',()=>null);assert.equal(JSON.stringify([G.P.box,G.P.pass,G.P.star]),was);G.goHome()}
/* 뒤로: 끝 화면에서 바로 앞 화면, 곧 번호를 고르던 곳으로. 거기서 다섯 무리, 첫 화면. 단추가 나오기 전에는 북을 쳐도 넘어가지 않는다 */
{G.P=fresh();G.P.hi=true;G.setTab('top');G.goHome();press({go:'small'});press({g:'0'});await play('n1-1',()=>0);T.t+=.5;els.go.onclick();await null;assert.equal(G.mode,'result');assert.equal(els.home.attr['aria-label'],'뒤로, 쿵과 덕');const at=()=>[G.mode,els.title.hidden?'':els.title.textContent,els.home.hidden];els.home.onclick();assert(els.box.hidden&&G.sel==='n1-2'&&els.say.classList.contains('no'));assert.deepEqual(at(),['home','쿵과 덕',false]);els.home.onclick();assert.deepEqual(at(),['home','작은 연습',false]);els.home.onclick();assert.deepEqual(at(),['home','',true]);
 {const[t,id,n]=['play','s1-1','연주하기'];G.P.box={'lv1-1':true,'lv1-2':true,'lv1-3':true};press({go:t});await play(id,()=>0);settle();assert.equal(els.home.attr['aria-label'],'뒤로, '+n);els.home.onclick();assert.deepEqual(at(),['home',n,false]);els.home.onclick();assert.deepEqual(at(),['home','',true])}}
/* 그 걸음만 반을 못 맞히면 그 걸음에서만 격려. 반을 딱 맞히면 격려 없이. 다시 해서 못 맞혀도 그냥 간다 */
{G.P=fresh();assert.equal((await play('n1-3',n=>G.run.step?0:null)).bars,want('n1-3',i=>!i));assert.equal((await play('n1-5',n=>n.k?null:0)).bars,want('n1-5'));assert.equal((await play('n2-1',n=>G.run.step?null:0)).bars,want('n2-1',i=>i>0))}
/* 셋째 말은 딱 맞은 음이 있을 때만: 걸음마다 첫 음 하나만 딱, 또는 늦게 */
for(const[d,on]of[[0,true],[.1,false]]){G.P=fresh();const a=[];for(const id of['n1-4','n2-5'])a.push(...(await play(id,n=>n.b.role==='prac'&&!n.b.no&&n.beat<1?d:null)).says);assert.equal(a.includes(C.CHEER[2]),on,'딱 맞을 때 '+d)}
/* 넘어가기: 말이 떠 있을 때 바로 아이 차례로. 연습을 건너뛰어 상자가 열리지는 않는다 */
{let k=0;const a=await play('n1-3',()=>0,(t,G)=>{if(G.run?.talk){k++;els.skip.onclick();assert(!G.run.talk&&els.skip.hidden);return true}});assert(k===1&&a.mode==='result'&&a.bars.split('listen').length===2&&a.bars.split('prac').length===10&&a.log.hit===a.log.tot,'넘어가기 '+a.bars)}
/* 말풍선마다 5분을 기다려도 박, 가락, 음이 그대로 맞고 점수에 세지 않는다. 기다리는 동안 소리는 없다 */
{const n=[];for(const id of['n1-1','n1-3','n1-4','n5-7','g1-1','g2-2']){G.P=Object.assign(fresh(),{box:/^n1-[13]/.test(id)?{}:{...BOX}});let len=0,k=null;const b=await play(id,()=>0),c=taps;wait=300;if(/^n1-[13]/.test(id))G.P.box={};const e=await play(id,()=>0,(t,G)=>{const x=G.run?.talk;if(x&&x===k)assert.equal(T.log.length,len,'기다리는 동안 소리');k=x;len=T.log.length});wait=.5;assert(taps===c&&e.bars===b.bars&&e.log.hit===e.log.tot&&e.mode==='result'&&e.sec>c*300&&Math.abs(e.log.m)<.02,id+' 5분씩 '+JSON.stringify(e));n.push([id,c])}console.log('누르는 횟수(잘 칠 때)',n.join(' / '))}
/* 말풍선에서 멈춤, 다른 앱에 다녀오기 */
{G.P=fresh();const b=await play('n1-3',()=>0);G.P.box={};let k=0;const e=await play('n1-3',()=>0,async(t,G)=>{const x=G.run?.talk;if(x&&!x.went){x.went=1;k++;const w=els.say.textContent;G.pause();G.tap(0,t+1);assert(G.run.talk===x);T.t+=9;await G.resume();G.step(T.t+=DT);assert(G.run.talk===x&&els.say.textContent===w&&!els.say.classList.contains('no'),'그 자리에서 이어짐');T.log.length=0;return true}});assert(k===1&&e.log.hit===e.log.tot&&e.bars===b.bars,'멈춤 '+JSON.stringify([k,e]))}
for(const role of['ready','listen','count','prac']){G.P=G.fresh();let k=0;const a=await play('n1-1',()=>0,async(t,G)=>{const r=G.run;if(!k&&r?.cur?.role===role&&t-r.t0-r.cur.i*4*r.spb>1){k=1;G.pause();T.t+=9;await G.resume();T.log.length=0;return true}});assert(k&&a.mode==='result'&&G.P.box['n1-1'],role+' 멈춤')}
/* 덩을 연습에서 만났으면 노래에서 다시 소개하지 않는다 */
{const box={...BOX};G.P=Object.assign(G.fresh(),{box});let a=await play('g1-1',()=>0);assert.deepEqual(a.says,[C.TIPS.dung.say,'이제 노래야!']);a=await play('g1-1',()=>0);assert.deepEqual(a.says,['이제 노래야!']);assert(a.bars.startsWith('song song song song'));G.P=Object.assign(G.fresh(),{box});await play('n2-6',()=>0);assert.deepEqual((await play('g1-1',()=>0)).says,['이제 노래야!'])}
/* 시범에 바로 이어지는 첫 음은 조금 빨리 쳐도 맞는다 */
G.P=fresh();for(const id of['n1-1','n5-6','n5-7'])for(const d of[-.1,.1]){const a=await play(id,()=>d);assert(a.log.hit===a.log.tot,id+' 첫 음 '+d+JSON.stringify(a.log))}
/* 호랑이는 늘 정박: 아이가 제때, 늦게, 마구 치든 안 치든 악보의 음마다 한 번, 그때에 친다. 북소리는 새로 나지 않는다 */
{const at=async(id,how)=>{G.P=Object.assign(fresh(),{box:{...BOX},pass:{'g1-4':true}});V.hits.length=0;let R;const a=await play(id,how,(t,G)=>{R=G.run??R}),rel=(k,t)=>k+' '+t.toFixed(4),want=R.notes.filter(n=>!n.b.hide||n.b.out!=null).map(n=>rel(n.k,n.s)).sort(),got=V.hits.map(([k,t])=>rel(k,t-R.t0)).sort();assert.deepEqual(got,want,id+' 정박');return got};
 for(const id of['g1-1','g2-3','g2-4','g1-5']){const a=await at(id,()=>0);for(const how of[()=>null,()=>.2,n=>(n.beat*7.3%1-.5)*.3])assert.deepEqual(await at(id,how),a,id+' 터치에 따라 달라짐')}
 for(const id of ids)await at(id,()=>null);await at('g1-3',()=>null);assert(!T.log.some(x=>['쿵','덕'].includes(x[0])),'안 친 북소리')}
/* 멈췄다 이어도, 멈추고 나가도 */
for(const at of[.5,1.5,2.4,3.96,4.5]){let k=0;const a=await play('n4-6',()=>0,async(t,G)=>{const r=G.run;if(!k&&r&&(t-r.t0)/(4*r.spb)>=at){k=1;G.pause();T.t+=30;await G.resume();return true}});assert(k&&a.mode==='result'&&a.log.hit===a.log.tot,'멈춤 '+at+JSON.stringify(a))}
{G.P=fresh();let k=0;await play('n1-1',()=>0,(t,G)=>{if(!k&&G.run?.cur?.role==='prac'){k=1;G.pause();G.goHome()}});assert(!G.P.box['n1-1']&&G.mode==='home','나가면 상자가 없다')}
}
if(ON('3')){
/* 짧은 곡: 별과 길이. 다음은 바로 다음 곡, 아직 닫혔으면 다음 연습. 다 치면 첫 곡으로 */
G.P=Object.assign(fresh(),{box:{...BOX,...Object.fromEntries(C.SONGLV.map(l=>[l.sets[2].id,true]))}});{const sec={};for(const[i,id]of C.SHOWN.entries()){const X=PLAYS[id],a=await play(id,()=>0);assert(a.mode==='result'&&G.P.star[id]===3&&G.P.pass[id]&&a.log.hit===a.log.tot&&a.pop>4,id+JSON.stringify(a));assert.deepEqual(a.says,[(X.mini?X.name+'! ':'')+'이제 노래야!']);sec[X.name]=a.sec;settle();assert(els.go.innerHTML.startsWith(`<span>다음 ${(q=>PLAYS[q].mini?PLAYS[q].name:C.TRACKS[C.LONG.indexOf(q)].name)(C.SHOWN[i+1]||'s1-1')}</span>`),els.go.innerHTML);els.go.onclick();await null;await null;assert.equal(G.run.id,C.SHOWN[i+1]||'s1-1');G.goHome()}console.log('연주하기의 길이(초)',sec)}
G.P=Object.assign(fresh(),{box:{'n1-4':true}});await play('s1-1',()=>null);assert(G.P.star['s1-1']===1);settle();assert(els.go.innerHTML.startsWith('<span>다음 작은 연습 1</span>'),els.go.innerHTML);els.go.onclick();await null;await null;assert.equal(G.run.id,'n1-1');G.goHome();
/* 덩이 없는 곡에서는 덩을 소개하지 않는다 */
{G.P=Object.assign(G.fresh(),{box:{...BOX}});assert.deepEqual((await play('s1-1',()=>0)).says,['작은 별! 이제 노래야!']);assert.deepEqual((await play('s2-2',()=>0)).says,[C.TIPS.dung.say,'나비야! 이제 노래야!'])}
/* 준비 말: 마친 연습 0, 1, 2, 3, 4개. 못 맞혀서 다시 보여 준 뒤도 같고, 신호마다 숫자가 있다 */
for(let n=0;n<=5;n++)for(const how of[()=>0,()=>null]){G.P=Object.assign(fresh(),{box:Object.fromEntries(ids.slice(10,10+n).map(x=>[x,true]))});const got=new Set(),nums=new Set();const a=await play('n1-4',how,(t,G)=>{const c=G.run?.cur;if(c?.role==='count'&&!c.soft){nums.add(c.i);if(els.num.textContent&&!/^(\d|시작)$/.test(els.num.textContent))got.add(els.num.textContent)}});
 assert.deepEqual([...got],[['네 차례야, 준비해!'],['준비됐지?'],['실력을 뽐내 봐!'],['준비!'],[],[]][n],'준비 말 '+n);assert(nums.size===(how()===0?3:6),'숫자 '+n+' '+nums.size)}
/* 긴 노래의 다른 단계도 끝까지 */
G.P=Object.assign(fresh(),{box:{...BOX}});const songs={};for(const id of ALL.filter(x=>x[3]<5)){const a=await play(id,()=>0);assert(a.mode==='result'&&G.P.star[id]===3&&G.P.pass[id],id+JSON.stringify(a));songs[PLAYS[id].name]=a.sec;assert(/^<span>다음 /.test(els.go.innerHTML)&&els.say.classList.contains('no')&&els.prac.innerHTML.endsWith('한 번 더')&&els.box.hidden);G.goHome()}
for(const[id,how,star]of[['g1-5',()=>null,1],['g2-5',n=>n.bar%3?0:null,2],['g2-5',()=>0,3]]){const a=await play(id,how);assert(G.P.star[id]===star&&a.mode==='result',id+' 별 '+G.P.star[id]);songs[PLAYS[id].name]=a.sec}
assert(Object.values(songs).every(x=>x>45&&x<75));
console.log(songs)}
if(ON('4')){
/* 반주 파일: 첫 노래 마디에 파일의 첫 박이 오고, 어디서 멈췄다 이어도(머리, 가운데, 끝 마디) 그 마디의 자리부터 다시 튼다. 마지막 덩은 파일의 마지막 한 방(음악 132박)에.
   앱의 가락과 악기, 맞힌 음에 얹는 소리는 빠지고 장구와 숫자는 그대로. 노래가 나오기 전의 마디에도 박은 이어진다 */
G.P=Object.assign(fresh(),{box:{...BOX},pass:{'g1-4':true}});
assert(NEWS.length===7&&NEWS.every(id=>!C.opened(id,{box:BOX})));for(const l of C.SONGLV)G.P.box[l.sets[2].id]=true; /* 새 연주 일곱은 완주로만 열린다 */
for(const id of[...MINI,...NEWS,...ALL])for(const stops of['g1-5','g2-2','s1-2','s4-2'].includes(id)?[[.4],[2.5],[3.2],[5.5,11.3],[id==='s1-2'?11.2:19.2]]:[[]]){let R,k=0,seen=0;const X=PLAYS[id],mu=X.music,rate=X.bpm/mu.bpm,q=new Set(),got=[];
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
/* 기록 옮기기: 막히면 글을 띄우고, 붙여넣으면 보여 준 사람의 기록에 합쳐 저장한다. 읽지 못하거나 사람이 바뀌면 그대로 */
{const was=G.P,act=a=>els.adult.onclick({target:{dataset:{a}}}),say=()=>els.moveMsg.textContent,put=x=>{els.moveText.value=x;els.moveText.oninput()},kid=n=>{KEEP['tt.profile']=JSON.stringify({id:'m1',name:n});KEEP['tt.owner.rhythm']='m1'};let clip=null;
 G.P=Object.assign(G.fresh(),{box:{'lv1-1':true},star:{'s1-1':3}});const nav=c=>Object.defineProperty(W,'navigator',{value:{...c&&{clipboard:c}},configurable:true});
 nav({writeText:async x=>{clip=x}});await act('copy');assert(say().startsWith('복사했습니다')&&C.readRecord(clip));for(const c of[null,{writeText:async()=>{throw 0}}]){nav(c);await act('copy');assert(els.moveText.value===clip&&els.adult.innerHTML.includes('readonly')&&els.moveWho.textContent.includes('길게 눌러'))}
 G.P=Object.assign(G.fresh(),{box:{'n1-1':true},star:{'s1-1':1}});const mine=JSON.stringify(G.P);await act('paste');assert(els.moveWho.textContent.startsWith('지금 누구의 기록인지 알 수 없습니다')&&els.moveGo.textContent==='이 기기의 기록에 넣기');
 kid('<b>하늘');await act('paste');assert(els.moveWho.textContent.startsWith('지금은 <b>하늘의 기록')&&els.moveGo.textContent==='<b>하늘의 기록에 넣기'&&!els.adult.innerHTML.includes('하늘'));
 put('이상한 글');await act('merge');assert(say().startsWith('기록을 읽지 못했습니다')&&JSON.stringify(G.P)===mine&&els.moveText.value==='이상한 글');
 put(clip);kid('바다');await act('merge');assert(say().startsWith('그사이 사람이 바뀌어')&&JSON.stringify(G.P)===mine);const set=W.localStorage.setItem;W.localStorage.setItem=()=>{throw 0};await act('merge');W.localStorage.setItem=set;assert(say().startsWith('이 기기에 저장하지 못했습니다')&&JSON.stringify(G.P)===mine);
 await act('merge');assert.equal(say(),'넣었습니다. 새로 마친 것 1개, 별 2개, 논 기록 0개가 늘었습니다.');const k=JSON.parse(KEEP['teumtak-5']);assert.deepEqual([k.box,k.star],[{'n1-1':true,'lv1-1':true},{'s1-1':3}]);
 await act('paste');put(' '+clip+'\n');await act('merge');assert(say()==='이미 모두 들어 있습니다.');KEEP['tt.owner.rhythm']='m2';await act('paste');assert(els.moveWho.textContent.includes('알 수 없습니다'));delete KEEP['tt.profile'];delete KEEP['tt.owner.rhythm'];G.P=was}
console.log('부분마다 음의 수',sizesOf);if(len.length)console.table(len);/* ── 레벨 1 작은 별: 연습 셋 ── */
const BAR=4*SPB,prev=(id,l=C.lvOf(id).level)=>Object.fromEntries(l.sets.slice(0,l.sets.findIndex(x=>x.id===id)).map(x=>[x.id,true]));
/* 처음부터 끝까지 한 연습. 첫 화면의 연습을 눌러 들어가고, 누르는 것은 맨 앞의 시작 한 번. how(음)은 어긋남 또는 null, act는 가운데 멈춤 */
async function level(id,how,{act,box={}}={}){const L=C.lvOf(id);G.P=Object.assign(fresh(),{box:{...prev(id),...box}});G.setTab('top');G.goHome();T.log.length=0;V.cuts.length=0;press({go:'lv'});press({lv:String(C.SONGLV.indexOf(L.level))});await null;await null;assert(G.mode==='play'&&G.run.id===id,'연습을 누르면 '+id);
 let R=G.run,cur,taps=0,said='',t0=null,moved=0;const seq=[],texts0=[],done=new Set();
 for(let i=0;i<60*400&&G.mode==='play';i++){T.t+=DT;G.step(T.t);if(G.mode!=='play')break;const r=G.run,s=T.t-r.t0;
  if(r.talk){assert(!taps&&els.say.textContent.replace(/\u2060/g,'').includes(L.level.name+' '+L.no+'!')&&els.say.innerHTML.includes('시작'),'말칸은 번호와 시작 하나뿐');if(T.t-r.talk.t>.6){G.tap(1,T.t);taps++;t0=r.t0;T.log.length=0}continue}
  if(!taps)continue;assert(!r.halt&&!r.hold,'멈춤');if(act&&await act(r,s)){t0=r.t0;moved++;done.clear();T.log.length=0}assert(Math.abs(r.t0-t0)<1e-9,'박이 멈추거나 밀림');
  if(r.cur&&r.cur!==cur){cur=r.cur;seq.push(cur)}
  assert(els.say.classList.contains('no'),'놀이 중의 말칸');
  const text=els.num.textContent;if(text&&text!==said)texts0.push(text);said=text;
  if(text)for(const n of V.sc.notes)assert(n.s<s||(n.s-s)/r.spb>4.27,'글과 기호가 함께 '+text);
  for(const n of r.notes)if(!n.st&&!done.has(n)&&G.childs(n)&&n.bar>=(r.resume??0)){const d=how(n,r);if(d!=null&&s>=n.s+d-1e-6){done.add(n);G.tap(n.k,r.t0+n.s+d)}}}
 return{L,R,seq,taps,texts:texts0,log:[...T.log],t0,moved,end:T.t}}
if(ON('5')){
const LV=C.SONGLV[0],[I1,I2,I3]=LV.sets.map(x=>x.id),A=['덕 / 덕 / 덕 / 덕','덕 / · / 덕 / ·'],B=['쿵 / 쿵 / 쿵 / 쿵','쿵 / · / 쿵 / ·'],CC=['쿵 / 덕 / 쿵 / 덕','쿵 / · / 덕 / ·'],WHOLE=[...A,...B,...CC,...CC,...A,...B],END='덩 / · / · / ·';
assert.deepEqual(LV.sets.map(x=>x.no),['1-1','1-2','1-3']);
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
 /* 컷: 북면이 덮은 때에 장면이 바뀐다. 말은 덩에서 3초쯤, 상자는 1-3에서만, 그다음 단추 */
 assert(G.mode==='result'&&x.end-ding>.69&&x.end-ding<.75,'장면이 바뀌는 때 '+(x.end-ding));assert(V.cuts[0]<.05&&V.cuts.every((e,i)=>!i||e>=V.cuts[i-1]-DT));assert(els.say.classList.contains('no')&&els.box.hidden&&els.main.hidden);
 let word,open,two,left;for(let i=0;i<500;i++){G.step(T.t+=DT);const e=T.t-ding;if(!els.say.classList.contains('no'))word??=e;if(last&&V.gone>=1)left??=e;if(!els.box.hidden)open??=e;if(!els.main.hidden)two??=e}
 assert(V.cuts.at(-1)>=.95,'북면이 다 열림');const cuts=V.cuts.length;G.step(T.t+=DT);assert.equal(V.cuts.length,cuts);
 assert(word>2.8&&word<3.2&&els.say.textContent===x.L.done,'말의 때 '+word);assert(last?left>word+2&&open>=left&&open<left+.2&&two>open+1.4&&two<7.3:open===undefined&&two>word+.8&&two<4.5,'상자와 단추의 때 '+[open,two]);
 assert(els.prac.innerHTML.endsWith('한 번 더')&&!els.home.hidden&&(last?els.go.innerHTML.startsWith('<span>다음 2-1</span>')&&V.chest>1.4&&els.box.innerHTML.includes('세모'):els.go.innerHTML.startsWith('<span>다음 '+LV.sets[LV.sets.indexOf(x.L)+1].no)));texts();
 const g=G.P.log.at(-1);assert(G.P.box[id]&&g.id===id&&g.hit===g.tot&&C.opened('s1-1',G.P)===(last||known>=8),'작은 별은 1-3을 마치면 열림');if(!known)console.log('레벨 '+x.L.no+'(초)',+(ding-x.t0).toFixed(1),'마디',x.R.last+1);
 /* 한 번 더는 같은 번호, 다음은 적힌 번호, 마지막은 다음 곡 */
 els.prac.onclick();await null;await null;assert(G.mode==='play'&&G.run.id===id,'한 번 더');G.run.end();for(let i=0;i<400;i++)G.step(T.t+=DT);els.go.onclick();await null;await null;assert(G.mode==='play'&&G.run.id===(last?'lv2-1':LV.sets[LV.sets.indexOf(x.L)+1].id),'다음')}
/* 다시 들어올 때: 아직 안 한 번호, 셋을 다 했으면 1-1. 앞의 3분짜리(lv1)를 마친 기기도 1-1부터이고, 열린 작은 별은 그대로 */
for(const[box,to]of[[{},I1],[{lv1:true},I1],[{[I1]:true},I2],[{[I1]:true,[I2]:true},I3],[{[I2]:true},I1],[{[I1]:true,[I2]:true,[I3]:true},I1]]){G.P=Object.assign(fresh(),{box});G.setTab('top');G.goHome();press({go:'lv'});press({lv:'0'});await null;await null;assert.equal(G.run.id,to)}assert(C.opened('s1-1',{box:{lv1:true},pass:{}})&&!C.opened('s1-1',{box:{[I2]:true},pass:{}}));
/* 하나도 안 치면 배우는 구간마다 한 번만 다시. 이어 치기는 그대로. b만 못 하면 b만 */
{const twice=a=>[...learn(a),...learn(a)],w=(a,b)=>['ready',...a,...b,...join(AB,AB)],q=async(id,how)=>names(await level(id,how,{box:{...BOX}}));
 assert.deepEqual(await q(I1,()=>null),w(twice(A),twice(B)));assert(G.mode==='result'&&G.P.box[I1],'못 쳐도 끝까지');assert.deepEqual(await q(I2,()=>null),['ready',...twice(CC),...join(ABC,ABC)]);assert.deepEqual(await q(I3,()=>null),PLAN[I3]);
 assert.deepEqual(await q(I1,(n,r)=>r.row===1?null:0),w(learn(A),twice(B)));assert.deepEqual(await q(I1,(n,r)=>r.row===1&&!r.again?null:0),w(learn(A),twice(B)));assert.deepEqual(await q(I1,n=>n.beat<2?0:null),w(learn(A),learn(B)),'꼭 반이면 다시 안 함');
 /* 덩을 늦게 쳐도 맞는다 */
 await level(I3,n=>n.b.end?.25:0);assert.equal(G.P.log.at(-1).hit,G.P.log.at(-1).tot,'늦은 덩')}
/* 멈췄다 이으면 그 마디의 노래부터. 북면이 커지는 사이에 멈추면 이을 때 바로 격려 장면. 파일이 늦으면 그 구간만 앱의 가락 */
{let k=0;const x=await level(I3,()=>0,{act:async(r,s)=>{if(!k&&r.cur?.role==='song'&&s/BAR>r.cur.i+.5&&r.cur.i>5){k=r.cur.i;G.pause();T.t+=5;await G.resume();return true}}});assert(k&&x.moved===1);const q=spots(x).at(-2),b=Object.values(x.R.bars).find(b=>b.clip?.[1]===13);assert.deepEqual(q,[k,k-b.i-1,13-(k-b.i)],'이어 할 자리');assert(G.mode==='result');
 let z=0;await level(I1,()=>0,{act:async(r,s)=>{if(!z&&r.cur?.end&&s-r.cur.i*BAR>.45){z=1;G.pause();for(let i=0;i<60;i++)G.step(T.t+=DT);assert(G.mode==='play'&&V.cuts.at(-1)<.4,'멈춘 동안 북면도 멈춤');await G.resume();assert(G.mode==='result','이으면 격려 장면');G.step(T.t);assert(V.cuts.at(-1)>=.39)}}}).catch(e=>{if(!/null|undefined/.test(e.message))throw e});assert(z);
 /* 북면이 커지는 사이에 그만두면 북면도 사라진다 */
 z=0;await level(I1,()=>0,{act:async(r,s)=>{if(!z&&r.cur?.end&&s-r.cur.i*BAR>.45){z=1;G.pause();G.goHome();assert(V.cuts.at(-1)===null&&G.mode==='home')}}}).catch(e=>{if(!/null|undefined/.test(e.message))throw e});assert(z);
 T.wait=true;const y=await level(I1,()=>0,{box:{...BOX},act:(r,s)=>{if(s/BAR>4)T.wait=false}});T.wait=false;assert(y.log.some(l=>l[0]==='베이스'));assert.deepEqual(spots(y).map(q=>q.slice(1)).slice(0,3),[[-1,3],[0,2],[-1,1]]);assert(G.mode==='result')}
}
if(ON('6')){
/* 레벨 열여섯의 구간과 리듬. 새로 지은 것은 여기에 적은 것과 같고, 여덟은 연주의 악보 그대로. 그 도형까지의 리듬만, 구간마다 다르고, 한 구간에 처음 보는 것은 하나까지(캉캉의 a만 연주의 악보라 둘) */
const no=p=>PARTS.find(x=>x.pat===p).no,seen=new Set(),MADE={3:'a 1-6 1-7 b 1-6 1-3b',4:'a 2-1 2-2 b 1-5 2-3 c 2-6 2-3',6:'a 2-8 2-4 b 2-8 2-2 c 2-1 2-7',9:'a 3-6 3-2 b 3-6 2-3 c 3-1 3-7',12:'a 4-7 3-3 b 4-7 4-4 c 4-5 3-7 d 4-5 4-1',15:'a 4-2 4-4 b 4-7 3-7 c 4-5 4-6',16:'e 3-6 3-6 c 1-5 3-2 a 3-3 3-3 b 3-5 3-7 d 2-6 2-8'};
assert.deepEqual(C.LVSETS.map(x=>x.id),Array.from({length:48},(_,i)=>`lv${(i/3|0)+1}-${i%3+1}`));assert.equal(new Set(C.SONGLV.map(l=>l.play)).size,16);/* 새 곡은 맨 뒤에: 앞의 열다섯은 번호도 연주도 그대로 */assert.deepEqual(C.SONGLV.slice(0,15).map(l=>l.play),['s1-1','s1-2','s1-3','s2-3','s2-2','s2-4','s3-1','s3-2','s3-3','s4-1','s4-2','s4-3','s5-1','s5-2','s5-3']);
for(const[i,l]of C.SONGLV.entries()){const P=Object.entries(l.part),X=PLAYS[l.play];assert.equal(X.name,l.name);assert.equal(X.step,l.shape);if(MADE[i+1])assert.equal(P.map(([k,x])=>k+' '+x[1].map(no).join(' ')).join(' '),MADE[i+1]);
 if(i)assert.deepEqual([...l.order].flatMap(k=>l.part[k][1]).concat([X.bars.at(-1)]),X.bars,'연주와 같은 악보');assert.equal(new Set(P.map(x=>x[1][1].map(no).join())).size,P.length,'구간마다 다름');
 for(const[k,[at,b]]of P){assert.equal(l.order.indexOf(k)*2,at);const fresh_=new Set(b.map(no).filter(x=>!seen.has(x)));fresh_.forEach(x=>seen.add(x));if(i)assert(fresh_.size<=(i===7&&k==='a'?2:1),l.name+k+' 처음 보는 것 '+[...fresh_]);if(i)for(const x of b)assert(+no(x)[0]<=l.shape+1&&!C.swings(x),l.name+' 안 배운 '+no(x))}
 assert(winOf(l.sets[0].id)===winOf(l.play)&&winOf(l.play)===(l.shape<2?.28:.18),'맞음 폭 '+l.name)}
/* 마흔여덟 연습을 끝까지: 앱이 트는 노래의 자리마다 그 마디의 리듬이 맞고, 빈 자리가 없고, 앞의 둘은 덩까지 2분 안. 완주하면 그 연주가 열리고 다음 곡으로 이끈다 */
const long=[];for(const L of C.LVSETS){const l=L.level,k=l.sets.indexOf(L),i=C.SONGLV.indexOf(l),x=await level(L.id,()=>0,{box:Object.fromEntries(C.SONGLV.slice(0,i).flatMap(q=>q.sets).map(q=>[q.id,true]))}),bars=Object.values(x.R.bars),at=PLAYS[l.play].music.at,BAR=240/PLAYS[l.play].bpm;
 const sp=x.log.filter(q=>q[0]==='반주').map(([,t,[from,,len]])=>[(t-x.t0)/BAR,(from-at)/BAR,len/BAR]);for(const q of sp)assert(q.every(v=>Math.abs(v-Math.round(v))<1e-3)&&q[1]>-1.001&&q[1]+q[2]<l.bars+1.001,L.id+' 노래의 자리 '+q);
 const say=b=>['listen','prac','song'].includes(b.role);let units='';for(const b of bars.filter(say)){const q=sp.findLast(q=>q[0]<=b.i+1e-3),n=Math.round(q[1]+b.i-q[0]);assert(b.i<q[0]+q[2],L.id+' 노래 없는 마디');if(b.end){assert.equal(n,l.bars,L.id+' 끝 마디');continue}assert.equal(b.pat,l.part[l.order[n>>1]][1][n%2],L.id+' 마디와 노래 '+n);if(!(n%2))units+=l.order[n>>1]}
 assert.equal(units,L.rows.map(r=>r.learn?r.learn.repeat(3):r.join.repeat(r.times)).join(''),L.id+' 차례');assert(k<2||L.rows[0].join===l.order);assert.equal(l.sets.slice(0,2).flatMap(s=>s.rows).filter(r=>r.learn).map(r=>r.learn).join(''),i===15?'abcd':Object.keys(l.part).join('')); /* 틈틈 퍼레이드는 후렴부터, 들머리 e는 작은 연습 23이라 따로 배우지 않는다 */
 assert(bars.at(-1).end&&x.taps===1&&G.mode==='result',L.id);const sec=bars.at(-1).i*BAR;assert(sec<(k<2?120:i===15?85:75)/* 퍼레이드는 노래만 67.5초 */,L.id+' 길이 '+sec);(long[i]??={곡:l.name})[k+1]=Math.round(sec);
 const g=G.P.log.at(-1);assert(g.id===L.id&&g.hit===g.tot&&G.P.box[L.id]);assert.equal(C.opened(l.play,G.P),k===2,l.name+' 연주');settle();texts();
 const next=C.LVSETS[C.LVSETS.indexOf(L)+1];assert.equal(els.say.textContent,L.done);assert.equal(els.box.hidden,k<2);if(k===2)assert(els.box.innerHTML.includes(['세모','네모','오각형','육각형','하트'][l.shape]));assert(next?els.go.innerHTML.startsWith(`<span>다음 ${next.no}</span>`):els.go.innerHTML==='처음 화면으로',L.id+' '+els.go.innerHTML)}
console.log('레벨마다 덩까지(초)');console.table(long);
/* 남은 곡이 앞에만 있으면 앞으로 돌아간다. 완주를 안 해도 어느 곡이든 바로 */
{const l=C.SONGLV;assert.equal(C.songNext(l[15],{box:{'lv1-1':true}}).id,'lv1-2');assert.equal(C.songNext(l[14],{box:{}}).id,'lv16-1');assert.equal(C.songNext(l[3],{box:{}}).id,'lv5-1');G.P=fresh();G.setTab('top');G.goHome();press({go:'lv'});press({lv:'14'});await null;await null;assert.equal(G.run.id,'lv15-1');G.goHome()}
/* 틈틈 퍼레이드: 앱 한 박이 음악 두 박. 후렴의 손뼉(음악의 54, 55, 62, 63, 118, 119, 126, 127박)과 들머리의 북 대답(4, 5, 6, 12박)은 아이가 치는 자리. 셋 나눔과 부딪히는 자리(둘로 나눈 것보다 잘게)는 없다. 이미 있던 곡의 빠르기는 그대로 */
{const x=PLAYS['s3-4'],h=x.bars.slice(0,-1).flatMap((b,i)=>b.flat().map(q=>(i*4+q)*2));assert(x.bpm*2===128&&x.music.bpm===x.bpm&&x.bars.length===19);for(const b of[4,5,6,12,54,55,62,63,118,119,126,127])assert(h.includes(b),'치는 자리 '+b);assert(h.every(Number.isInteger));assert(C.SONGLV.slice(0,15).every(l=>PLAYS[l.play].bpm===70&&!PLAYS[l.play].music.end));
 const a=await level('lv16-3',()=>0);assert(a.R.bpm===64);const f=C.SONGLV[15].sets.map(q=>q.id);assert.deepEqual(f,['lv16-1','lv16-2','lv16-3'])}
/* 아직 못 맞혀도 끝까지 간다: 구간마다 한 번씩 더 */
{const x=await level('lv11-2',()=>null);assert(G.mode==='result'&&G.P.box['lv11-2']&&x.seq.filter(b=>b.role==='listen').length===8)}
}
console.log('연습 마흔 단계 모두 통과',process.argv[2]||'');
