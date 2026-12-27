/* 소리와 시계. 모든 때는 performance 초로 말한다. "x초에 들린다"고 하면 이 기기의 지연(lat)만큼 앞서 소리를 낸다.
   그래서 화면과 판정은 "귀에 들리는 때" 하나만 본다 */
let ac=null,off=null,bus,out,noise;
export const dev={lat:null,calib:null}, test={t:null,log:[]};
export const now=()=>test.t??performance.now()/1000;
export const running=()=>test.t!=null||!!ac&&ac.state==='running';
const newBus=()=>{bus=ac.createGain();bus.gain.value=.7;bus.connect(out)};
/* 아이폰의 무음 스위치는 웹의 AudioContext를 끈다. audioSession이 없거나 듣지 않는 때(옛 iOS, 다른 주소의 틀 안)에도 들리게, 노는 동안 소리 없는 <audio>를 함께 튼다.
   이것을 트는 동안은 iOS가 이 화면을 음악 앱처럼 다룬다. 손가락이 닿은 바로 그때 틀어야 하므로 기다리지 않는다 */
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||/Mac/.test(navigator.userAgent)&&navigator.maxTouchPoints>1;
let hush=null;
function hold(){if(!IOS)return;
 if(!hush){const n=ac.sampleRate/2,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,x)=>[...x].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
  w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,ac.sampleRate,true);b.setUint32(28,ac.sampleRate*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);
  let t='';for(const x of new Uint8Array(b.buffer))t+=String.fromCharCode(x);
  hush=new Audio('data:audio/wav;base64,'+btoa(t));hush.loop=true;hush.playsInline=true;hush.disableRemotePlayback=true}
 hush.play().catch(()=>{})}
const letGo=()=>hush?.pause();
document.addEventListener('visibilitychange',()=>{if(document.hidden)letGo()});globalThis.addEventListener('pagehide',letGo);
export async function unlock(){
 if(test.t!=null)return true;
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});out=ac.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=6;out.attack.value=.001;
  /* 북과 가락이 겹쳐도 찢어지지 않게 끝에서 부드럽게 눌러 1을 넘지 않게 한다 */
  const pre=ac.createGain(),soft=ac.createWaveShaper();pre.gain.value=1/3;soft.curve=Float32Array.from({length:1025},(_,i)=>.95*Math.tanh((i/512-1)*3));out.connect(pre).connect(soft).connect(ac.destination);newBus();
  noise=ac.createBuffer(1,ac.sampleRate/2,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  for(const d of DRUMS)load(d);
  ac.onstatechange=()=>{off=null;if(ac.state!=='running')onStop()}}
 hold();
 /* 소리 길이 바뀌면(이어폰, 무음 스위치) 지연도 다시 읽는다 */
 known=false;still=null;
 /* iOS는 resume이 끝나지 않고 매달릴 때가 있다 */
 if(ac.state!=='running')await Promise.race([ac.resume().catch(()=>{}),new Promise(r=>setTimeout(r,700))]);
 off=null;track();return running()}
let onStop=()=>{};export const whenStopped=f=>onStop=f;
/* 소리 장치의 시계와 화면 시계의 차이를 천천히 따라간다 */
let still=null;
export function track(){if(!ac||ac.state!=='running')return;
 /* iOS는 전화나 다른 앱 뒤에 running이라면서 시계가 서 있고 소리가 없을 때가 있다. 1초 넘게 서 있으면 버리고, 다음에 누를 때 새로 만든다 */
 const p=performance.now()/1000,c=ac.currentTime;if(!still||still.c!==c||p<still.p)still={c,p};else if(p-still.p>1){const x=ac;ac=null;off=null;still=null;drop();x.onstatechange=null;x.close().catch(()=>{});onStop();return}
 const d=performance.now()/1000-ac.currentTime;off=off==null||Math.abs(d-off)>.06?d:off+(d-off)*.03;
 /* 켠 직후에는 outputLatency가 0이다. 값이 나오면 그때 한 번 더 정한다 */
 if(dev.lat==null||!known&&dev.calib==null&&ac.outputLatency>0){known=ac.outputLatency>0;dev.lat=dev.calib??Math.min(.2,Math.max(0,ac.outputLatency||ac.baseLatency||.02))}}
