/* 소리 켜기 검사: node sound.test.mjs [iphone]. 가짜 AudioContext와 가짜 <audio>로 아이폰의 길을 본다 */
import assert from'node:assert/strict';
import fs from'node:fs';
const log=[],on={},ctx=[],P=()=>({value:0,setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}});
const node=()=>new Proxy({gain:P(),frequency:P(),Q:P(),threshold:P(),ratio:P(),attack:P(),connect:x=>x,disconnect(){},start(){log.push('소리')},stop(){}},{set:(o,k,v)=>(o[k]=v,true)});
let clock=0,frozen=false,outLat=0;globalThis.performance={now:()=>clock*1000};
class AC{constructor(){this.sampleRate=48000;this.state='suspended';this.t=0;this.at=clock;ctx.push(this)}get currentTime(){return frozen||this.state!=='running'?this.t:clock-this.at}get outputLatency(){return outLat}resume(){log.push('resume');this.state='running';return Promise.resolve()}close(){this.state='closed';return Promise.resolve()}createBuffer(){return{getChannelData:()=>new Float32Array(8)}}}
for(const k of['Gain','DynamicsCompressor','WaveShaper','Oscillator','BufferSource','BiquadFilter'])AC.prototype['create'+k]=node;
const iphone=process.argv[2]!=='mac';
globalThis.window=globalThis;globalThis.AudioContext=AC;globalThis.Audio=class{constructor(u){this.u=u;globalThis.el=this}play(){log.push('무음 틀기');return iphone&&process.argv[2]==='refuse'?Promise.reject(new Error()):Promise.resolve()}pause(){log.push('무음 멈춤')}};
globalThis.document={hidden:false,addEventListener:(k,f)=>on[k]=f};globalThis.addEventListener=(k,f)=>on[k]=f;
Object.defineProperty(globalThis,'navigator',{value:{userAgent:iphone?'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X)':'Mozilla/5.0 (Macintosh)',maxTouchPoints:iphone?5:0}});
const S=await import('./sound.js');let stops=0;S.whenStopped(()=>stops++);
/* 손가락이 닿은 그 자리에서(기다리지 않고) 튼다 */
const p=S.unlock();assert.equal(log.includes('무음 틀기'),iphone);assert(await p&&S.running());
if(iphone){const b=Buffer.from(el.u.split(',')[1],'base64');assert(el.loop&&b.toString('latin1',0,4)==='RIFF'&&b.readUInt32LE(24)===48000&&b.length===44+48000&&b.readUInt32LE(40)===b.length-44&&b.subarray(44).every(x=>!x),'소리 없는 파일')}
/* 멈추거나 가려지면 멈추고, 다시 켜면 다시 튼다 */
const n=x=>log.filter(y=>y===x).length;S.silence();assert.equal(n('무음 멈춤'),+iphone);await S.unlock();assert.equal(n('무음 틀기'),2*iphone);document.hidden=true;on.visibilitychange();assert.equal(n('무음 멈춤'),2*iphone);
/* 때와 지연: 지연은 다시 켤 때 새로 읽고, 맞춰 둔 값은 지킨다 */
clock+=.1;outLat=.03;S.track();assert.equal(S.dev.lat,.03);outLat=.08;S.track();assert.equal(S.dev.lat,.03);await S.unlock();S.track();assert.equal(S.dev.lat,.08);S.setCalib(.12);await S.unlock();S.track();assert.equal(S.dev.lat,.12);
/* running인데 시계가 서 있으면 버리고 알린다. 다음에 누르면 새로 만들어 소리가 난다 */
const c=ctx[0];c.t=c.currentTime;frozen=true;for(let i=0;i<30;i++){clock+=.05;S.track()}assert(!S.running()&&stops===1&&c.state==='closed','멈춘 시계');S.silence();frozen=false;assert(await S.unlock()&&ctx.length===2);log.length=0;S.drum(0);assert(log.includes('소리'));for(let i=0;i<60;i++){clock+=.05;S.track()}assert(S.running()&&stops===1,'잘 가는 시계는 그대로');
/* 반주 파일: 앱의 때에 맞춰 한 번만 튼다. 지연이 바뀌거나 멈춘 뒤에는 그 자리부터 다시 */
{const st=[];AC.prototype.decodeAudioData=async()=>({duration:60,sampleRate:1000,getChannelData:()=>Float32Array.from({length:99},(_,i)=>i<50?0:.5)});AC.prototype.createBufferSource=()=>Object.assign({playbackRate:{value:1},connect:x=>x,start:(t,pos)=>st.push({t,pos}),stop:t=>st.at(-1).end=t});
 globalThis.fetch=async u=>({ok:!String(u).includes('none'),arrayBuffer:async()=>new ArrayBuffer(1)});assert.equal(await S.load('none.mp3'),false);assert(!S.ready('none.mp3')&&!S.ready('a.mp3'));assert.equal(await S.load('a.mp3'),true);assert(S.ready('a.mp3'));
 {const d=AC.prototype.decodeAudioData;AC.prototype.decodeAudioData=async()=>{throw Error('못 풂')};assert.equal(await S.load('bad.mp3'),false);assert(!S.ready('bad.mp3'));AC.prototype.decodeAudioData=d}
 /* 풀어 둔 노래는 지금 고른 곡 하나만 */
 await S.load('b.mp3');assert(S.ready('b.mp3')&&!S.ready('a.mp3'));await S.load('a.mp3');assert(S.ready('a.mp3')&&!S.ready('b.mp3'));
S.setCalib(.1);
 /* 고른 장구 소리: 두 파일을 풀어 두고, 치면 처음부터 바로 난다. 파일의 소리는 0.004초 안에 가장 커진다 */
 for(const f of S.DRUMS)assert(await S.load(f));for(const k of[0,1]){const c=ctx.at(-1).currentTime;S.drum(k);assert(st.length===1&&st[0].t===c&&!st[0].pos,'장구 '+JSON.stringify(st));st.length=0;
  const b=fs.readFileSync(new URL(S.DRUMS[k],import.meta.url)),i=b.indexOf('data')+8,v=Array.from({length:4410},(_,j)=>Math.abs(b.readInt16LE(i+j*2)));assert(v.indexOf(Math.max(...v))<.004*44100,S.DRUMS[k]+' 앞의 빈 소리')}
 const near=(a,b)=>Math.abs(a-b)<2e-3,x=S.now()+3,file=(i,h)=>{const o=st[i],c=ctx.at(-1);return o.pos-.05+(h-S.dev.lat-(clock-c.currentTime)-o.t)*1.5}; /* 귀에 h초에 들리는 파일의 자리 */
 const run=n=>{for(let i=0;i<n;i++){clock+=.025;S.track();S.music('a.mp3',x,8,1.5)}};run(200);assert(st.length===1&&near(file(0,x),8)&&near(file(0,x+10),23),JSON.stringify(st));
 S.setCalib(.2);run(20);assert(st.length===2&&near(file(1,x+10),23)&&st[0].end>0,'지연이 바뀜 '+JSON.stringify(st));
 S.silence();clock+=5;const y=S.now()+1;for(let i=0;i<9;i++){clock+=.025;S.track();S.music('a.mp3',y,-.6,1.5)}assert(st.length===3&&near(file(2,y+2),2.4)&&near(st[2].pos,0),'머리가 빈 반주 '+JSON.stringify(st))}
