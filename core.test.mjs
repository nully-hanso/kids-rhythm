/* node rhythm/core.test.mjs */
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import*as C from'./core.js';
import{nameOf,orders,STAGES,stage,notesOf,judge,sweep,newTally,closeBar,barsOk,Run,winOf,usesHand,nearOf,feel,JUST,NOTE,hint,SONGS,SIGNS,PASS,median}from'./core.js';
import{spec,home,menu,edge,sysTop,PEONY,AT,SEE}from'./layout.js';
import{values,lowest}from'./score.js';
/* 한 판을 셈으로만 돌린다. taps(음들, 한 박) → [[손, 때], …] */
const play=(st,taps,pat=st.pat)=>{const spb=60/st.bpm,win=winOf(st.id),near=nearOf(win,spb),notes=[],T=[];
 for(let b=0;b<st.game;b++){notes.push(...notesOf(pat[b%pat.length],b,spb));T.push(newTally())}
 for(const[k,s]of taps(notes,spb).sort((a,b)=>a[1]-b[1])){sweep(notes,s,near);const r=judge(notes,k,s,win,near,spb);if((r.kind==='extra'||r.kind==='rest')&&T[r.bar])T[r.bar][r.kind][k]++}
 sweep(notes,1e9,near);const run=new Run([0,1].map(k=>!usesHand(st,k)));let good=0;T.forEach((t,b)=>{if(run.add(closeBar(t,notes,b)))good++});
 return{pass:run.pass,good}};
const late=d=>n=>n.map(x=>[x.k,x.s+d]);
/* 모든 마디를 f(마디 번호, 그 마디의 모양)대로 친다. 쓰지 않는 손의 버튼은 화면에 없다 */
const asBar=(st,pat,f)=>(n,spb)=>[0,1].filter(k=>usesHand(st,k)).flatMap(k=>Array.from({length:st.game},(_,b)=>f(b,pat[b%4])[k].map(x=>[k,(b*4+x)*spb])).flat());
const FOUR=[0,1,2,3],HALF=[0,.5,1,1.5,2,2.5,3,3.5],KNOWN={};
for(const[i,st]of STAGES.entries()){const t=st.id;
 assert(st.pat.length===4&&st.pat.every(nameOf)&&st.show.length===2,t+' 네 마디와 이름');
 if(st.back)assert(STAGES.indexOf(stage(st.back))<i,t+' 되돌아갈 계단은 앞의 것');
 /* 표의 차례와, 다시 할 때 나올 수 있는 모든 차례 */
 for(const pat of[st.pat,...st.mix?orders(st.pat):[]]){const u=t+' '+pat.map(nameOf),P=f=>play(st,f,pat);
  let r=P(late(0));assert(r.pass&&r.good===st.game,u+' 정확히');
  r=P(()=>[]);assert(!r.pass&&r.good===0,u+' 모두 놓침');
  for(const d of[.1,-.1])assert(P(late(d)).pass,`${u} ${d}초`);
  const w=t[0]==='1'?.31:.21;assert(!P(late(w)).pass,`${u} ${w}초 늦음`);if(t[0]==='1')for(const d of[.25,-.25])assert(P(late(d)).pass,`${u} 넓은 폭 ${d}`);
  for(const n of[2,3,4])assert(!P(asBar(st,pat,()=>[0,1].map(()=>Array.from({length:4*n},(_,i)=>i/n)))).pass,`${u} 한 박에 ${n}번 마구 두드림`);
  /* 네 박을 다 치는 리듬 하나뿐이면 그것이 정답이다 */
  if(!pat.every(p=>[0,1].every(k=>!usesHand(st,k)||p[k].length===4&&p[k].every(x=>x%1===0))))assert(!P(asBar(st,pat,()=>[FOUR,FOUR])).pass,u+' 두 버튼을 박마다');
  /* 가진 마디 가운데 하나만 늘 치기, 하나를 통째로 놓치기, 하나를 다른 것으로 바꿔 치기 */
  for(const x of new Set(pat)){
   assert(!P(asBar(st,pat,(b,p)=>p===x?[[],[]]:p)).pass,`${u} ${nameOf(x)} 안 침`);
   for(const y of new Set(pat))if(x!==y){const ok=P(asBar(st,pat,(b,p)=>p===x?y:p)).pass;if(ok)(KNOWN[t]??=new Set()).add(nameOf(x)+'→'+nameOf(y))}}
  /* 같은 손이 0.3초 안에 두 번 쳐야 하는 곳이 없음(다음 바퀴로 넘어갈 때까지). 표의 차례에서도 */
  const spb=60/st.bpm,ns=[0,1,2,3,4].flatMap(b=>notesOf(pat[b%4],b,spb));
  for(const k of[0,1]){const h=ns.filter(n=>n.k===k).map(n=>n.s);assert(h.every((x,i)=>!i||x-h[i-1]>.3),u+' 같은 손이 0.3초 안에 두 번')}}}
