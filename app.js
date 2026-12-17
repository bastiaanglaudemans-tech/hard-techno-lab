// Hard Techno Lab: audio engine, UI logic, widgets
const $=id=>document.getElementById(id);
const T=['kick','clap','hat','rumble'];let pat={};T.forEach(t=>pat[t]=Array(16).fill(0));

function load(p){T.forEach(t=>{pat[t].fill(0);p[t].forEach(i=>pat[t][i]=1)});draw()}
LIB.forEach(([n,p])=>{const b=document.createElement('button');b.className='alt';b.textContent=n;b.onclick=()=>load(p);$('lib').appendChild(b)});
function draw(){const g=$('grid');g.innerHTML='';T.forEach(t=>{const l=document.createElement('div');l.textContent=t;g.appendChild(l);
pat[t].forEach((v,i)=>{const b=document.createElement('button');b.className='s'+(v?' on':'')+(i%4==0?' b':'');b.dataset.i=i;b.onclick=()=>{pat[t][i]^=1;draw()};g.appendChild(b)})})}
let ac,master,pos=0,timer,playing=false,rumbleGain,next=0;
const SL={bpm:'bv',dist:'dv',len:'lv',tune:'tv',sc:'sv'};
Object.keys(SL).forEach(k=>$(k).oninput=()=>{$(SL[k]).textContent=$(k).value;if(k=='bpm')$('cb').value=$(k).value,calc()});
function init(){if(!ac){ac=new(window.AudioContext||webkitAudioContext)();master=ac.createDynamicsCompressor();master.connect(ac.destination);rumbleGain=ac.createGain();rumbleGain.connect(master)}ac.resume()}
function curve(a){const n=2048,c=new Float32Array(n),k=a*2+1;for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=Math.tanh(k*x)}return c}
function kick(t,o2){const P=o2||{dist:+$('dist').value,len:+$('len').value,tune:+$('tune').value};const o=ac.createOscillator(),g=ac.createGain(),w=ac.createWaveShaper(),L=P.len/1000;
w.curve=curve(P.dist/10);w.oversample='4x';o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(P.tune*1.3,t+0.06);o.frequency.exponentialRampToValueAtTime(P.tune*.8,t+L);
g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+L);o.connect(w).connect(g).connect(master);o.start(t);o.stop(t+L+.05);
if(!o2){const s=$('sc').value/100;rumbleGain.gain.cancelScheduledValues(t);rumbleGain.gain.setValueAtTime(1-s,t);rumbleGain.gain.linearRampToValueAtTime(1,t+60/$('bpm').value/2)}}
function noise(t,d,f,type,v){const b=ac.createBuffer(1,ac.sampleRate*d,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
const s=ac.createBufferSource(),fl=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl).connect(g).connect(master);s.start(t)}
function rumble(t){const o=ac.createOscillator(),f=ac.createBiquadFilter(),g=ac.createGain(),d=60/$('bpm').value/2*0.9;o.type='sawtooth';o.frequency.value=+$('tune').value;f.type='lowpass';f.frequency.value=140;
g.gain.setValueAtTime(.5,t);g.gain.linearRampToValueAtTime(0,t+d);o.connect(f).connect(g).connect(rumbleGain);o.start(t);o.stop(t+d)}
function step(t,i){if(pat.kick[i])kick(t);if(pat.clap[i])noise(t,.15,1500,'bandpass',.5);if(pat.hat[i])noise(t,.06,8000,'highpass',.3);if(pat.rumble[i])rumble(t);
setTimeout(()=>{document.querySelectorAll('.s.p').forEach(e=>e.classList.remove('p'));document.querySelectorAll('.s').forEach(e=>{if(e.dataset.i==i)e.classList.add('p')})},Math.max(0,(t-ac.currentTime)*1000))}
function sched(){while(next<ac.currentTime+.15){step(next,pos);next+=60/$('bpm').value/4;pos=(pos+1)%16}}
$('play').onclick=()=>{init();if(playing){clearInterval(timer);playing=false;$('play').textContent='▶ Play';document.querySelectorAll('.s.p').forEach(e=>e.classList.remove('p'))}else{pos=0;next=ac.currentTime+.05;timer=setInterval(sched,25);playing=true;$('play').textContent='■ Stop'}};
$('clr').onclick=()=>{T.forEach(t=>pat[t].fill(0));draw()};
function calc(){const b=+$('cb').value||155,beat=60000/b;$('co').innerHTML='<table><tr><td>1 beat (kick to kick)</td><td><b>'+beat.toFixed(0)+' ms</b></td></tr><tr><td>1/16 step</td><td>'+(beat/4).toFixed(0)+' ms</td></tr><tr><td>1 bar (4 beats)</td><td>'+(beat*4/1000).toFixed(2)+' s</td></tr><tr><td>16 bars</td><td>'+(beat*64/1000).toFixed(1)+' s</td></tr><tr><td>Off-beat gap (rumble window)</td><td>'+(beat/2).toFixed(0)+' ms</td></tr><tr><td>Rule of thumb</td><td>Keep the kick tail under about '+beat.toFixed(0)+' ms so it ends before the next kick.</td></tr></table>'}
$('cb').oninput=calc;calc();
let st=JSON.parse(localStorage.getItem('htl3')||'{}');st.done=st.done||{};st.q=st.q||{};st.e=st.e||{r:0,w:0};st.d=st.d||{last:'',streak:0};
function save(){localStorage.setItem('htl3',JSON.stringify(st));prog()}
function prog(){let n=0,tot=0,q=0,qt=0;L.forEach((l,i)=>{l.steps.forEach((_,j)=>{tot++;if(st.done[i+'_'+j])n++});l.quiz.forEach((_,k)=>{qt++;if(st.q[i+'_'+k])q++})});
const p=Math.round(n/tot*100);$('prog').innerHTML='Progress: <b>'+p+'%</b> ('+n+'/'+tot+' steps) · Quiz: '+q+'/'+qt+' · Streak: '+st.d.streak+' days<div style="background:#333;height:8px;border-radius:4px;margin-top:8px"><div style="background:#ff2d55;height:8px;width:'+p+'%;border-radius:4px"></div></div>'}
L.forEach((l,i)=>{const d=document.createElement('details');d.className='card lesson';
d.innerHTML='<summary>'+l.t+'</summary><p>'+l.intro+'</p><h4>Step by step in FL Studio</h4>'+l.steps.map((x,j)=>'<label><input type="checkbox" data-k="'+i+'_'+j+'" '+(st.done[i+'_'+j]?'checked':'')+'> '+(j+1)+'. '+x+'</label>').join('')+
'<h4>Common mistakes</h4><ul>'+l.bad.map(x=>'<li>'+x+'</li>').join('')+'</ul><h4>Goal</h4><p>'+l.goal+'</p><h4>Quiz</h4>'+
l.quiz.map((q,k)=>'<div class="qb"><p><b>'+q[0]+'</b></p>'+q[1].map((o,m)=>'<button class="alt" data-i="'+i+'" data-k="'+k+'" data-m="'+m+'">'+o+'</button>').join('')+'<p id="r'+i+'_'+k+'">'+(st.q[i+'_'+k]?'<span class="ok">Correct ✓ '+q[3]+'</span>':'')+'</p></div>').join('');$('ls').appendChild(d)});
$('ls').onchange=e=>{if(e.target.dataset.k&&e.target.type=='checkbox'){st.done[e.target.dataset.k]=e.target.checked;save()}};
$('ls').onclick=e=>{const b=e.target;if(b.tagName=='BUTTON'&&b.dataset.m!==undefined){const i=+b.dataset.i,k=+b.dataset.k,q=L[i].quiz[k],ok=+b.dataset.m===q[2];if(ok)st.q[i+'_'+k]=true;$('r'+i+'_'+k).innerHTML=ok?'<span class="ok">Correct ✓ '+q[3]+'</span>':'<span class="bad">Not quite, try again.</span>';save()}};
let e1=null,e2=null,e3=null,e2b;
function es(){$('escore').textContent='Ear score: '+st.e.r+' right / '+st.e.w+' wrong';save()}
function ans(el,ok,msg){ok?st.e.r++:st.e.w++;$(el).innerHTML=(ok?'<span class="ok">Correct ✓ </span>':'<span class="bad">Wrong. </span>')+msg;es()}
$('e1p').onclick=()=>{init();if(!e1)e1=Math.random()<.5?'clean':'dist';kick(ac.currentTime+.05,{dist:e1=='dist'?80:0,len:250,tune:45})};
$('e2p').onclick=()=>{init();if(e2===null)e2=Math.floor(Math.random()*3);const bp=[[125,140],[145,165],[175,185]][e2],v=bp[0]+Math.random()*(bp[1]-bp[0]);e2b=v;for(let i=0;i<8;i++)kick(ac.currentTime+.05+i*60/v,{dist:40,len:180,tune:45})};
$('e3p').onclick=()=>{init();if(!e3)e3=Math.random()<.5?'ok':'long';const v=155,len=e3=='ok'?250:600;for(let i=0;i<6;i++)kick(ac.currentTime+.05+i*60/v,{dist:30,len:len,tune:45})};
$('earc').addEventListener('click',e=>{const b=e.target;
if(b.dataset.a&&e1){ans('e1r',b.dataset.a==e1,'It was '+(e1=='dist'?'distorted':'clean')+'.');e1=null}
if(b.dataset.b!==undefined&&e2!==null){ans('e2r',+b.dataset.b===e2,'Tempo was '+Math.round(e2b)+' BPM.');e2=null}
if(b.dataset.c&&e3){ans('e3r',b.dataset.c==e3,e3=='ok'?'The tails were short (250 ms at 155 BPM) so each kick had room.':'The tails were 600 ms but a beat is only about 387 ms at 155 BPM, so they overlapped.');e3=null}});

