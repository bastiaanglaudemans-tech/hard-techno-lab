// Hard Techno Lab: Sandbox coach (offline keyword bot, no AI model, no data leaves the device)
(function(){
const $=id=>document.getElementById(id);
const host=$('sbl');if(!host)return;
const st=document.createElement('style');st.textContent='#cmsg{max-height:280px;overflow:auto;margin:10px 0}.cm{padding:8px 12px;border-radius:14px;margin:6px 0;max-width:92%;font-size:14px;line-height:1.45;white-space:pre-wrap}.cm.u{background:#1cb0f6;color:#00212f;margin-left:auto}.cm.b{background:#2b3a42;color:#eee}#cchips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}#cchips button{padding:6px 10px;font-size:12px;margin:0;border-radius:14px;background:#2b3a42}#cform{display:flex;gap:6px}#cin{flex:1;min-width:0;padding:10px;border-radius:10px;border:1px solid #37464f;background:#101619;color:#eee;font-size:16px}#cform button{margin:0}';document.head.appendChild(st);
const card=document.createElement('div');card.className='card';card.id='coach';
card.innerHTML='<b>Coach</b> <small class="mut">Ask a basic question. I answer from what this app teaches. I am a simple helper, not an AI model.</small><div id="cmsg"></div><div id="cchips"></div><form id="cform"><input id="cin" placeholder="Ask a question..." autocomplete="off"><button type="submit">Send</button></form>';
host.after(card);
const KB=[
[['bpm','tempo','speed','how fast'],'Hard techno usually runs around 145 to 160 BPM. This course uses 155 BPM as a home tempo. Change it with the tempo box in the toolbar.'],
[['four on the floor','four-on','kick pattern','where do i put the kick','kick on','steps 1'],'The kick plays on every beat. In the 16-step Channel Rack that is steps 1, 5, 9 and 13. This is the four-on-the-floor pulse techno stands on.'],
[['clap','snare','backbeat'],'The clap is the backbeat. It goes on steps 5 and 13, which are beats 2 and 4 of the bar.'],
[['hat','hihat','hi-hat','off-beat','offbeat'],'The off-beat hat sits exactly between the kicks: steps 3, 7, 11 and 15.'],
[['16 steps','step','sixteen','how long is a bar','bar'],'One bar has 16 steps, 4 per beat. Steps 1, 5, 9 and 13 land on the four beats.'],
[['pattern','playlist','song mode','arrange'],'A pattern is a short loop. The Playlist places patterns on a timeline to build the song. Press L to switch between Pattern mode (plays one pattern) and Song mode (plays the Playlist).'],
[['shortcut','key','f5','f6','f7','f9','hotkey'],'F5 Playlist, F6 Channel Rack, F7 Piano Roll, F9 Mixer, Space plays and stops, L switches Pattern or Song mode, Ctrl+S saves. These match real FL Studio.'],
[['route','insert','own track','mixer track','ctrl+l'],'Give each sound its own Mixer insert so effects only touch that sound. In the Channel Rack, tap the T box on a channel to pick the insert. In real FL Studio select the channels and press Ctrl+L.'],
[['distort','distortion','waveshaper','soft clip','clipper','saturat','harmonic'],'Distortion adds harmonics so the kick stays audible on small speakers. A common chain is EQ, distortion, EQ, a different distortion. Different distortion types add different harmonics. Finish with a limiter.'],
[['limiter','master','clip','loud'],'A Limiter on the Master catches peaks so the track does not clip. Put it last in the chain.'],
[['eq','equalizer','filter','low pass','lowpass'],'An EQ between distortion stages shapes what the next stage receives. For the rumble, a low-pass filter keeps only the low end.'],
[['rumble'],'The rumble is the kick, reverbed, filtered, distorted and ducked. Send the kick to a second insert, add a fully wet reverb, keep only the lows, distort it, then sidechain it to the kick so it ducks on every hit and swells back between kicks.'],
[['sidechain','side chain','duck','pump'],'Sidechain ducks one sound whenever another plays. On the rumble it lowers the rumble on every kick so the kick stays clear, then it swells back between kicks. In the simulator select the kick insert and tap SC on the rumble insert.'],
[['reverb','reeverb','tail'],'For the rumble use a long, fully wet reverb on the receiving insert, then filter and distort it. In real FL Studio that is Fruity Reeverb 2.'],
[['send'],'A send routes one insert into another. In the simulator select the kick insert first, then tap Send on the insert that should receive it.'],
[['scale','key','phrygian','note','notes','in tune'],'F Phrygian has the notes F, Gb, Ab, Bb, C, Db and Eb. It has a flat second, which gives the dark tension typical for hard techno. Keep stabs in the key of your kick tune.'],
[['kick tune','sub','tune','pitch'],'The kick is a pitched sound. Tune its sub to a note of your key. 44 Hz is close to F1, which matches the F Phrygian lessons. The Studio tab shows which note your sub matches.'],
[['stab','melody','piano roll','chord'],'Hard techno stabs are short, so they hit and leave space for the kick and rumble. Keep them in key and add some reverb. Open the Piano Roll with F7.'],
[['intro','drop','breakdown','structure','arrangement','build'],'A common structure is intro (16 to 32 bars), build, drop, breakdown, second drop and outro. Club tracks usually need a long intro and outro so a DJ can mix. The Studio tab has an arrangement planner.'],
[['export','render','wav','mp3','bounce'],'In FL Studio use File, Export, WAV for the best quality. WAV is uncompressed.'],
[['what is hard techno','hard techno'],'Hard techno is a driving, dark style of techno, usually around 145 to 160 BPM, with a heavy distorted kick, a rumbling low end and short stabs.'],
[['simulator','real fl','real studio','difference','actual'],'The simulator is a practice tool inspired by FL Studio. The windows, shortcuts and steps match, but the sounds are simple synths and it cannot replace the real program. Practise here, then repeat it in real FL Studio from memory.'],
[['xp','heart','streak','lesson'],'Each correct answer gives XP, a wrong answer costs a heart, and finishing a lesson adds to your streak. The Sandbox has no hearts and no tasks.'],
[['studio tab','kick designer','download'],'The Studio tab has a kick designer (download as WAV), a rumble loop builder, a scale and stab helper, an arrangement planner and a frequency map.'],
[['hello','hi ','hey'],'Hi! Ask me something like "what is a rumble?", "why sidechain?" or "what should I do next?".'],
[['thank'],'You are welcome. Keep building.']];
const HINT={'Tempo':'Type 155 in the tempo box (anything from 145 to 160 counts).','Kick on steps':'In the Channel Rack tap steps 1, 5, 9 and 13 on the Kick row. Press F6 if the rack is hidden.','Clap':'Tap steps 5 and 13 on the Clap row.','Off-beat':'Tap steps 3, 7, 11 and 15 on the Hat row.','Kick on its own':'Tap the T box next to Kick until it shows 1.','Distortion':'Open the Mixer (F9) and put Waveshaper or Soft Clipper in a slot on the insert your kick uses.','Rumble send':'In the Mixer tap your kick insert so it is selected, then tap Send on another insert.','Reverb before':'On the insert that receives the send, put Reeverb in an upper slot and Waveshaper in a slot below it.','Sidechain':'With the kick insert selected, tap SC on the rumble insert.','Limiter':'Put Limiter in a slot on the Master column.','A stab':'Open the Piano Roll (F7), turn on the Scale button and place 4 or more notes on the highlighted rows.','Pattern 1':'Switch to Song mode (L), open the Playlist (F5) and fill the first 16 cells of track 1.'};
const norm=s=>' '+s.toLowerCase().replace(/[^a-z0-9#+ ]/g,' ').replace(/\s+/g,' ')+' ';
function nextStep(){const ls=[...host.querySelectorAll('div')].map(d=>d.textContent.trim());const todo=ls.filter(l=>l.charCodeAt(0)==0x2B1C).map(l=>l.replace(/^\S+\s/,''));const done=ls.filter(l=>l.charCodeAt(0)==0x2705).length;
if(!ls.length)return 'Open the Sandbox and build something first.';
if(!todo.length)return 'All '+done+' checklist items are done. Now open real FL Studio and repeat the whole track from memory. That is the real test.';
const t=todo[0];let h='';for(const k in HINT)if(t.indexOf(k)==0)h=HINT[k];
return 'You have '+done+' of '+(done+todo.length)+'. Next: '+t+'.\n'+h}
function answer(q){const n=norm(q);
if(/(next|stuck|help me|hint|what now|what should i|where do i start|start)/.test(n)&&!/(start of|starting note)/.test(n))return nextStep();
let best=null,sc=0;KB.forEach(e=>{let s=0;e[0].forEach(k=>{if(n.indexOf(k.length<4?' '+k:k)>=0)s+=k.length});if(s>sc){sc=s;best=e}});
return best?best[1]:'I do not know that one yet. I can help with tempo, kick, clap and hat patterns, mixer routing, distortion, the rumble, sidechain, scales, stabs, arrangement, export and shortcuts. Or ask "what should I do next?".'}
function add(t,c){const m=document.createElement('div');m.className='cm '+c;m.textContent=t;$('cmsg').appendChild(m);$('cmsg').scrollTop=1e6}
function ask(q){q=q.trim();if(!q)return;add(q,'u');add(answer(q),'b')}
add('Hi! I am your coach. Ask me a basic question, or tap one below.','b');
['What should I do next?','What is a rumble?','Why sidechain?','Which BPM?','Which shortcuts?','How do I export?'].forEach(c=>{const b=document.createElement('button');b.type='button';b.textContent=c;b.onclick=()=>ask(c);$('cchips').appendChild(b)});
$('cform').onsubmit=e=>{e.preventDefault();ask($('cin').value);$('cin').value=''};
})();