/* 봐주는 것은 이것뿐이다(기획 7장) */
assert.deepEqual(Object.fromEntries(Object.entries(KNOWN).map(([k,v])=>[k,[...v]])),{'3-8':['덩덩덩틈→덩앵두덩틈','덩앵두덩틈→덩덩덩틈']});
/* 익히기: 네 마디가 같은 리듬. 어디서든 배운 다른 리듬으로 치면 통과하지 않는다. 빠르기 70에서는 앵두와 딸기가 0.214초 달라서 폭(.18) 안에 들지 않는다 */
const ONES=STAGES.filter(s=>new Set(s.pat).size===1),TWOS=STAGES.filter(s=>new Set(s.pat).size===2),hands=p=>[0,1].map(k=>p[k].length>0).join();
{const sly=[];for(const st of ONES)for(const o of ONES)if(o!==st&&hands(o.pat[0])===hands(st.pat[0])&&play(st,asBar(st,st.pat,()=>o.pat[0])).pass)sly.push(st.id+' '+nameOf(o.pat[0]));assert.deepEqual(sly,[])}
/* 묶음 4와 5의 익히기: 왼손만, 오른손만, 사과처럼 고르게, 그리고 배운 어떤 리듬을 한 손만 떼어 쳐도 통과하지 않는다. 엇박을 박에 맞춰 쳐도 안 된다 */
{const sly=new Set();for(const st of ONES.filter(s=>s.id>='4')){const p=st.pat[0],J=JSON.stringify,one=usesHand(st,0)?[[p[0],[]],[[],p[1]]]:[];
 for(const x of[...one,[FOUR,FOUR],[FOUR,[]],[[],FOUR],...ONES.flatMap(({pat:[o]})=>[[o[0],[]],[[],o[1]]])])if(J(x)!==J([...p])&&play(st,asBar(st,st.pat,()=>x)).pass)sly.add(st.id+' '+J(x));}
 assert.deepEqual([...sly],[],'한 손만 쳐도 통과함')}
/* 바꿔 치기: 두 마디씩, 이미 따로 익힌 둘만, 자동에 바뀌는 자리. 막히면 그 안의 리듬의 익히기로. 이어 치기와 연주곡도 배운 것만 */
const sound=p=>JSON.stringify([p[0],p[1]]),/* 한 손만 치는 리듬은 다른 손으로 배웠으면 배운 것이다: 묶음 1은 배를 오른손으로 배우고, 2-5는 왼손으로 친다 */
 knows=(p,before)=>before.some(s=>ONES.includes(s)&&(sound(s.pat[0])===sound(p)||(!p[0].length||!p[1].length)&&sound([s.pat[0][1],s.pat[0][0]])===sound(p)));
assert(STAGES.every(s=>winOf(s.id)===(s.id[0]==='1'?.28:s.id[0]>='3'?.17:.18)));assert(winOf('song1')===.28&&winOf('song2')===.18);assert(ONES.length===18&&TWOS.length===12&&STAGES.length===34);
for(const st of STAGES)if(!ONES.includes(st)){const b=STAGES.slice(0,STAGES.indexOf(st));for(const p of st.pat)assert(knows(p,b),`${st.id} 안 배운 ${nameOf(p)}`);assert(st.pat.some(p=>sound(p)===sound(stage(st.back).pat[0]))&&ONES.includes(stage(st.back)),st.id+' 되돌아갈 곳')}
for(const st of TWOS){const[a,b,c,d]=st.pat;assert(a===b&&c===d&&nameOf(a)!==nameOf(c)&&st.show.join()==='1,2',st.id+' 가가나나')}
for(const x of Object.values(SONGS))for(const p of x.sec.flat())if(p!=='jam')assert(knows(p,STAGES.filter(s=>s.id[0]<=x.need)),'연주곡의 안 배운 '+nameOf(p));
/* 연주곡에서도 같은 손이 0.3초 안에 두 번 치지 않는다. 주고받기는 한 번 */
for(const[id,x]of Object.entries(SONGS)){assert(x.sec.filter(p=>p==='jam').length===1,id+' 주고받기');const ns=x.sec.filter(p=>p!=='jam').flatMap((p,n)=>[0,1,2,3].flatMap(i=>notesOf(p[i%p.length],n*4+i,60/C.BPM)));for(const k of[0,1]){const h=ns.filter(n=>n.k===k).map(n=>n.s).sort((a,b)=>a-b);assert(h.every((s,i)=>!i||s-h[i-1]>.3),id+' 같은 손')}}
/* 통과에는 늘 네 마디 이어 맞히기. 연습은 한 바퀴나, 한 리듬이면 두 마디 */
assert(STAGES.every(s=>s.game>=PASS+2&&s.game%2===0&&(s.prac===0||s.prac===4||s.prac===2&&ONES.includes(s))));assert.deepEqual(Object.keys(SIGNS),['1-1','1-4','2-1','2-3','3-1','3-2','5-5']);
assert(STAGES.filter(s=>s.mix).map(s=>s.id).join()==='2-5,3-8,4-8,5-8'&&STAGES.every(s=>!s.mix||orders(s.pat).length),'차례를 바꾸는 계단');
/* 딸기: 스윙(셋잇단 2:1)은 통과, 앵두처럼 고르게 치면 불통과. 앵두를 딸기처럼 쳐도 불통과 */
{const gi=(st,b,x)=>asBar(st,st.pat,(i,p)=>p===b?[p[0],p[1].map(q=>Math.floor(q)+x)]:p);
 for(const id of['2-3','2-4','2-5','3-8']){const st=stage(id);assert(play(st,gi(st,C.berry,2/3)).pass,id+' 스윙');assert(!play(st,gi(st,C.berry,.5)).pass,id+' 고르게');assert(!play(st,gi(st,C.berry,0)).pass,id+' 딸과 기를 같이')}
 for(const id of['2-1','2-2','2-5']){const st=stage(id);assert(!play(st,gi(st,C.cherry,0)).pass,id+' 앵과 두를 같이')}}
