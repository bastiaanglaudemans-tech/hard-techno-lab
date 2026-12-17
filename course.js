// Duolingo-style course: each exercise is an info card, a quiz, a listening test, or a task in the mini FL Studio simulator
const I=(title,body)=>({t:'info',title:title,body:body});
const M=(q,o,a,why)=>({t:'mc',q:q,o:o,a:a,why:why});
const X=(task,hint,check)=>({t:'sim',task:task,hint:hint,check:check});
const LS=(q)=>({t:'listen',q:q});
const COURSE=[
{unit:'Meet FL Studio',lessons:[
{id:'u1l1',title:'Windows and tempo',init:'blank',ex:[
I('Four windows run everything','The Channel Rack holds your sounds and the step sequencer. The Playlist arranges patterns into a song. The Mixer holds effects. The Piano Roll writes notes. In the simulator you can use the buttons or the real shortcuts on your PC: F5, F6, F7 and F9.'),
M('Which key opens the Channel Rack?',['F5','F6','F9'],1,'F6 is the Channel Rack, F5 the Playlist, F7 the Piano Roll and F9 the Mixer.'),
X('Open the Playlist and the Mixer (F5 and F9, or tap the buttons).','F5 shows the Playlist and F9 shows the Mixer.','seenPM'),
X('Set the tempo to 155 BPM.','Use the + and - buttons or type 155 in the tempo box.','tempo155'),
M('Why do we use 155 BPM in this course?',['Hard techno usually runs around 145-160 BPM','FL Studio only allows 155','It is the slowest tempo'],0,'Hard techno sits around 145-160 BPM, so 155 is a good home tempo.'),
X('Save the project (Ctrl+S or the Save button).','Press Ctrl+S, or tap Save in the toolbar.','saved')]}
]},
{unit:'Your first beat',lessons:[
{id:'u2l1',title:'Kick, clap and hat',init:'start',ex:[
I('One bar has 16 steps','The Channel Rack splits one bar into 16 steps. Steps 1, 5, 9 and 13 land on the four beats. That is where the kick goes for the four-on-the-floor pulse that techno stands on.'),
X('Put the Kick on steps 1, 5, 9 and 13.','Tap the first, fifth, ninth and thirteenth square on the Kick row.','kick4'),
X('Put the Clap on steps 5 and 13.','The clap is the backbeat. Steps 5 and 13.','clap'),
M('Where do the off-beat hats go?',['Steps 3, 7, 11 and 15','Steps 1, 5, 9 and 13','Every single step'],0,'Off-beats sit exactly between the kicks.'),
X('Put the Hat on steps 3, 7, 11 and 15.','Between each pair of kicks.','hat'),
X('Press Play and listen to your beat.','Press Space or the play button.','played')]},
{id:'u2l2',title:'Pattern to song',init:'beat',ex:[
I('Patterns are loops, the Playlist is the song','A pattern is a short loop. The Playlist places patterns on a timeline to build a full track. Press L to switch between Pattern mode (plays one pattern) and Song mode (plays the Playlist).'),
X('Switch to Song mode (press L or tap PAT).','L toggles between Pattern and Song mode.','song'),
X('Open the Playlist and place Pattern 1 on bars 1 to 4 of track 1.','Tap the first four cells of the top row.','pl4'),
M('How long is a typical club intro?',['16 to 32 bars','1 bar','200 bars'],0,'DJs need 16-32 bars of kick and rumble to mix in.'),
X('Extend Pattern 1 to bars 1 to 8.','Tap cells 5 to 8 as well.','pl8')]}
]},
{unit:'Kick power',lessons:[
{id:'u3l1',title:'Kick on its own track',init:'beat',ex:[
I('Every sound gets a mixer track','To process the kick alone, send it to its own Mixer insert. In the Channel Rack each channel has a track box. Tap it to pick the insert number. In real FL Studio, select the channels and press Ctrl+L to route them to free mixer tracks.'),
X('Route the Kick to Insert 1 (tap the T box on the Kick channel until it shows 1).','The T box is at the left of the Kick steps.','route1'),
M('Why give the kick its own track?',['So you can add effects to the kick only','To make it quieter','To change the BPM'],0,'Effects on the insert only touch what is routed to it.'),
X('Open the Mixer and put Fruity Waveshaper in the first slot of Insert 1.','Pick it from the dropdown in the first slot under Insert 1.','ws1'),
LS('Which kick is distorted?'),
X('Add Fruity Limiter after the Waveshaper on Insert 1.','Put it in a slot below the Waveshaper.','lim_after')]},
{id:'u3l2',title:'The distortion chain',init:'kickfx',ex:[
I('Stack stages with EQ between','Producers stack several distortion stages and put an EQ between them: EQ, distort, EQ, distort. Each stage reacts to what the stage before it gives it. Using different distortion types gives different flavours of harmonics.'),
X('Build this chain on Insert 1, top to bottom: EQ, Waveshaper, EQ, Soft Clipper.','Slots 1 to 4. Use Fruity Parametric EQ 2 for the EQs.','chain4'),
M('Why use different distortion types?',['Each adds a different flavour of harmonics','It saves CPU','FL Studio requires it'],0,'Different curves add different harmonics.'),
X('Put Fruity Limiter on the Master (Insert 0) to catch peaks.','The Master is the first column in the Mixer.','master_lim')]}
]},
{unit:'The rumble',lessons:[
{id:'u4l1',title:'Build a rumble',init:'kickfx',ex:[
I('Rumble = the kick, reverbed, filtered, distorted and ducked','The standard method: send the kick to a second track with a fully wet reverb. Filter it so only lows remain, distort it, then sidechain it to the kick so it ducks on every hit and swells back between kicks.'),
X('Send Insert 1 to Insert 2: select Insert 1, then tap Send on Insert 2.','Tap Insert 1 first so it is selected, then Send under Insert 2.','send12'),
X('Put Fruity Reeverb 2 on Insert 2.','Use the first slot of Insert 2.','rev2'),
X('Add Fruity Waveshaper after the reverb on Insert 2.','Distortion goes after the reverb.','ws_after_rev2'),
X('Make Insert 2 duck: select Insert 1, then tap SC on Insert 2.','SC is the sidechain button.','sc12'),
M('What does the sidechain do to the rumble?',['It ducks it on every kick so the kick stays clear','It makes it louder','It changes the tempo'],0,'Ducking leaves room for the kick, then the rumble swells back.'),
X('Press Play and listen to the full chain.','Press Space or the play button.','played')]}
]},
{unit:'Finish the track',lessons:[
{id:'u5l1',title:'Arrange and export',init:'rumble',ex:[
I('From loop to track','The Playlist turns your loop into a song. A good starting structure is a long intro, build, drop, breakdown, second drop and outro. Here you place the groove to build the foundation.'),
X('Switch to Song mode and place Pattern 1 on bars 1 to 16 of track 1.','Press L, open the Playlist and fill 16 cells.','pl16'),
M('Which export format gives the best quality?',['WAV','A low-bitrate MP3','A screenshot'],0,'WAV is uncompressed. Use File > Export > WAV in FL Studio.'),
I('Now do it for real','You practiced the same steps you will take in FL Studio: set the tempo, build the beat, route the kick, add the distortion chain, build the rumble with a send and a sidechain, arrange in the Playlist. Open FL Studio and repeat the lesson from memory.')]}
]},
{unit:'Melody and stabs',lessons:[
{id:'u6l1',title:'Piano Roll basics',init:'beat',ex:[
I('Notes live in the Piano Roll','Press F7 to open the Piano Roll. Every row is a note and every column is a step. Hard techno stabs are short and sit in the key of your kick. Here the kick is tuned to F, so the bottom row F is the root note.'),
X('Open the Piano Roll (F7).','Press F7 or tap the F7 Piano button.','seenPiano'),
X('Place the root note F on step 1 (bottom row, first column).','The bottom row is F.','note1'),
M('Why are stabs short?',['So they hit and leave space for the kick and rumble','To make them louder','Because the Piano Roll cannot do long notes'],0,'Short notes keep the groove tight.'),
X('Write a rhythm: notes on steps 1, 4, 7 and 11 (any note).','Four notes, columns 1, 4, 7 and 11.','rhythm4'),
X('Press Play and listen to your stab over the beat.','Press Space or the play button.','played')]},
{id:'u6l2',title:'Stay in key',init:'beat',ex:[
I('Phrygian keeps it dark','Phrygian has a flat second, which gives the dark tension typical for hard techno. In F Phrygian the notes are F, Gb, Ab, Bb, C, Db and Eb. Using only these notes keeps your stab in key with the kick.'),
X('Turn on scale highlighting (the Scale button in the Piano Roll).','The Scale button is next to the Piano Roll title.','scaleOn'),
X('Write a stab with at least 4 notes, all inside the highlighted scale.','Stay on the highlighted rows.','inkey'),
M('Why should stabs match the key of the kick?',['Out-of-key notes clash with the sub','FL Studio refuses them','It makes the stab louder'],0,'The kick is a pitched sound, so clashing notes sound out of tune.'),
X('Route the stab to Insert 3 (T box in the Piano Roll header) and put Fruity Reeverb 2 on it.','Tap the T box until it shows 3, then add the reverb in the Mixer.','stabrev')]}
]}
];
['studio.js','chat.js'].forEach(function(f){var s=document.createElement('script');s.src=f;document.body.appendChild(s)});