let known=false;
export const setCalib=v=>{dev.calib=v;dev.lat=v};
/* 예약한 소리까지 모두 끊는다 */
export const silence=()=>{letGo();drop();if(!ac)return;bus.disconnect();newBus()};
const at=x=>x==null?ac.currentTime:Math.max(ac.currentTime,x-off-dev.lat);
const go=(name,x,f)=>{if(test.t!=null){test.log.push([name,x??test.t,f]);return}if(ac&&ac.state==='running'&&off!=null)f(at(x))};
/* ── 반주 파일 ── 풀어 둔 소리를 앱의 박에 맞춰 튼다 */
const bufs={},raw={};
/* 미리 받아 둔다. 푸는 것은 소리가 열린 뒤 */
export const ahead=src=>raw[src]??=fetch(new URL(src,import.meta.url)).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(()=>{delete raw[src];return null});
/* mp3를 풀면 앞에 붙는 빈 소리의 길이가 브라우저마다 다르다. 첫 소리가 나는 때를 재어 거기서부터 센다 */
const head=b=>{const d=b.getChannelData(0),i=d.findIndex(v=>Math.abs(v)>.01);return Math.max(0,i)/b.sampleRate};
/* 풀어 둔 노래는 한 곡에 20MB쯤이라 지금 고른 곡만 남긴다(받은 파일은 남아 있다). 풀렸으면 true. 못 받거나 4초를 넘기면 false이고, 늦게라도 풀리면 다음부터 쓴다 */
export const load=src=>{if(!DRUMS.includes(src))for(const k in bufs)if(k!==src&&!DRUMS.includes(k))delete bufs[k];return test.t!=null?test.wait?new Promise(()=>{}):Promise.resolve(true):bufs[src]?Promise.resolve(true):Promise.race([ahead(src).then(b=>ac.decodeAudioData(b.slice(0))).then(b=>!!(bufs[src]=Object.assign(b,{head:head(b)}))),new Promise(r=>setTimeout(()=>r(false),4000))]).catch(()=>false)};
/* 지금 바로 틀 수 있나. test.wait는 검사에서 아직 안 풀린 파일 */
export const ready=src=>test.t!=null?!test.wait:!!bufs[src];
let track0=null;
const drop=(f=.02)=>{const p=track0;track0=null;if(!p?.n||!ac)return;const t=ac.currentTime;p.g.gain.cancelScheduledValues?.(t);p.g.gain.setTargetAtTime?.(0,t,f/3);try{p.n.stop(t+f*2)}catch{}};
/* 때 x에 파일의(첫 소리에서부터) from초가 들리게, rate 빠르기로. 매 순간 불러도 된다: 이미 맞게 나오면 그대로 두고, 0.03초 넘게 어긋났을 때만(지연이 바뀜, 처음, 멈춘 뒤) 그 자리부터 다시 튼다. len이 있으면 노래에서 그만큼만: 다음 음이 새지 않게 끝에서 짧게 줄이고, 바로 이어지는 다음 것은 앞의 것을 끊지 않는다. g는 북이 먼저 들리게 정한 노래의 크기(치는 순간 북이 노래보다 8데시벨쯤 크다) */
export function music(src,x,from,rate=1,g=.6,len){
 if(test.t!=null){if(track0?.x!==x){track0={x};test.log.push(['반주',x,[from,rate,len]])}return}
 const b=bufs[src];if(!b||!ac||ac.state!=='running'||off==null)return;from+=b.head;
 const zero=x-off-dev.lat-from/rate; /* 파일의 0초가 나오는 소리 장치의 때 */
 const part=len!=null,till=part?from+len:null; /* 자리가 이어져도 끝이 다르면 다음 것이다 */
 if(track0&&track0.src===src&&track0.rate===rate&&track0.till===till&&Math.abs(track0.zero-zero)<.03)return;
 const t=Math.max(ac.currentTime+.005,zero,zero+from/rate-(part?.01:0)),end=part?zero+(from+len)/rate-.015:Infinity;if(!(track0?.end<=t))drop();
 const n=ac.createBufferSource(),a=ac.createGain(),pos=(t-zero)*rate;track0={src,rate,zero,n,g:a,end,till};if(pos>=b.duration||t>=end)return;
 n.buffer=b;n.playbackRate.value=rate;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+RISE);if(part){a.gain.setValueAtTime(g,Math.max(t+RISE,end-.06));a.gain.linearRampToValueAtTime(0,end)}
 n.connect(a).connect(bus);n.start(t,pos);if(part)n.stop(end+.01)}
/* 노래가 끝나면 스르르 */
export const fade=()=>drop(.8);
/* 0에서 바로 튀지 않게 RISE 동안 올린다. 귀에는 늦지 않고 딱딱거림만 없어진다 */
const RISE=.004;
const tone=(t,type,f0,f1,dur,g,slide=.07)=>{const o=ac.createOscillator(),a=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(f1,t+slide);
 a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+RISE);a.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(a).connect(bus);o.start(t);o.stop(t+dur+.02)};