function dstr(o){const d=new Date(Date.now()-o*864e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function daily(){const k=dstr(0),n=Math.floor(Date.now()/864e5)%CH.length;
$('daily').innerHTML='<p>'+CH[n]+'</p><button id="dd">'+(st.d.last==k?'Done today ✓':'Mark done')+'</button>';
$('dd').onclick=()=>{if(st.d.last==k)return;st.d.streak=st.d.last==dstr(1)?st.d.streak+1:1;st.d.last=k;save();daily()}}

$('log').value=localStorage.getItem('htl_log')||'';$('log').oninput=()=>localStorage.setItem('htl_log',$('log').value);

/* ---- tabs, dashboard, tools ---- */
function showTab(t){document.querySelectorAll('main>section').forEach(e=>e.classList.toggle('on',e.id=='t-'+t));document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t==t));localStorage.setItem('htl_tab',t);window.scrollTo(0,0)}
$('tabs').onclick=e=>{if(e.target.dataset.t)showTab(e.target.dataset.t)};
document.body.addEventListener('click',e=>{if(e.target.dataset.go)showTab(e.target.dataset.go)});
function dash(){let n=0,tot=0;L.forEach((l,i)=>l.steps.forEach((_,j)=>{tot++;if(st.done[i+'_'+j])n++}));const p=n/tot,r=44,c=2*Math.PI*r;
$('ring').innerHTML='<circle cx="55" cy="55" r="'+r+'" stroke="#333" stroke-width="10" fill="none"/><circle cx="55" cy="55" r="'+r+'" stroke="#ff2d55" stroke-width="10" fill="none" stroke-dasharray="'+(c*p)+' '+c+'" transform="rotate(-90 55 55)" stroke-linecap="round"/><text x="55" y="61" text-anchor="middle" fill="#eee" font-size="20" font-weight="700">'+Math.round(p*100)+'%</text>';
let k=L.findIndex((l,i)=>l.steps.some((_,j)=>!st.done[i+'_'+j]));
$('next').innerHTML=k<0?'<b>Course complete.</b><p>Finish new tracks and use the daily challenge.</p>':'<small>Next up</small><h3 style="margin:2px 0">'+L[k].t+'</h3><p>Goal: '+L[k].goal+'</p><button data-go="learn">Open lessons</button>'}
const _prog=prog;prog=function(){_prog();dash()};
function slotsUI(){const S=JSON.parse(localStorage.getItem('htl_slots')||'{}');$('slots').innerHTML=[1,2,3].map(i=>'<div>Slot '+i+': <button data-sv="'+i+'">Save</button><button class="alt" data-ld="'+i+'"'+(S[i]?'':' disabled')+'>Load</button> <small>'+(S[i]?S[i].bpm+' BPM':'empty')+'</small></div>').join('')}
$('slots').onclick=e=>{const S=JSON.parse(localStorage.getItem('htl_slots')||'{}'),b=e.target;
if(b.dataset.sv){S[b.dataset.sv]={pat:JSON.parse(JSON.stringify(pat)),bpm:$('bpm').value,dist:$('dist').value,len:$('len').value,tune:$('tune').value,sc:$('sc').value};localStorage.setItem('htl_slots',JSON.stringify(S));slotsUI()}
if(b.dataset.ld&&S[b.dataset.ld]){const x=S[b.dataset.ld];T.forEach(t=>pat[t]=x.pat[t]);['bpm','dist','len','tune','sc'].forEach(k=>{$(k).value=x[k];$(SL[k]).textContent=x[k]});$('cb').value=x.bpm;calc();draw()}};
let taps=[];$('tap').onclick=()=>{const n=Date.now();taps=taps.filter(x=>n-x<2500);taps.push(n);if(taps.length>1){const d=(taps[taps.length-1]-taps[0])/(taps.length-1);const v=Math.round(60000/d);$('tapv').textContent=v+' BPM'}};
function rq(){const i=Math.floor(Math.random()*L.length),k=Math.floor(Math.random()*L[i].quiz.length),q=L[i].quiz[k];
$('rq').innerHTML='<p><small>'+L[i].t+'</small></p><p><b>'+q[0]+'</b></p>'+q[1].map((o,m)=>'<button class="alt" data-m="'+m+'">'+o+'</button>').join('')+'<p id="rqr"></p><button id="rqn">Next question</button>';
$('rq').onclick=e=>{const b=e.target;if(b.id=='rqn')return rq();if(b.dataset.m!==undefined)$('rqr').innerHTML=+b.dataset.m===q[2]?'<span class="ok">Correct ✓ '+q[3]+'</span>':'<span class="bad">Not quite, try again.</span>'}}
function gl(f){f=(f||'').toLowerCase();$('gl').innerHTML=G.filter(g=>(g[0]+g[1]).toLowerCase().includes(f)).map(g=>'<p><b>'+g[0]+':</b> '+g[1]+'</p>').join('')||'<p>No match.</p>'}
$('gs').oninput=()=>gl($('gs').value);
$('stamp').onclick=()=>{$('log').value=new Date().toLocaleDateString('en-GB')+' - \n'+$('log').value;localStorage.setItem('htl_log',$('log').value);$('log').focus()};
$('exp').onclick=()=>{$('bk').value=JSON.stringify({st:st,log:localStorage.getItem('htl_log')||'',slots:localStorage.getItem('htl_slots')||'{}'});$('bkm').textContent='Copy this text and paste it on your other device.'};
$('imp').onclick=()=>{try{const o=JSON.parse($('bk').value);localStorage.setItem('htl3',JSON.stringify(o.st));localStorage.setItem('htl_log',o.log||'');localStorage.setItem('htl_slots',o.slots||'{}');$('bkm').textContent='Imported. Reloading...';setTimeout(()=>location.reload(),600)}catch(x){$('bkm').textContent='That text is not valid backup data.'}};
slotsUI();rq();gl();showTab(localStorage.getItem('htl_tab')||'home');
load(LIB[0][1]);prog();daily();es();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