/* 네 마디만 맞혀도 통과, 세 마디면 아님 */
const only=(id,...bars)=>play(stage(id),x=>x.filter(y=>bars.includes(y.bar)).map(y=>[y.k,y.s]));
assert(only('1-1',2,3,4,5).pass);assert(!only('1-1',2,3,4).pass&&!only('1-1',0,1,2,4,5).pass);
/* 1-1이 너무 쉽거나 어렵지 않은가: 열에 아홉 맞히는 아이와 아무 때나 치는 아이 */
{let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,rate=(st,f)=>{let c=0;for(let i=0;i<2000;i++)c+=play(st,f).pass;return c/20},row={};
 for(const st of STAGES)row[st.id]=Object.fromEntries([.95,.9,.8].map(q=>[q*100+'%',Math.round(rate(st,n=>n.filter(()=>rnd()<q).map(x=>[x.k,x.s])))]));
 /* 아무 때나 치기: 마디마다 음의 수만큼, 쓰는 손으로. 두 배로 마구 치는 것과, 박을 못 맞추고 고르게만 치는 것도 */
 const wild={};for(const st of STAGES.slice(0,5)){wild[st.id]={'아무 때나':rate(st,(n,spb)=>n.map(x=>[x.k,(x.bar*4+rnd()*4)*spb])),'두 배로':rate(st,(n,spb)=>[...n,...n].map(x=>[x.k,(x.bar*4+rnd()*4)*spb])),'고르게, 때는 아무렇게':rate(st,(n,spb)=>{const o=(rnd()-.5)*spb*(st.id==='1-1'?2:1);return n.map(x=>[x.k,x.s+o])})}}
 const blind=wild['1-1']['아무 때나'];console.log('맞히는 비율마다의 통과(%)');console.table(row);console.log('아무렇게나 쳐서 통과(%)');console.table(wild);assert(Object.values(wild).every(x=>x['아무 때나']<5&&x['두 배로']<5),'아무 때나 통과');assert(row['1-1']['90%']>90&&Object.values(row).every(x=>x['90%']>=85)&&blind<5)}
/* 이웃한 두 마디에서 쉬는 박에 한 번씩 치면 이어지지 않는다 */
{const bar=(p,b,r)=>{const t=closeBar(newTally(),notesOf(p,b,.5).map(n=>({...n,st:'hit'})),b);t.rest[0]=r;return t},off=[false,true];assert(barsOk([bar(C.pearL,0,1),bar(C.appleL,1,0)],off)&&!barsOk([bar(C.pearL,0,1),bar(C.appleL,1,1)],off))}
/* 한 마디 건너 같은 모양에서 쉼에 또 치거나 같은 박을 또 놓치면 안 되고, 다른 박을 놓치는 것은 봐준다 */
{const bar=(p,b,hole,r=0)=>{const t=closeBar(newTally(),notesOf(p,b,.5).map(n=>({...n,st:n.beat===hole?'miss':'hit'})),b);t.rest[0]=r;return t},f=(...x)=>barsOk([bar(C.restLast,0,...x[0]),bar(C.appleL,1),bar(C.restLast,2,...x[1])],[false,true]);
 assert(!f([null,1],[null,1]),'건너 쉼');assert(!f([1],[1]),'건너 같은 박');assert(f([1],[2]),'건너 다른 박');
 const g=(a,b)=>barsOk([bar(C.appleB,0,a),bar(C.appleB,1,b)],[false,true]);assert(g(3,3),'한 리듬만: 같은 박 두 번은 봐줌');const h=(...x)=>barsOk(x.map((y,i)=>bar(y[0],i,y[1])),[false,true]),A=C.appleB,D=C.restLast;assert(!h([A,3],[A],[A,3],[A,3])&&h([A,3],[A],[A,1],[A,3]),'한 리듬만: 세 번');assert(!h([A,3],[A,3],[D],[D])&&h([A,3],[A,1],[D],[D]),'바꿔 치기: 두 번')}
