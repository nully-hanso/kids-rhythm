/* 말칸의 단추가 북 자리에 덮이지 않는가, 말이 없으면 북이 눌리는가. 겹친 순서는 진짜 화면에서만 보여 크롬을 띄운다(내려받을 것 없음): node tap.test.mjs [크롬의 자리]
   단추를 click()으로 부르지 않고 단추 가운데의 자리를 찾아 손가락으로 누른다. three.js를 받아야 해서 인터넷이 있어야 한다 */
import assert from'node:assert/strict';import{spawn}from'node:child_process';import{createServer}from'node:http';import{readFile,mkdtemp,rm}from'node:fs/promises';import{tmpdir}from'node:os';
const CHROME=process.argv[2]||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',TYPE={html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp'};
const srv=createServer(async(q,r)=>{const p=new URL(q.url,'http://x').pathname;try{const b=await readFile(new URL('.'+(p==='/'?'/index.html':p),import.meta.url));r.writeHead(200,{'content-type':TYPE[p==='/'?'html':p.split('.').pop()]||'application/octet-stream'});r.end(b)}catch{r.writeHead(404);r.end()}});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
/* 화면마다 크롬을 따로 띄운다. 한 창의 뒤에 있는 탭은 멈춰 있다 */
const kids=[],dirs=[];
async function screen(name,width,height){
 const dir=await mkdtemp(tmpdir()+'/tap-');dirs.push(dir);const ch=spawn(CHROME,['--headless=new','--remote-debugging-port=0','--user-data-dir='+dir,'--no-first-run','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required','--mute-audio','about:blank'],{stdio:['ignore','ignore','pipe']});kids.push(ch);
 const base=await new Promise((r,j)=>{let s='';ch.on('error',j);ch.stderr.on('data',d=>{const m=(s+=d).match(/ws:\/\/([^/]+)/);if(m)r('http://'+m[1])});setTimeout(()=>j(Error('크롬이 안 뜸 '+s)),20000).unref()});
 const t=await(await fetch(base+'/json/new?about:blank',{method:'PUT'})).json(),ws=new WebSocket(t.webSocketDebuggerUrl),wait={};let n=0;await new Promise(r=>ws.onopen=r);ws.onmessage=e=>{const m=JSON.parse(e.data);wait[m.id]?.(m)};
 const send=(method,params={})=>new Promise(r=>{wait[++n]=r;ws.send(JSON.stringify({id:n,method,params}))}),js=async x=>{const{result:r}=await send('Runtime.evaluate',{expression:`(async()=>{${x}})()`,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(name+' '+r.exceptionDetails.exception?.description);return r.result.value};
 const touch=async([x,y])=>{await send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})};
 await send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await send('Emulation.setTouchEmulationEnabled',{enabled:true});await send('Page.navigate',{url:`http://localhost:${srv.address().port}/?test`});
 await js(`for(let i=0;i<300&&globalThis.game?.mode!=='home';i++)await new Promise(r=>setTimeout(r,100));if(game.mode!=='home')throw Error('첫 화면이 안 뜸');const T=game.snd.test;T.t=1000;
  /* 자리만 보므로 3D는 그리지 않는다. 소프트웨어로 그리면 몇 분이 걸린다 */
  for(const k of['drawElements','drawArrays'])WebGL2RenderingContext.prototype[k]=()=>{};
  /* 시계를 손으로 돌린다 */
  window.go=f=>{for(let i=0;i<30*90;i++){T.t+=1/30;game.step(T.t);if(f())return;const k=game.run?.talk;if(k&&T.t-k.t>.5)game.tap(1,T.t)/* 기다리는 것이 아닌 말은 넘긴다 */}throw Error('기다리던 것이 안 옴')};
  /* 단추 가운데의 자리와, 그 자리를 누르면 받는 것이 그 단추인가 */
  window.at=q=>{const e=document.querySelector(q);for(const a of[...e.getAnimations(),...document.getElementById('say').getAnimations()])a.effect.getTiming().iterations===Infinity?a.cancel():a.finish();const b=e.getBoundingClientRect(),p=[b.x+b.width/2,b.y+b.height/2],h=document.elementFromPoint(...p);return{p,ok:h?.closest('button')===e,hit:h?.id||h?.tagName}};
  `);
 const press=async(q,what)=>{await js('game.snd.test.t+=.6;game.step(game.snd.test.t)');const a=await js(`return at('${q}')`);assert(a.ok,`${name} ${what}: 단추 자리를 ${a.hit}가 받음`);await touch(a.p)};
 /* 말이 없을 때 화면의 어디를 눌러도 그쪽 북. 앞의 단추가 있던 자리도 */
 const drums=async more=>{const bad=await js(`const W=innerWidth,H=innerHeight,o=[];for(const[x,y]of[...[.1,.25,.4,.6,.75,.9].flatMap(a=>[.35,.5,.65,.8,.95].map(b=>[W*a,H*b])),...${JSON.stringify(more)}]){const id=document.elementFromPoint(x,y)?.id;const k=x<W/2?0:1;if(game.btns[k]!=null&&id!=='b'+k)o.push([Math.round(x),Math.round(y),document.elementFromPoint(x,y)?.outerHTML.slice(0,60)])}return o`);assert(!bad.length,name+' 북 자리를 다른 것이 받음 '+JSON.stringify(bad))};
 const texts=()=>js(`return[...document.querySelectorAll('#menu>button')].map(b=>b.textContent)`),started=async(id,what)=>js(`for(let i=0;i<50&&game.mode!=='play';i++)await new Promise(r=>setTimeout(r,20));if(game.run?.id!=='${id}')throw Error('${what}: ${id}가 아니라 '+game.run?.id)`);
 /* 처음 온 기기: 첫 인사. 말칸이 화면과 단추에 걸리지 않고, 넘기지 않아도 다른 단추가 눌린다 */
 {const o=await js(`const b=document.getElementById('say').getBoundingClientRect(),n=document.getElementById('next').getBoundingClientRect(),d=document.getElementById('door').getBoundingClientRect();return[b.left>=0,n.right<=innerWidth,b.top>=0,b.left>=d.right-4||b.top>=d.bottom||b.bottom<=d.top,b.bottom+4<game.view.hatY(),at('[data-go=lv]').ok,at('[data-go=play]').ok,at('[data-go=small]').ok]`);assert(o.every(Boolean),name+' 첫 인사 '+o)}
 assert.deepEqual(await texts(),['곡 연습','연주하기','작은 연습'],name+' 첫 화면의 단추');await press('#next','첫 인사의 ▶');assert(await js(`return document.getElementById('say').classList.contains('no')&&!!document.querySelector('#menu .line.now')`),name+' 작은 연습이 도드라짐');
 await press('[data-go=small]','작은 연습');await started('n1-1','작은 연습');
 const play=`go(()=>game.run.cur?.role==='prac'&&!game.run.talk&&!game.btns.includes(0))`;
 await js('go(()=>game.run.talk)');await press('#next.go','시작');assert(await js('return!game.run.talk'),name+' 시작이 안 눌림');
 await js('go(()=>game.run.talk)');const n1=await js(`return at('#next').p`);await press('#next','▶');assert(await js('return!game.run.talk'),name+' ▶가 안 눌림');
 await js(play);await drums([n1]);
 /* 북을 손가락으로: 덕을 배우는 연습이라 오른쪽 */
 const drum=await js(`game.snd.test.log.length=0;return[innerWidth*.8,innerHeight*.8]`);await touch(drum);assert(await js(`return game.snd.test.log.some(x=>['덕','나무'].includes(x[0]))`),name+' 북이 안 눌림');
 /* 가운데에서 누르지 않아도 끝까지. 지나가는 말이 화면을 넘치지 않는다 */
 const glide=async()=>{const o=await js(`const o=[],T=game.snd.test;let was='';for(let i=0;i<30*400&&(game.mode==='play'||document.getElementById('main').hidden);i++){T.t+=1/30;game.step(T.t);if(game.run?.talk||game.run?.halt)throw Error('가운데에서 섬');const e=document.getElementById('num'),x=e.textContent;if(x&&x!==was){const g=document.createRange();g.selectNodeContents(e);const b=g.getBoundingClientRect();o.push([x,Math.round(b.left),Math.round(b.right),b.left>=8&&b.right<=innerWidth-8])}was=x}return o`);assert(o.length&&o.every(x=>x[3]),name+' 지나가는 말 '+JSON.stringify(o))};await glide();
 assert((await js(`return[at('#go').ok,at('#prac').ok,at('#home').ok,document.getElementById('box').hidden,document.getElementById('go').textContent==='다음 2']`)).every(Boolean),name+' 작은 연습의 끝');await press('#go','다음 2');await started('n1-2','다음 2');
 await js(`game.goHome();await game.start('n1-3');go(()=>game.run.talk);game.tap(1,game.snd.test.t+=.6)`);await glide();
 /* 레벨의 연습 셋: 첫 화면의 연습부터 시작, 북, 끝의 단추까지 모두 자리로 누른다. 그 사이에는 누르지 않아도 간다 */
 const quiet=`const T=game.snd.test;for(let i=0;i<30*400;i++){T.t+=1/30;game.step(T.t);if(f())return i}throw Error('저절로 안 감')`,
  enter=async(id,what)=>{await js(`for(let i=0;i<50&&game.mode!=='play';i++)await new Promise(r=>setTimeout(r,20));if(game.run?.id!=='${id}')throw Error('${what}: ${id}가 아니라 '+game.run?.id);go(()=>game.run.talk)`);
   const o=await js(`const b=document.getElementById('say').getBoundingClientRect(),s=document.querySelector('#say span').getBoundingClientRect(),n=document.getElementById('next').getBoundingClientRect();return[s.left>=b.left,s.right<=b.right,s.top>=b.top,n.bottom<=b.bottom,s.bottom<=n.top]`);assert(o.every(Boolean),name+' 시작 말이 칸을 넘침 '+id+o);
   await press('#next.go','레벨의 시작');assert(await js('return!game.run.talk'),name+' 레벨의 시작이 안 눌림')},
  /* 끝까지. 북면이 덮는 동안 악보와 북은 제자리. 가운데 글이 화면을 넘치지 않는다. 끝의 말은 호랑이의 상모(머리 위 끈), 상자, 화면 끝에 닿지 않는다 */
  end=async(id,box)=>{const o=await js(`const o=[],T=game.snd.test,c=document.getElementById('cut'),q=c.getContext('2d'),px=(x,y)=>q.getImageData(x,y,1,1).data[3];let was='',full=0,top=JSON.stringify(game.L.score);for(let i=0;i<30*400&&(game.mode==='play'||document.getElementById('main').hidden);i++){T.t+=1/30;game.step(T.t);const e=document.getElementById('num'),x=e.textContent;if(x&&x!==was){const g=document.createRange();g.selectNodeContents(e);const b=g.getBoundingClientRect();o.push([x,Math.round(b.left),Math.round(b.right),b.left>=8&&b.right<=innerWidth-8&&(x.length<2||b.height<innerHeight*.4)])}was=x;
    if(!c.hidden&&game.mode==='result'&&!full++){const W=c.width-1,H=c.height-1;if([[0,0],[W,0],[0,H],[W,H],[W>>1,H>>1],[0,H>>1],[W>>1,0]].some(p=>px(...p)!==255))throw Error('바뀌는 때 화면이 다 안 덮임')}}
    if(!full||!c.hidden)throw Error('북면 '+full);const v=[...document.querySelectorAll('button')].filter(b=>!b.hidden&&b.getClientRects().length&&getComputedStyle(b).visibility!=='hidden').map(b=>b.id).sort(),b=document.getElementById('say').getBoundingClientRect(),h=document.querySelector('.chest')?.getBoundingClientRect();
    return{o,v,chest:!!h&&!document.getElementById('box').hidden,say:[b.left>=0,b.right<=innerWidth,b.top>=0,!h||b.bottom<=h.top||b.right<=h.left||b.left>=h.right],hat:[Math.round(b.bottom),Math.round(game.view.hatY())]}`);
   assert(o.o.length&&o.o.every(x=>x[3]),name+' 가운데 글 '+JSON.stringify(o.o));assert.deepEqual(o.v,['door','go','home','prac'],name+' 끝의 단추');assert.equal(o.chest,box,name+' 상자 '+id);assert(o.say.every(Boolean),name+' 끝의 말 '+o.say);assert(o.hat[0]+12<o.hat[1],name+' 말이 호랑이를 가림 '+o.hat)};
 await js(`game.setTab('top');game.goHome();game.snd.test.t+=1`);
 /* 레벨 화면: 손가락으로 밀면 마지막 레벨까지 보이고, 거기서도 바로 시작한다 */
 await press('[data-go=lv]','곡 연습');{const wide=name==='폰 가로',[x,y]=[width/2,height*.75],ev=(type,p)=>send('Input.dispatchTouchEvent',{type,touchPoints:p?[{x:p[0],y:p[1]}]:[]}),pos=()=>js(`const e=document.querySelector('.lvs');return[e.scrollLeft,e.scrollTop,e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight]`),a=await pos();assert(wide?a[2]>1000&&!a[3]:a[3]>300&&!a[2],name+' 미는 방향 '+a);
  await ev('touchStart',[x,y]);for(let i=1;i<=12;i++)await ev('touchMove',wide?[x-i*20,y]:[x,y-i*20]);await ev('touchEnd');await js('await new Promise(r=>setTimeout(r,400))');const b=await pos();assert(b[wide?0:1]>120,name+' 안 밀림 '+b);assert.equal(await js('return game.mode'),'home');
  assert(await js(`const e=document.querySelector('.lvs');e.scrollTo(1e5,1e5);const r=[...document.querySelectorAll('.lv')].at(-1).getBoundingClientRect();const ok=r.bottom<=innerHeight&&r.right<=innerWidth;const o=[...document.querySelectorAll('.lv')].every(c=>{const g=c.getBoundingClientRect();return[...c.querySelectorAll('span,.badge,u')].every(q=>{const k=q.getBoundingClientRect();return k.left>=g.left&&k.right<=g.right&&k.bottom<=g.bottom})&&c.querySelector('b').scrollWidth<=c.querySelector('span').clientWidth});return ok&&o`),name+' 마지막 레벨이나 이름이 잘림');
  const s2=await js(`return at('.lv:nth-child(15)').p`);await touch(s2);await enter('lv15-1','레벨 15');await js(`game.goHome();game.setTab('top');game.goHome();game.snd.test.t+=1`);await press('[data-go=lv]','곡 연습')}
 await press('.lv','레벨 1');await enter('lv1-1','레벨 1');
 await js(`const f=()=>game.run.cur?.role==='prac'&&game.run.row===2;${quiet}`);await drums([]);await touch(await js(`game.snd.test.log.length=0;return[innerWidth*.2,innerHeight*.8]`));assert(await js(`return game.snd.test.log.some(x=>['쿵','나무'].includes(x[0]))`),name+' 레벨의 북');
 await end('lv1-1',false);await press('#prac','한 번 더');await enter('lv1-1','한 번 더');await end('lv1-1',false);await press('#go','다음 1-2');await enter('lv1-2','다음 1-2');await end('lv1-2',false);await press('#go','다음 1-3');await enter('lv1-3','다음 1-3');await end('lv1-3',true);
 await press('#go','다음 2-1');await enter('lv2-1','다음 2-1');await js('game.goHome()');
 /* 끝 마디의 소리를 파일처럼 뽑아 잰다: 앱이 쓰는 값 그대로 노래의 마지막 마디, 끝 마디, 끝 화음(데시벨). 음악 파일 열 개를 네 화면이 나눠 잰다 */
 for(const SONG of{'폰 세로':[0,1,2],'폰 가로':[4,6,7],'iPad 가로':[9,10],'iPad 세로':[12,13]}[name]){const r=await js(`const C=await import('./core.js'),R=60/C.BPM*4,sr=44100,l=C.SONGLV[${SONG}],X=C.PLAYS[l.play].music,q=C.levelQ(l,l.sets.at(-1).rows[0],0,true),[at,n,up]=q.at(-1).clip,out={};
  for(const kind of['고치기 전 노래','노래만','뒤']){let o;window.AudioContext=function(){o=new OfflineAudioContext(2,sr*16,sr);Object.defineProperty(o,'state',{value:'running'});return o};const S=await import('./sound.js?${SONG}'+kind);await S.unlock();for(const f of[...S.DRUMS,X.src])if(!await S.load(f))throw Error('못 풂 '+f);S.setCalib(0);S.track();const x=S.now()+.5;
   S.music(X.src,x,X.at+(at-1)*R,1,X.g,R);S.music(X.src,x+R,X.at+at*R,1,X.g*(kind[0]==='고'?1:up),n*R);if(kind==='뒤')S.finale(x+R,2*R);
   const b=await o.startRendering(),c=b.getChannelData(0),t0=x-S.now(),z=.5+R,db=(a,l)=>{let e=0;const i=Math.round(a*sr),m=Math.round(l*sr);for(let j=0;j<m;j++)e+=c[i+j]**2;return Math.round(100*Math.log10(e/m+1e-12))/10};let pk=0;for(const v of c)pk=Math.max(pk,Math.abs(v));
   out[kind]={'앞 마디':db(.5,R),'첫 박':db(z,R/4),'박마다':Array.from({length:12},(_,i)=>db(z+i*R/4,R/4)),peak:+pk.toFixed(3)}}return out`);console.log('끝 마디(데시벨) 레벨',SONG+1,JSON.stringify(r));
  const a=r['뒤'],o=r['노래만'];const no=' 레벨 '+(SONG+1);assert(Math.max(...o['박마다'].slice(0,2))>o['앞 마디']-2,'끝 마디의 노래 크기'+no);assert(a['첫 박']>=a['앞 마디']-1,'끝이 앞 마디보다 작음'+no);assert(a['박마다'][4]>-45&&a['박마다'][8]<-45,'끝 화음의 길이'+no);assert(a.peak<1,'찌그러짐'+no)}
 ws.close();console.log('단추와 북의 자리 통과',name)}
let bad=0;setTimeout(()=>{kids.forEach(c=>c.kill());console.error('90초가 넘음');process.exit(1)},90000).unref();try{for(const r of await Promise.allSettled([['폰 세로',375,812],['폰 가로',812,375],['iPad 가로',1180,820],['iPad 세로',820,1180]].map(a=>screen(...a))))if(r.status==='rejected'){bad=1;console.error(r.reason.message)}}finally{kids.forEach(c=>c.kill());srv.close();srv.closeAllConnections();await new Promise(r=>setTimeout(r,300));for(const d of dirs)await rm(d,{recursive:true,force:true,maxRetries:5})}
process.exit(bad);
