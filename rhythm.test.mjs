/* 일곱 리듬, 연습의 흐름, 상자, 연주하기: node rhythm.test.mjs
   앞은 셈만(core.js), 뒤는 무대를 빈 것으로 바꾸고 시계를 손으로 돌려 실제 game.js를 돌린다 */
import{registerHooks}from'node:module';
import assert from'node:assert/strict';
import{readFileSync}from'node:fs';
import*as C from'./core.js';
import{values}from'./score.js';
const{RHYTHMS,PLAYS,notesOf,judge,sweep,winOf,nearOf,BPM,TIGHT}=C,SPB=60/BPM,ids=RHYTHMS.map(r=>r.id),near=(a,b)=>Math.abs(a-b)<1e-9;
/* ── 요청의 표 그대로 ── */
assert.equal(RHYTHMS.map(r=>r.name).join(),'배,사과,앵두,딸기,바나나,파인애플,토마토');
{const T=1/3,want=[[[0],[2]],[[0,2],[1,3]],...[[[0],[.5]],[[0],[2*T]],[[0],[T,2*T]],[[0,.5],[.25,.75]],[[.5],[.25,.75]]].map(p=>p.map(h=>[0,1,2,3].flatMap(i=>h.map(x=>i+x))))];
 RHYTHMS.forEach((r,i)=>{const f=r.steps.at(-1);for(const k of[0,1])assert(f[k].length===want[i][k].length&&f[k].every((x,j)=>near(x,want[i][k][j])),r.name);
  assert.equal(r.steps.length,i<3?1:2);if(i>2)for(const k of[0,1])assert(r.steps[0][k].join()===f[k].filter(x=>x<2).map(x=>2*x).join()&&r.steps[0].slow===f,'느리게는 두 박에 걸쳐 같은 손')
  /* 연습은 두 손이 번갈아 */
  const seq=f.flatMap((h,k)=>h.map(x=>[x,k])).sort((a,b)=>a[0]-b[0]);if(!['p5','p7'].includes(r.id))assert(seq.every((x,j)=>!j||x[1]!==seq[j-1][1]),r.name+' 번갈아')})}
/* ── 노래 셋, 도 개 걸 윷 모 ── */
const barsOf=x=>x.bars,ALL=Object.keys(PLAYS),NEED=[['p1','p2'],['p3'],['p4','p5'],['p6','p7'],[]];
assert.equal(ALL.join(),[1,2,3].flatMap(n=>[1,2,3,4,5].map(i=>`n${n}-${i}`)).join());assert.equal(C.STEPS.map(s=>s.name).join(''),'도개걸윷모');assert.deepEqual(C.STEPS.map(s=>s.add),NEED);assert.equal(new Set(C.TRACKS.map(t=>t.name)).size,3);
for(const[id,x]of Object.entries(PLAYS)){const bs=x.bars,i=x.step,spb=60/x.bpm,F=RHYTHMS.map(r=>r.steps.at(-1)),used=new Set(bs.map(p=>F.indexOf(p)).filter(k=>k>=0));assert.equal(bs.length,16,id);assert(i===4?x.bpm>BPM:x.bpm===BPM);
 /* 나올 수 있는 리듬만, 새로 들어온 것은 반드시. 모에는 일곱 모두 */
 const max=[1,2,4,6,6][i];assert([...used].every(k=>k<=max),id+' 아직인 리듬');for(let k=[0,2,3,5,0][i];k<=max;k++)assert(used.has(k),id+' 새 리듬이 없음 '+k);
 assert(bs.some(p=>!p[0].length)&&bs.some(p=>!p[1].length)&&bs.some(p=>p[0].length===4&&p[0].join()===p[1].join()),id+' 한 손, 두 손 함께');assert.deepEqual([...bs[15]],[[0],[0]],id+' 덩으로 끝');
 /* 맞음 폭은 같은 손의 옆 음과 겹치지 않는다. 연습의 걸음도 함께 */
 for(const[win,list,q]of[[winOf(id),bs,spb],...RHYTHMS.flatMap(r=>r.steps.map(p=>[winOf(r.id),[p,p],SPB]))]){const ns=list.flatMap((p,i)=>notesOf(p,i,q));for(const k of[0,1]){const h=ns.filter(n=>n.k===k).sort((a,b)=>a.s-b.s);h.forEach((n,i)=>{if(i){const p=h[i-1];assert((n.win??win)+(p.win??win)<n.s-p.s-1e-9,`${id} 폭이 겹침 ${n.bar} ${n.beat}`);assert(n.s-p.s>.26)}})}}}
