/* 일곱 리듬, 연습의 흐름, 상자, 연주하기: node rhythm.test.mjs
   앞은 셈만(core.js), 뒤는 무대를 빈 것으로 바꾸고 시계를 손으로 돌려 실제 game.js를 돌린다 */
import{registerHooks}from'node:module';
import assert from'node:assert/strict';
import{readFileSync}from'node:fs';
import*as C from'./core.js';
import{values,drawScore,sizes}from'./score.js';
const{RHYTHMS,PLAYS,notesOf,judge,sweep,winOf,nearOf,BPM,TIGHT}=C,SPB=60/BPM,ids=RHYTHMS.map(r=>r.id),near=(a,b)=>Math.abs(a-b)<1e-9;
/* ── 요청의 표 그대로 ── */
assert.equal(RHYTHMS.map(r=>r.name).join(),'배,사과,앵두,딸기,바나나,파인애플,토마토');
{const T=1/3,want=[[[0],[2]],[[0,2],[1,3]],...[[[0],[.5]],[[0],[2*T]],[[0],[T,2*T]],[[0,.5],[.25,.75]],[[.5],[.25,.75]]].map(p=>p.map(h=>[0,1,2,3].flatMap(i=>h.map(x=>i+x))))];
 RHYTHMS.forEach((r,i)=>{const f=r.steps.at(-1);for(const k of[0,1])assert(f[k].length===want[i][k].length&&f[k].every((x,j)=>near(x,want[i][k][j])),r.name);
  assert.equal(r.steps.length,i<3?1:2);if(i>2)for(const k of[0,1])assert(r.steps[0][k].join()===f[k].filter(x=>x<2).map(x=>2*x).join()&&r.steps[0].slow===f,'느리게는 두 박에 걸쳐 같은 손');
  /* 변화의 표 */
  const v=r.turn,w=i===0?[[0,2],[3]]:i===1?[[0,1,2],[3]]:[0,1].map(k=>[0,1,2,3].flatMap(b=>b%2?want[i][k].filter(x=>Math.floor(x)===b):k?[]:[b]));for(const k of[0,1])assert(v[k].length===w[k].length&&v[k].every((x,j)=>near(x,w[k][j])),r.name+' 변화')
  /* 연습은 두 손이 번갈아 */
  const seq=f.flatMap((h,k)=>h.map(x=>[x,k])).sort((a,b)=>a[0]-b[0]);if(!['p5','p7'].includes(r.id))assert(seq.every((x,j)=>!j||x[1]!==seq[j-1][1]),r.name+' 번갈아')})}
/* ── 노래 둘, 도 개 걸 윷 모 ── */
const barsOf=x=>x.bars,ALL=Object.keys(PLAYS),NEED=[['p1','p2'],['p3'],['p4','p5'],['p6','p7'],[]];
assert.equal(ALL.join(),[1,2].flatMap(n=>[1,2,3,4,5].map(i=>`g${n}-${i}`)).join());assert.equal(C.STEPS.map(s=>s.name).join(''),'도개걸윷모');assert.deepEqual(C.STEPS.map(s=>s.add),NEED);assert.equal(C.TRACKS.map(t=>t.name).join(),'출동! 꼬마 호랑이,눈산 대모험');
const sizesOf={};
for(const[id,x]of Object.entries(PLAYS)){const bs=x.bars,i=x.step,spb=60/x.bpm,F=RHYTHMS.map(r=>r.steps.at(-1)),used=new Set(bs.map(p=>F.indexOf(p)).filter(k=>k>=0));assert.equal(bs.length,17,id);assert.deepEqual(x.parts,[[0,4],[4,8],[8,12],[12,17]]);
 /* 같은 두 마디가 곧바로 되풀이되지 않고, 곡이 커지는 차례로 음이 많아지고 끝 부분이 가장 많다 */
 {const nm=bs.map(p=>p[0]+'/'+p[1]),c=x.parts.map(([a])=>bs.slice(a,a+4).flat(2).length);for(let j=0;j<13;j++)assert(nm[j]!==nm[j+2]||nm[j+1]!==nm[j+3],id+' 되풀이 '+j);const o=x.song?[0,2,1,3]:[0,1,2,3];assert(o.every((k,j)=>!j||c[k]>c[o[j-1]]),id+' 신나는 차례 '+c);sizesOf[x.name]=c.join(' ')}
assert(i===4?x.bpm>BPM:x.bpm===BPM);
 /* 나올 수 있는 리듬만, 새로 들어온 것은 반드시. 모에는 일곱 모두 */
 const max=[1,2,4,6,6][i];assert([...used].every(k=>k<=max),id+' 아직인 리듬');for(let k=[0,2,3,5,0][i];k<=max;k++)assert(used.has(k),id+' 새 리듬이 없음 '+k);
 assert(bs.some(p=>!p[0].length)&&bs.some(p=>!p[1].length)&&bs.some(p=>p[0].length===4&&p[0].join()===p[1].join()),id+' 한 손, 두 손 함께');assert.deepEqual([...bs[16]],[[0,2],[2]],id+' 덩으로 끝');
 /* 맞음 폭은 같은 손의 옆 음과 겹치지 않는다. 연습의 걸음도 함께 */
 for(const[win,list,q]of[[winOf(id),bs,spb],...RHYTHMS.flatMap(r=>r.steps.map(p=>[winOf(r.id),[p,p],SPB])),...RHYTHMS.flatMap(r=>[true,false].flatMap(m=>C.lesson(r,m).map(x=>[winOf(r.id),x.pats,SPB])))]){const ns=list.flatMap((p,i)=>notesOf(p,i,q));for(const k of[0,1]){const h=ns.filter(n=>n.k===k).sort((a,b)=>a.s-b.s);h.forEach((n,i)=>{if(i){const p=h[i-1];assert((n.win??win)+(p.win??win)<n.s-p.s-1e-9,`${id} 폭이 겹침 ${n.bar} ${n.beat}`);assert(n.s-p.s>.26)}})}}}
