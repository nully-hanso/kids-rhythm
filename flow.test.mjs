/* 흐름 전체 검사: node rhythm/flow.test.mjs
   무대(three.js)와 화면은 빈 것으로 바꾸고 시계를 손으로 돌려, 계단마다 진입부터 결과까지 실제 game.js를 돌린다 */
import{registerHooks}from'node:module';
import assert from'node:assert/strict';
const el=()=>{const c=new Set(),o={hidden:true,textContent:'',innerHTML:'',style:{setProperty(){}},children:[],dataset:{},attr:{},setAttribute(k,v){o.attr[k]=v},toggleAttribute(k,v){o.attr[k]=v},offsetWidth:100,querySelectorAll:()=>[],addEventListener(){},remove(){},classList:{toggle:(k,v=!c.has(k))=>{v?c.add(k):c.delete(k)},add:k=>c.add(k),remove:k=>c.delete(k),contains:k=>c.has(k)}};return o};
const els={},W=globalThis;W.window=W;W.location={search:'?test',hostname:'localhost'};W.innerWidth=390;W.innerHeight=844;const on={};W.addEventListener=(k,f)=>on[k]=f;W.requestAnimationFrame=()=>{};W.setInterval=()=>{};W.matchMedia=()=>({matches:false});W.getComputedStyle=()=>({});
/* 옛 계단표의 진도가 남은 기기에서 시작한다 */
const OLD3={pass:{'1-1':true},seen:{'1-1':true},fails:{'1-2':3},inst:{},met:true,calib:.12,all:false,log:[{id:'1-1'}]},OLD4={pass:{'1-1':true,'1-2':true},seen:{'1-1':true,'1-2':true,'1-3':true},fails:{'1-3':3},inst:{'1-1':3},sign:{'1-1':true},calib:.12,all:false,log:[{id:'1-1'}]},CASE=process.argv[2]||'3',KEEP=[];
const STORES={3:{'teumtak-3':OLD3},4:{'teumtak-4':OLD4,'teumtak-3':OLD3,'teumtak-score':{pass:{'5-8':true},all:true}},new:{'teumtak-score':{pass:{'5-8':true},all:true,calib:.3}},again:{'teumtak-5':{...OLD4,look:'음표',star:{'1-1':3},sign:{'1-4':true}},'teumtak-4':{pass:{'2-1':true}},'drum-calib':.2}},STORE=STORES[CASE]||{};
W.fetch=async()=>({ok:false});W.localStorage={getItem:k=>STORE[k]?JSON.stringify(STORE[k]):null,setItem:(k,v)=>KEEP.push([k,v]),removeItem:k=>KEEP.push(k)};W.document={documentElement:el(),getElementById:i=>els[i]??=el(),addEventListener(){}};
const V=W.stub={arms:[{},{}],arm:0,struck:[],moods:[],sc:null,B:0};
const STUB=`const s=globalThis.stub;export const arms=s.arms;export const strike=()=>{s.arm++},struck=(k,t,kind)=>s.struck.push([kind]),mood=m=>s.moods.push(m),setPads=()=>{},press=()=>{},layout=()=>{},grow=()=>{},setInst=l=>{s.inst=l},hitInst=()=>{},hatY=()=>200,draw=(t,B,w,bpm,sc)=>{s.sc=sc;s.spin=w;s.B=B},loadTiger=async()=>{};`;
registerHooks({resolve:(s,c,n)=>s==='./stage.js'?{url:'stub:stage',format:'module',shortCircuit:true}:n(s,c),load:(u,c,n)=>u==='stub:stage'?{format:'module',source:STUB,shortCircuit:true}:u.endsWith('.js')?n(u,{...c,format:'module'}):n(u,c)});
await import('./game.js');
const{STAGES,SIGNS,SONGS,nameOf,BPM}=await import('./core.js');
window.game.setTab('more');window.game.enter('home');
const G=window.game,T=G.snd.test,DT=1/60,bad=[],out=[],ok=(c,m)=>{if(!c)bad.push(m)};T.t=1000;
{const n=o=>Object.keys(o).join(),p=G.P,want={3:[.12,'','','','',0,'정간보','1-1'],4:[.12,'1-1,1-2','','','1-1',1,'정간보','1-3'],new:[null,'','','','',0,'정간보','1-1'],again:[.2,'1-1,1-2','1-3','1-4','1-1',1,'음표','1-2']}[CASE];
 const got=[p.calib,n(p.pass),n(p.fails),n(p.sign),n(p.inst),p.log.length,p.look,G.sel];ok(JSON.stringify(got)===JSON.stringify(want)&&!('all'in p),'옛 진도 '+CASE+JSON.stringify(got));
 /* 처음 켠 기기도 모두 열려 있다. 별이 생기기 전에 통과한 계단은 별 둘 */
 ok(!els.map.innerHTML.includes('disabled'),'잠긴 구슬');ok(JSON.stringify(p.star)===({4:'{"1-1":2,"1-2":2}',again:'{"1-1":3,"1-2":2}'}[CASE]||'{}'),'옛 별 '+JSON.stringify(p.star));
 if(CASE in STORES&&CASE!=='3'){const go=async id=>{G.sel=id;await G.start(id);for(let i=0;i<9000&&G.mode==='play';i++){T.t+=DT;G.step(T.t);if(G.run?.halt||G.run?.talk)G.tap(0,T.t);const r=G.run;for(const n of r?.notes||[])if(!n.st&&G.childs(n)&&T.t-r.t0>=n.s)G.tap(n.k,T.t)}};
  await go('5-8');ok(G.mode==='result'&&p.star['5-8']===3,'처음부터 5-8 '+[G.mode,p.star['5-8']]);
  const me=KEEP.filter(x=>x[0]==='teumtak-5').at(-1);ok(me&&!('calib'in JSON.parse(me[1]))&&JSON.parse(me[1]).star['5-8']===3&&KEEP.every(k=>['teumtak-5','drum-calib'].includes(k[0]))&&KEEP.findLast(x=>x[0]==='drum-calib')[1]===JSON.stringify(p.calib),'담는 칸 '+KEEP.map(x=>x[0]));
  assert.deepEqual(bad,[]);console.log('진도 모두 통과',CASE);process.exit()}}