/* 노래의 길이와 부분은 자료로 바꾼다: 세 부분, 마흔여덟 마디 */
{const x=C.playOf({name:'긴',parts:[{form:[0,1]},{form:[0,1,2,1,0,1]},{form:[0,1,2,3]}]},C.STEPS[1]);assert(x.bars.length===48&&x.bars[47].join()==='0,0');assert.deepEqual(x.parts,[[0,8],[8,32],[32,48]])}
for(const i of[0,1,2,3,4])assert.equal(new Set([1,2,3].map(n=>PLAYS[`n${n}-${i+1}`].bars.map(C.nameOf).join())).size,3,'노래마다 차례가 다름');
{const o=(id,box,pass={})=>C.opened(id,{box:Object.fromEntries(box.map(x=>[x,1])),pass});for(const n of[1,2,3])assert(o(`n${n}-1`,[])&&!o(`n${n}-2`,['p1','p2'])&&o(`n${n}-2`,['p3'])&&!o(`n${n}-3`,['p4'])&&o(`n${n}-3`,['p4','p5'])&&!o(`n${n}-4`,['p6'])&&o(`n${n}-4`,['p6','p7'])&&!o(`n${n}-5`,ids)&&o(`n${n}-5`,ids,{'n2-4':1}));assert(o('2-1',[]))}
/* 음마다의 폭: 옆 음이 0.3초 안이면 좁게 */
{const w=(p,k,b)=>notesOf(p,0,SPB).find(n=>n.k===k&&near(n.beat,b)).win,f=i=>RHYTHMS[i].steps.at(-1);assert(w(f(2),1,.5)===undefined&&w(f(3),1,2/3)===TIGHT&&w(f(3),0,0)===TIGHT&&w(f(4),1,1/3)===TIGHT&&w(f(5),1,.75)===TIGHT&&w(RHYTHMS[4].steps[0],1,2/3)===undefined);
 /* 딸기를 앵두처럼 고르게 치면 덕은 안 맞고, 바나나의 덕 하나를 0.12초 늦게 쳐도 그 음에 붙는다 */
 assert.notEqual(judge(notesOf(f(3),0,SPB),1,.5*SPB,.18,.27,SPB).kind,'hit');const j=judge(notesOf(f(4),0,SPB),1,SPB/3+.12,.18,.27,SPB);assert(j.kind==='hit'&&near(j.note.beat,1/3))}