/* 노래의 길이와 부분은 자료로 바꾼다: 세 부분, 마흔여덟 마디 */
{const x=C.playOf({name:'긴',parts:[{form:[0,1]},{form:[0,1,2,1,0,1]},{form:[0,1,2,3]}]},C.STEPS[1]);assert(x.bars.length===48);assert.deepEqual(x.parts,[[0,8],[8,32],[32,48]])}
for(const i of[0,1,2,3,4])assert.equal(new Set([1,2].map(n=>PLAYS[`g${n}-${i+1}`].bars.map(C.nameOf).join())).size,2,'노래마다 차례가 다름');
{const o=(id,box,pass={})=>C.opened(id,{box:Object.fromEntries(box.map(x=>[x,1])),pass});for(const n of[1,2])assert(o(`g${n}-1`,[])&&!o(`g${n}-2`,['p1','p2'])&&o(`g${n}-2`,['p3'])&&!o(`g${n}-3`,['p4'])&&o(`g${n}-3`,['p4','p5'])&&!o(`g${n}-4`,['p6'])&&o(`g${n}-4`,['p6','p7'])&&!o(`g${n}-5`,ids)&&o(`g${n}-5`,ids,{'g2-4':1}));assert(o('2-1',[]))}
/* 음마다의 폭: 옆 음이 0.3초 안이면 좁게 */
{const w=(p,k,b)=>notesOf(p,0,SPB).find(n=>n.k===k&&near(n.beat,b)).win,f=i=>RHYTHMS[i].steps.at(-1);assert(w(f(2),1,.5)===undefined&&w(f(3),1,2/3)===TIGHT&&w(f(3),0,0)===TIGHT&&w(f(4),1,1/3)===TIGHT&&w(f(5),1,.75)===TIGHT&&w(RHYTHMS[4].steps[0],1,2/3)===undefined);
 /* 딸기를 앵두처럼 고르게 치면 덕은 안 맞고, 바나나의 덕 하나를 0.12초 늦게 쳐도 그 음에 붙는다 */
 assert.notEqual(judge(notesOf(f(3),0,SPB),1,.5*SPB,.18,.27,SPB).kind,'hit');const j=judge(notesOf(f(4),0,SPB),1,SPB/3+.12,.18,.27,SPB);assert(j.kind==='hit'&&near(j.note.beat,1/3))}