const SPB=60/BPM,DRUM=['쿵','덕','덩'],CHILD=['sign','try','prac','game','song'];
/* 한 판. how(음) → 칠 때의 어긋남(초) 또는 null(안 침). 끝까지 돌리며 언제나 지켜야 할 것을 함께 본다 */
async function play(id,how,{max=500,sign=false,p={},force,each,talk=true,skips=false}={}){
 if(G.mode!=='home')G.goHome();const P=G.fresh();if(!sign)P.sign=Object.fromEntries(STAGES.map(s=>[s.id,true]));Object.assign(P,p);G.P=P;const t0=T.t+=50;T.log.length=0;let heard=0;V.arm=0;V.struck.length=0;V.moods.length=0;G.sel=id;await G.start(id,force);
 const bars=[],says=[],nums=[],seen=new Set(),done=new Set(),E=m=>ok(false,id+' '+m);let end=T.t+max,last=null,ps=-1e9,halts=0,was=null,early=0,played=0,B0=null,wasHold=false,held=0,h0=null,stuck=false,woke=-9;
 while(T.t<end){T.t+=DT;G.step(T.t);const did=await each?.(T.t,G);if(did)woke=T.t;if(did==='skip'){ps=-1e9;continue}if(did){done.clear();seen.clear();was=null;B0=null;last=null;ps=-1e9;continue}const r=G.run,say=els.say.classList.contains('no')?'':els.say.textContent,num=els.num.textContent;
  if(say&&says.at(-1)!==say)says.push(say);if(num&&nums.at(-1)!==num)nums.push(num);if(!num&&nums.at(-1))nums.push('');
  if(G.mode==='result'||G.mode==='home')break;if(!r)continue;
  if(r.halt){if(!was){halts++;was=T.t}if(!V.sc||V.sc.notes.some(n=>!n.st))E('기다리는 동안 칠 음이 보임');if(!talk){if(T.t-was>12)break;continue}if(T.t-was>.6)G.tap(0,T.t);ps=-1e9;woke=T.t;continue}was=null;
  if(r.talk){if(last!==r.cur){last=r.cur;bars.push(last.role)}if(V.sc.notes.some(n=>!n.st&&n.s>T.t-r.t0&&(n.s-(T.t-r.t0))/r.spb<=4.5))E('말풍선과 칠 음이 함께');if(T.t-r.talk.t>.6)G.tap(0,T.t);ps=-1e9;woke=T.t;continue}
  const s=T.t-r.t0,b=r.cur;if(s<ps-1e-9)E('노래의 때가 뒤로 감');const step=s-ps;if(ps>-1e9&&Math.abs(step-DT)>1e-6){if(!r.hold&&!wasHold)E('노래의 때가 멈춤')}wasHold=r.hold;ps=s;
  if(r.hold){const n=V.sc.notes.find(n=>Math.abs(n.bar*4+n.beat-V.sc.beat)<1e-6);if(n?.b.role!=='sign')E('기다리는 음이 선에 있지 않음');held++;if(T.t-(h0??=T.t)>8){stuck=true;break}}else h0=null;
  /* 가락과 받침은 노래의 반 박 위에서만, 지나간 때가 아니라 앞으로의 때로 예약된다 */
  for(;heard<T.log.length;heard++){const[n,at]=T.log[heard];if(n!=='가락'&&n!=='베이스'||at<T.t-.3)continue;tuned++;const h=(at-r.t0)/r.spb*2;if(Math.abs(h-Math.round(h))>1e-6&&!r.hold)E('가락이 박에서 벗어남 '+h)}
  if(b&&last!==b){last=b;if(b.role!=='in')bars.push(b.role); /* 글과 음 사이의 빈 마디는 차례에서 뺀다. 자리는 아래의 '함께 있지 않는다'가 본다 */
   if(['lead','listen'].includes(b.role)&&!G.btns.every(x=>x!==1))E('자동인데 버튼이 살아 있음');
   if(['ready','count','prac','rest','game'].includes(b.role)&&!G.btns.includes(1))E(b.role+'인데 버튼이 없음');
   if(b.role==='game'&&say)E('게임인데 말풍선')}
  if(say&&num)E('말풍선과 숫자가 함께')
  /* 가운데 글은 아이가 칠 음의 폭 안에서는 늘 사라져 있다. 기호의 말은 기호보다 먼저 */
  if((say||num)&&r.notes.some(n=>!n.st&&G.childs(n)&&n.bar>=(r.resume??0)&&Math.abs(n.s-s)<=(n.win??r.win)))E('칠 때 글이 가림 '+(say||num));
  /* 글과 기호는 한 화면에 함께 있지 않는다 */
  if(G.mode==='play'){if(!!V.sc.clear!==!!(say||num))E('글이 있는데 기호를 그림');if(say||num)for(const n of V.sc.notes)if(n.s>=s&&(n.s-s)/r.spb<=4.5)E(`글과 기호가 함께 ${say}${num} ${n.b.role} ${((n.s-s)/r.spb).toFixed(1)}`)}
  if(b&&['lead','listen'].includes(b.role)){const n=T.log.length,m=V.struck.length;if(early++%40===0){G.tap(0,T.t);G.tap(1,T.t);if(T.log.length!==n||V.struck.length!==m)E('자동인데 버튼이 들림')}}
  /* 악보: 한 줄로 이어지고, 지금 박이 노래의 박이다. 칠 음과 시범의 음은 화면에 들어올 때(다음 네 박 반)부터 늘 있고, 음이 선에 오는 때가 판정의 때다 */
  const sc=V.sc,x=s/r.spb;if(G.mode==='play'){if(Math.abs(sc.beat-x)>1e-9)E('악보의 박');
   for(const n of r.notes){if(n.bar<(r.resume??0))continue;const on=sc.notes.includes(n),want=!n.b.hide&&!n.b.off[n.k]&&(CHILD.includes(n.b.role)||n.b.role==='listen');if(on!==want)E(`악보의 음 ${n.b.role} ${on}`);if(on&&!seen.has(n)){seen.add(n);if(n.s-s<Math.min(4.67*r.spb,n.s+.4)&&r.cur&&T.t-woke>.3)E(`음이 갑자기 나타남 ${n.b.role} ${((n.s-s)/r.spb).toFixed(2)}`)}
    if(on&&s>=n.s&&s-DT<n.s-1e-9){cells++;if(Math.abs(n.s-(n.bar*4+n.beat)*r.spb)>1e-9)E('음의 때');if(!sc.bars.includes(n.b)||!n.b.vs?.some(v=>!v.rest&&v.b===n.beat))E(`음표에 없는 음 ${n.b.role} ${n.beat}`)}}
   for(const b of sc.bars)if(['ready','count','rest','lead','tell','ens'].includes(b.role))E('빈 악보여야 할 마디 '+b.role)}
  /* 호랑이는 늘 춤춘다. 아이가 치든 안 치든 두 팔은 악보의 다음 음을 제때 겨눈다 */
  if(b){if(B0!=null&&V.B<=B0)E('춤이 멈춤 '+b.role);B0=V.B;if(CHILD.includes(b.role)&&b.jam!=='app'&&b.out==null){if(!!V.spin!==r.chain>=4)E('이어 맞힌 만큼만 상모가 돎 '+b.role);for(const k of[0,1]){const w=r.notes.filter(n=>n.k===k&&!n.arm&&sc.notes.includes(n)).map(n=>r.t0+n.s);if(w.length&&Math.abs(V.arms[k].next-Math.min(...w))>1e-9)E('호랑이가 다음 음을 겨누지 않음 '+b.role)}}}
  if(b?.role==='listen'&&r.notes.some(n=>n.bar===b.i&&(G.childs(n)||!n.b.auto[n.k])))E('자동인데 내 구슬');
  for(const n of r.notes){if(n.st||done.has(n)||!G.childs(n)||n.bar<(r.resume??0))continue;const d=how(n);if(d==null)continue;if(s>=n.s+d-1e-6&&s<n.s+d+.3){done.add(n);played++;G.tap(n.k,Math.max(r.t0+n.s+d,T.t-DT))}}}
 /* 맞힌 것은 하나하나 북과 가락의 음이 함께. 톡과 툭은 이제 없다 */
 const cnt=x=>T.log.filter(y=>y[0]===x&&!(G.mode==='result'&&y[1]>T.t)).length;const good=V.struck.filter(x=>x[0]==='hit').length;if(cnt('빛')>good||cnt('톡')||cnt('툭'))E('맞힌 소리 '+[cnt('빛'),good]);hitsAll+=cnt('빛');
 const res=G.run?.res||null;return{id,mode:G.mode,star:G.P.star[id],bars,roles:bars.filter((x,i)=>x!==bars[i-1]).join('>'),pass:!!G.P.pass[id],res,sec:Math.round(T.t-t0),log:G.P.log.at(-1),fails:G.P.fails[id]||0,says,nums,halts,played,held,stuck,drums:T.log.filter(x=>DRUM.includes(x[0])&&!(G.mode==='result'&&x[1]>=T.t-.02)).length,wood:T.log.filter(x=>x[0]==='나무').length,arm:V.arm,struck:V.struck.map(x=>x[0])}}