/* 셋으로 나누는 리듬의 연습과 연습곡에는 반 박의 음이 없는 가락만(부딪히지 않게) */
{const{TUNES}=await import('./tunes.js');for(const i of[3,4])assert(TUNES[RHYTHMS[i].air].bars.every(b=>[1,3,5,7].every(h=>b[h]==='-')),RHYTHMS[i].name+' 가락')}
/* 음표: 모두 적을 수 있고 네 박이 찬다. 느린 마디는 제 빠르기의 두 박을 두 배로 편 것 */
{const no=[];for(const p of[...RHYTHMS.flatMap(r=>r.steps),...Object.values(PLAYS).flatMap(barsOf)]){const v=values(p);if(!v){no.push(C.nameOf(p));continue}assert(near(v.reduce((a,x)=>a+x.len,0),4),C.nameOf(p));assert.deepEqual(v.filter(x=>!x.rest).map(x=>x.b),[...new Set(p.flat())].sort((a,b)=>a-b),C.nameOf(p))}assert.equal([...new Set(no)].sort().join(),'');assert.deepEqual(RHYTHMS.map(r=>C.swings(r.steps[0])),[false,false,false,true,true,false,false])}
/* 연주의 별: 헛친 것이 맞힌 것의 절반을 넘으면 하나 */
{const s=(hit,over)=>C.starsOf({hit,tot:20,over,pass:C.played({hit,tot:20,over})});assert.deepEqual([s(9,0),s(10,5),s(10,6),s(20,1),s(20,3),s(20,11)],[1,2,1,3,2,1])}
/* 아이 화면의 말: 난도를 말하지 않는다. 연습에서는 다시 하라거나 못했다고 하지 않는다 */
{const src=['core.js','game.js','index.html'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8').replace(/\/\*[^]*?\*\/|<!--[^]*?-->/g,'')).join('\n').replace(/^function adult\(\)[^]*?<\/div>`;/m,'');assert(!/쉬워|쉬운|어려|어렵|난이도|난도/.test(src),'난도를 말하는 낱말');for(const r of RHYTHMS)assert(!/다시|못/.test(r.say))}

/* ── 아무렇게나 두드리면: 두 마디 묶음에서 반을 넘는 비율(%), 네 마디 안에 한 번이라도 넘는 비율, 곡의 별 ── */
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,gauss=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(6.28318*rnd());
const run=(pats,win,taps)=>{const nr=nearOf(win,SPB),ns=pats.flatMap((p,i)=>notesOf(p,i,SPB)),len=pats.length*4*SPB;let over=0;for(const[k,s]of taps(ns,len).sort((a,b)=>a[1]-b[1])){sweep(ns,s,nr);if(!judge(ns,k,s,win,nr,SPB).note)over++}sweep(ns,1e9,nr);return{hit:ns.filter(n=>n.st==='hit').length,tot:ns.length,over}};
const at=(r,len,k)=>{const o=rnd()/r,a=[];for(let i=0;o+i/r<len;i++)a.push([k?k(i):rnd()<.5?0:1,o+i/r]);return a};
const WILD={'아무 때나 초당 2':(n,l)=>Array.from({length:2*l|0},()=>[rnd()<.5?0:1,rnd()*l]),'초당 4':(n,l)=>Array.from({length:4*l|0},()=>[rnd()<.5?0:1,rnd()*l]),'초당 7':(n,l)=>Array.from({length:7*l|0},()=>[rnd()<.5?0:1,rnd()*l]),'번갈아 고르게 초당 4':(n,l)=>at(4,l,i=>i%2),'번갈아 고르게 초당 7':(n,l)=>at(7,l,i=>i%2),'두 손 함께 초당 4':(n,l)=>at(4,l,()=>0).flatMap(([,s])=>[[0,s],[1,s]]),'왼손만 제때':n=>n.filter(x=>!x.k).map(x=>[0,x.s])};
const CHILD={'아이 45ms':.045,'아이 80ms':.08,'아이 120ms':.12};for(const[n,sd]of Object.entries(CHILD))WILD[n]=ns=>ns.map(x=>[x.k,x.s+gauss()*sd]);
const N=1500,table={},stars={};
for(const r of RHYTHMS)for(const[i,p]of r.steps.entries()){const row=table[(r.steps[1]&&!i?'느린 ':'')+r.name]={};for(const[n,f]of Object.entries(WILD)){let c=0;for(let j=0;j<N;j++)c+=C.half(run([p,p],winOf(r.id),f));row[n]=Math.round(c/N*100)}}
for(const[id,x]of Object.entries(PLAYS)){const row=stars[x.name]={};for(const[n,f]of Object.entries(WILD)){const c=[0,0,0];for(let j=0;j<300;j++){const g=run(barsOf(x),winOf(id),f);c[C.starsOf({...g,pass:C.played(g)})-1]++}row[n]=c.map(v=>Math.round(v/3)).join('/')}}
console.log('두 마디에서 반을 넘는 비율(%)');console.table(table);console.log('별 하나/둘/셋(%)');console.table(stars);
for(const x of Object.values(table))assert(x['아이 80ms']>=95);
for(const x of Object.values(stars))for(const n of Object.keys(WILD).slice(0,6))assert(x[n].endsWith('/0'),'마구 두드려 별 셋 '+n);

/* ── 흐름 ── */
const el=()=>{const c=new Set(),o={hidden:true,textContent:'',innerHTML:'',style:{setProperty(){}},dataset:{},attr:{},setAttribute(k,v){o.attr[k]=v},toggleAttribute(){},offsetWidth:100,querySelectorAll:()=>[],addEventListener(){},remove(){},scrollTo(){},classList:{toggle:(k,v=!c.has(k))=>{v?c.add(k):c.delete(k)},add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)}};return o};
const els={},W=globalThis,KEEP={},OLD={pass:{'1-1':true,'2-1':true,song1:true},star:{'1-1':3,'2-1':2,song1:1},seen:{'1-1':true},fails:{'2-2':1},inst:{},sign:{'1-1':true,'1-4':true},look:'음표',log:[{id:'1-1'}]};
KEEP['teumtak-5']=JSON.stringify(OLD);KEEP['drum-calib']='0.12';
W.window=W;W.location={search:'?test',hostname:'localhost'};W.innerWidth=1180;W.innerHeight=820;W.addEventListener=()=>{};W.requestAnimationFrame=()=>{};W.setInterval=()=>{};W.setTimeout=()=>{};W.matchMedia=()=>({matches:false});W.getComputedStyle=()=>({});W.localStorage={getItem:k=>KEEP[k]??null,setItem:(k,v)=>{KEEP[k]=v},removeItem(){}};W.document={documentElement:el(),getElementById:i=>els[i]??=el(),addEventListener(){}};
const V=W.stub={arms:[{},{}],hits:[]};const STUB=`const s=globalThis.stub;export const arms=s.arms,strike=(k,t)=>s.hits.push([k,t]),struck=()=>{},mood=()=>{},setPads=()=>{},press=()=>{},layout=()=>{},setInst=()=>{},hitInst=()=>{},hatY=()=>200,join=()=>{},draw=(t,B,w,b,sc)=>{s.sc=sc},loadTiger=async()=>{}`;
registerHooks({resolve:(s,c,n)=>s==='./stage.js'?{url:'stub:stage',format:'module',shortCircuit:true}:n(s,c),load:(u,c,n)=>u==='stub:stage'?{format:'module',source:STUB,shortCircuit:true}:u.endsWith('.js')?n(u,{...c,format:'module'}):n(u,c)});
await import('./game.js');const G=window.game,T=G.snd.test,DT=1/60;T.t=1000;
/* 옛 진도: 별과 통과가 그대로, 일곱 리듬이 먼저, 상자는 비어 있다 */
assert.deepEqual([G.P.pass,G.P.star,G.P.look,G.P.calib,G.P.box],[OLD.pass,OLD.star,'음표',.12,{}]);assert.equal(G.sel,'p1');
const tabTo=t=>els.tabs.onclick({target:{dataset:{tab:t}}});
tabTo('more');assert(els.map.innerHTML.includes('data-id="5-8"')&&G.sel==='1-2');tabTo('play');assert(G.sel==='n1-1'&&!els.go.disabled&&els.go.textContent==='아장아장 도 시작');await G.start('n1-2');assert.equal(G.mode,'home','닫힌 단계');tabTo('prac');
/* 한 판. how(음) → 어긋남 또는 null. 누르지 않아도 끝까지 이어지고, 음은 늘 화면 오른쪽 끝에서 들어온다 */
async function play(id,how,each){if(G.mode!=='home')G.goHome();T.log.length=0;await G.start(id);const t0=T.t,bars=[],says=new Set(),seen=new Set(),done=new Set();let last=null,pop=9;
 while(G.mode==='play'&&T.t<t0+250){T.t+=DT;G.step(T.t);if(await each?.(T.t,G)){seen.clear();done.clear()}const r=G.run;if(!r||G.mode!=='play')break;assert(!r.halt,'누르기를 기다림');if(r.ended!==1&&r.last>=0&&!r.q.length&&T.t-r.t0>(r.last+1)*4*r.spb-.05){r.ended=1;hear()}const s=T.t-r.t0;if(r.cur&&r.cur!==last){last=r.cur;bars.push(last.role+(last.slow?'~':''))}
  if(!els.say.classList.contains('no'))says.add(els.say.textContent);if((!els.say.classList.contains('no')||els.num.textContent)&&r.notes.some(n=>!n.st&&G.childs(n)&&n.bar>=(r.resume??0)&&Math.abs(n.s-s)<=(n.win??r.win)))assert.fail('칠 때 글이 가림');
  for(const n of V.sc.notes)if(!seen.has(n)){seen.add(n);if(r.cur&&!n.st&&s>1)pop=Math.min(pop,(n.s-s)/r.spb)}
  for(const n of r.notes){if(n.st||done.has(n)||!G.childs(n)||n.bar<(r.resume??0))continue;const d=how(n);if(d!=null&&s>=n.s+d-1e-6){done.add(n);G.tap(n.k,Math.max(r.t0+n.s+d,T.t-DT))}}}
 return{mode:G.mode,bars:bars.join(' '),says:[...says],sec:+(T.t-t0).toFixed(1),pop,log:G.P.log.at(-1)}}
const len=[],BOX=Object.fromEntries(ids.map(x=>[x,true])),FAST='ready listen prac prac',LONG=FAST+' count prac prac',SLOW='ready~ listen~ prac~ prac~ count prac prac',KNOW={sign:{hand:true,rest:true,dung:true}},fresh=()=>Object.assign(G.fresh(),structuredClone(KNOW));
/* 반주와 가락과 박 소리가 치는 음과 맞는가: 마디 안의 자리를 모아, 허락된 자리에서 가장 멀리 벗어난 것(초)과 마디마다의 박 소리 수 */
const fit={};function hear(kind){const r=G.run;if(!r)return;for(const[n,at]of T.log){if(!['박','센다','가락','베이스','북','징','꽹과리'].includes(n))continue;const x=(at-r.t0)/r.spb,i=Math.floor(x+1e-6),B=r.bars[i>>2];if(!B||x<0)continue;
  const w=B.slow?2:1,y=(x-(i>>2)*4)/w,slots=C.swings(B.pat)?[0,2/3,1]:[0,.5,1],f=y-Math.floor(y+1e-6),d=Math.min(...slots.map(s=>Math.abs(f-s)))*w*r.spb;const k=(B.pat.slow||B.pat).label+(B.slow?' 느리게':'');const o=fit[k||'빈 마디']??={'가장 어긋남(초)':0,소리:0,박:new Set()};o['가장 어긋남(초)']=Math.max(o['가장 어긋남(초)'],+d.toFixed(4));o.소리++;if(n==='박')o.박.add(+(y*w).toFixed(2))}}
const GIFT=[['노래에 배가 들어갔어!','쳐 보기','n1-1'],['노래에 사과가 들어갔어!','쳐 보기','n1-1'],['노래에 앵두가 들어갔어! 개가 열렸어!','쳐 보기','n1-2'],['딸기가 나왔어! 바나나도 나오면 걸이 열려.','바나나 연습','p5'],['바나나가 나왔어! 딸기도 나오면 걸이 열려.','딸기 연습','p4'],['파인애플이 나왔어! 토마토도 나오면 윷이 열려.','토마토 연습','p7'],['토마토가 나왔어! 파인애플도 나오면 윷이 열려.','파인애플 연습','p6']];
for(const[i,r]of RHYTHMS.entries()){
 for(const[kind,how]of[['잘함',()=>0],['0.1초 늦음',()=>.1],['안 침',()=>null]]){G.P=fresh();const a=await play(r.id,how),two=r.steps[1];
  assert.equal(a.bars,kind==='안 침'?two?'ready~ listen~ prac~ prac~ count~ prac~ prac~ count prac prac count prac prac':LONG:two?SLOW:FAST,r.name+kind);
  assert(a.mode==='result'&&G.P.box[r.id]&&!els.prac.hidden&&els.go.textContent===GIFT[i][1]&&els.say.textContent===GIFT[i][0]&&els.stars.hidden,r.name+' 상자 '+els.say.textContent+els.go.textContent);assert(a.pop>4,r.name+' 음이 갑자기 나타남 '+a.pop);assert.deepEqual(a.says,[r.say]);assert(!G.P.star[r.id]&&!G.P.pass[r.id]);
  if(kind!=='0.1초 늦음')(len[i]??={이름:r.name})[kind]=a.sec;else assert(a.log.hit===a.log.tot)}
 /* 상자에서 바로 노래로(짝이 되는 상자가 남았으면 그 연습으로), 끝나면 연습의 다음 리듬이 골라져 있다 */
 T.t+=1;els.go.onclick();await null;await null;assert(G.mode==='play'&&G.run.id===GIFT[i][2],r.name+' 쳐 보기');G.goHome();
 /* 다시 연습해도 상자는 그대로 열려 있다 */
 await play(r.id,()=>null);assert(G.P.box[r.id]);
 G.goHome();assert(JSON.parse(KEEP['teumtak-5']).box[r.id])}
/* 첫 걸음만 못 넘기면 그 걸음만 두 번. 반을 딱 맞히면 넘어간다 */
G.P=fresh();assert.equal((await play('p5',n=>n.b.pat.fine?0:null)).bars,'ready~ listen~ prac~ prac~ count~ prac~ prac~ count prac prac');assert.equal((await play('p2',n=>n.k?null:0)).bars,FAST);
/* 넘어가기: 다음 걸음으로, 마지막이면 상자로 */
{let k=0;const a=await play('p4',()=>0,(t,G)=>{const r=G.run;if(r?.cur?.role==='prac'&&k<=r.step&&t-r.t0-r.cur.i*4*r.spb>1){k++;assert(!els.skip.hidden);els.skip.onclick();return true}});assert(k===2&&a.bars==='ready~ listen~ prac~ count prac'&&a.mode==='result','넘어가기 '+a.bars)}
/* 시범의 뒤쪽에서 넘어가면 숫자를 세고 내 차례 */
{let k=0;const a=await play('p5',()=>0,(t,G)=>{if(!k&&G.run?.cur?.role==='listen'){k=1;els.skip.onclick();return true}});assert.equal(a.bars,'ready~ rest~ count~ prac~ prac~ count prac prac')}
/* 기호의 말은 처음 만날 때 한 번. "더 신나게"에서 배운 아이에게는 안 나온다 */
{G.P=G.fresh();const H=C.TIPS.hand.say;let a=await play('p2',()=>0);assert(a.says[0]===H&&a.bars==='ready ready listen prac prac');console.log('기호의 말까지',a.sec);a=await play('p2',()=>0);assert(!a.says.includes(H));
 a=await play('p7',()=>0);assert.equal(a.says[0],C.TIPS.rest.say);a=await play('n1-1',()=>0);assert.equal(a.says[0],C.TIPS.dung.say);a=await play('n1-1',()=>0);assert.equal(a.says.length,0);
 G.P=Object.assign(G.fresh(),{sign:{'1-1':true,'1-4':true}});a=await play('p7',()=>0);assert.equal(a.says.join(),RHYTHMS[6].say)}
/* 시범에 바로 이어지는 첫 음은 조금 빨리 쳐도 맞는다 */
G.P=fresh();for(const id of['p1','p4'])for(const d of[-.1,.1]){const a=await play(id,()=>d);assert(a.log.hit===a.log.tot,id+' 첫 음 '+d+JSON.stringify(a.log))}
/* 호랑이는 늘 정박: 아이가 제때, 늦게, 마구 치든 안 치든 악보의 음마다 한 번, 그때에 친다. 북소리는 새로 나지 않는다 */
{const at=async(id,how)=>{G.P=Object.assign(fresh(),{box:BOX,pass:{'n1-4':true}});V.hits.length=0;let R;const a=await play(id,how,(t,G)=>{R=G.run??R}),rel=(k,t)=>k+' '+t.toFixed(4),want=R.notes.filter(n=>!n.b.hide||n.b.out!=null).map(n=>rel(n.k,n.s)).sort(),got=V.hits.map(([k,t])=>rel(k,t-R.t0)).sort();assert.deepEqual(got,want,id+' 정박');return got};
 for(const id of['n1-1','n2-3','n3-4','n1-5']){const a=await at(id,()=>0);for(const how of[()=>null,()=>.2,n=>(n.beat*7.3%1-.5)*.3])assert.deepEqual(await at(id,how),a,id+' 터치에 따라 달라짐')}
 for(const id of ids)await at(id,()=>null);await at('n1-3',()=>null);assert(!T.log.some(x=>['쿵','덕'].includes(x[0])),'안 친 북소리')}
/* 멈췄다 이어도, 멈추고 나가도 */
for(const at of[.5,1.5,2.4,3.96,4.5]){let k=0;const a=await play('p6',()=>0,async(t,G)=>{const r=G.run;if(!k&&r&&(t-r.t0)/(4*r.spb)>=at){k=1;G.pause();T.t+=30;await G.resume();return true}});assert(k&&a.mode==='result'&&a.log.hit===a.log.tot,'멈춤 '+at+JSON.stringify(a))}
{G.P=fresh();let k=0;await play('p1',()=>0,(t,G)=>{if(!k&&G.run?.cur?.role==='prac'){k=1;G.pause();G.goHome()}});assert(!G.P.box.p1&&G.mode==='home','나가면 상자가 없다')}
/* 두 상자가 다 열리면 새 단계. 다시 연 상자는 열렸다고 하지 않는다 */
{G.P=Object.assign(fresh(),{box:{p4:true}});await play('p5',()=>null);assert(els.say.textContent==='노래에 바나나가 들어갔어! 걸이 열렸어!'&&els.go.textContent==='쳐 보기');await play('p5',()=>null);assert.equal(els.say.textContent,'노래에 바나나가 들어갔어!')}
/* 노래: 단계마다 별, 윷을 끝내면 모가 열린다 */
G.P=Object.assign(fresh(),{box:{...BOX}});const songs={};for(const id of ALL.filter(x=>x[3]<5)){const a=await play(id,()=>0),mo=els.go.textContent==='모가 열렸어!';assert(a.mode==='result'&&G.P.star[id]===3&&G.P.pass[id]&&mo===(id==='n1-4'),id+JSON.stringify(a));songs[PLAYS[id].name]=a.sec;if(mo){T.t+=1;els.go.onclick();assert.equal(G.sel,'n1-5')}}
for(const[id,how,star]of[['n1-5',()=>null,1],['n2-5',n=>n.bar%3?0:null,2],['n3-5',()=>0,3]]){const a=await play(id,how);assert(G.P.star[id]===star&&a.mode==='result',id+' 별 '+G.P.star[id]);songs[PLAYS[id].name]=a.sec}
assert(Object.values(songs).every(x=>x>45&&x<70));
/* 반주 파일: 첫 노래 마디에 at이 오고, 빠르기를 맞추고, 멈춘 마디의 자리부터 다시 튼다. 앱의 가락과 악기는 빠지고 장구와 숫자는 그대로 */
{const X=PLAYS['n1-5'],was=X.music,mu={src:'x.mp3',at:7,bpm:100,key:2};X.music=mu;let k=0,R,b0;const got=[],plays=()=>T.log.filter(x=>x[0]==='반주');
 const a=await play('n1-5',()=>0,async(t,G)=>{R=G.run??R;const r=G.run;if(!k&&r&&(t-r.t0)/(4*r.spb)>=5.5){k=1;got.push(...plays().map(x=>[(x[1]-r.t0)/r.spb,...x[2]]));G.pause();T.t+=9;await G.resume();return true}});const p=plays();got.push([(p.at(-1)[1]-R.t0)/R.spb,...p.at(-1)[2]]);
 assert.equal(p.length,2);const rate=.75,bar=240/100; /* 파일의 한 마디 */
 for(const[beat,from,rt]of got){assert(near(rt,rate)&&Math.abs(from-(7+(beat/4-1)*bar))<1e-6,JSON.stringify(got))}assert(Math.abs(got[0][0])<1e-6&&Math.abs(got[1][0]-20)<1e-6,JSON.stringify(got));
 assert(a.log.hit===a.log.tot&&!T.log.some(x=>['가락','베이스','북','징','꽹과리'].includes(x[0]))&&T.log.some(x=>x[0]==='센다')&&T.log.some(x=>x[0]==='쿵'));X.music=was}
/* 긴 노래도 끝까지: 세 배 길이로 갈아 끼워 본다 */
{const X=PLAYS['n1-3'],was=X.bars;X.bars=[...was,...was,...was];const a=await play('n1-3',()=>0,undefined);assert(a.mode==='result'&&G.P.star['n1-3']===3&&a.sec>168&&a.sec<172,JSON.stringify(a));X.bars=was}
{const T1={};for(const[k,o]of Object.entries(fit)){T1[k]={...o,박:[...o.박].sort().join(' ')};assert(o['가장 어긋남(초)']<1e-3,k+' 반주가 어긋남');if(k.endsWith('느리게'))assert.equal(T1[k].박,'0 2',k)}console.log('반주, 가락, 박 소리의 자리');console.table(T1);assert(fit['바나나 느리게']&&fit['딸기'])}
console.log('길이(초)');console.table(len);console.log(songs);console.log('일곱 리듬 모두 통과');