/* 0.15초 어긋나면 "딸"은 맞고 "기"는 안 맞는다. 0.1초면 둘 다 맞는다 */
for(const[b,d,k]of[[0,.15,'hit'],[.75,.15,'late'],[.75,-.15,'early'],[.75,.1,'hit']]){const n=notesOf([[],[b]],0,.75);assert.equal(judge(n,1,b*.75+d,.17,.255,.75).kind,k,`기의 폭 ${b} ${d}`)}
/* 거의: 빠름과 늦음, 한 번 친 것은 음 하나에만 */
{const n=notesOf([[0,1,2,3],[]],0,.577);assert.equal(judge(n,0,.577-.22,.18,.27,.577).kind,'early');assert.equal(judge(n,0,.577*2+.22,.18,.27,.577).kind,'late');
 assert.equal(judge(n,0,0,.18,.27,.577).kind,'hit');assert.equal(judge(n,0,.05,.18,.27,.577).kind,'extra');assert.equal(judge(n,1,0,.18,.27,.577).kind,'rest')}
/* 판정: 때에서 맞음 폭까지 맞음, 거의 폭까지 빠름과 늦음, 그 밖은 더 침 */
for(const st of STAGES)for(const slow of[0,6]){const spb=60/(st.bpm-slow),win=winOf(st.id),near=nearOf(win,spb),e=1e-6;assert(near<=spb/2&&near>win);
 for(const[sign,side]of[[-1,'early'],[1,'late']])for(const[y,want]of[[win-e,'hit'],[win+e,side],[near-e,side],[near+e,'extra']])assert.equal(judge(notesOf([[0,1,2,3],[]],0,spb),0,2*spb+sign*y,win,near,spb).kind,want,`${st.id} ${side} ${y}`)}
/* 자리: 문, 멈춤, 넘어가기, 말, 악보, 북, 호랑이가 화면 안에 있고 서로 닿지 않는다. 치는 선은 늘 왼쪽 15% */
const hit=(a,b)=>a.x<b.x+b.w-.5&&b.x<a.x+a.w-.5&&a.y<b.y+b.h-.5&&b.y<a.y+a.h-.5;
assert(AT===.15&&SEE.l===5&&SEE.p===3.75);
/* 맨 위 비우는 띠: iPad 가로만 시계 줄 아래로(kids-hub의 --tt-sys와 같은 값). 세로와 휴대폰은 앞과 같다 */
for(const[W,H,t,y]of[[1180,820,0,68],[1180,820,32,68],[1180,820,40,84],[1000,501,0,68],[1000,500,0,28],[820,1180,24,28],[390,844,47,62],[390,844,50,64],[844,390,0,28]])assert.equal(sysTop(W,H,t),y,`띠 ${W}x${H} ${t}`);
for(const[W,H,s={l:0,r:0,t:0,b:0}]of[[390,844],[390,664],[375,667],[844,390],[1180,820],[820,1180],[1024,768],[1133,660],[1366,1024],[1180,820,{l:0,r:0,t:32,b:20}],[390,844,{l:0,r:0,t:47,b:34}],[844,390,{l:47,r:47,t:0,b:21}]]){const L=spec(W,H,s),t=`${W}x${H} `,K=L.score,z=K.z;
 const box={문:{x:s.l+12,y:L.sys+8,w:64,h:64},멈춤:{x:W-s.r-76,y:L.sys+8,w:64,h:64},악보:{x:0,y:K.top-8,w:W,h:K.h+16},호랑이:{x:W/2-1.6*L.u,y:L.foot-4.25*L.u,w:3.2*L.u,h:4.25*L.u}};
 L.pads.forEach((p,k)=>box['북'+k]={x:p.x-p.r*1.2,y:p.y-p.r*1.2,w:p.r*2.4,h:p.r*2.4});
 const E=Object.entries(box);for(const[i,[n,x]]of E.entries()){assert(x.x>=0&&x.y>=0&&x.x+x.w<=W+.5&&x.y+x.h<=H,t+n+JSON.stringify(x));for(const[m,y]of E.slice(i+1))assert(!hit(x,y),t+n+' '+m)}
 /* 튀어 오를 때도 화면 안이고 악보, 호랑이(채까지)에 닿지 않는다. 호랑이 차례에는 악보에 걸치되 기호의 맨 아래는 가리지 않는다. 북은 앞의 큰 크기 그대로 */
 for(const p of L.pads){const r=p.r*1.2*1.14,x={x:p.x-r,y:p.y-r,w:2*r,h:2*r},top=p.up-p.r*(1.2*1.14+.07),y0=K.top+K.h,low=K.y+lowest(z);assert(x.x>=0&&x.x+x.w<=W+.5&&x.y+x.h<=H+.5&&!hit(x,box.악보)&&!hit(x,box.호랑이),t+'큰 북');
  assert(p.up<p.y&&p.up-p.r*1.2<y0-8&&top>=low+3,t+'올라간 북 '+[p.up-p.r*1.2-y0,top-low]);assert(p.r>=42,t+'북의 크기 '+p.r)}
 assert(Math.abs(K.at/W-.15)<1e-9&&Math.abs(W/K.beat-(W<600&&H>W?3.75:5))<1e-9,t+'치는 선과 한 박');
 /* 놀이 중의 말은 악보 한가운데, 두 줄까지. 숫자와 함께 악보를 벗어나지 않는다 */
 {const p=L.talk;assert(Math.abs(p.x-W/2)<1e-9&&Math.abs(p.y-K.y)<1e-9&&p.num<=K.h*.6+1e-9&&p.num>=80,t+'말의 자리');
  for(const x of[...STAGES.map(s=>s.say),...Object.values(SIGNS).flat().flatMap(g=>[g.say,NOTE[g.say]||g.say]),...Object.values(C.TIPS).flatMap(g=>[g.say,NOTE[g.say]||g.say]),...C.PRACTICE.flatMap(p=>p.parts||[]).map(r=>r.say),C.MIX,C.TURN,...C.SHOWN.map(x=>C.PLAYS[x].name+'! 이제 노래야!'),'내가 치면 따라 쳐 봐.','내가 다시 해 볼게.','조금 기다렸다 쳐 봐.','오른손만 해 보자.']){let n=1,at=0;for(const w of x.split(' ')){const e=[...w].reduce((a,c)=>a+(/[,.!-]/.test(c)?.35:1),0);if(at&&at+.3+e>p.w/p.say-1.6){n++;at=e}else at+=(at?.3:0)+e}assert(n<=2&&(n*1.25+.8)*p.say<=K.h,t+'말 '+x+n)}}
 /* 맞음과 늦음의 자국은 왼쪽 끝에서 잘리지 않는다: 가장 늦은 친 것(거의 폭)의 음도 화면 안 */
 const lateX=K.at-nearOf(.18,60/C.BPM)/(60/C.BPM)*K.beat;assert(lateX-Math.max(z.r,37*z.u)>0,t+'늦음 자국 '+lateX);
 /* 딸기의 "기"와 다음 "딸"은 서로 닿지 않는다 */
 assert(K.beat*.25>=z.r+z.w/2+2,t+'딸기의 간격');assert(z.stick<=K.h&&128*z.v<K.h/2&&(78+27)*z.v<K.h/2,t+'음의 높이')}