const R=(...a)=>a.flatMap(([r,n=1])=>Array(n).fill(r)),gameOf=s=>R(['count'],['game',s.game]),againOf=s=>[...R(['ready']),...gameOf(s)],ALL=STAGES.map(s=>s.id);
const setsOf=s=>s.prac?R(['count'],['prac',s.prac],['rest']):[],byId=id=>STAGES.find(s=>s.id===id);
const wantOf=s=>[...R(['lead'],['listen',2],['ready']),...setsOf(s),...gameOf(s)],S11=STAGES[0];
let cells=0,tuned=0,hitsAll=0;
const J=a=>JSON.stringify(a),seenP=id=>({seen:{[id]:true},pass:{[id]:true}});
for(const id of ALL){
 const a=await play(id,()=>0);ok(a.pass&&a.res?.all&&a.mode==='result',id+' 정확히 '+J(a));ok(J(a.bars)===J(wantOf(STAGES.find(s=>s.id===id))),id+' 마디의 차례 '+a.bars);ok(a.nums.join('').startsWith('321시작'),id+' 숫자 '+a.nums);ok(a.struck.every(x=>x==='hit'),id+' 모두 제때');
 const q=await play(id,()=>0,{p:seenP(id)});ok(q.pass&&J(q.bars)===J(againOf(byId(id))),id+' 다시 하기 '+q.bars);
 /* 한 번도 안 침: 세 묶음 뒤에 노래가 서고 말을 건다. 게임까지 가는 S는 그냥 끝난다 */
 const m=await play(id,()=>null,{max:200});ok(!m.pass,id+' 모두 놓침');if(STAGES.find(s=>s.id===id).prac)ok(m.says.includes('북을 쳐 봐.')&&m.says.includes('준비되면 눌러 줘.')&&m.halts>1&&m.fails===0,id+' 안 치면 기다림 '+J(m));
 /* 다시 하기를 모두 놓침: 장구는 하나도 안 울리고 호랑이는 악보의 음을 다 친다 */
 {const n=await play(id,()=>null,{p:seenP(id)}),notes=G.run.notes.filter(n=>n.b.role==='game').length;ok(n.fails===1&&n.res.inst===0,id+' 게임만 놓침 '+J(n.res));ok(n.drums===0&&n.arm===notes&&!n.struck.length,`${id} 놓친 판의 소리와 팔 ${n.drums} ${n.arm}/${notes}`);ok(V.moods.every(x=>x==='calm'),id+' 놓쳐도 보통 얼굴')}
 const l=await play(id,()=>.1);ok(l.pass&&Math.abs(l.log.m-.1)<.02,id+' 0.1초 늦음 '+J(l));
 const w=await play(id,n=>n.b.role==='game'?(id[0]==='1'?.32:.21):0);ok(!w.pass&&w.struck.includes('late')&&!V.moods.includes('late'),id+' 0.21초 늦음');
 const e=await play(id,n=>n.b.role==='game'?(id[0]==='1'?-.32:-.21):0);ok(!e.pass&&e.struck.includes('early')&&!V.moods.includes('early'),id+' 0.21초 빠름');
 ok(!byId(id).pat.every(p=>p===byId(id).pat[0])||a.sec<=50*92/BPM+1,id+' 익히기의 길이 '+a.sec);out.push([id,a.sec+'초',a.bars.length+'마디',a.roles])}