/* 셋으로 나누는 리듬의 연습과 연습곡에는 반 박의 음이 없는 가락만(부딪히지 않게) */
{const{TUNES}=await import('./tunes.js');for(const i of[3,4])assert(TUNES[RHYTHMS[i].air].bars.every(b=>[1,3,5,7].every(h=>b[h]==='-')),RHYTHMS[i].name+' 가락')}
/* 음표: 모두 적을 수 있고 네 박이 찬다. 느린 마디는 제 빠르기의 두 박을 두 배로 편 것 */
{const no=[];for(const p of[...RHYTHMS.flatMap(r=>[...r.steps,...[true,false].flatMap(m=>C.lesson(r,m).flatMap(x=>[...x.pats,...x.head.flatMap(h=>h.pat?[h.pat]:[])]))]),...Object.values(PLAYS).flatMap(barsOf)]){const v=values(p);if(!v){no.push(C.nameOf(p));continue}assert(near(v.reduce((a,x)=>a+x.len,0),4),C.nameOf(p));assert.deepEqual(v.filter(x=>!x.rest).map(x=>x.b),[...new Set(p.flat())].sort((a,b)=>a-b),C.nameOf(p))}assert.equal([...new Set(no)].sort().join(),'');assert.deepEqual(RHYTHMS.map(r=>C.swings(r.steps[0])),[false,false,false,true,true,false,false]);assert.deepEqual(RHYTHMS.map(r=>C.swings(r.turn)),[false,false,false,true,true,false,false])}
/* 연주의 별: 헛친 것이 맞힌 것의 절반을 넘으면 하나 */
{const s=(hit,over)=>C.starsOf({hit,tot:20,over,pass:C.played({hit,tot:20,over})});assert.deepEqual([s(9,0),s(10,5),s(10,6),s(20,1),s(20,3),s(20,11)],[1,2,1,3,2,1])}
/* 아이 화면의 말: 난도를 말하지 않는다. 연습에서는 다시 하라거나 못했다고 하지 않는다 */
{const src=['core.js','game.js','index.html'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8').replace(/\/\*[^]*?\*\/|<!--[^]*?-->/g,'')).join('\n').replace(/^function adult\(\)[^]*?<\/div>`;/m,'');assert(!/쉬워|쉬운|어려|어렵|난이도|난도/.test(src),'난도를 말하는 낱말');for(const r of RHYTHMS)assert(!/다시|못/.test(r.say))}
/* 과일 이름은 부모와 우리끼리만: 아이에게 나가는 말에도, 화면의 틀에도 없다. 돌리는 동안 나온 글은 play와 끝의 검사에서 본다 */
const STEP=/(^|[^가-힣])[도개걸윷모]([^가-힣]|[이가을를은는]([^가-힣]|$)|$)/;
const FRUIT=/사과|앵두|앵은|딸기|딸-|딸은|바나나|파인애플|토마토|(^|[^가-힣])배([^가-힣]|는|가|도|$)/;
{const says=[...C.STAGES.map(s=>s.say),...RHYTHMS.map(r=>r.say),...Object.values(C.SIGNS).flat().map(s=>s.say),C.HELLO,...C.MEET,C.MORE,...C.CHEER,C.JOY,...RHYTHMS.flatMap(r=>[true,false].flatMap(m=>C.lesson(r,m).flatMap(x=>x.head.map(h=>h.say||'')))),...Object.values(C.TIPS).map(s=>s.say),...Object.entries(C.NOTE).flat()];for(const x of says)assert(!FRUIT.test(x),'과일 이름 '+x);assert(!FRUIT.test(readFileSync(new URL('index.html',import.meta.url),'utf8')));
 assert(FRUIT.test('배 시작')&&FRUIT.test('딸-기.')&&!FRUIT.test('둘 다 배웠어'));assert.equal(ids.map(C.noOf).join(),'1-1,1-2,2-1,3-1,3-2,4-1,4-2');
 /* 격려하는 말은 차례로, 딱 맞은 음이 없으면 셋째를 건너뛴다. 못했다거나 다시 하라는 뜻이 없다 */
 const seq=just=>{let i=0,o=[];for(let n=0;n<5;n++){const[x,k]=C.cheer(i,just);o.push(C.CHEER.indexOf(x));i=k}return o.join('')};assert.equal(seq(true),'01201');assert.equal(seq(false),'01010');for(const x of C.CHEER)assert(!/못|다시|한 번 더|틀/.test(x))}
/* 글이 떠 있는 동안의 악보에는 기호도 쉼표도 그리지 않는다 */
for(const look of['정간보','음표'])for(const clear of[false,true]){let n=0;const g=new Proxy({},{get:(o,k)=>k in o?o[k]:()=>{if(['arc','ellipse','fillText','stroke'].includes(k))n++},set:(o,k,v)=>(o[k]=v,true)}),p=RHYTHMS[2].steps[0],b={i:0,pat:p,vs:values(p),auto:[false,false]};drawScore(g,900,{top:0,h:300,beat:180,at:135,y:150,z:sizes(180,300)},{look,clear,beat:0,spb:.8,t:0,notes:notesOf(p,0,.8).map(x=>({...x,b})),bars:[b]});globalThis.drawn??={};drawn[look+clear]=n}
assert(drawn['정간보true']<drawn['정간보false']&&drawn['음표true']<drawn['음표false']&&drawn['정간보true']===drawn['음표true']);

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
const el=()=>{const c=new Set(),o={hidden:true,textContent:'',innerHTML:'',style:{setProperty(){}},dataset:{},attr:{},setAttribute(k,v){o.attr[k]=v},toggleAttribute(){},offsetWidth:100,querySelectorAll:()=>[],addEventListener(){},insertAdjacentHTML(p,h){o.innerHTML=h},remove(){},scrollTo(){},classList:{toggle:(k,v=!c.has(k))=>{v?c.add(k):c.delete(k)},add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)}};return o};
const els={},W=globalThis,KEEP={},OLD={pass:{'1-1':true,'2-1':true,song1:true,'g1-1':true},star:{'1-1':3,'2-1':2,song1:1,'g1-1':2,'g2-1':1},box:{p1:true,p2:true},seen:{'1-1':true},fails:{'2-2':1},inst:{},sign:{'1-1':true,'1-4':true},look:'음표',log:[{id:'1-1'}]};
KEEP['teumtak-5']=JSON.stringify(OLD);KEEP['drum-calib']='0.12';
W.window=W;W.location={search:'?test',hostname:'localhost'};W.innerWidth=1180;W.innerHeight=820;W.addEventListener=()=>{};W.requestAnimationFrame=()=>{};W.setInterval=()=>{};W.setTimeout=()=>{};W.matchMedia=()=>({matches:false});W.getComputedStyle=()=>({});W.localStorage={getItem:k=>KEEP[k]??null,setItem:(k,v)=>{KEEP[k]=v},removeItem(){}};W.document={documentElement:el(),getElementById:i=>els[i]??=el(),addEventListener(){}};
const V=W.stub={arms:[{},{}],hits:[],away:[]};const STUB=`const s=globalThis.stub;export const arms=s.arms,strike=(k,t)=>s.hits.push([k,t]),struck=()=>{},mood=()=>{},setPads=()=>{},press=()=>{},layout=()=>{},away=k=>s.away.push(k),setInst=()=>{},grow=a=>{s.grow=a},hitInst=()=>{},hatY=()=>200,join=()=>{},draw=(t,B,w,b,sc)=>{s.sc=sc},loadTiger=async()=>{}`;
registerHooks({resolve:(s,c,n)=>s==='./stage.js'?{url:'stub:stage',format:'module',shortCircuit:true}:n(s,c),load:(u,c,n)=>u==='stub:stage'?{format:'module',source:STUB,shortCircuit:true}:u.endsWith('.js')?n(u,{...c,format:'module'}):n(u,c)});
await import('./game.js');const G=window.game,T=G.snd.test,DT=1/60;T.t=1000;
/* 옛 진도: 별과 통과가 그대로, 일곱 리듬이 먼저, 상자도 그대로 */
assert.deepEqual([G.P.pass,G.P.star,G.P.look,G.P.calib,G.P.box],[OLD.pass,OLD.star,'음표',.12,OLD.box]);
/* 첫 화면에서 연습, 연주하기, 더 신나게로. 집 단추로 돌아온다. 앞의 판에서 쌓은 번호와 별이 그대로 보인다 */
const press=d=>els.menu.onclick({target:{closest:()=>({dataset:d})}}),tabTo=t=>{T.t+=1;els.home.onclick();assert(els.home.hidden&&!els.adultBtn.hidden&&els.title.hidden&&els.map.hidden&&els.main.hidden&&!els.menu.hidden);press({go:t})},next=()=>els.say.onclick({target:{closest:x=>x==='#next'},timeStamp:0}),settle=()=>{T.t+=.5;if(els.say.textContent===C.JOY&&!els.say.classList.contains('no'))next();for(let i=0;i<360;i++){T.t+=DT;G.step(T.t)}};
assert(['data-go="prac"','data-go="play"','data-go="more"'].every(x=>els.menu.innerHTML.includes(x)));tabTo('prac');
{const b=[...els.menu.innerHTML.matchAll(/class="num([^"]*)" data-id="(p\d)".*?>([\d-]+)</g)].map(x=>x[2]+x[1]+' '+x[3]);assert.deepEqual(b,['p1 done 1-1','p2 done 1-2','p3 next 2-1','p4 3-1','p5 3-2','p6 4-1','p7 4-2']);assert(els.title.textContent==='연습'&&!els.home.hidden&&els.adultBtn.hidden&&G.sel==='p3');texts()}
tabTo('play');{const h=els.menu.innerHTML,b=h.split('<button').slice(1);assert(b.length===10&&b.map(x=>x.split('class="gold"').length-1).join('')==='2000010000'&&b.every((x,i)=>x.includes('disabled')===i%5>1&&x.includes('data-go="prac"')===(i%5===1)&&(i%5!==1||x.includes('>2-1<'))));texts()}
press({go:'prac'});assert.equal(els.title.textContent,'연습');tabTo('more');assert(els.map.innerHTML.includes('data-id="5-8"')&&G.sel==='1-2'&&!els.main.hidden&&els.menu.hidden&&els.go.innerHTML==='시작');texts();await G.start('g1-2');assert.equal(G.mode,'home','닫힌 단계');tabTo('prac');press({id:'p2'});await null;await null;assert(G.mode==='play'&&G.run.id==='p2','번호를 누르면 바로 시작');G.goHome();
/* 화면과 화면 읽기에 나가는 글 모두 */
function texts(){for(const[k,e]of Object.entries(els))for(const x of[e.textContent,e.innerHTML,...Object.values(e.attr)].map(String))assert(!FRUIT.test(x.replace(/<h2>알아[^]*/,'')),k+'에 과일 이름 '+x.match(FRUIT));
 /* 단계 이름 도개걸윷모는 어른 화면에만 */
 for(const[k,e]of Object.entries(els))if(k!=='adult')for(const x of[e.textContent,e.innerHTML,...Object.values(e.attr)].map(String))assert(!STEP.test(x),k+'에 단계 이름 '+x.match(STEP))}
assert(['걸이 열렸어!','호랑이 도 시작','>모<','윷을 끝내면'].every(x=>STEP.test(x)));
/* 한 판. how(음) → 어긋남 또는 null. 누르지 않아도 끝까지 이어지고, 음은 늘 화면 오른쪽 끝에서 들어온다 */
let gone=-9;
/* wait: 말풍선마다 기다렸다 누르는 초. 기다린 만큼 앞의 소리의 때를 밀어, 소리와 음을 노래의 때로 견준다 */
let taps=0,wait=.5;
async function play(id,how,each){taps=0;let z=null;const slide=r=>{if(z!=null&&r.t0!==z){for(const x of T.log)x[1]+=r.t0-z;for(const x of V.hits)x[1]+=r.t0-z}z=r.t0};if(G.mode!=='home')G.goHome();T.log.length=0;await G.start(id);const t0=T.t,bars=[],says=new Set(),seen=new Set(),done=new Set();let last=null,pop=9;
 while(G.mode==='play'&&T.t<t0+(wait>9?9999:250)){T.t+=DT;G.step(T.t);if(await each?.(T.t,G)){seen.clear();done.clear();z=null;continue}const r=G.run;if(!r||G.mode!=='play')break;slide(r);assert(!r.halt,'누르기를 기다림');if(r.ended!==1&&r.last>=0&&!r.q.length&&T.t-r.t0>(r.last+1)*4*r.spb-.05){r.ended=1;hear()}const s=T.t-r.t0;assert.equal(els.skip.hidden,!(r.talk&&r.plan),'건너뛰기는 연습에서 말이 떠 있을 때만');if(r.cur&&r.cur!==last){last=r.cur;bars.push(last.role+(last.slow?'~':''))}
  if(!els.say.classList.contains('no'))says.add(els.say.textContent);if((!els.say.classList.contains('no')||els.num.textContent)&&r.notes.some(n=>!n.st&&G.childs(n)&&n.bar>=(r.resume??0)&&Math.abs(n.s-s)<=(n.win??r.win)))assert.fail('칠 때 글이 가림');
  /* 글과 기호는 함께 있지 않는다: 글이 떠 있으면 지난 음은 그리지 않고(clear), 올 음은 아직 화면 오른쪽 밖에 있다(보이는 것은 앞으로 4.25박 + 음의 반) */
  {const text=!els.say.classList.contains('no')||!!els.num.textContent;assert.equal(!!V.sc.clear,text,'글이 있는데 기호를 그림');if(text)gone=T.t;else if(T.t-gone<.2)for(const n of V.sc.notes)assert(n.s<s||(n.s-s)/r.spb>4.27,`글이 옅어지는 동안(.2초) 기호가 들어옴 ${n.b.role} ${(n.s-s)/r.spb}`);if(text)for(const n of V.sc.notes)assert(n.s<s||(n.s-s)/r.spb>4.5,`글과 기호가 함께 ${els.say.textContent}${els.num.textContent} ${n.b.role} ${(n.s-s)/r.spb}`)}
  if(r.talk){const k=r.talk,n=T.log.length;assert(els.say.innerHTML.includes('id="next"')&&els.say.classList.contains('slim')&&!els.say.classList.contains('no')&&!r.hold);G.tap(1,k.t+.3);assert(r.talk===k,'뜨자마자 넘어감');if(T.t-k.t>=wait){const x=JSON.stringify(r.cur.tally);G.tap(0,T.t);G.tap(1,T.t);taps++;assert(!r.talk&&T.log.length===n&&JSON.stringify(r.cur.tally)===x&&els.say.classList.contains('no'),'넘긴 터치를 침');slide(r);gone=T.t}else if(wait>9)T.t+=1;continue}
  for(const n of V.sc.notes)if(!V.sc.clear&&!seen.has(n)){seen.add(n);if(r.cur&&!n.st&&s>1)pop=Math.min(pop,(n.s-s)/r.spb)}
  for(const n of r.notes){if(n.st||done.has(n)||!G.childs(n)||n.bar<(r.resume??0))continue;const d=how(n);if(d!=null&&s>=n.s+d-1e-6){done.add(n);G.tap(n.k,Math.max(r.t0+n.s+d,T.t-DT))}}}
 texts();return{mode:G.mode,bars:bars.join(' '),says:[...says],sec:+(T.t-t0).toFixed(1),pop,log:G.P.log.at(-1),mo:!!G.res?.mo}}
const len=[],BOX=Object.fromEntries(ids.map(x=>[x,true])),BYE=' bye bye',KNOW={sign:{one:true,rest:true,dung:true}},fresh=()=>Object.assign(G.fresh(),structuredClone(KNOW));
/* 자료(lesson)에서 기다리는 차례: 글 뒤에 음이 오면 빈 마디. twice면 걸음마다 한 번 더 */
const want=(r,meet,twice)=>{const o=[],put=(role,slow)=>{if(['prac','listen'].includes(role)&&o.at(-1)?.startsWith('ready'))o.push('in'+(slow?'~':''));o.push(role+(slow?'~':''))};for(const x of C.lesson(r,meet)){const P=()=>x.pats.forEach(p=>put('prac',p.slow));x.head.forEach(h=>put(h.role,h.slow));P();if(twice&&!x.all){put('ready',x.pats[0].slow);P()}}return o.join(' ')+BYE};
const heads=(r,meet)=>[...new Set([...C.lesson(r,meet).flatMap(x=>x.head.map(h=>h.say).filter(Boolean)),C.JOY])];
/* 요청의 차례 그대로 */
{const show=(p,m)=>C.lesson(p,m).map(x=>[...x.head.map(h=>h.say||'보기'+[0,1].filter(k=>h.pat[k].length)),...x.pats.map(C.nameOf)].join('/'));const a=show(RHYTHMS[0],true);
 assert.deepEqual(a.map(x=>x.split('/').filter((y,i,l)=>y!==l[i-1]).join('/')),['안녕! 같이 장구 치자./쿵이야. 쿵은 왼손으로 쳐./보기0/이어서 쳐 보자!/'+C.nameOf(C.lesson(RHYTHMS[0],true)[0].pats[0]),'덕이야. 덕은 오른손으로 쳐./보기1/이어서 쳐 보자!/'+C.nameOf(C.lesson(RHYTHMS[0],true)[1].pats[0]),...a.slice(2).map(x=>x.split('/').filter((y,i,l)=>y!==l[i-1]).join('/'))]);
 assert.deepEqual(C.lesson(RHYTHMS[0],true).flatMap(x=>x.head.map(h=>h.say)).filter(Boolean).filter((x,i,l)=>x!==l[i-1]),['안녕! 같이 장구 치자.',C.MEET[0],C.MORE,C.MEET[1],C.MORE,'이번에는 쿵, 덕!',C.MORE,'조금 바꿔 볼까?',C.MEET[2],C.MORE,'같이 연주하자!']);
 for(const r of RHYTHMS)for(const m of[true,false]){const L=C.lesson(r,m),all=L.at(-1);assert(all.all&&all.pats.length===8&&all.pats[7][1].join()==='2'&&all.pats[7][0].includes(2),r.name+' 덩으로 끝');assert(L.slice(0,-1).every(x=>x.pats.length===2));assert(L[0].pats.every(p=>p[0].length&&!p[1].length)&&L[1].pats.every(p=>!p[0].length&&p[1].length),'쿵만, 덕만');{const k=L.findIndex(x=>x.pats[0]===r.steps.at(-1));assert(k>1&&L[k+1].pats[0]===r.turn&&all.pats.includes(r.turn)&&!!L[k-1].pats[0].slow===!!r.steps[1],'천천히(빠른 넷만), 기본, 변화')};
  for(const x of L.slice(0,2)){const h=x.pats[0].flat();assert(h.every(b=>Math.floor(b)%2===0)||r.name==='사과','한 손은 1박과 3박 '+r.name);assert.deepEqual(x.x.off,[!x.pats[0][0].length,!x.pats[0][1].length])}}}
/* 반주와 가락과 박 소리가 치는 음과 맞는가: 마디 안의 자리를 모아, 허락된 자리에서 가장 멀리 벗어난 것(초)과 마디마다의 박 소리 수 */
const fit={};function hear(kind){const r=G.run;if(!r)return;for(const[n,at]of T.log){if(!['박','센다','가락','베이스','북','징','꽹과리'].includes(n))continue;const x=(at-r.t0)/r.spb,i=Math.floor(x+1e-6),B=r.bars[i>>2];if(!B||x<0)continue;
  const w=B.slow?2:1,y=(x-(i>>2)*4)/w,slots=C.swings(B.pat)?[0,2/3,1]:[0,.5,1],f=y-Math.floor(y+1e-6),d=Math.min(...slots.map(s=>Math.abs(f-s)))*w*r.spb;const k=(B.pat.slow||B.pat).label+(B.slow?' 느리게':'');const o=fit[k||'빈 마디']??={'가장 어긋남(초)':0,소리:0,박:new Set()};o['가장 어긋남(초)']=Math.max(o['가장 어긋남(초)'],+d.toFixed(4));o.소리++;if(n==='박')o.박.add(+(y*w).toFixed(2))}}
/* 상자를 하나만 열었을 때의 말과 큰 단추: 늘 다음 연습. 상자에서 번호, 새 단계면 도형, 그다음에야 단추 */
const GIFT=ids.map((_,i)=>i===2?'새 연주가 열렸어!':C.JOY).map((x,i)=>[x,'도전하기','p'+((i+1)%7+1)]);
for(const[i,r]of RHYTHMS.entries()){const meet=i===0;
 for(const[kind,how]of[['잘함',()=>0],['0.1초 늦음',()=>.1],['안 침',()=>null]]){G.P=fresh();let zoom=new Set(),bad=0;const a=await play(r.id,how,(t,G)=>{const b=G.run?.cur;if(!b)return;const g=[0,1].filter(k=>V.grow[k]).join('');if(g)zoom.add(b.role+g);if(b.role!=='in'&&g!==(b.role==='listen'?[0,1].filter(k=>b.pat[k].length).join(''):''))bad++});
  assert.equal(a.bars,want(r,meet,kind==='안 침'),r.name+kind);assert(!bad&&!V.grow.some(Boolean)&&[...zoom].every(x=>/^(in|listen)/.test(x)),r.name+' 북이 커지는 때 '+[...zoom]);assert.deepEqual([...zoom].filter(x=>x[0]==='l').sort(),meet?['listen0','listen01','listen1']:['listen01']);
  assert(a.mode==='result'&&G.P.box[r.id]&&!els.home.hidden&&els.main.hidden&&els.box.hidden&&els.say.textContent===C.JOY&&!els.say.classList.contains('no')&&els.say.innerHTML.includes('id="next"'));
  /* 즐겁다는 말은 누를 때까지 몇 분이고 기다린다. 뜨자마자 누른 것은 세지 않는다 */
  next();for(let i=0;i<300;i++)G.step(T.t+=1);assert(els.box.hidden&&els.main.hidden&&!els.say.classList.contains('no'),'즐겁다는 말이 저절로 넘어감');next();assert(els.say.classList.contains('no'));{const o=[];for(let i=0;i<360;i++){T.t+=DT;G.step(T.t);const x=[!els.box.hidden?els.box.innerHTML.match(/>([\d-]+)</)[1]:'',!els.box.hidden&&els.box.innerHTML.includes('class="badge')?'도형':'',els.main.hidden?'':'단추'].join('');if(x!==o.at(-1))o.push(x)}const no=['1-1','1-2','2-1','3-1','3-2','4-1','4-2'][i];assert.deepEqual(o,i===2?['',no,no+'도형',no+'도형단추']:['',no,no+'단추'],r.name)}
  assert(!els.prac.hidden&&els.prac.innerHTML.endsWith('성장하기')&&els.go.innerHTML.startsWith('도전하기')&&els.say.textContent===GIFT[i][0]&&els.say.classList.contains('no')===(i!==2)&&els.stars.hidden,r.name+' 상자 '+els.say.textContent);assert(a.pop>4,r.name+' 음이 갑자기 나타남 '+a.pop);assert.deepEqual(a.says.toSorted(),[...heads(r,meet),...kind==='안 침'?C.CHEER.slice(0,2):[]].toSorted());assert(!G.P.star[r.id]&&!G.P.pass[r.id]);
  if(kind!=='0.1초 늦음')(len[i]??={이름:r.name})[kind]=a.sec;else assert(a.log.hit===a.log.tot)}
 /* 도전하기는 다음 연습으로 */
 settle();els.go.onclick();await null;await null;assert(G.mode==='play'&&G.run.id===GIFT[i][2],r.name+' 도전하기');G.goHome();
 /* 성장하기는 했던 것 다시. 상자와 진도는 그대로 */
 await play(r.id,()=>0);const was=JSON.stringify([G.P.box,G.P.pass,G.P.star]);settle();els.prac.onclick();await null;await null;assert(G.mode==='play'&&G.run.id===r.id,r.name+' 성장하기');await play(r.id,()=>null);assert.equal(JSON.stringify([G.P.box,G.P.pass,G.P.star]),was);settle();assert(!els.say.textContent.includes('열렸어'));
 G.goHome();assert(JSON.parse(KEEP['teumtak-5']).box[r.id])}
/* 첫 화면으로. 단추가 나오기 전에는 북을 쳐도 넘어가지 않는다 */
{G.P=fresh();await play('p1',()=>0);T.t+=.5;els.go.onclick();await null;assert.equal(G.mode,'result');els.home.onclick();assert(G.mode==='home'&&els.home.hidden&&els.box.hidden&&G.sel==='p2'&&els.say.classList.contains('no'));
 /* 마지막 가락이 울리는 동안 눌러도 가락은 끝까지 가고, 말은 다시 뜨지 않고, 상자는 악보가 비켜난 뒤에 */
 let k=0;const a=await play('p1',()=>0,(t,G)=>{const b=G.run?.cur;if(!k&&b?.leave===undefined&&b?.role==='bye'&&t-G.run.t0-b.i*4*G.run.spb>1){k=1;next();assert(els.say.classList.contains('no'));return true}else if(k)assert(els.say.classList.contains('no')&&els.box.hidden,'다시 뜸')});assert(k&&a.mode==='result'&&a.bars.endsWith('bye bye')&&els.say.classList.contains('no'));for(let i=0;i<120;i++)G.step(T.t+=DT);assert(!els.main.hidden&&!els.box.hidden)}
/* 한 걸음만 못 넘기면 그 걸음만 두 번. 반을 딱 맞히면 넘어간다 */
{const w=want(RHYTHMS[4],false);G.P=fresh();assert.equal((await play('p5',n=>n.b.pat.slow?null:0)).bars,w.replace('prac~ prac~','prac~ prac~ ready~ in~ prac~ prac~'));assert.equal((await play('p2',n=>!n.b.off[0]&&n.k?null:0)).bars,want(RHYTHMS[1],false))}
/* 셋째 말은 딱 맞은 음이 있을 때만: 걸음마다 첫 음 하나만 딱, 또는 늦게 */
for(const[d,on]of[[0,true],[.1,false]]){G.P=fresh();const a=await play('p4',n=>n.b.role==='prac'&&!n.b.no&&n.beat<1?d:null);const b=await play('p6',n=>n.b.role==='prac'&&!n.b.no&&n.beat<.3?d:null);assert.equal([...a.says,...b.says].includes(C.CHEER[2]),on,'딱 맞을 때 '+d)}
/* 넘어가기: 다음 걸음으로, 마지막이면 상자로. 막 끝낸 걸음에서 눌러도 하나를 건너뛰지 않는다 */
{let k=0;const L=C.lesson(RHYTHMS[3],false),a=await play('p4',()=>0,(t,G)=>{const r=G.run;if(r?.cur?.role==='prac'&&!r.cur.no&&k<=r.step&&t-r.t0-r.cur.i*4*r.spb>1){k++;els.skip.onclick();return true}});assert(k===L.length&&a.bars.endsWith('prac bye bye')&&a.bars.split('prac').length===L.length+1&&a.mode==='result','넘어가기 '+a.bars);
 k=0;const b=await play('p4',()=>0,(t,G)=>{const r=G.run;if(!k&&r?.cur?.ask&&t-r.t0-r.cur.i*4*r.spb>3.3*r.spb){k=1;els.skip.onclick()}});assert(k&&b.bars===want(RHYTHMS[3],false),'끝낸 걸음에서 '+b.bars)}
/* 첫 연습은 언제나 소개한다. 기호를 모르면 다른 연습에서도. 소개까지 넘기고 같이 연주에 오면 안 것으로 */
{G.P=G.fresh();let a=await play('p4',()=>0);assert.equal(a.bars,want(RHYTHMS[3],true));assert(G.P.sign.one&&G.P.sign.dung);a=await play('p4',()=>0);assert.equal(a.bars,want(RHYTHMS[3],false));a=await play('p1',()=>0);assert.equal(a.bars,want(RHYTHMS[0],true));assert.equal(a.log.hit,a.log.tot);
 /* 덩은 둘을 함께 쳐야 */
 G.P=G.fresh();a=await play('p1',n=>n.b.pat.label==='덩덩'&&n.k?null:0);assert.equal(a.bars,want(RHYTHMS[0],true),'덩의 반은 맞힌 것');
 /* 말풍선마다 5분을 기다려도 박, 가락, 음이 그대로 맞고 점수에 세지 않는다. 기다리는 동안 소리는 없다 */
 {const n=[];for(const id of['p1','p2','p4','g1-1','g2-2']){G.P=Object.assign(fresh(),{box:BOX});let len=0,k=null;const b=await play(id,()=>0),c=taps;wait=300;const e=await play(id,()=>0,(t,G)=>{const x=G.run?.talk;if(x&&x===k)assert.equal(T.log.length,len,'기다리는 동안 소리');k=x;len=T.log.length});wait=.5;assert(taps===c&&e.bars===b.bars&&e.log.hit===e.log.tot&&e.mode==='result'&&e.sec>c*300&&Math.abs(e.log.m)<.02,id+' 5분씩 '+JSON.stringify(e));n.push([id,c])}console.log('누르는 횟수(잘 칠 때)',n.join(' / '))}
 /* 말풍선에서 멈춤, 다른 앱에 다녀오기, 넘어가기 */
 {G.P=fresh();let k=0;const b=await play('p1',()=>0),e=await play('p1',()=>0,async(t,G)=>{const x=G.run?.talk;if(x&&!x.went){x.went=1;k++;const w=els.say.textContent;G.pause();G.tap(0,t+1);assert(G.run.talk===x);T.t+=9;await G.resume();G.step(T.t+=DT);assert(G.run.talk===x&&els.say.textContent===w&&!els.say.classList.contains('no'),'그 말풍선에서 이어짐');T.log.length=0;return true}});assert(k===taps&&e.bars===b.bars&&e.log.hit===e.log.tot,'말풍선에서 멈춤 '+JSON.stringify([k,taps,b.bars,e]));
  k=0;const f=await play('p4',()=>0,(t,G)=>{if(!k&&G.run?.talk){k=1;els.skip.onclick();assert(!G.run.talk&&els.skip.hidden);return true}});assert(k&&f.mode==='result')}
 for(const role of['ready','listen','prac','bye']){G.P=G.fresh();let k=0;a=await play('p1',()=>0,async(t,G)=>{const r=G.run;if(!k&&r?.cur?.role===role&&t-r.t0-r.cur.i*4*r.spb>1){k=1;G.pause();T.t+=9;await G.resume();T.log.length=0;return true}});assert(k&&a.mode==='result'&&G.P.box.p1,role+' 멈춤')}
 G.P=fresh();delete G.P.sign.rest;a=await play('p7',()=>0);assert.equal(a.says[0],C.TIPS.rest.say);a=await play('p7',()=>0);assert.equal(a.says[0],RHYTHMS[6].say);
 G.P=G.fresh();a=await play('g1-1',()=>0);assert.deepEqual(a.says,[C.TIPS.dung.say,'이제 노래야!']);a=await play('g1-1',()=>0);assert.deepEqual(a.says,['이제 노래야!']);assert(a.bars.startsWith('song song song song'))}
/* 연습의 끝: 가락이 끊기지 않고, 호랑이의 덩과 즐겁다는 말, 그다음 악보가 비켜난 뒤 상자 */
{G.P=fresh();V.away.length=0;let R;const a=await play('p1',()=>0,(t,G)=>{R=G.run??R}),B=Object.values(R.bars).filter(b=>b.role==='bye'),at=(n,x)=>T.log.some(l=>l[0]===n&&Math.abs(l[1]-x)<1e-6),t=i=>R.t0+i*4*R.spb;assert.equal(B.length,2);
 for(const b of B)assert(at('베이스',t(b.i))&&at('가락',t(b.i))&&at('박',t(b.i)),'마무리의 가락');assert(at('쿵',t(B[0].i))&&at('덕',t(B[0].i))&&V.hits.some(([k,x])=>Math.abs(x-t(B[0].i))<1e-6));
 assert(V.away[0]<.01&&V.away.at(-1)===1&&V.away.every((x,i)=>!i||x>=V.away[i-1])&&a.mode==='result','악보가 비켜남');assert(els.say.textContent===C.JOY)}
/* 연습 하나를 마친 뒤 가는 곳: 다 배우기 전에는 다음 연습, 그 단계까지 다 배웠을 때만 노래. 저절로 넘어가지 않는다 */
{G.P=fresh();const go=[];for(const id of ids){await play(id,()=>0);const m=G.mode;settle();for(let i=0;i<600;i++){T.t+=DT;G.step(T.t)}assert(m==='result'&&G.mode==='result','저절로 넘어감');els.go.onclick();await null;await null;go.push(G.run.id);if(PLAYS[G.run.id])assert(G.run.bars[0].say==='이제 노래야!'&&G.run.bars[1].lead)}
 assert.deepEqual(go,['p2','g1-1','g1-2','p5','g1-3','p7','g1-4']);
 G.P=Object.assign(fresh(),{box:{p4:true}});await play('p5',()=>0);settle();els.go.onclick();await null;await null;assert.equal(G.run.id,'p6','앞의 리듬을 아직 안 배움');G.goHome()}
/* 시범에 바로 이어지는 첫 음은 조금 빨리 쳐도 맞는다 */
G.P=fresh();for(const id of['p1','p4'])for(const d of[-.1,.1]){const a=await play(id,()=>d);assert(a.log.hit===a.log.tot,id+' 첫 음 '+d+JSON.stringify(a.log))}
/* 호랑이는 늘 정박: 아이가 제때, 늦게, 마구 치든 안 치든 악보의 음마다 한 번, 그때에 친다. 북소리는 새로 나지 않는다 */
{const at=async(id,how)=>{G.P=Object.assign(fresh(),{box:BOX,pass:{'g1-4':true}});V.hits.length=0;let R;const a=await play(id,how,(t,G)=>{R=G.run??R}),rel=(k,t)=>k+' '+t.toFixed(4),want=R.notes.filter(n=>!n.b.hide||n.b.out!=null).map(n=>rel(n.k,n.s)).sort(),got=V.hits.map(([k,t])=>rel(k,t-R.t0)).sort();assert.deepEqual(got,want,id+' 정박');return got};
 for(const id of['g1-1','g2-3','g2-4','g1-5']){const a=await at(id,()=>0);for(const how of[()=>null,()=>.2,n=>(n.beat*7.3%1-.5)*.3])assert.deepEqual(await at(id,how),a,id+' 터치에 따라 달라짐')}
 for(const id of ids)await at(id,()=>null);await at('g1-3',()=>null);assert(!T.log.some(x=>['쿵','덕'].includes(x[0])),'안 친 북소리')}
/* 멈췄다 이어도, 멈추고 나가도 */
for(const at of[.5,1.5,2.4,3.96,4.5]){let k=0;const a=await play('p6',()=>0,async(t,G)=>{const r=G.run;if(!k&&r&&(t-r.t0)/(4*r.spb)>=at){k=1;G.pause();T.t+=30;await G.resume();return true}});assert(k&&a.mode==='result'&&a.log.hit===a.log.tot,'멈춤 '+at+JSON.stringify(a))}
{G.P=fresh();let k=0;await play('p1',()=>0,(t,G)=>{if(!k&&G.run?.cur?.role==='prac'){k=1;G.pause();G.goHome()}});assert(!G.P.box.p1&&G.mode==='home','나가면 상자가 없다')}
/* 두 상자가 다 열리면 새 단계. 다시 연 상자는 열렸다고 하지 않는다 */
{G.P=Object.assign(fresh(),{box:{p4:true}});await play('p5',()=>null);settle();assert.equal(els.say.textContent,'새 연주가 열렸어!');await play('p5',()=>null);settle();assert.equal(els.say.textContent,C.JOY)}
/* 노래: 단계마다 별, 윷을 끝내면 모가 열린다 */
G.P=Object.assign(fresh(),{box:{...BOX}});const songs={};for(const id of ALL.filter(x=>x[3]<5)){const a=await play(id,()=>0),mo=a.mo;assert(a.mode==='result'&&G.P.star[id]===3&&G.P.pass[id]&&mo===(id==='g1-4'),id+JSON.stringify(a));songs[PLAYS[id].name]=a.sec;assert(els.go.innerHTML.startsWith('도전하기')&&(els.say.textContent==='새 연주가 열렸어!'&&!els.say.classList.contains('no'))===mo&&els.prac.innerHTML.endsWith('성장하기')&&els.box.hidden);settle();els.go.onclick();await null;await null;assert.equal(G.run.id,{'g1-1':'g1-2','g1-2':'g1-3','g1-3':'g1-4','g1-4':'g1-5','g2-1':'g2-2','g2-2':'g2-3','g2-3':'g2-4','g2-4':'g2-5'}[id]);G.goHome()}
for(const[id,how,star]of[['g1-5',()=>null,1],['g2-5',n=>n.bar%3?0:null,2],['g2-5',()=>0,3]]){const a=await play(id,how);assert(G.P.star[id]===star&&a.mode==='result',id+' 별 '+G.P.star[id]);songs[PLAYS[id].name]=a.sec}
assert(Object.values(songs).every(x=>x>45&&x<75));
/* 반주 파일: 첫 노래 마디에 파일의 첫 박이 오고, 어디서 멈췄다 이어도(머리, 가운데, 끝 마디) 그 마디의 자리부터 다시 튼다. 마지막 덩은 파일의 마지막 한 방(음악 132박)에.
   앱의 가락과 악기, 맞힌 음에 얹는 소리는 빠지고 장구와 숫자는 그대로. 노래가 나오기 전의 마디에도 박은 이어진다 */
G.P=Object.assign(fresh(),{box:BOX,pass:{'g1-4':true}});
for(const id of ALL)for(const stops of id==='g1-5'||id==='g2-2'?[[.4],[2.5],[3.2],[5.5,11.3],[19.2]]:[[]]){let R,k=0,seen=0;const X=PLAYS[id],mu=X.music,rate=X.bpm/mu.bpm,q=new Set(),got=[];
 const a=await play(id,()=>0,async(t,G)=>{const r=G.run;if(!r)return;R=r;const m=T.log.filter(x=>x[0]==='반주');for(;seen<m.length;seen++){const[,x,[from,rt]]=m[seen];got.push(from);assert(near(rt,rate)&&Math.abs(from+(r.t0+r.m0*4*r.spb-x)*rate-mu.at)<1e-6,id+' 노래와 악보가 어긋남 '+[stops,from])}
  for(const n of r.notes)if(n.bar>=r.m0&&n.beat%1===0)q.add(((n.s-r.m0*4*r.spb)*rate+mu.at)/(30/70)/2);
  if(k<stops.length&&(t-r.t0)/(4*r.spb)>=stops[k]){k++;G.pause();T.t+=9;await G.resume();return true}});
 assert(k===stops.length&&got.length===k+1&&a.mode==='result'&&a.log.hit===a.log.tot,id+' 끝까지 '+[stops,got]);assert([...q].every(x=>Math.abs(x-Math.round(x))<1e-6)&&Math.abs(Math.max(...q)-66)<1e-6,id+' 마지막 한 방 '+Math.max(...q));
 assert(!T.log.some(x=>['가락','베이스','북','징','꽹과리','빛','딱'].includes(x[0])&&x[1]<R.t0+R.bars.length*4*R.spb)&&T.log.some(x=>x[0]==='쿵'),id+' 북만');if(!stops.length)for(let b=0;b<R.m0*4;b++)if(!(R.bars[b>>2].say&&b%4))assert(T.log.some(x=>['박','센다'].includes(x[0])&&Math.abs(x[1]-R.t0-b*R.spb)<1e-6),id+' 머리의 박 '+b)}
/* 파일이 아직 안 풀려도 바로 시작한다. 노래의 첫 박 전에 풀리면 틀고, 늦으면 끝까지 앱의 가락으로(가운데서 끼어들지 않는다) */
for(const[late,on]of[[0,true],[2.5,true],[3.5,false],[99,false]]){T.wait=true;let c=0;const t=T.t;G.goHome();G.start('g1-3');for(let i=0;i<9;i++)await null;assert(G.mode==='play'&&T.t===t,'시작이 막힘');const a=await play('g1-3',()=>0,(t,G)=>{const r=G.run;if(r&&(t-r.t0)/(4*r.spb)>=late)T.wait=false});T.wait=false;const has=n=>T.log.some(x=>x[0]===n);assert(a.mode==='result'&&a.log.hit===a.log.tot&&has('반주')===on&&has('가락')===!on&&has('쿵'),'늦게 풀림 '+late)}
/* 긴 노래도 끝까지: 세 배 길이로 갈아 끼워 본다 */
{const X=PLAYS['g1-3'],was=X.bars;X.bars=[...was,...was,...was];const a=await play('g1-3',()=>0,undefined);assert(a.mode==='result'&&G.P.star['g1-3']===3&&a.sec>183&&a.sec<187,JSON.stringify(a));X.bars=was}
{const T1={};for(const[k,o]of Object.entries(fit)){T1[k]={...o,박:[...o.박].sort().join(' ')};assert(o['가장 어긋남(초)']<1e-3,k+' 반주가 어긋남');if(k.endsWith('느리게'))assert.equal(T1[k].박,'0 2',k)}console.log('반주, 가락, 박 소리의 자리');console.table(T1);assert(fit['바나나 느리게']&&fit['딸기'])}
els.adultBtn.onclick();texts();
console.log('부분마다 음의 수',sizesOf);console.log('길이(초)');console.table(len);console.log(songs);console.log('일곱 리듬 모두 통과');