/* 빠르기: iPad 가로에서 악보는 1초에 225px쯤. 부모가 해 보고 조금 더 빨라도 된다고 한 뒤의 값 */
{const v=spec(1180,820).score.beat*C.BPM/60;assert(C.BPM===70&&v>270&&v<280,'흐르는 빠르기 '+v)}
/* 딱으로 보이는 폭 */
assert(JUST===.07&&feel(.07)===0&&feel(-.07)===0&&feel(.08)===1&&feel(-.08)===-1);
/* 음표: 모든 마디에서 길이의 합이 네 박이고, 쉼표가 아닌 것의 때가 치는 박과 하나하나 같다. 기호 마디는 그 박만 */
{const all=[...new Set([...STAGES.flatMap(s=>s.pat),...Object.values(SONGS).flatMap(s=>s.sec.filter(Array.isArray).flat())])];assert(all.length===21);
 for(const p of all){const v=values(p),t=nameOf(p);assert(v,t+' 음표로 적지 못함');let at=0;for(const x of v){assert(x.b===at,t+' 이어지지 않음');at+=x.len}assert(at===4,t+' 네 박');
  assert.deepEqual(v.filter(x=>!x.rest).map(x=>x.b),[...new Set(p.flat())].sort((a,b)=>a-b),t)}
 const f=(...a)=>values(...a).map(x=>(x.rest?'쉼':'')+x.len).join(' ');
 assert.equal(f(C.pearL),'2 2');assert.equal(f(C.cherry),'0.5 0.5 0.5 0.5 0.5 0.5 0.5 0.5');assert.equal(f(C.berry).slice(0,8),'0.75 0.2');assert.equal(f(C.teum),'쉼1 1 쉼1 1');assert.equal(f(C.offDeok).slice(0,8),'쉼0.5 0.5');assert.equal(f(C.dungCherry),'1 0.5 0.5 1 쉼1');
 assert.equal(values([[0,.25,.5],[]]),null,'모르는 리듬은 지어내지 않는다');
 for(const g of Object.values(SIGNS).flat()){const v=values(g.pat,g.gap);assert(v?.length&&v.every(x=>[...g.pat.flat(),...g.gap.flat()].includes(x.b)),g.say)}
 assert.equal(f([[],[]],[[0],[]]),'쉼1');assert.equal(f([[],[.5]],[[],[0]]),'쉼0.5 0.5')}