/* 첫머리의 말은 누르지 않으면 넘어가지 않는다 */
{const a=await play('1-1',()=>0,{talk:false});ok(a.halts===1&&!a.bars.length&&els.say.classList.contains('ask')&&G.btns[1]===0,'말 기다리기 '+J(a))}
/* ── 기호 만나기 ── */
const SQ=n=>Array(n).fill(['tell','sign']).flat();
/* 기호 만나기 동안의 초. 첫 말풍선을 누른 때부터 자동이나 준비가 시작될 때까지 */
const signSec=async(id,how,o={})=>{let a0=null,a1=null;const a=await play(id,how,{sign:true,...o,each:async(t,G)=>{const r=G.run,c=r?.cur;if(r&&!r.halt&&r.sg&&a0==null)a0=t;if(a0!=null&&a1==null&&c&&!['tell','sign'].includes(c.role))a1=t;return o.each?.(t,G)}});return{...a,sg:a1-a0}};
const only=(x,d)=>n=>n.b.role==='sign'?d:x;
for(const[id,g]of Object.entries(SIGNS)){const st=STAGES.find(s=>s.id===id),max=(id==='1-1'?35:23)*92/BPM;
 /* 잘하면 기호마다 한 번. 그다음은 늘 하던 대로 */
 const a=await signSec(id,()=>0);ok(a.res?.all&&J(a.bars)===J([...SQ(g.length),...wantOf(st)])&&a.sg<max&&G.P.sign[id]&&g.every(x=>a.says.includes(x.say)),`기호 ${id} `+J([a.bars,a.sg]));
 out.push(['기호 '+id,a.sg.toFixed(1)+'초']);
 /* 본 뒤에는 나오지 않는다. 연습 단추로 가도 나오지 않는다 */
 const P=G.P,b=await play(id,()=>0,{p:P});ok(J(b.bars)===J(againOf(st)),'기호 다시 안 나옴 '+b.bars);
 const c=await play(id,()=>0,{sign:true,p:seenP(id),force:'prac'});ok(!c.bars.includes('sign'),'연습에는 없음');
 /* 기호가 생기기 전에 통과한 계단도 한 번은 만난다. 통과는 그대로 */
 const d=await signSec(id,()=>0,{p:seenP(id)});ok(J(d.bars)===J([...SQ(g.length),...againOf(st)])&&d.pass,'통과한 계단의 기호 '+d.bars);
 /* 안 치면 음이 선에 겹친 채 노래가 기다린다. 늦게 쳐도 그때가 맞는 때다. 빠르게 어긋나면 한 번 더 보이고, 그래도 안 되면 넘어간다 */
 if(g.some(y=>y.pat.flat().length)){const e=await play(id,only(0,null),{sign:true});ok(e.stuck&&!G.P.sign[id]&&els.say.textContent===g.find(y=>y.pat.flat().length).say,'기호가 기다림 '+id+J([e.stuck,e.says]));
  let t1=null;const w=await play(id,only(0,null),{sign:true,each:(t,G)=>{const r=G.run;if(!r?.hold)return void(t1=null);t1??=t;if(t-t1>3)for(const n of r.notes)if(n.b.role==='sign'&&!n.st&&Math.abs(t-r.t0-n.s)<1e-6)G.tap(n.k,t)}});ok(w.held>100&&w.res?.all&&J(w.bars)===J([...SQ(g.length),...wantOf(st)])&&w.struck.every(x=>x==='hit'),'3초 뒤에 침 '+id+J([w.held,w.bars]));
  const e2=await signSec(id,only(0,id[0]==='1'?-.32:-.22));ok(e2.res?.all&&J(e2.bars)===J([...SQ(g.length+1),...wantOf(st)])&&e2.halts===1,`기호 빠르게 침 ${id} `+J([e2.bars,e2.sg]))}
 /* 쉬는 기호에 치면 한 번 더. 계속 쳐도 넘어간다 */
 const ri=g.findIndex(y=>!y.pat.flat().length);if(ri>=0)for(const once of[true,false]){let hits=0;const e=await signSec(id,()=>0,{each:(t,G)=>{const r=G.run;for(const b of Object.values(r?.bars||{}))if(b.role==='sign'&&!b.pat.flat().length&&!b.hit&&t-r.t0>=b.i*4*r.spb+.05&&!(once&&hits)){b.hit=1;hits++;const m=V.struck.length;G.tap(b.gap[0].length?0:1,t);ok(V.struck.length===m&&T.log.at(-1)[0]==='나무','쉼에 침')}}});
  ok(hits===(once?1:2)&&e.res?.all&&J(e.bars)===J([...SQ(g.length+1),...wantOf(st)])&&e.sg<max,`쉬는 기호에 침 ${id} ${once} `+J([hits,e.bars,e.sg]))}
 /* 넘어가기: 말에서도 기호에서도 자동으로. 본 것으로 남는다 */
 for(const role of['tell','sign']){let k=0;const e=await play(id,()=>0,{sign:true,skips:true,each:(t,G)=>{const r=G.run;if(!k&&r?.cur?.role===role&&t-r.t0-r.cur.i*4*r.spb>.9){k=1;ok(!els.skip.hidden,'기호 넘어가기 단추');els.skip.onclick();return'skip'}}});ok(k&&e.res?.all&&J(e.bars.slice(e.bars.indexOf('rest')))===J(['rest',...wantOf(st)])&&G.P.sign[id],`기호 넘어가기 ${id} ${role} `+e.bars)}
 /* 멈췄다 이어도 그대로 */
 for(const[role,at]of[['tell',.5],['sign',.02],['sign',.9]]){let k=0;const e=await play(id,()=>0,{sign:true,each:async(t,G)=>{const r=G.run;if(!r||k||r.halt)return;const b=Object.values(r.bars).find(b=>b.role===role);if(b&&(t-r.t0)/(4*r.spb)>=b.i+at){k=1;G.pause();T.t+=30;await G.resume();return true}}});ok(k&&e.res?.all&&G.P.sign[id],`기호 멈춤 ${id} ${role} ${at} `+J([e.res,e.roles]))}}