/* 노래에서 구간만: 제때 시작해 끝에서 0까지 줄고 멎는다. 곧바로 이어지는 것은 앞의 것을 끊지 않고 겹치지도 않는다. 다음 구간의 소리는 새지 않는다 */
{const st=[],G0=AC.prototype.createGain;AC.prototype.createBufferSource=()=>{const o={playbackRate:{value:1},connect:x=>x,start:(t,pos)=>Object.assign(o,{t,pos}),stop:t=>{o.ends=(o.ends||[]).concat(t)}};st.push(o);return o};
 const was=AC.prototype.createGain;AC.prototype.createGain=function(){const g=was.call(this),ev=[];const p=g.gain;for(const k of['setValueAtTime','linearRampToValueAtTime','setTargetAtTime']){const f=p[k];p[k]=(...a)=>{ev.push([k[0],...a]);return f?.apply(p,a)}}g.ev=ev;last=g;return g};let last;const evs=[];
 S.silence();S.setCalib(.1);await S.load('a.mp3');st.length=0;const x=S.now()+1,lat=()=>S.dev.lat+(clock-ctx.at(-1).currentTime);for(let i=0;i<400;i++){clock+=.025;S.track();const s=S.now()-x,k=s<1.7?0:s<3.7?1:null,n=st.length;if(k!=null&&s>-.3)S.music('a.mp3',x+k*2,8,1,.6,2);if(st.length>n)evs.push(last.ev)}
 assert.equal(st.length,2,'구간 둘 '+st.length);st.forEach((o,k)=>{const h=o.t+lat()-x-k*2;assert(Math.abs(h+.01)<3e-3&&Math.abs(o.pos-.05-7.99)<3e-3,'시작 '+[h,o.pos]);assert(o.ends.length===1,'끊김 '+o.ends);const z=evs[k].at(-1);assert(z[0]==='l'&&z[1]===0&&Math.abs(z[2]-o.t-1.995)<3e-3&&o.ends[0]>z[2],'끝 '+JSON.stringify(z))});assert(evs[0].at(-1)[2]<st[1].t,'겹침');AC.prototype.createGain=G0}
/* 노래에서 이어진 자리를 둘로 나눠 틀어도 둘째가 나온다 */
{const st=[];AC.prototype.createBufferSource=()=>{const o={playbackRate:{value:1},connect:x=>x,start:(t,pos)=>Object.assign(o,{t,pos}),stop(){}};st.push(o);return o};S.silence();const x=S.now()+1;for(let i=0;i<5;i++)S.music('a.mp3',x,4,1,.6,2);for(let i=0;i<5;i++)S.music('a.mp3',x+2,6,1,.9,2);assert(st.length===2&&Math.abs(st[1].pos-st[0].pos-2)<1e-6&&Math.abs(st[1].t-st[0].t-2)<1e-6,'이어진 자리 '+JSON.stringify(st))}
console.log('소리 모두 통과',iphone?'아이폰':'맥');