/* 음표를 골랐을 때 모양을 부르는 말이 틀리지 않는다 */
{const says=[...STAGES.map(s=>s.say),...Object.values(SIGNS).flat().map(g=>g.say),hint([],2)],SHAPE=/동그라미|막대|빈칸/;for(const x of says)if(SHAPE.test(x))assert(NOTE[x]&&!SHAPE.test(NOTE[x]),'음표의 말 '+x);assert(!says.some(x=>/쉼표|음표/.test(x)))}
/* 첫 화면: 호랑이의 머리(4.1u)는 화면 안, 발은 길 위쪽, 길과 단추는 서로 겹치지 않고 화면 안. 구슬은 손가락으로 누를 만하고 서로 겹치지 않는다 */
for(const[W,H,s]of[[390,844],[375,667],[320,568],[844,390],[667,375],[1180,820],[820,1180],[390,844,{l:0,r:0,t:47,b:34}],[844,390,{l:47,r:47,t:0,b:21}]]){const h=home(W,H,s),t=`첫 화면 ${W}x${H} `,pl=W>H&&H<600,top=h.y-h.row/2,bot=h.y+h.row/2;
 assert(h.foot-4.1*h.u>=(s?.t||0)&&h.u>55&&h.tx+1.6*h.u<=W&&h.foot<=top+6&&h.foot>top-20,t+'호랑이 '+[h.u,h.foot,top]);
 assert(bot<=H-(s?.b||0)-(pl?0:64)&&h.w>=48&&h.dx>=h.w&&h.b*1.5<=h.w+6&&(!pl||H-h.by<=top),t+'길 '+[bot,top,h.by])}
/* 두 구슬 사이에서 치면 더 가까운 쪽 */
{const f=d=>{const n=notesOf([[0,1],[]],0,.5);return judge(n,0,d,.15,.25,.5)};assert.equal(f(.24).kind,'late');assert.equal(f(.24).note.beat,0);assert.equal(f(.26).kind,'early');assert.equal(f(.26).note.beat,1)}
{const n=(e,l)=>[...Array(e).fill({st:'early'}),...Array(l).fill({st:'late'})];assert.equal(hint(n(3,1),0),'조금 기다렸다 쳐 봐.');assert.equal(hint(n(0,3),0),'조금만 먼저 쳐 봐.');assert.equal(hint(n(3,2),0),'괜찮아. 한 번 더!');assert.equal(hint(n(4,0),2),'빈칸은 쉬는 거야.')}
assert.equal(median([3,1,2]),2);
/* 이어 맞히기: 4, 8, 16에서 한 단계씩. 놓치면 한 단계만 내려간다 */
{const f=n=>C.levelOf(n),d=n=>C.chain(n,false);assert.deepEqual([0,3,4,7,8,15,16,99].map(f),[0,0,1,1,2,2,3,3]);for(const n of[0,3,4,8,15,16,40])assert(f(d(n))===Math.max(0,f(n)-1),'한 단계만 '+n);assert(C.chain(3,true)===4)}
/* 가락: 묶음마다 하나, 여덟 마디, 다섯 음만, 마디의 첫 자리는 늘 새 음이라 첫 박이 들린다 */
{const{TUNES,noteOn,noteAt,bassOf}=await import('./tunes.js'),PENTA=[0,2,4,7,9];assert(Object.keys(TUNES).join()==='1,2,3,4,5');for(const[g,T]of Object.entries(TUNES)){assert(T.bars.length===8&&T.bass.length===8&&T.bars.every(b=>/^[1235689a][-1235689a]{7}$/.test(b)),T.name);
 for(let b=0;b<16;b++){assert(PENTA.includes((bassOf(g,b)-T.key)%12)&&noteOn(g,b,0)!=null);for(const q of[0,.5,.75,1,2,3.75])assert(PENTA.includes((noteAt(g,b,q)-T.key)%12),T.name+b+q)}}}
