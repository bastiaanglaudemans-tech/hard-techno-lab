// Hard Techno Lab: Studio tab (kick designer, rumble loop, scale and stab helper, arrangement planner, frequency map)
/*DSP*/
const SR=44100;
const NOTES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
function noteInfo(f){const n=12*Math.log2(f/440)+69,r=Math.round(n),c=Math.round((n-r)*100);return NOTES[((r%12)+12)%12]+(Math.floor(r/12)-1)+' ('+(c>=0?'+':'')+c+' cents)'}
function mf(m){return 440*Math.pow(2,(m-69)/12)}
function kickDSP(p){const n=Math.floor(SR*p.len/1000),o=new Float32Array(n);let ph=0,sd=1,pn=0;
for(let i=0;i<n;i++){const t=i/SR,f=p.end+(p.start-p.end)*Math.exp(-t/(p.pdec/1000));ph+=2*Math.PI*f/SR;
const env=Math.exp(-4.6*i/n)*Math.min(1,t/0.001);let x=Math.sin(ph)*env;
sd=(sd*16807)%2147483647;const nz=sd/1073741823.5-1;x+=(nz-pn)*Math.exp(-t/0.002)*(p.click/100)*0.8;pn=nz;
const k=1+p.drive/100*12;x=Math.tanh(k*x)/Math.tanh(k);
const th=1-p.clip/100*0.85;x=Math.max(-th,Math.min(th,x))/th;o[i]=x}
const fl=Math.min(64,n);for(let i=0;i<fl;i++)o[n-1-i]*=i/fl;
let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(o[i]));if(pk>0)for(let i=0;i<n;i++)o[i]*=0.89/pk;return o}
function rumbleLoop(k,P){const D=4,sr2=SR/D,beat=Math.floor(SR*60/P.bpm),m=Math.floor(k.length/D),kd=new Float32Array(m);
for(let i=0;i<m;i++){let s=0;for(let j=0;j<D;j++)s+=k[i*D+j];kd[i]=s/D}
const irN=Math.max(8,Math.floor(sr2*P.decay/1000)),ir=new Float32Array(irN);let sd=7;
for(let i=0;i<irN;i++){sd=(sd*16807)%2147483647;ir[i]=(sd/1073741823.5-1)*Math.exp(-5*i/irN)}
const rn=Math.floor(beat/D),r=new Float32Array(rn);
for(let i=0;i<m&&i<rn;i++){const a=kd[i];if(a===0)continue;const lim=Math.min(irN,rn-i);for(let j=0;j<lim;j++)r[i+j]+=a*ir[j]}
const al=1-Math.exp(-2*Math.PI*P.lp/sr2);for(let pass=0;pass<2;pass++){let y=0;for(let i=0;i<rn;i++){y+=al*(r[i]-y);r[i]=y}}
let pk=0;for(let i=0;i<rn;i++)pk=Math.max(pk,Math.abs(r[i]));if(pk>0)for(let i=0;i<rn;i++)r[i]/=pk;
const kd2=1+P.drive/100*10;for(let i=0;i<rn;i++)r[i]=Math.tanh(kd2*r[i])/Math.tanh(kd2);
const rec=Math.max(1,sr2*P.rec/1000);for(let i=0;i<rn;i++){const g=Math.min(1,i/rec);r[i]*=g*g}
const up=new Float32Array(beat);for(let i=0;i<beat;i++){const x=i/D,a=Math.floor(x),f=x-a;up[i]=(r[a]||0)*(1-f)+(r[a+1]||0)*f}
const total=beat*4*P.bars,out=new Float32Array(total),lv=P.level/100*0.8;
for(let b=0;b<4*P.bars;b++){const s=b*beat;for(let i=0;i<k.length&&s+i<total;i++)out[s+i]+=k[i];for(let i=0;i<beat&&s+i<total;i++)out[s+i]+=up[i]*lv}
let q=0;for(let i=0;i<total;i++)q=Math.max(q,Math.abs(out[i]));if(q>0)for(let i=0;i<total;i++)out[i]*=0.89/q;return out}
function wavBlob(s){const b=new ArrayBuffer(44+s.length*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
w(0,'RIFF');v.setUint32(4,36+s.length*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,SR,true);v.setUint32(28,SR*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,s.length*2,true);
for(let i=0;i<s.length;i++)v.setInt16(44+i*2,Math.max(-1,Math.min(1,s[i]))*32767,true);return new Blob([b],{type:'audio/wav'})}
const SCALES={'Natural minor':[0,2,3,5,7,8,10],'Phrygian (dark)':[0,1,3,5,7,8,10],'Harmonic minor':[0,2,3,5,7,8,11]};
function scaleNotes(root,sc,oct){return SCALES[sc].map(d=>{const m=12*(oct+1)+root+d;return{name:NOTES[m%12]+(Math.floor(m/12)-1),midi:m}})}
/*END DSP*/
(function(){
const $=id=>document.getElementById(id);
const nb=document.createElement('button');nb.dataset.t='studio';nb.textContent='Studio';$('tabs').insertBefore(nb,$('tabs').children[2]);
const sec=document.createElement('section');sec.id='t-studio';
sec.innerHTML='<h2>Kick designer</h2><div class="card"><p><small>Design your own hard techno kick, hear it, and download it as a WAV to drag into FL Studio (Channel Rack or Browser).</small></p><div id="kp"></div>'+
'<canvas id="kw" width="600" height="120" style="width:100%;background:#0f0f0f;border-radius:8px"></canvas><p id="ki"></p>'+
'<button id="kplay">▶ Play kick</button><button class="alt" id="kdl">Download kick WAV</button><div id="kpre"></div></div>'+
'<h2>Rumble loop builder</h2><div class="card"><p><small>Builds the classic chain from your kick: reverb tail, low-pass, distortion, then ducking so the rumble swells back between kicks. Renders 2 bars so you can hear and download the loop.</small></p><div id="rp"></div>'+
'<button id="rplay">▶ Play loop</button><button class="alt" id="rdl">Download loop WAV</button><p id="rinfo"></p></div>'+
'<h2>Scale and stab helper</h2><div class="card"><p><small>Pick a key (it starts on the note closest to your kick tune) and get the notes to enter in the FL Studio Piano Roll, plus a random stab rhythm to try.</small></p>'+
'<label>Root <select id="sr"></select> Scale <select id="ss"></select></label><div id="sn"></div><button id="sgen">Generate stab pattern</button><button class="alt" id="splay">▶ Play stab</button><div id="sout"></div></div>'+
'<h2>Arrangement planner</h2><div class="card"><div id="ap"></div><div id="ab" style="display:flex;height:34px;border-radius:8px;overflow:hidden;margin:10px 0"></div><p id="at"></p><button class="alt" id="apre1">DJ-friendly (long)</button><button class="alt" id="apre2">Short (about 4 min)</button></div>'+
'<h2>Frequency map</h2><div class="card"><p><small>Roughly where each element lives. Overlaps are where you need EQ cuts.</small></p><canvas id="fm" width="640" height="300" style="width:100%;background:#0f0f0f;border-radius:8px"></canvas></div>';
document.querySelector('main').appendChild(sec);
let ctx;const AC=()=>{if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();ctx.resume();return ctx};
let src=null;function playArr(a,loop){const c=AC();if(src){try{src.stop()}catch(e){}src=null}const b=c.createBuffer(1,a.length,SR);b.copyToChannel(a,0);const s=c.createBufferSource();s.buffer=b;s.loop=!!loop;s.connect(c.destination);s.start();src=s;return s}
function dl(a,name){const u=URL.createObjectURL(wavBlob(a)),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();setTimeout(()=>{URL.revokeObjectURL(u);l.remove()},1500)}
function sliders(host,defs,vals,cb){host.innerHTML=defs.map(d=>'<label>'+d[1]+': <b id="v_'+host.id+d[0]+'">'+vals[d[0]]+'</b> '+d[5]+'<input type="range" data-k="'+d[0]+'" min="'+d[2]+'" max="'+d[3]+'" value="'+vals[d[0]]+'"></label>').join('');
host.oninput=e=>{const k=e.target.dataset.k;if(!k)return;vals[k]=+e.target.value;$('v_'+host.id+k).textContent=vals[k];cb()}}
function setVals(host,defs,vals,nv){Object.assign(vals,nv);defs.forEach(d=>{const el=host.querySelector('[data-k="'+d[0]+'"]');el.value=vals[d[0]];$('v_'+host.id+d[0]).textContent=vals[d[0]]})}
// kick designer
const KD=[['start','Pitch start',120,400,230,'Hz'],['end','Sub tune',32,70,44,'Hz'],['pdec','Pitch drop time',10,120,45,'ms'],['len','Body length',100,500,300,'ms'],['click','Click',0,100,35,'%'],['drive','Drive',0,100,55,'%'],['clip','Hard clip',0,100,30,'%']];
const kv={};KD.forEach(d=>kv[d[0]]=d[4]);let kd=null;
const KPRE={'Classic hard':{start:230,end:44,pdec:45,len:300,click:35,drive:55,clip:30},'Rawstyle bark':{start:300,end:44,pdec:30,len:260,click:50,drive:85,clip:70},'Clean sub':{start:160,end:44,pdec:60,len:380,click:10,drive:10,clip:0},'Short punch':{start:260,end:44,pdec:25,len:170,click:60,drive:50,clip:40}};
function kUpdate(){kd=kickDSP(kv);const c=$('kw'),g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.strokeStyle='#ff2d55';g.beginPath();
const step=Math.max(1,Math.floor(kd.length/c.width));for(let x=0;x<c.width;x++){const v=kd[Math.min(kd.length-1,x*step)]||0;const y=60-v*56;x?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();
const beat=60000/(+$('bpm').value||155);$('ki').innerHTML='Sub tune '+kv.end+' Hz is about '+noteInfo(kv.end)+'. Body '+kv.len+' ms vs one beat of '+beat.toFixed(0)+' ms at '+$('bpm').value+' BPM: '+(kv.len<=beat?'<span class="ok">fits before the next kick.</span>':'<span class="bad">longer than a beat, tails will overlap.</span>');rUpdate()}
sliders($('kp'),KD,kv,kUpdate);
$('kpre').innerHTML=Object.keys(KPRE).map(n=>'<button class="alt" data-p="'+n+'">'+n+'</button>').join('');
$('kpre').onclick=e=>{const n=e.target.dataset.p;if(n){setVals($('kp'),KD,kv,KPRE[n]);kUpdate()}};
$('kplay').onclick=()=>playArr(kd,false);$('kdl').onclick=()=>dl(kd,'hard-techno-kick.wav');
// rumble
const RD=[['decay','Reverb tail',150,900,500,'ms'],['lp','Low-pass',60,400,150,'Hz'],['drive','Rumble drive',0,100,50,'%'],['rec','Duck recovery',20,300,120,'ms'],['level','Rumble level',0,100,70,'%']];
const rv={};RD.forEach(d=>rv[d[0]]=d[4]);let rl=null,rt=null;
function rUpdate(){clearTimeout(rt);$('rinfo').textContent='Rendering...';rt=setTimeout(()=>{rl=rumbleLoop(kd,Object.assign({bpm:+$('bpm').value||155,bars:2},rv));$('rinfo').textContent='Loop ready: 2 bars at '+($('bpm').value||155)+' BPM (tempo follows the Lab slider).'},120)}
sliders($('rp'),RD,rv,rUpdate);
let rplaying=false;$('rplay').onclick=()=>{if(rplaying){if(src)try{src.stop()}catch(e){}rplaying=false;$('rplay').textContent='▶ Play loop';return}if(!rl)return;playArr(rl,true);rplaying=true;$('rplay').textContent='■ Stop'};
$('rdl').onclick=()=>{if(rl)dl(rl,'rumble-loop.wav')};
// scales
$('sr').innerHTML=NOTES.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('');$('ss').innerHTML=Object.keys(SCALES).map(n=>'<option>'+n+'</option>').join('');
function sUpdate(){const r=+$('sr').value,s=$('ss').value;$('sn').innerHTML='<p>Notes: '+scaleNotes(r,s,2).map(n=>'<b>'+n.name+'</b>').join(' · ')+'</p><p><small>Tip: the root note should match your kick tune. Phrygian has a flat second, which gives the typical dark tension.</small></p>'}
$('sr').onchange=$('ss').onchange=sUpdate;
const mm=Math.round(12*Math.log2(44/440)+69);$('sr').value=((mm%12)+12)%12;sUpdate();
let stab=[];$('sgen').onclick=()=>{const sc=scaleNotes(+$('sr').value,$('ss').value,2),pool=[0,0,0,1,2,4,5,7];stab=[];
const cand=[0,3,6,8,10,12,14];for(let i=0;i<16;i++){const on=i==0||(cand.includes(i)&&Math.random()<0.55);if(on){const d=pool[Math.floor(Math.random()*pool.length)];stab.push({i:i,n:sc[d%sc.length],o:d>=7?12:0})}}
$('sout').innerHTML='<p>Enter these in the Piano Roll (1 bar = 16 steps):</p><p>'+stab.map(s=>'Step '+(s.i+1)+': <b>'+s.n.name+'</b>').join(' | ')+'</p>'};
$('splay').onclick=()=>{if(!stab.length)$('sgen').onclick();const c=AC(),bpm=+$('bpm').value||155,sl=60/bpm/4,t0=c.currentTime+.05;
stab.forEach(s=>{const o=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain(),w=c.createWaveShaper(),cu=new Float32Array(1024);for(let i=0;i<1024;i++)cu[i]=Math.tanh(6*(i/512-1));w.curve=cu;
o.type='sawtooth';o.frequency.value=mf(s.n.midi+s.o);f.type='lowpass';f.frequency.setValueAtTime(2500,t0+s.i*sl);f.frequency.exponentialRampToValueAtTime(300,t0+s.i*sl+0.18);
g.gain.setValueAtTime(.12,t0+s.i*sl);g.gain.exponentialRampToValueAtTime(.001,t0+s.i*sl+0.2);o.connect(f).connect(w).connect(g).connect(c.destination);o.start(t0+s.i*sl);o.stop(t0+s.i*sl+0.25)})};
// arrangement
const AD=[['Intro',32,'#4a6fa5'],['Build',16,'#c9a227'],['Drop',48,'#ff2d55'],['Breakdown',24,'#7a4fa5'],['Second drop',48,'#d11a40'],['Outro',32,'#3d8f6a']];
const ab=AD.map(d=>d[1]);
function aUpdate(){const bpm=+$('bpm').value||155,tot=ab.reduce((a,b)=>a+b,0),sec=tot*4*60/bpm;
$('ab').innerHTML=AD.map((d,i)=>'<div style="flex:'+ab[i]+';background:'+d[2]+';font-size:11px;display:flex;align-items:center;justify-content:center;overflow:hidden">'+d[0]+'</div>').join('');
$('at').innerHTML='Total <b>'+tot+' bars</b> = <b>'+Math.floor(sec/60)+':'+String(Math.round(sec%60)).padStart(2,'0')+'</b> at '+bpm+' BPM. '+(sec<240?'Short for a DJ tool. Most club tracks run longer.':sec>480?'Long. Check if every section earns its length.':'Good length for a club track.')}
$('ap').innerHTML=AD.map((d,i)=>'<label>'+d[0]+' bars <input type="number" data-i="'+i+'" min="0" max="128" step="4" value="'+d[1]+'"></label>').join('');
$('ap').oninput=e=>{const i=e.target.dataset.i;if(i!==undefined){ab[i]=Math.max(0,+e.target.value||0);aUpdate()}};
function aSet(a){a.forEach((v,i)=>{ab[i]=v;$('ap').querySelector('[data-i="'+i+'"]').value=v});aUpdate()}
$('apre1').onclick=()=>aSet([32,16,64,32,64,32]);$('apre2').onclick=()=>aSet([16,8,32,16,32,16]);
$('bpm').addEventListener('input',()=>{aUpdate();if(kd)kUpdate()});
// frequency map
function fmap(){const c=$('fm'),g=c.getContext('2d'),W=c.width,H=c.height,lo=Math.log10(20),hi=Math.log10(20000),X=f=>(Math.log10(f)-lo)/(hi-lo)*W;
const R=[['Kick sub',35,100,'#ff2d55'],['Rumble',30,200,'#d11a40'],['Kick punch',100,500,'#ff7a00'],['Stabs',200,4000,'#7a4fa5'],['Clap',800,6000,'#c9a227'],['Kick click',2000,8000,'#e8d44d'],['Rides',3000,12000,'#4a6fa5'],['Hats',6000,16000,'#3d8f6a'],['Atmosphere',500,12000,'#2f6f8f']];
g.clearRect(0,0,W,H);g.font='12px sans-serif';[20,50,100,200,500,1000,2000,5000,10000,20000].forEach(f=>{const x=X(f);g.strokeStyle='#222';g.beginPath();g.moveTo(x,0);g.lineTo(x,H-18);g.stroke();g.fillStyle='#888';g.fillText(f>=1000?(f/1000)+'k':f,Math.min(x+2,W-28),H-4)});
const rh=(H-24)/R.length;R.forEach((r,i)=>{g.fillStyle=r[3];g.fillRect(X(r[1]),i*rh+2,X(r[2])-X(r[1]),rh-4);g.fillStyle='#fff';g.fillText(r[0],X(r[1])+4,i*rh+rh/2+4)})}
fmap();aUpdate();kUpdate();
showTab(localStorage.getItem('htl_tab')||'home');
})();
