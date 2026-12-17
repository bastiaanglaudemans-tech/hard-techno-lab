// Hard Techno Lab: Duolingo-style path + mini FL Studio simulator
(function(){
const $=id=>document.getElementById(id);
const EQ='Fruity Parametric EQ 2',WS='Fruity Waveshaper',SCL='Fruity Soft Clipper',LIM='Fruity Limiter',REV='Fruity Reeverb 2';
const PLUG=[EQ,WS,SCL,LIM,REV],SHORT={};SHORT[EQ]='EQ';SHORT[WS]='Waveshaper';SHORT[SCL]='Soft Clipper';SHORT[LIM]='Limiter';SHORT[REV]='Reeverb';
const CHN=['Kick','Clap','Hat','Rumble'],PH=[0,1,3,5,7,8,10],NN=['F','F#','G','G#','A','A#','B','C','C#','D','D#','E'];
const stl=document.createElement('style');stl.textContent='.pn2{display:flex;align-items:center;gap:4px;margin:2px 0}.st.key{background:#3d5059}.cn.ink{color:#ff8fa3;font-weight:700}';document.head.appendChild(stl);
let S,SB=null,ctx,G=null,irBuf=null,tm=null,nx=0,pos=0;
function blank(){const e=()=>[0,1,2,3].map(()=>Array(16).fill(0));return{bpm:130,mode:'pattern',playing:false,cp:0,ch:CHN.map(n=>({n:n,mix:0})),pat:[e(),e(),e(),e()],mx:Array.from({length:6},()=>({fx:[null,null,null,null],vol:80})),sends:[],sc:{},sel:1,pl:[],win:{rack:true,playlist:false,mixer:false,piano:false},seen:{rack:true},saved:false,played:false,roll:[],stabMix:0,scaleOn:false}}
function setS(s,p,c,l){s.pat[p][c].fill(0);l.forEach(i=>s.pat[p][c][i]=1)}
const INIT={blank:s=>{},start:s=>{s.bpm=155},
beat:s=>{s.bpm=155;setS(s,0,0,[0,4,8,12]);setS(s,0,1,[4,12]);setS(s,0,2,[2,6,10,14])},
kickfx:s=>{INIT.beat(s);s.ch[0].mix=1;s.mx[1].fx=[EQ,WS,null,null]},
rumble:s=>{INIT.kickfx(s);s.sends.push([1,2]);s.mx[2].fx=[REV,WS,null,null];s.sc[2]=1;s.mx[0].fx[0]=LIM}};
const eq=(a,b)=>a.length==b.length&&a.every((v,i)=>v==b[i]);
const on=(s,p,c)=>s.pat[p][c].map((v,i)=>v?i:-1).filter(i=>i>=0);
const fxl=(s,i)=>s.mx[i].fx.filter(x=>x);
const plc=(s,n)=>{for(let b=0;b<n;b++)if(!s.pl.some(c=>c.t==0&&c.b==b&&c.p==0))return false;return true};
const CK={seenPM:s=>!!(s.seen.playlist&&s.seen.mixer),tempo155:s=>s.bpm==155,saved:s=>s.saved,
kick4:s=>eq(on(s,0,0),[0,4,8,12]),clap:s=>eq(on(s,0,1),[4,12]),hat:s=>eq(on(s,0,2),[2,6,10,14]),played:s=>s.played,song:s=>s.mode=='song',
pl4:s=>plc(s,4),pl8:s=>plc(s,8),pl16:s=>s.mode=='song'&&plc(s,16),route1:s=>s.ch[0].mix==1,ws1:s=>s.mx[1].fx[0]==WS||s.mx[1].fx.includes(WS),
lim_after:s=>{const f=fxl(s,1),w=f.indexOf(WS),l=f.indexOf(LIM);return w>=0&&l>w},
chain4:s=>{const f=s.mx[1].fx;return f[0]==EQ&&f[1]==WS&&f[2]==EQ&&f[3]==SCL},
master_lim:s=>s.mx[0].fx.includes(LIM),send12:s=>s.sends.some(x=>x[0]==1&&x[1]==2),rev2:s=>s.mx[2].fx.includes(REV),
ws_after_rev2:s=>{const f=fxl(s,2),r=f.indexOf(REV),w=f.indexOf(WS);return r>=0&&w>r},sc12:s=>s.sc[2]==1,
seenPiano:s=>!!s.seen.piano,note1:s=>s.roll.some(x=>x.s==0&&x.n==0),rhythm4:s=>eq([...new Set(s.roll.map(x=>x.s))].sort((a,b)=>a-b),[0,3,6,10]),
scaleOn:s=>s.scaleOn,inkey:s=>s.roll.length>=4&&s.roll.every(x=>PH.includes(x.n)),stabrev:s=>s.stabMix>0&&s.mx[s.stabMix].fx.includes(REV)};
// ---------- audio ----------
function init(){if(!ctx)ctx=new(window.AudioContext||window.webkitAudioContext)();ctx.resume()}
function cv(k){const n=2048,c=new Float32Array(n);for(let i=0;i<n;i++)c[i]=Math.tanh(k*(i*2/n-1));return c}
function ir(){if(irBuf)return irBuf;const n=Math.floor(ctx.sampleRate*1.2);irBuf=ctx.createBuffer(2,n,ctx.sampleRate);for(let ch=0;ch<2;ch++){const d=irBuf.getChannelData(ch);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.exp(-5*i/n)}return irBuf}
function fx(n){const c=ctx;
if(n==WS||n==SCL){const w=c.createWaveShaper();w.curve=cv(n==WS?12:3);w.oversample='4x';const g=c.createGain();g.gain.value=n==WS?.5:.7;w.connect(g);return{i:w,o:g}}
if(n==LIM){const d=c.createDynamicsCompressor();d.threshold.value=-8;d.knee.value=0;d.ratio.value=20;d.attack.value=.003;d.release.value=.1;return{i:d,o:d}}
if(n==REV){const i=c.createGain(),o=c.createGain(),dr=c.createGain(),cn=c.createConvolver(),wt=c.createGain();cn.buffer=ir();dr.gain.value=.4;wt.gain.value=.9;i.connect(dr);dr.connect(o);i.connect(cn);cn.connect(wt);wt.connect(o);return{i:i,o:o}}
const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=30;return{i:f,o:f}}
function build(){const c=ctx,I=[],O=[];S.mx.forEach((m,i)=>{const inn=c.createGain();let prev=inn;m.fx.forEach(f=>{if(!f)return;const n=fx(f);prev.connect(n.i);prev=n.o});const o=c.createGain();o.gain.value=(i==0?.8:1)*m.vol/100;prev.connect(o);I.push(inn);O.push(o)});
for(let i=1;i<6;i++)O[i].connect(I[0]);O[0].connect(c.destination);S.sends.forEach(p=>O[p[0]].connect(I[p[1]]));G={I:I,O:O}}
function noise(t,d,f,type,v,dest){const b=ctx.createBuffer(1,Math.floor(ctx.sampleRate*d),ctx.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
const s=ctx.createBufferSource(),fl=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=b;fl.type=type;fl.frequency.value=f;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);s.connect(fl);fl.connect(g);g.connect(dest);s.start(t)}
function kickTo(t,dest){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(48,t+.06);o.frequency.exponentialRampToValueAtTime(38,t+.3);g.gain.setValueAtTime(.9,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g);g.connect(dest);o.start(t);o.stop(t+.32)}
function trig(ci,t){const ch=S.ch[ci],dest=G.I[ch.mix];
if(ch.n=='Kick'){kickTo(t,dest);for(const tg in S.sc){if(S.sc[tg]==ch.mix&&ch.mix>0){const gp=G.I[tg].gain;gp.cancelScheduledValues(t);gp.setValueAtTime(.12,t);gp.linearRampToValueAtTime(1,t+.2)}}}
else if(ch.n=='Clap')noise(t,.15,1500,'bandpass',.5,dest);
else if(ch.n=='Hat')noise(t,.06,8000,'highpass',.3,dest);
else{const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=46;f.type='lowpass';f.frequency.value=140;g.gain.setValueAtTime(.5,t);g.gain.linearRampToValueAtTime(0,t+.18);o.connect(f);f.connect(g);g.connect(dest);o.start(t);o.stop(t+.2)}}
function stab(n,t){const o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=174.61*Math.pow(2,n/12);f.type='lowpass';f.frequency.setValueAtTime(2500,t);f.frequency.exponentialRampToValueAtTime(300,t+.18);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(f);f.connect(g);g.connect(G.I[S.stabMix]);o.start(t);o.stop(t+.22)}
function stepAt(t,n){const i=n%16;let ps;if(S.mode=='song'){const b=Math.floor(n/16)%16;ps=[...new Set(S.pl.filter(x=>x.b==b).map(x=>x.p))]}else ps=[S.cp];
ps.forEach(p=>S.ch.forEach((c,ci)=>{if(S.pat[p][ci][i])trig(ci,t)}));S.roll.forEach(x=>{if(x.s==i)stab(x.n,t)});
setTimeout(()=>{document.querySelectorAll('#sim .st.p').forEach(e=>e.classList.remove('p'));document.querySelectorAll('#sim .st[data-i="'+i+'"]').forEach(e=>e.classList.add('p'))},Math.max(0,(t-ctx.currentTime)*1000))}
function sch(){while(nx<ctx.currentTime+.15){stepAt(nx,pos);nx+=60/S.bpm/4;pos++}}
function play(){init();build();pos=0;nx=ctx.currentTime+.05;tm=setInterval(sch,25);S.playing=true;S.played=true;R()}
function stop(){clearInterval(tm);tm=null;if(S)S.playing=false;document.querySelectorAll('#sim .st.p').forEach(e=>e.classList.remove('p'))}
function demo(dist){init();const g=ctx.createGain();g.gain.value=.7;const w=ctx.createWaveShaper();w.curve=cv(14);w.oversample='4x';const o=ctx.createGain();o.gain.value=.5;
if(dist){g.connect(w);w.connect(o)}else g.connect(o);o.connect(ctx.destination);for(let i=0;i<3;i++)kickTo(ctx.currentTime+.05+i*.45,g)}
// ---------- simulator UI ----------
const sim=document.createElement('div');sim.id='sim';
function R(){if(!S)return;const w=S.win,h=['<div class="mn"><span>FILE</span><span>EDIT</span><span>ADD</span><span>PATTERNS</span><span>VIEW</span><span>OPTIONS</span><span>TOOLS</span><span>HELP</span></div>'];
h.push('<div class="tb"><button class="fb" data-a="play">'+(S.playing?'■':'▶')+'</button><button class="fb" data-a="mode">'+(S.mode=='song'?'SONG':'PAT')+'</button><span class="tm"><button class="fb" data-a="bpm-">−</button><input type="number" id="bpmi" value="'+S.bpm+'" min="60" max="220"><button class="fb" data-a="bpm+">+</button> BPM</span>'+
'<select data-a="pat">'+[0,1,2,3].map(i=>'<option value="'+i+'"'+(S.cp==i?' selected':'')+'>Pattern '+(i+1)+'</option>').join('')+'</select><button class="fb" data-a="save">'+(S.saved?'Saved ✓':'Save')+'</button></div>');
h.push('<div class="wb">'+[['playlist','F5 Playlist'],['rack','F6 Rack'],['piano','F7 Piano'],['mixer','F9 Mixer']].map(x=>'<button class="fb'+(w[x[0]]?' on':'')+'" data-a="win" data-w="'+x[0]+'">'+x[1]+'</button>').join('')+'</div>');
if(w.rack)h.push('<div class="win"><div class="wt">Channel Rack · Pattern '+(S.cp+1)+'</div>'+S.ch.map((c,ci)=>'<div class="cr"><button class="tbx" data-a="tr" data-c="'+ci+'">T'+(c.mix||'–')+'</button><span class="cn">'+c.n+'</span><i class="kn p2"></i><i class="kn"></i><div class="steps">'+S.pat[S.cp][ci].map((v,i)=>'<button class="st'+(v?' on':'')+(i%4==0?' b':'')+'" data-a="step" data-c="'+ci+'" data-i="'+i+'"></button>').join('')+'</div></div>').join('')+'</div>');
if(w.playlist){let g='';for(let t=0;t<3;t++){g+='<div class="pr"><span class="cn">Track '+(t+1)+'</span>';for(let b=0;b<16;b++){const c=S.pl.find(x=>x.t==t&&x.b==b);g+='<button class="pc'+(c?' on':'')+'" data-a="plc" data-t="'+t+'" data-b="'+b+'">'+(c?c.p+1:'')+'</button>'}g+='</div>'}
h.push('<div class="win"><div class="wt">Playlist · tap a cell to place Pattern '+(S.cp+1)+'</div><div class="pn"><span class="cn"></span>'+Array.from({length:16},(_,b)=>'<span class="pb">'+(b+1)+'</span>').join('')+'</div>'+g+'</div>')}
if(w.piano){let g='';for(let r=11;r>=0;r--){const k=PH.includes(r)&&S.scaleOn;g+='<div class="pn2'+(NN[r].includes('#')?' bk':'')+'"><span class="cn pk '+(NN[r].includes('#')?'blk':'wht')+(k?' ink':'')+'">'+NN[r]+'</span><div class="steps">'+Array.from({length:16},(_,i)=>'<button class="st'+(S.roll.some(x=>x.s==i&&x.n==r)?' on':'')+(i%4==0?' b':'')+(k?' key':'')+'" data-a="pn" data-n="'+r+'" data-i="'+i+'"></button>').join('')+'</div></div>'}
h.push('<div class="win"><div class="wt">Piano Roll · Stab <button class="tbx" data-a="trs">T'+(S.stabMix||'–')+'</button> <button class="fb'+(S.scaleOn?' on':'')+'" data-a="scl">Scale: F Phrygian</button></div>'+g+'</div>')}
if(w.mixer)h.push('<div class="win"><div class="wt">Mixer</div><div class="mxr">'+S.mx.map((m,i)=>'<div class="mt'+(S.sel==i?' sel':'')+'"><button class="mh" data-a="sel" data-i="'+i+'">'+(i==0?'Master':'Insert '+i)+'</button>'+
[0,1,2,3].map(s=>'<select data-a="fx" data-i="'+i+'" data-s="'+s+'"><option value="">—</option>'+PLUG.map(p=>'<option value="'+p+'"'+(m.fx[s]==p?' selected':'')+'>'+SHORT[p]+'</option>').join('')+'</select>').join('')+
(i>0?'<div class="rb"><button class="fb'+(S.sends.some(x=>x[1]==i)?' on':'')+'" data-a="send" data-i="'+i+'">Send</button><button class="fb'+(S.sc[i]?' on':'')+'" data-a="sc" data-i="'+i+'">SC</button></div>':'')+
'<div class="fd"><div class="mtr"><i style="height:'+m.vol+'%"></i></div><input type="range" min="0" max="100" value="'+m.vol+'" data-a="vol" data-i="'+i+'"></div></div>').join('')+'</div></div>')
sim.innerHTML=h.join('');if(S&&S===SB)chk()}
function upd(){R();if(S.playing&&ctx)build()}
sim.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.tagName=='SELECT'||b.tagName=='INPUT')return;const a=b.dataset.a,d=b.dataset;
if(a=='play'){S.playing?(stop(),R()):play();return}
if(a=='mode')S.mode=S.mode=='song'?'pattern':'song';
else if(a=='bpm-')S.bpm=Math.max(60,S.bpm-1);else if(a=='bpm+')S.bpm=Math.min(220,S.bpm+1);
else if(a=='save')S.saved=true;
else if(a=='win'){S.win[d.w]=!S.win[d.w];if(S.win[d.w])S.seen[d.w]=true}
else if(a=='tr')S.ch[+d.c].mix=(S.ch[+d.c].mix+1)%6;
else if(a=='step')S.pat[S.cp][+d.c][+d.i]^=1;
else if(a=='plc'){const t=+d.t,bb=+d.b,k=S.pl.findIndex(x=>x.t==t&&x.b==bb);if(k>=0&&S.pl[k].p==S.cp)S.pl.splice(k,1);else{if(k>=0)S.pl.splice(k,1);S.pl.push({t:t,b:bb,p:S.cp})}}
else if(a=='pn'){const n=+d.n,i=+d.i,k=S.roll.findIndex(x=>x.s==i&&x.n==n);k>=0?S.roll.splice(k,1):S.roll.push({s:i,n:n})}
else if(a=='trs')S.stabMix=(S.stabMix+1)%6;else if(a=='scl')S.scaleOn=!S.scaleOn;
else if(a=='sel')S.sel=+d.i;
else if(a=='send'){const t=+d.i,f=S.sel;if(f<t&&f>0){const k=S.sends.findIndex(x=>x[0]==f&&x[1]==t);k>=0?S.sends.splice(k,1):S.sends.push([f,t])}}
else if(a=='sc'){const t=+d.i;if(S.sel<t&&S.sel>0)S.sc[t]=S.sc[t]==S.sel?0:S.sel}
upd()});
sim.addEventListener('change',e=>{const t=e.target,a=t.dataset.a;if(!a&&t.id!='bpmi')return;
if(a=='pat')S.cp=+t.value;else if(t.id=='bpmi')S.bpm=Math.max(60,Math.min(220,+t.value||S.bpm));
else if(a=='fx')S.mx[+t.dataset.i].fx[+t.dataset.s]=t.value||null;else if(a=='vol')S.mx[+t.dataset.i].vol=+t.value;upd()});
document.addEventListener('keydown',e=>{if(!sim.offsetParent||!S)return;const tg=(e.target.tagName||'');if(tg=='INPUT'&&e.target.type=='number')return;
const k=e.key,m={F5:'playlist',F6:'rack',F7:'piano',F9:'mixer'};
if(m[k]){e.preventDefault();S.win[m[k]]=!S.win[m[k]];if(S.win[m[k]])S.seen[m[k]]=true;upd()}
else if((k=='l'||k=='L')&&!e.ctrlKey&&tg!='SELECT'){e.preventDefault();S.mode=S.mode=='song'?'pattern':'song';upd()}
else if(k==' '&&tg!='SELECT'){e.preventDefault();S.playing?(stop(),R()):play()}
else if((e.ctrlKey||e.metaKey)&&(k=='s'||k=='S')){e.preventDefault();S.saved=true;R()}});
// ---------- path and lessons ----------
let D=JSON.parse(localStorage.getItem('htl_duo')||'{}');D.xp=D.xp||0;D.streak=D.streak||0;D.last=D.last||'';D.done=D.done||{};
const sd=()=>localStorage.setItem('htl_duo',JSON.stringify(D));
const ds=o=>{const d=new Date(Date.now()-o*864e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const nb=document.createElement('button');nb.dataset.t='path';nb.textContent='Path';$('tabs').insertBefore(nb,$('tabs').firstChild);
const sec=document.createElement('section');sec.id='t-path';sec.innerHTML='<div id="pv"></div><div id="lsn" style="display:none"></div>';document.querySelector('main').appendChild(sec);
function pathView(){let h='<div class="hud"><span>🔥 '+D.streak+' day streak</span><span>⭐ '+D.xp+' XP</span></div>',prev=true,total=0,done=0;
COURSE.forEach((u,ui)=>{h+='<div class="unit"><small>UNIT '+(ui+1)+'</small><b>'+u.unit+'</b></div><div class="nodes">';
u.lessons.forEach((l,li)=>{total++;const dn=D.done[l.id],op=prev;if(dn)done++;h+='<div class="nrow" style="margin-left:'+[0,56,84,56][li%4]+'px"><button class="node '+(dn?'done':op?'open':'lock')+'" data-l="'+l.id+'"'+(op?'':' disabled')+'>'+(dn?'✓':op?'★':'🔒')+'</button><span class="nl">'+l.title+'</span></div>';prev=!!dn});h+='</div>'});
h+='<p class="mut">'+done+' of '+total+' lessons complete. Everything you do in the simulator matches the real FL Studio steps.</p>';$('pv').innerHTML=h}
$('pv').onclick=e=>{const b=e.target.closest('[data-l]');if(b&&!b.disabled)startLesson(b.dataset.l)};
let L=null,Q=[],ix=0,hearts=5,fb=null,sel=null,order=null,gained=0;
function startLesson(id){COURSE.forEach(u=>u.lessons.forEach(l=>{if(l.id==id)L=l}));S=blank();(INIT[L.init]||INIT.blank)(S);Q=L.ex.map(x=>Object.assign({},x));ix=0;hearts=5;fb=null;sel=null;gained=0;
document.body.classList.add('inlesson');$('pv').style.display='none';$('lsn').style.display='block';window.scrollTo(0,0);ex()}
function leave(){stop();document.body.classList.remove('inlesson');$('lsn').style.display='none';$('pv').style.display='block';pathView();window.scrollTo(0,0)}
function ex(){const e=Q[ix];fb=null;sel=null;order=null;const pr=Math.round(ix/Q.length*100);
let body='';
if(e.t=='info')body='<h2>'+e.title+'</h2><p class="big">'+e.body+'</p>';
else if(e.t=='mc')body='<h2>'+e.q+'</h2>'+e.o.map((o,i)=>'<button class="opt" data-o="'+i+'">'+o+'</button>').join('');
else if(e.t=='listen'){order=Math.random()<.5?['clean','dist']:['dist','clean'];body='<h2>'+e.q+'</h2><div class="pl"><button class="alt2" data-p="0">▶ Kick A</button><button class="alt2" data-p="1">▶ Kick B</button></div>'+['A','B'].map((o,i)=>'<button class="opt" data-o="'+i+'">Kick '+o+' is distorted</button>').join('')}
else body='<div class="task">'+e.task+'</div><div id="simhost"></div>';
$('lsn').innerHTML='<div class="lh"><button class="x" data-x="1">✕</button><div class="bar"><div style="width:'+pr+'%"></div></div><span class="hr">❤️ '+hearts+'</span></div><div class="lb">'+body+'</div><div class="lf" id="lf"><div id="fbk"></div><button class="go" id="go">'+(e.t=='info'?'CONTINUE':'CHECK')+'</button></div>';
if(e.t=='sim'){$('simhost').appendChild(sim);R()}}
$('lsn').onclick=e=>{const t=e.target;if(t.dataset.x){leave();return}
if(t.dataset.p!==undefined&&order){demo(order[+t.dataset.p]=='dist');return}
if(t.classList.contains('opt')&&!fb){document.querySelectorAll('#lsn .opt').forEach(o=>o.classList.remove('sel'));t.classList.add('sel');sel=+t.dataset.o;return}
if(t.id=='go')go()};
function go(){const e=Q[ix];
if(fb){if(fb.fail){startLesson(L.id);return}if(fb.retry){fb=null;$('fbk').innerHTML='';$('lf').className='lf';$('go').textContent='CHECK';return}next();return}
if(e.t=='info'){next();return}
let ok;if(e.t=='sim')ok=!!CK[e.check](S);else{if(sel===null)return;ok=sel===(e.t=='listen'?order.indexOf('dist'):e.a)}
const bn=$('fbk');
if(ok){D.xp+=10;gained+=10;sd();fb={ok:true};$('lf').className='lf ok';bn.innerHTML='<b>Nice! +10 XP</b>'+(e.why?'<br>'+e.why:'');$('go').textContent='CONTINUE'}
else{hearts--;$('lsn').querySelector('.hr').textContent='❤️ '+hearts;
if(hearts<=0){fb={fail:true};$('lf').className='lf bad';bn.innerHTML='<b>Out of hearts.</b><br>Try the lesson again.';$('go').textContent='RESTART';return}
if(e.t=='sim'){fb={retry:true};$('lf').className='lf bad';bn.innerHTML='<b>Not yet.</b><br>'+e.hint;$('go').textContent='TRY AGAIN'}
else{fb={ok:false};$('lf').className='lf bad';const ans=e.t=='listen'?'Kick '+(order.indexOf('dist')?'B':'A'):e.o[e.a];bn.innerHTML='<b>Correct answer: '+ans+'</b>'+(e.why?'<br>'+e.why:'');$('go').textContent='CONTINUE';if(!e._r)Q.push(Object.assign({},e,{_r:1}))}}}
function next(){ix++;if(ix>=Q.length)return done();ex()}
function done(){stop();D.xp+=20;gained+=20;D.done[L.id]=true;const t=ds(0);if(D.last!=t){D.streak=D.last==ds(1)?D.streak+1:1;D.last=t}sd();
$('lsn').innerHTML='<div class="fin"><div class="trophy">🏆</div><h2>Lesson complete!</h2><p class="big">'+L.title+'</p><div class="stats"><span>⭐ +'+gained+' XP</span><span>❤️ '+hearts+' hearts left</span><span>🔥 '+D.streak+' day streak</span></div><p class="mut">Now open FL Studio and repeat what you just did, from memory.</p><button class="go" id="fin">CONTINUE</button></div>';$('fin').onclick=leave}
// ---------- sandbox ----------
const SBC=[['Tempo between 145 and 160 BPM',s=>s.bpm>=145&&s.bpm<=160],['Kick on steps 1, 5, 9 and 13',CK.kick4],['Clap on steps 5 and 13',CK.clap],['Off-beat hat on steps 3, 7, 11 and 15',CK.hat],
['Kick on its own mixer track',s=>s.ch[0].mix>0],['Distortion on the kick track',s=>s.ch[0].mix>0&&fxl(s,s.ch[0].mix).some(x=>x==WS||x==SCL)],
['Rumble send from the kick track to another insert',s=>s.ch[0].mix>0&&s.sends.some(x=>x[0]==s.ch[0].mix)],
['Reverb before distortion on the rumble track',s=>s.sends.some(x=>{const f=fxl(s,x[1]),r=f.indexOf(REV),w=f.indexOf(WS);return r>=0&&w>r})],
['Sidechain on the rumble track',s=>s.ch[0].mix>0&&Object.keys(s.sc).some(k=>s.sc[k]==s.ch[0].mix)],['Limiter on the master',CK.master_lim],
['A stab of 4+ notes in F Phrygian',CK.inkey],['Pattern 1 placed on bars 1 to 16 in Song mode',CK.pl16]];
function sbNew(){const b=blank(),sv=localStorage.getItem('htl_sb');if(sv)Object.assign(b,JSON.parse(sv));else{b.win.playlist=true;b.win.mixer=true}b.playing=false;return b}
const sbb=document.createElement('button');sbb.dataset.t='sandbox';sbb.textContent='Sandbox';$('tabs').insertBefore(sbb,$('tabs').children[1]);
const ss=document.createElement('section');ss.id='t-sandbox';ss.innerHTML='<h2>Sandbox</h2><p class="mut">Free play with no tasks and no hearts. Build a full hard techno track from memory. The checklist below ticks off what you got right. Your work is saved on this device.</p><div id="sbhost"></div><div class="card" id="sbl"></div><button class="alt" id="sbreset">Reset sandbox</button>';document.querySelector('main').appendChild(ss);
function sbAct(){if(!SB)SB=sbNew();if(S&&S!==SB)stop();S=SB;$('sbhost').appendChild(sim);R()}
function chk(){localStorage.setItem('htl_sb',JSON.stringify(SB));const r=SBC.map(c=>[c[0],!!c[1](SB)]);$('sbl').innerHTML='<b>Test yourself: '+r.filter(x=>x[1]).length+' of '+r.length+'</b>'+r.map(x=>'<div>'+(x[1]?'\u2705':'\u2B1C')+' '+x[0]+'</div>').join('')}
$('sbreset').onclick=()=>{if(!confirm('Clear everything in the sandbox?'))return;stop();localStorage.removeItem('htl_sb');SB=null;sbAct()};
new MutationObserver(()=>{if(ss.offsetParent){if(S!==SB||sim.parentNode!==$('sbhost'))sbAct()}else if(S&&S===SB&&S.playing)stop()}).observe(ss,{attributes:true});
pathView();
showTab('path');
})();