/* 첫 화면, 연습, 연주하기, 연습의 끝: 단추가 화면 안에 있고 44px보다 크고 서로 겹치지 않는다 */
for(const[W,H,s={l:0,r:0,t:0,b:0}]of[[1180,820],[820,1180],[1024,768],[768,1024],[844,390],[390,844],[667,375],[375,667],[390,844,{l:0,r:0,t:47,b:34}],[844,390,{l:47,r:47,t:0,b:21}]]){
 const m=menu(W,H,s),t=`${W}x${H} `,ph=Math.min(W,H)<600,head=(W<600||H<=480?Math.max(s.t+14,62):Math.max(s.t,28))+72,box=(b,n,side)=>assert(b[0]-b[2]/2>=-1&&b[0]+b[2]/2<=W+1&&(b[1]-b[3]/2>=head-13||side&&b[0]-b[2]/2>=s.l+80&&b[0]+b[2]/2<=W-s.r-80)&&b[1]+b[3]/2<=H-s.b+1&&b[2]>=43.9&&b[3]>=43.9,t+n+b.map(Math.round));
 box([...m.top.prac,m.top.w,m.top.h],'연습',true);box([...m.top.play,m.top.w,m.top.h],'연주',true);box(m.top.small,'작은 연습');assert(m.top.play[0]-m.top.prac[0]>=m.top.w+8&&m.top.small[1]-m.top.small[3]/2>m.top.prac[1]+m.top.h/2+m.top.f*1.4,t+'첫 화면');
 /* 레벨 화면: 한 줄이 화면을 넘지 않고, 제목 아래에서 시작하고, 한 번에 적어도 하나 반이 보인다 */
 {const v=m.lv;if(v.kind==='w')assert(v.cols>=2&&v.cols*300+(v.cols-1)*32+2*v.side<=W,t+'레벨의 줄');assert(v.top+v.pad>=head-(v.kind==='l'?24:14)&&v.top+v.pad+(v.kind==='p'?168:v.kind==='l'?258:477)<=H+(H<=375?12:0),t+'레벨의 자리 '+[v.top,v.pad])}
 /* 번호 화면: 카드가 화면 안에 들고 44px보다 크다. 휴대폰 가로는 두 줄이라 옆으로 밀지 않는다 */
 for(const n of[7,8,9]){const[c,w,g]=m.nums.nums(n),v=m.nums,room=W-2*v.side;if(v.kind==='w')assert(c>=3&&c*w+(c-1)*g<=room,t+'번호의 줄 '+[n,c,w]);if(v.kind==='l')assert(c*2>=n&&(room-(c-1)*g)/c>=88&&(H-v.top-8-v.low-16)/2>=88,t+'번호의 두 줄 '+n)}if(m.small.five)assert(6*134+5*32<=W-2*m.small.side,t+'다섯 무리');
 /* 끝 화면: 단추(game.css의 #main.two)가 호랑이의 발과 상자에서 떨어져 있다. 아이폰 SE 세로만 상자와 2px 조금 못 되게 */
 {const top=H-Math.max(20,s.b)-(H<=480?52:76),[,y,,h]=m.fin.chest;for(const[n,b]of[['발',m.fin.foot],['상자',y+h/2]])assert(top-b>=6&&b>H*.6,t+'단추와 '+n+' '+Math.round(top-b))}
 for(const b of[m.fin.chest,[...m.fin.pop,m.fin.pop[2]]])box(b,'끝',true);const sk=spec(W,H,s);assert((sk.box.y+sk.box.h/2+18+8<=sk.skip.top||W/2+sk.box.w/2+14<=W-s.r-20-(ph?92:108))&&sk.skip.top+sk.skip.h<=sk.score.top+sk.score.h&&sk.box.y-sk.box.h/2>=sk.score.top-1,t+'말칸')}
/* 가장자리 문양: 고르는 화면의 첫 단추들은 띠에 닿지 않고. 연주의 띠는 발밑에 있고 모란은 좁은 화면에도 있다. 띠의 마디는 잘리지 않는다 */
for(const[W,H]of[[1180,820],[820,1180],[1194,834],[844,390],[390,844],[667,375],[375,667]]){const L=spec(W,H),m=menu(W,H),c=edge('cards',W,H,L),p=edge('play',W,H,L),t=`문양 ${W}x${H} `;assert(m.top.small[1]+m.top.small[3]/2<=H-c.band,t+'작은 연습');assert(Math.abs(W/c.tile-Math.round(W/c.tile))<1e-9);assert(!edge('end',W,H,L).band&&!edge(null,W,H,L).peony);
 assert(p.peony>=60&&p.peony<=W*.4&&H-p.band>=L.foot||!p.band,t+'발')}