/* 1-1: 쉬는 기호에도 버튼이 살아 있고, 섞인 기호의 쉼에 치면 한 번 더. 도중에 그만두면 다음에 처음부터 */
{let k=0;const e=await signSec('1-1',()=>0,{each:(t,G)=>{const r=G.run,b=r&&Object.values(r.bars).find(b=>b.role==='sign'&&b.pat[1].length===2);if(b&&!k&&t-r.t0>=(b.i*4+1)*r.spb){k=1;G.tap(1,t)}}});ok(k&&J(e.bars)===J([...SQ(4),...wantOf(S11)]),'섞인 기호의 쉼 '+e.bars);
 await play('1-1',()=>0,{sign:true,max:12});const P=G.P;ok(!P.sign['1-1'],'덜 본 기호');const a=await play('1-1',()=>0,{p:P,sign:true});ok(J(a.bars.slice(0,6))===J(SQ(3)),'처음부터 다시 '+a.bars)}
/* 5-5: 박에 맞춰 덕을 치면 한 번 더. 박을 지나고 쳐야 넘어간다 */
{let k=0;const st=STAGES.find(s=>s.id==='5-5'),e=await signSec('5-5',()=>0,{each:(t,G)=>{const r=G.run,b=r&&Object.values(r.bars).find(b=>b.role==='sign');if(b&&!k&&t-r.t0>=b.i*4*r.spb){k=1;G.tap(1,t)}}});ok(k&&J(e.bars)===J([...SQ(2),...wantOf(st)]),'박에 맞춰 침 '+e.bars)}
/* 말에는 이제 없는 것이 나오지 않는다 */
{const OLD=/고리|점에|점이|눈송이|구슬|내려|버튼|작은 원|흰 점|가운데|빈 칸/;const{readFileSync}=await import('node:fs'),says=[...['core.js','game.js'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8').replace(/\/\*[^]*?\*\//g,'')).join('').matchAll(/'([^'\n]*[가-힣][^'\n]*)'/g)].map(x=>x[1]);ok(says.length>60&&!says.some(x=>OLD.test(x)),'옛 말 '+says.filter(x=>OLD.test(x)))}
/* 기호 마디의 악보는 그 마디가 끝날 때까지 보인다 */
for(const id of Object.keys(SIGNS)){let n=0,no=0;await play(id,()=>0,{sign:true,max:40,each:(t,G)=>{const r=G.run,b=r?.cur;if(!r||r.halt||!b)return;if(b.role==='sign'){n++;if(!V.sc.bars.includes(b))no++}}});ok(n>100&&!no,id+' 기호의 악보 '+[n,no])}
/* 막혀서 자동을 다시 볼 때는 나오지 않는다 */
{const a=await play('2-1',n=>n.b.role==='prac'?.22:0,{sign:true,max:200});ok(a.says.includes('내가 다시 해 볼게.')&&a.bars.filter(x=>x==='sign').length===1,'막힘에는 기호 없음 '+a.bars)}
/* 옛 진도: 묶음 3까지 마친 기기는 그대로 4-1이 열리고, 눈길에는 계단 서른넷과 노래 다섯이 차례대로 있다 */
{const pass=Object.fromEntries([...ALL.filter(x=>x<'4'),'song1','song2','song3'].map(x=>[x,true]));G.P=Object.assign(G.fresh(),{pass,star:{'1-1':3}});G.goHome();const b=[...els.map.innerHTML.matchAll(/class="bead ([^"]*)" data-id="([^"]*)"[^>]*?aria-label="([^"]*)">(.*?)<\/button>/g)];
 ok(G.sel==='4-1'&&b.map(x=>x[2]).join()===[1,2,3,4,5].flatMap(g=>[...ALL.filter(x=>x[0]==g),'song'+g]).join(),'눈길의 차례');ok(b.length===39&&b.every((x,i)=>x[1].includes('done')===i<21&&x[1].includes('zero')===(i>0)&&x[3].endsWith(i?'별 없음':'별 셋')&&x[4].split('class="gold"').length===(i?1:4)&&x[1].includes('next')===(i===21)),'눈길의 모습 '+b.map(x=>x[1]))}
/* 묶음을 마치면 연주가 열리고, 치지 않아도 끝까지 간다 */
for(const[g,how,next]of[['1',()=>0,'2-1'],['2',()=>0,'3-1'],['3',()=>null,'4-1'],['4',()=>0,'5-1'],['5',()=>0,'song5']]){const pass=Object.fromEntries([...ALL,'song1','song2','song3','song4'].filter(x=>x[0]<=g||x[4]<g).map(x=>[x,true]));const a=await play('song'+g,how,{p:{pass}});const m=a.mode;G.goHome();ok(m==='result'&&a.star===(g==='3'?1:3)&&els.stars.attr['aria-label']===(g==='3'?'별 셋 중 하나':'별 셋 중 셋')&&a.pass&&G.sel===next&&a.says.includes('노래야! 내가 치면 따라 쳐 봐.')&&(g==='3'||a.struck.every(x=>x==='hit')),'연주 '+J([a,G.sel]));out.push(['연주'+g,a.sec+'초'])}
/* 주고받기: 앱 차례는 호랑이가 장구로 친다. 버튼은 흑백, 눈송이는 없고, 이어지는 아이 차례와 같은 리듬이다. 통과한 판의 악기는 셋 */
for(const id of['song1','song2','song3','song4','song5']){let gray=0,fall=0,bars={};await play(id,()=>null,{each:(t,G)=>{const r=G.run,b=r?.cur;if(!r)return;for(const x of Object.values(r.bars))if(x.jam)bars[x.i]=x;if(b?.jam==='app'){if(G.btns.some(x=>x!==0))gray++;if(!V.sc.bars.includes(b)||!V.sc.bars.includes(r.bars[b.i+1])||!b.auto.every(Boolean)||r.bars[b.i+1].auto.some(Boolean))fall++;
  if(!b.t0){b.t0=r.t0;b.arm0=V.arm}b.arm1=V.arm}}});const js=Object.values(bars),app=js.filter(b=>b.jam==='app');
 ok(app.length===2&&!gray&&!fall&&app.every(b=>nameOf(b.pat)===nameOf(bars[b.i+1].pat)&&bars[b.i+1].jam==='me'),id+' 주고받기 '+J([app.length,gray,fall]));
 for(const b of app){const n=b.pat.flat().length,on=T.log.filter(x=>['쿵','덕'].includes(x[0])&&x[1]>=b.t0+b.i*4*SPB-.01&&x[1]<b.t0+(b.i+1)*4*SPB-.01);ok(on.length===n&&b.arm1-b.arm0>=n-2,`${id} 호랑이가 침 ${on.length}/${n} ${b.arm1-b.arm0}`)}ok(!T.log.some(x=>x[0]==='양동이'),'양동이')}
{const a=await play('1-1',()=>0,{p:seenP('1-1')});ok(a.res.inst===3&&V.inst.length===3&&V.inst.every(Boolean),'합주 악기 셋 '+J([a.res,V.inst]))}
/* 멈춤 메뉴: 악보를 바꾸면 말도 바뀌고 때는 그대로다. */
{let st=0;const a=await play('1-1',()=>0,{sign:true,each:async(t,G)=>{if(!st&&G.run?.cur?.role==='tell'){st=1;G.pause();els.looks.onclick({target:{dataset:{look:'음표'}}});ok(els.say.textContent==='파란 음표가 선에 오면 덕!','음표의 말 '+els.say.textContent);T.t+=3;await G.resume();return true}}});ok(st&&a.res?.all&&V.sc!==undefined&&G.P.look==='음표'&&a.says.includes('쉼표는 쉬는 거야.')&&!a.says.includes('빈칸은 쉬는 거야.'),'음표로 바꿈 '+J(a.says))}
/* 멈췄다 이어도 그 마디부터 다시, 통과 */
for(const[role,at]of[['game',1.9],['game',3.95],['prac',.5],['prac',1.5],['listen',.4],['listen',1.7],['ready',.5],['count',.6],['rest',.5]]){let st=0;const a=await play('3-4',()=>0,{each:async(t,G)=>{const r=G.run;if(!r||st)return;const b=Object.values(r.bars).find(b=>b.role===role);if(b&&(t-r.t0)/(4*r.spb)>=b.i+at){st=1;G.pause();T.t+=30;await G.resume();return true}}});ok(st&&a.res?.all,`멈춤 ${role} ${at} `+J([a.res,a.roles]));
 /* 이어 한 마디부터 받침이 다시 빠짐없이 */
 const r=G.run;for(const y of Object.values(r.bars))if(y.i>=r.resume&&y.role==='game')for(const q of[0,2])ok(T.log.some(l=>l[0]==='베이스'&&Math.abs(l[1]-(r.t0+(y.i*4+q)*r.spb))<1e-6),`멈춤 ${role} 뒤의 가락 ${y.i}`)}
/* 놓치면 한 단계만 내려간다 */
{let hi=0,lo=null;await play('1-2',n=>n.bar===4&&n.beat===0?null:0,{p:seenP('1-2'),each:(t,G)=>{const r=G.run;if(!r)return;if(lo==null&&r.chain<hi)lo=r.chain;hi=Math.max(hi,r.chain)}});ok(hi>=16&&lo!=null,'놓치면 내려감 '+[hi,lo])}
/* 말을 거는 동안 멈춰도 그대로 */
{let st=0;const a=await play('1-1',()=>0,{each:async(t,G)=>{if(!st&&G.run?.halt){st=1;G.pause();T.t+=5;await G.resume();return true}}});ok(st&&a.res?.all,'말 도중 멈춤 '+J(a.res))}
/* 넘어가기: 자동이면 준비로, 연습이면 게임으로 */
for(const role of['lead','listen','count','prac']){let st=0;const a=await play('1-1',()=>0,{each:(t,G)=>{const r=G.run;if(!st&&r?.cur?.role===role&&t-r.t0-r.cur.i*4*r.spb>1){st=1;ok(!els.skip.hidden,role+' 넘어가기 단추');els.skip.onclick();return'skip'}}});const i=a.bars.lastIndexOf('ready');ok(st&&a.res?.all&&J(a.bars.slice(i))===J(['lead','listen'].includes(role)?[...R(['ready']),...setsOf(S11),...gameOf(S11)]:againOf(S11)),`넘어가기 ${role} `+a.bars)}
const G1=Object.fromEntries(ALL.filter(x=>x[0]<'3').map(x=>[x,true]));G1.song1=G1.song2=true;
/* 막힘: 한 번은 도움말, 두 번째는 자동 다시, 세 번째는 한 손만, 여섯 번째는 쉬운 계단. 그 계단을 하고 나면 다시 원래 계단 */
{const a=await play('3-4',n=>n.k?.22:0,{p:{pass:{...G1,'3-1':true,'3-2':true,'3-3':true}}});ok(a.mode==='home'&&G.sel==='3-2'&&a.bars.filter(x=>x==='prac').length===12&&a.says.includes('내가 다시 해 볼게.')&&a.says.includes('오른손만 해 보자.')&&a.says.includes('이것부터 다시 해 볼까?'),'막힘 '+J([a.says,a.bars.length,G.sel]));const P=G.P,b=await play('3-2',()=>0,{p:P});G.goHome();ok(b.pass&&G.sel==='3-4','되돌아옴 '+G.sel)}
/* 막혀서 끝나도 별 하나, 통과는 아니다. 처음 받는 별만 첫 화면에서 켜진다. 이미 셋이면 그대로 셋. 그만하기에는 별이 없다 */
{const go=star=>play('3-4',n=>n.k?.22:0,{p:{star}}),lit=()=>els.map.innerHTML.match(/lit1" data-id="([^"]*)"/)?.[1];
 let a=await go({});ok(a.mode==='home'&&a.star===1&&!a.pass&&lit()==='3-4'&&G.sel==='3-2','막혀도 별 하나 '+J([a.mode,a.star,a.pass,lit(),G.sel]));G.goHome();ok(!lit(),'한 번만 켜짐');
 a=await go({'3-4':3});ok(a.mode==='home'&&a.star===3&&!a.pass&&!lit(),'셋은 그대로 '+J([a.star,a.pass,lit()]));
 let k=0;a=await play('3-4',()=>null,{max:60,each:(t,G)=>{if(!k&&G.run?.cur?.role==='prac'){k=1;G.pause();G.goHome()}}});ok(k&&a.star===undefined&&!lit(),'그만하기 '+a.star)}
/* 한 손 연습을 해내면 두 손으로, 다시 해내면 게임으로 */
{let n3=0;const a=await play('3-4',n=>{if(n.b.role!=='prac')return 0;const p=G.run.p;if(p?.bad<3)return n.k?null:0;n3++;return 0});ok(n3&&a.res?.all&&a.says.includes('오른손만 해 보자.')&&a.says.includes('이제 두 손!'),'한 손만 '+J(a.says))}
/* 도움말 */
for(const[d,t]of[[-.33,'조금 기다렸다 쳐 봐.'],[.33,'조금만 먼저 쳐 봐.']]){const a=await play('1-1',n=>n.b.role==='prac'&&n.bar<9?d:0);ok(a.says.includes(t)&&a.res?.all,'도움말 '+J(a.says))}
/* 쉬는 박에 치면 나무 소리와 흔들림, 북면은 그대로 */
{let k=0;await play('3-8',()=>0,{p:{seen:{'3-8':true}},each:(t,G)=>{const r=G.run;if(!r||r.cur?.role!=='game'||k)return;const x=(t-r.t0)/r.spb-r.cur.i*4;if(x>=2){k=1;const a=V.struck.length;G.tap(0,t);ok(T.log.at(-1)[0]==='나무'&&V.struck.length===a,'쉬는 박에 침')}}});ok(k,'쉬는 박')}
/* 도움 소리가 없는 계단: 두 마디를 이어 놓치면 돌아온다 */
{const a=await play('3-8',()=>0,{p:seenP('3-8')});ok(a.wood===0,'3-8 도움 소리 없음 '+a.wood);const b=await play('3-8',n=>n.bar<6?null:0,{p:seenP('3-8')});ok(b.wood>0&&b.res.inst>0,'도움 소리가 돌아옴 '+b.wood)}
/* 모은 악기는 다음 판에 남는다 */
{const a=await play('1-2',n=>n.b.role==='game'&&n.b.no%4>1?null:0,{p:{pass:{},seen:{'1-2':true}}});ok(!a.res.pass&&a.res.inst===2,'남는 악기 '+J(a.res));const P=G.P;await play('1-2',()=>null,{p:P,max:1});ok(G.P.inst['1-2']===2,'다음 판')}
/* 통과한 이어 치기를 다시 하면 차례만 바뀐다. 익히기와 바꿔 치기는 그대로다. 처음 하는 판과 연습은 표의 차례 그대로 */
{const names=()=>Object.values(G.run.bars).filter(b=>b.role==='game').map(b=>nameOf(b.pat)).slice(0,4),T0=STAGES.find(s=>s.id==='2-5').pat.map(nameOf),got=new Set();
 for(let i=0;i<8;i++){await play('2-5',()=>0,{p:seenP('2-5')});const n=names();got.add(J(n));ok(J([...n].sort())===J([...T0].sort())&&J(n)!==J(T0),'차례 바꾸기 '+n)}ok(got.size>1,'차례가 늘 같음');
 await play('2-5',()=>0);ok(J(names())===J(T0),'처음은 표의 차례');await play('2-5',()=>0,{p:seenP('2-5'),force:'prac'});ok(J(names())===J(T0),'연습은 표의 차례');
 for(const s of STAGES.filter(s=>!s.mix))for(let i=0;i<4;i++){await play(s.id,()=>0,{p:seenP(s.id)});ok(J(names())===J(s.pat.map(nameOf)),s.id+' 다시 해도 그대로')}}
/* 딸기로 끝나는 마디 뒤에도 박 소리가 비지 않고, 자동의 "기"는 제자리에서 울리고, 0.1초 늦은 마지막 "기"도 센다 */
{const a=await play('2-3',()=>.1,{p:{seen:{'2-3':true}}}),b=[...new Set(T.log.filter(x=>x[0]==='박'||x[0]==='센다').map(x=>+x[1].toFixed(3)))].sort((x,y)=>x-y);ok(a.res?.all&&b.length>40&&b.filter((x,i)=>i&&Math.abs(x-b[i-1]-SPB)>.01).length<=Object.values(G.run.bars).filter(x=>x.say).length,'박이 빔 '+b.length);
 ok(Object.values(G.run.bars).filter(x=>x.role==='prac').length===2,'늦은 기로 연습을 한 번에');
 await play('2-3',()=>null,{max:11.35});const t0=G.run.t0,d=T.log.filter(x=>x[0]==='덕').map(x=>+(((x[1]-t0)/SPB)%1).toFixed(2));ok(d.length===8&&d.every(x=>x===.75),'자동의 기 '+d)}
/* 별: 끝까지 하나, 통과 둘, 거의 다 맞히면 셋. 줄지 않는다. 소리는 받은 수만큼 둘째 박부터. 허브의 덮개가 뜨면 멈춘다 */
{const s2=n=>n.bar%4===3&&n.beat===0?null:0,go=how=>play('1-2',how,{p:{...seenP('1-2'),star:G.P.star}}),bells=()=>T.log.filter(x=>x[0]==='딱'&&x[1]>T.t).map(x=>+((x[1]-T.t)/SPB).toFixed(1));G.P=G.fresh();
 let a=await go(()=>null);ok(a.star===1&&bells().join()==='1','별 하나 '+[a.star,bells()]);ok(V.inst.every(x=>x===null||x===true),'빈 악기 자리');
 a=await go(n=>n.beat===2&&n.bar%2?null:0);ok(a.star===2&&bells().join()==='1,2','별 둘 '+[a.star,bells(),J(a.log)]);
 a=await go(()=>.2);ok(a.star===3&&bells().join()==='1,2,3','늦어도 셋 '+[a.star,bells()]);a=await go(()=>null);ok(a.star===3&&bells().length===1,'줄지 않음 '+a.star);G.goHome();ok(G.sel==='1-2','한 번 더면 그 자리 '+G.sel);
 a=await play('1-2',()=>0,{p:seenP('1-2'),each:(t,G)=>{const r=G.run,s=r&&t-r.t0;if(r?.cur?.role==='game'&&Math.floor(s/SPB*2)!==Math.floor((s-DT)/SPB*2)&&Math.floor(s/SPB*2)%2)G.tap(1,t)}});ok(a.star<3,'헛친 것이 많으면 셋이 아님 '+[a.star,J(a.log)]);
 await play('4-1',()=>0,{p:seenP('4-1')});G.goHome();ok(G.sel==='4-2','건너뛴 곳에서 이어짐 '+G.sel);
 let k=0;await play('1-1',()=>0,{max:30,each:(t,G)=>{if(!k&&G.run?.cur?.role==='listen'){k=1;on['tt:pause']();ok(!els.over.hidden&&document.documentElement.attr['data-tt-idle']===true,'덮개에 멈춤');return G.resume().then(()=>{ok(document.documentElement.attr['data-tt-idle']===false,'다시 셈');return true})}}});ok(k,'덮개 시험')}
/* 마지막 음을 맞음 폭 끝에서 쳐도 그 마디에 센다 */
{const a=await play('2-3',n=>n.beat===3.75?.118:0,{p:{seen:{'2-3':true}}});ok(a.res?.all,'마지막 기 '+J(a.res));const b=await play('2-1',n=>n.beat===3.5?.178:0,{p:{seen:{'2-1':true}}});ok(b.res?.all,'마지막 두 '+J(b.res))}
ok(cells>5000,'칸을 견준 음 '+cells);ok(tuned>10000&&hitsAll>2000,'가락 '+[tuned,hitsAll]);
/* 앱의 차례(주고받기, 시범)에 바로 이어지는 첫 박은 폭 안에서 빨리 쳐도 맞는다. 앱의 차례가 끝나기를 기다리다 버리지 않는다 */
for(const id of Object.keys(SONGS))for(const d of[0,.06,.12,.17]){const got=new Map();await play(id,n=>n.beat===0?-d:0,{each:(t,G)=>{for(const n of G.run?.notes||[])if(n.b.jam==='me'&&n.beat===0)got.set(n,n.st)}});ok(got.size>1&&[...got.values()].every(x=>x==='hit'),`${id} 앱 차례 다음 첫 박 ${d}초 빨리 `+J([...got.values()]))}
/* 모든 계단과 곡의 치는 마디에는 첫 박과 셋째 박에 받침이, 첫 박에 가락이 있다. 늦게 맞혀도(폭 안) 빛은 그대로고 종만 없다 */
for(const id of[...ALL,...Object.keys(SONGS)]){const a=await play(id,()=>.12,{p:seenP(id)}),r=G.run,b=x=>T.log.filter(y=>y[0]===x&&y[1]<=T.t).length;if(!SONGS[id]){for(const y of Object.values(r.bars))if(y.role==='game')for(const q of[0,2])ok(T.log.some(l=>l[0]==='베이스'&&Math.abs(l[1]-(r.t0+(y.i*4+q)*r.spb))<1e-6)&&(q||T.log.some(l=>l[0]==='가락'&&Math.abs(l[1]-(r.t0+y.i*4*r.spb))<1e-6)),id+' 가락이 빔 '+y.i)}ok(b('빛')>8&&!b('딱'),id+' 늦게 맞힘 '+[b('빛'),b('딱')])}console.table(out);console.log([...new Set(bad)].slice(0,40).join('\n'));assert.equal(bad.length,0);console.log('흐름 모두 통과');