const hiss=(t,type,f,q,dur,g)=>{const n=ac.createBufferSource(),h=ac.createBiquadFilter(),b=ac.createGain();n.buffer=noise;h.type=type;h.frequency.value=f;h.Q.value=q;b.gain.setValueAtTime(0,t);b.gain.linearRampToValueAtTime(g,t+RISE);b.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(h).connect(b).connect(bus);n.start(t,0,dur+.02)};
/* 장구: 0 쿵, 1 덕. 부모가 고른 소리(kung.wav, deok.wav). 앞의 빈 소리를 잘라 두어 누르는 즉시 난다. LOUDNESS로 둘의 크기를 맞춘다.
   덩은 두 소리가 함께. 아직 못 풀었으면 코드로 만든 소리가 대신 난다 */
export const DRUMS=['kung.wav','deok.wav'];const LOUDNESS=[1.35,2.1];
const hit=(t,b,g)=>{const n=ac.createBufferSource(),a=ac.createGain();n.buffer=b;a.gain.value=g;n.connect(a).connect(bus);n.start(t)};
export const drum=(k,x,g=1)=>go(k?'덕':'쿵',x,t=>{const b=bufs[DRUMS[k]];if(b)return hit(t,b,g*LOUDNESS[k]);k?(tone(t,'triangle',430,300,.18,.42*g),tone(t,'sine',290,200,.2,.3*g)):(tone(t,'sine',150,78,.42,.95*g),tone(t,'triangle',300,156,.16,.2*g));hiss(t,'lowpass',k?1100:480,.5,.06,g*(k?.3:.35))});
/* 맞힐 때마다 가락의 그때 음이 한 옥타브 위에서 맑게, 뒤에 작은 반짝임 셋. 반짝임(high)은 1760Hz를 넘지 않는다 */
const high=m=>m+24>93?m+12:m+24;
export const shine=(m,x=null,g=1)=>go('빛',x,t=>{tone(t,'sine',hz(m+12),hz(m+12),.7,.16*g);tone(t,'triangle',hz(m),hz(m),.4,.08*g);[.07,.15,.24].forEach((d,i)=>tone(t+d,'sine',hz(high(m)),hz(high(m)),.22,(.035-.01*i)*g))});
/* 딱 맞으면 종을 덤으로. 종도 그때 가락의 음 m이라 어느 조에서도 부딪히지 않는다. 나무는 도움 소리와 헛친 소리 */
export const bell=(m,x=null)=>go('딱',x,t=>{tone(t,'sine',hz(m+12),hz(m+12),.6,.1);tone(t+.03,'sine',hz(high(m)),hz(high(m)),.7,.075)});
export const wood=(x,g=1)=>go('나무',x,t=>{tone(t,'triangle',980,900,.045,.14*g,.03);hiss(t,'bandpass',1500,2,.03,.12*g)});
export const tick=(x,first,g=1)=>go('박',x,t=>{tone(t,'triangle',first?250:205,first?190:160,.11,.3*g,.04);hiss(t,'bandpass',1100,1.2,.03,.16*g)});
export const count=(x,last)=>go('센다',x,t=>{tone(t,'triangle',last?880:660,last?880:660,.16,.3);hiss(t,'bandpass',1800,1,.03,.3)});
/* 합주 악기 셋 */
export const INST=[
 (x,g=1)=>go('북',x,t=>{tone(t,'sine',112,62,.32,.55*g);tone(t,'triangle',190,110,.12,.16*g);hiss(t,'lowpass',500,.7,.05,.3*g)}),
 (x,g=1)=>go('징',x,t=>{for(const[f,a,d]of[[196,.2,2.4],[247,.09,1.7],[392,.07,1.4],[531,.04,.9]])tone(t,'sine',f*1.015,f,d,a*g,.25)}),
 (x,g=1)=>go('꽹과리',x,t=>{for(const f of[890,1180,1730])tone(t,'triangle',f,f*.985,.15,.035*g);hiss(t,'bandpass',1800,.8,.05,.05*g)})];
const hz=m=>440*2**((m-69)/12);
/* len 울리는 초 */
export const pluck=(x,m,g=1,len=.95)=>go('가락',x,t=>{tone(t,'triangle',hz(m),hz(m),len,.3*g);tone(t,'sine',hz(m+12),hz(m+12),len*.53,.1*g)});
export const bass=(x,m,g=1,len=1.1)=>go('베이스',x,t=>{tone(t,'triangle',hz(m),hz(m),len,.36*g);tone(t,'sine',hz(m+12),hz(m+12),len*.55,.14*g)});
/* 판의 마침표: 호랑이의 덩과, 끝 화음을 len초. 첫째는 받침(tunes.js의 endOf). 없으면 노래의 도 미 솔 */
export const finale=(x,len,[low,...up]=[48,60,64,67,72])=>{drum(0,x,.85);drum(1,x,.85);bass(x,low,.8,len);for(const m of up)pluck(x,m,.55,len)};