/* 글꼴에 앱이 쓰는 글자가 다 있다. 없으면 font/build.py로 다시 만든다 */
{const src=['index.html','core.js','game.js','star.js'].map(f=>readFileSync(new URL(f,import.meta.url),'utf8')).join('').replace(/\/\*[^]*?\*\/|<!--[^]*?-->/g,''),have=new Set(readFileSync(new URL('font/chars.txt',import.meta.url),'utf8'));assert.deepEqual([...new Set(src)].filter(c=>c>'~'&&!have.has(c)),[],'글꼴에 없는 글자')}
/* 고르게 흐르는 때: 60, 120번 화면에서 부름이 들쭉날쭉하고 가끔 한 장을 놓쳐도 한 걸음이 화면 간격의 배수에 가깝고, 진짜 때에서 멀어지지 않는다 */
for(const hz of[60,120]){const p=1/hz,f=C.flow(),r=i=>{const v=Math.sin(i*127.1)*43758.5453;return v-Math.floor(v)},raw=[],out=[];let v=5,a,b,off=0;for(let i=0;i<900;i++){const n=i%60===59?2:1;v+=n*p;const t=Math.round((v+(r(i)-.5)*.7*p)*1e3)/1e3,x=f(t);if(i>60){raw.push(Math.abs(t-a-n*p));out.push(Math.abs(x-b-n*p));off=Math.max(off,Math.abs(x-v));assert(x>b,'거꾸로')}a=t;b=x}
 const avg=q=>q.reduce((x,y)=>x+y,0)/q.length*1e3;console.log(hz+'번 화면에서 한 걸음의 어긋남(ms)',avg(raw).toFixed(2),'→',avg(out).toFixed(2));assert(avg(out)<avg(raw)*.35&&off<p*1.1,'고른 때 '+[avg(raw),avg(out),off])}
{const f=C.flow();for(let i=0;i<50;i++)f(i/60);assert.equal(f(9),9,'오래 쉰 뒤에는 바로 맞춘다')}
/* 기록 옮기기: 합치기는 잃는 것이 없고, 몇 번을 해도 같고, 믿을 수 없는 글은 버린다 */
{const now=Date.UTC(2026,11,28),at=i=>new Date(now-6e7+i*6e4).toISOString().slice(0,16),base={pass:{},star:{},seen:{},sign:{},had:{},box:{},fails:{'1-1':2},inst:{},calib:.1,look:'음표',hi:true,log:[]},
  a={...base,calib:.3,box:{'lv1-1':true,'lv15-3':true,'n1-1':true},pass:{'s1-1':true},star:{'s1-1':3,'s1-2':1},seen:{'1-1':true},had:{0:true},sign:{dung:true},log:Array.from({length:250},(_,i)=>({at:at(i),id:'n1-1',hit:3,tot:4,m:.01,sd:.02,bpm:70}))},
  b={...base,box:{'lv1-2':true},star:{'s1-1':1,'s1-2':2},log:[{at:at(0),id:'n1-1',hit:3,tot:4,m:.01,sd:.02,retry:9},...Array.from({length:200},(_,i)=>({at:at(i+100),id:'n1-2',hit:i,tot:200}))]},
  text=C.packRecord(a),r=C.readRecord(text,now),was=JSON.stringify(b),m=C.mergeRecord(b,r);assert(!/calib|look|fails|inst|hi"/.test(text));assert.equal(JSON.stringify(b),was,'원래 것은 그대로');
 assert.deepEqual(r,{star:a.star,log:a.log,...Object.fromEntries(['pass','box','seen','sign','had'].map(k=>[k,a[k]]))},'진짜 기록은 하나도 버리지 않는다');
 assert.deepEqual(m.box,{'lv1-1':true,'lv1-2':true,'lv15-3':true,'n1-1':true});assert.deepEqual(m.star,{'s1-1':3,'s1-2':2});assert(m.pass['s1-1']&&m.seen['1-1']&&m.had[0]&&m.sign.dung&&m.calib===.1&&m.fails['1-1']===2&&m.look==='음표');
 assert.equal(m.log.length,300);assert(m.log.every((x,i)=>!i||x.at>=m.log[i-1].at)&&m.log.at(-1).id==='n1-2');assert.deepEqual(C.mergeRecord(m,r),m,'두 번 붙여도 같다');assert.deepEqual(C.mergeRecord(C.mergeRecord(base,r),r).log.length,250);assert.equal(C.mergeRecord({...b,log:b.log.slice(0,1)},r).log.length,250,'같은 줄');
 for(const bad of['','안녕','null','[]','7','{}',text.slice(0,-9),text.replace('gideokkung','chess'),text.replace('"v":1','"v":2'),'x'.repeat(6e5),'{"app":"gideokkung","v":1,"box":{"lv99-1":true},"star":[3],"log":{}}',null])assert.equal(C.readRecord(bad,now),null,String(bad).slice(0,60));
 const row={at:at(0),id:'n1-1',hit:1,tot:4},odd=C.readRecord(`{"app":"gideokkung","v":1,"box":{"n1-1":true,"n1-2":"true","n1-3":1,"<img src=x>":true,"__proto__":true,"constructor":true},"star":{"s1-1":9,"s1-2":2.5,"s2-1":"3","s2-2":2,"toString":3},"pass":"s1-1","log":${JSON.stringify([row,{...row,id:'<b>'},{...row,at:'2099-01-01T00:00'},{...row,at:'어제'},{...row,hit:9},{...row,tot:'4'},{...row,m:'<b>',sd:1e9,x:'<b>',bpm:80},null,3])}}`,now);
 assert.deepEqual(odd,{star:{'s2-2':2},log:[row,{...row,bpm:80}],pass:{},box:{'n1-1':true},seen:{},sign:{},had:{}});assert.equal({}.polluted,undefined)}
console.log('모두 통과');
