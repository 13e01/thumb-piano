// Plays the game in headless Chrome with a simulated controller.
// Run: npm install && npm test   (set CHROME_PATH to use another Chrome or Chromium)
const {chromium}=require('playwright');const fs=require('fs'),path=require('path'),os=require('os');
const OUT=fs.mkdtempSync(path.join(os.tmpdir(),'thumb-piano-')),PAGE=path.join(OUT,'game.html');
const src=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
fs.writeFileSync(PAGE,src.replace("status();show('home');renderHome();","window.X={get G(){return G},get S(){return S},get mode(){return mode},SONGS,finger,build,held,ringing,live,seenAt,auLat,get off(){return off},get ctx(){return ctx},startSong,noteFor,get inp(){return inp},get lastUsed(){return lastUsed},KACT,root,get keyLab(){return keyLab},home,freePlay,voices,pads,openPause,resume,mans:()=>mans,hit:()=>hit,get K(){return K},samples,accuracy};\nstatus();show('home');renderHome();"));
(async()=>{
const b=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),args:process.env.CI?['--no-sandbox']:[]});
const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true});
await c.addInitScript(()=>{
  const mk=(o={})=>({index:0,id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)',mapping:'standard',connected:true,timestamp:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0})),...o});
  window.P=[null];window.mk=mk;navigator.getGamepads=()=>P;
  window.H=l=>{P[0].buttons=P[0].buttons.map((_,i)=>({pressed:l.includes(i),value:+l.includes(i)}));P[0].timestamp=performance.now()};
  // bot: plays from the note list using only controller inputs; delay in ms, jitter
  window.bot=(delay=0,jit=0,both=false)=>{const MI=[14,13,12,15,2,0,3,1];const g=X.G;const plan=[];
    for(const n of g.notes)plan.push({n,at:n.t+(delay+(Math.random()-.5)*2*jit)/1000});
    window.bt=setInterval(()=>{const G=X.G;if(!G||!G.run||!P[0])return;const s=X.seenAt(performance.now());const down=new Set();
      const ax=[0,0,0,0];for(const c of G.chords)if(both&&s>=c.t+delay/1000&&s<c.e-.04){const a=c.dir*Math.PI/4;ax[0]=Math.sin(a);ax[1]=-Math.cos(a)}
      for(const q of plan){const n=q.n;if(s>=q.at-.03&&s<n.e-.03+delay/1000){const near=s<q.at+.02;if(near){if(n.mods.sharp)down.add(4);if(n.mods.up)down.add(5);if(n.mods.reach)down.add(7)}if(s>=q.at)down.add(MI[n.i])}}
      P[0].axes=ax;H([...down])},2)};
  window.unbot=()=>{clearInterval(bt);P[0].axes=[0,0,0,0];H([])};
});
const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
await p.goto(require('url').pathToFileURL(PAGE).href);
const w=(t=60)=>p.waitForTimeout(t),ev=(f,a)=>p.evaluate(f,a);let ok=0,bad=0;
const T=(n,v,e=true)=>{const g=JSON.stringify(v)===JSON.stringify(e);g?ok++:bad++;console.log(g?'ok  ':'FAIL',n,g?'':JSON.stringify(v)+' want '+JSON.stringify(e))};
const H=async(l,t)=>{await ev(l=>H(l),l);await w(t)},tap=async(...l)=>{await H(l);await H([])},shot=n=>p.screenshot({path:path.join(OUT,n+'.png')});
const id=()=>ev(()=>document.activeElement.id),mode=()=>ev(()=>X.mode);
T('fingering covers every note, all songs, both parts',await ev(()=>{const bad=[];for(const s of X.SONGS)for(const parts of['melody','both']){const g=X.build(s,parts,100);for(const n of g.notes){if(n.i<0){bad.push([s.id,parts,n.m-s.root]);continue}const S=[0,2,4,5,7,9,11,12];const m=s.root+S[n.mods.reach&&n.i>3?n.i-4:n.i]+(n.mods.sharp?1:0)+(n.mods.up?12:0);if(m!==n.m)bad.push('x')}if(parts==='melody'&&g.notes.length!==s.notes.reduce((a,n)=>a+n.ms.length,0))bad.push(s.id+' dropped')}return bad}),[]);
T('chords all on stick',await ev(()=>X.SONGS.filter(s=>s.chords.some(c=>!X.S.wheel.includes(c.c))).map(s=>s.id)),[]);
await w(1500);await shot('home0');
await ev(()=>{P[0]=mk()});await w(500);T('status',await p.textContent('#status'),'Xbox Wireless Controller connected');T('notice hidden',await p.isVisible('#note'),false);
// nav home
await tap(13);const a1=await id();await tap(13);const a2=await id();console.log('   focus',a1,a2);T('nav moves',a1!==a2);
const seen=new Set();for(let i=0;i<16;i++){seen.add(await id());await tap(13)}T('down reaches all home controls',['s-free','s-elise','s-ode','h-parts','h-speed','start'].filter(x=>!seen.has(x)),[]);
let u=new Set();for(let i=0;i<16;i++){await tap(12);u.add(await id())}T('up reaches settings',u.has('setBtn'));
await shot('home');
// audio starts only with gesture in this headless setup
await ev(()=>X.ctx);
await ev(()=>document.getElementById('s-ode').focus());await tap(0);T('A starts song',await mode(),'play');
await w(200);T('gate or running',await ev(()=>X.G.run||!document.getElementById('sound').hidden));
if(!await ev(()=>X.G.run)){console.log('   sound gate shown');await p.touchscreen.tap(195,422);await w(300)}
T('running',await ev(()=>X.G.run));
await ev(()=>bot(0,8));await w(6500);await shot('ode');
let g=await ev(()=>({p:X.G.p,g:X.G.g,x:X.G.x,s:X.G.stray,sh:X.G.short,m:X.G.errs.reduce((a,b)=>a+b,0)/X.G.errs.length*1000,acc:X.accuracy()}));console.log('   ',g);T('exact player: all perfect',[g.g,g.x,g.s,g.sh],[0,0,0,0]);
// rotate mid-song
const before=await ev(()=>({i:X.G,sc:X.G.score,t:X.seenAt(performance.now())}));await p.setViewportSize({width:844,height:390});await w(700);await shot('ode-l');
const after=await ev(()=>({sc:X.G.score,t:X.seenAt(performance.now()),run:X.G.run}));T('rotate keeps score, clock',after.sc>=before.sc&&after.run&&Math.abs(after.t-before.t)<1.6);
// pause resume
await ev(()=>unbot());await tap(9);T('pause',await mode(),'pause');await shot('pause');const pp=await ev(()=>[X.G.pos,X.live.size]);await w(2200);T('pos frozen',await ev(()=>X.G.pos),pp[0]);T('sound stopped',await ev(()=>X.live.size),0);
await tap(1);T('resume',[await mode(),await ev(()=>X.G.run)],['play',true]);await w(150);T('rewound',await ev(o=>X.seenAt(performance.now())<o-1,pp[0]));
// blur + hidden
await ev(()=>dispatchEvent(new Event('blur')));await w();T('blur pauses',await mode(),'pause');await tap(1);
await H([14]);await ev(()=>{P[0]=null});await w(100);T('disconnect pauses, no held',[await mode(),await ev(()=>X.held.size)],['pause',0]);console.log('   ',await p.textContent('#paM'));
await ev(()=>{P[0]=mk({id:'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'})});await w(500);
// pause menu speed
const f=new Set();for(let i=0;i<6;i++){f.add(await id());await tap(13)}T('pause nav',['p-speed','resume'].filter(x=>!f.has(x)),[]);
// late player + calibration by results: full song at 130
await ev(()=>{X.S.speed=130;X.startSong('twinkle','melody')});await w(200);await ev(()=>bot(40,5));
await p.waitForFunction(()=>X.mode==='result',{timeout:60000});await ev(()=>unbot());console.log('   result',await p.textContent('#re'),await p.textContent('#reM'));await shot('result');
T('late offered',await p.isVisible('#reFix'));
// silent night dyads + chords mode + greensleeves sharps
for(const [s,parts] of [['silent','melody'],['green','both'],['canon','both'],['elise','melody'],['elise','both'],['minuet','both']]){await ev(([s,q])=>{X.startSong(s,q)},[s,parts]);await w(100);await ev(q=>bot(0,6,q==='both'),parts);await w(s==='green'?9500:7500);await shot(s+'-'+parts);const r=await ev(()=>({p:X.G.p,g:X.G.g,x:X.G.x,stray:X.G.stray,short:X.G.short}));await ev(()=>unbot());T(s+' '+parts,[r.x,r.stray,r.short],[0,0,0]);console.log('   ',r);await w(60)}
await p.setViewportSize({width:390,height:844});await ev(()=>{X.startSong('green','both')});await w(100);await ev(()=>bot(0,6,true));await w(6200);await shot('green-p');await ev(()=>unbot());
await ev(()=>{X.startSong('silent','melody')});await w(100);await ev(()=>bot(0,6));await w(5200);await shot('silent-p');await ev(()=>unbot());
// wrong + miss
await ev(()=>{X.S.speed=100;X.startSong('ode','melody')});await w(3800);await tap(1);const r=await ev(()=>[X.G.x>0,X.G.stray,X.G.combo]);T('miss and wrong note',r,[true,1,0]);
// audio vs clock
T('clock tracks audio within 25ms',await ev(()=>Math.abs(X.off-(X.ctx.currentTime-performance.now()/1000))<.025));
console.log('   fps',await ev(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<1500?requestAnimationFrame(f):r(Math.round(n/1.5))};f()})));
// home, free play
await tap(9);await ev(()=>document.getElementById('paHome').click());T('home',await mode(),'home');
await ev(()=>document.getElementById('s-free').focus());await tap(0);await w(100);T('free',[await mode(),await ev(()=>X.G)],['play',null]);
await H([14,12,2]);await w(60);T('free chord',await p.textContent('#chord'),'C');await ev(()=>P[0].axes[1]=-1);await w(300);await shot('free-p');await ev(()=>P[0].axes[1]=0);await H([]);
await p.setViewportSize({width:844,height:390});await w(200);await H([14,12,2,6]);await H([6]);await w(100);T('sustain',await ev(()=>X.ringing.size),3);await ev(()=>P[0].axes[0]=1);await w(250);await shot('free-l');await ev(()=>P[0].axes[0]=0);await H([]);await w();T('all off',await ev(()=>[X.held.size,X.ringing.size]),[0,0]);
await ev(()=>P[0].axes[3]=-1);await w();await ev(()=>P[0].axes[3]=0);await w();T('octave',await ev(()=>X.S.oct),5);
// multitouch
const cdp=await c.newCDPSession(p);const k=await ev(()=>{const r=document.getElementById('stage').getBoundingClientRect(),M=X.mans()[0];return[0,1,2].map(i=>({x:r.x+M.u*(3+i*2)+M.u/2,y:r.y+M.y+M.h*.85,id:i}))});
await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:k});await w(100);T('3 finger chord',await ev(()=>X.held.size),3);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await w(80);T('touch off',await ev(()=>X.held.size),0);
// settings
await tap(9);await ev(()=>document.getElementById('paSet').focus());await tap(0);T('settings',await mode(),'set');await p.setViewportSize({width:390,height:844});await w();
for(let i=0;i<40&&await id()!=='m-sharp';i++)await tap(13);await shot('set');await tap(0);await tap(10);T('remap',await ev(()=>X.S.maps.standard.sharp),'b10');await tap(0);await tap(5);T('swap',await ev(()=>[X.S.maps.standard.sharp,X.S.maps.standard.up]),['b5','b10']);
const all=new Set();for(let i=0;i<60;i++){all.add(await id());await H([13],22);await H([],22)}T('all rows reachable',await ev(a=>[...document.querySelectorAll('#body button,#body select,#body input')].filter(e=>!a.includes(e.id)).map(e=>e.id),[...all]),[]);
await tap(5);await tap(5);await tap(5);T('timing tab',await id(),'f-fall');await shot('timing');await ev(()=>document.getElementById('calBtn').focus());await tap(0);T('cal',await mode(),'cal');
await tap(0);await w(100);await shot('cal');
const tapAlong=(d,ph)=>ev(([d,ph])=>new Promise(r=>{const K=X.K;let i=1;const iv=setInterval(()=>{if(!X.K.run){clearInterval(iv);H([]);r();return}const t=(ph?performance.now()/1000+X.off:performance.now()/1000)-K.t0;if(t>=i*.7+d){H([0]);setTimeout(()=>H([]),60);i++}},1)}),[d,ph]);
await tapAlong(.045,0);await w(150);T('phase 2',await ev(()=>X.K.ph),1);await tap(0);await tapAlong(.245,1);await w(150);const cal=await ev(()=>[X.S.inLat,X.S.auLat]);console.log('   cal (want 45,200)',cal);T('calibration',Math.abs(cal[0]-45)<8&&Math.abs(cal[1]-200)<10);
await tap(0);await tap(1);
// with calibration a 45ms-late input judged perfect
await tap(1);await ev(()=>{X.startSong('twinkle','melody')});await w(100);await ev(()=>bot(45,3));await w(6000);const e=await ev(()=>X.G.errs.reduce((a,b)=>a+b,0)/X.G.errs.length*1000);console.log('   mean err after cal',e);T('calibrated centred',Math.abs(e)<8);await ev(()=>unbot());
await tap(9);await ev(()=>document.getElementById('paHome').click());await w(250);
await p.reload();await w(300);await ev(()=>{P[0]=mk()});await w(500);T('persist',await ev(()=>[X.S.maps.standard.sharp,X.S.oct,X.S.best.twinkle?.acc>0]),['b5',5,true]);
await p.setViewportSize({width:844,height:390});await w(200);await shot('home-l');T('no overflow',await ev(()=>document.documentElement.scrollWidth<=innerWidth));
// ---------- Computer keyboard, on a desktop page without a controller ----------
{
const d=await b.newContext({viewport:{width:1280,height:760}});
await d.addInitScript(()=>{
  const mk=()=>({index:0,id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)',mapping:'standard',connected:true,timestamp:0,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))});
  window.P=[null];window.mk=mk;navigator.getGamepads=()=>P;
  window.H=l=>{P[0].buttons=P[0].buttons.map((_,i)=>({pressed:l.includes(i),value:+l.includes(i)}));P[0].timestamp=performance.now()};
  window.kd=(code,o={})=>dispatchEvent(new KeyboardEvent('keydown',{code,key:o.key||'x',bubbles:true,cancelable:true,...o}));window.ku=code=>dispatchEvent(new KeyboardEvent('keyup',{code,key:'x',bubbles:true}));
  // Plays with keyboard events only, using the default layout written out here independently of the game.
  const N='KeyA KeyW KeyS KeyE KeyD KeyF KeyT KeyG KeyY KeyH KeyU KeyJ KeyK KeyO KeyL KeyP Semicolon Quote BracketRight Enter'.split(' '),CH={I:1,ii:2,iii:3,IV:4,V:5,vi:6,III7:7,'♭VII':8};window.NK=N;window.CK=CH;
  window.keybot=(both,delay=0)=>{const g=X.G,plan=[...g.notes.map(n=>({t:n.t,e:n.e,k:N[n.m-g.song.root]})),...(both?g.chords.map(c=>({t:c.t,e:c.e,k:'Digit'+CH[c.c]})):[])];const at=delay/1000;
    window.kt_=setInterval(()=>{const G=X.G;if(!G||!G.run)return;const s=X.seenAt(performance.now());for(const q of plan){if(!q.on&&s>=q.t+at){q.on=1;kd(q.k)}if(q.on===1&&s>=q.e+at-.03){q.on=2;ku(q.k)}}},2)};
});
const k=await d.newPage();k.on('pageerror',e=>errs.push('keyboard: '+e.message));await k.goto(require('url').pathToFileURL(PAGE).href);
const kv=(f,a)=>k.evaluate(f,a),kw=(t=60)=>k.waitForTimeout(t),kid=()=>kv(()=>document.activeElement.id),kmode=()=>kv(()=>X.mode),kshot=n=>k.screenshot({path:path.join(OUT,n+'.png')}),P_=k.keyboard;
await kw(900);T('desktop starts in keyboard mode',[await kv(()=>X.inp),await k.isVisible('#note')],['keys',false]);await kshot('k-home');
// Menus by keyboard alone
const s1=new Set();for(let i=0;i<18;i++){await P_.press('ArrowDown');s1.add(await kid())}await P_.press('ArrowRight');for(let i=0;i<8;i++){s1.add(await kid());await P_.press('ArrowUp')}T('arrows reach every home control',['s-free','s-elise','h-parts','h-speed','h-input','start','setBtn'].filter(x=>!s1.has(x)),[]);
await kv(()=>document.getElementById('s-twinkle').focus());await P_.press('Enter');await kw(200);T('Enter starts song',await kmode(),'play');T('song uses key labels',await kv(()=>X.G.notes[0].lab.main),['A']);
await P_.press('Escape');T('Esc pauses',await kmode(),'pause');await P_.press('Escape');T('Esc continues',await kmode(),'play');await P_.press('KeyM');T('M pauses',await kmode(),'pause');
for(let i=0;i<9&&await kid()!=='paHome';i++)await P_.press(i%2?'ArrowRight':'ArrowDown');T('pause menu by arrows',await kid(),'paHome');await P_.press('Enter');T('to songs',await kmode(),'home');
// Free play
await kv(()=>document.getElementById('s-free').focus());await P_.press('Enter');await kw(150);T('free play',await kmode(),'play');
T('labels on all 20 piano keys',await kv(()=>{const r=X.root(),o=[];for(let i=0;i<20;i++)o.push(X.keyLab.get(r+i)?.main.map(x=>typeof x==='string'?x:x.p).join('')||'-');return o.join(' ')}),"A W S E D F T G Y H U J K O L P ; ' ] e");
for(const x of ['KeyA','KeyD','KeyG'])await P_.down(x);await kw();T('three-key chord',[await k.textContent('#chord'),await kv(()=>X.held.size)],['C',3]);
await kv(()=>{for(let i=0;i<20;i++)kd('KeyA',{repeat:true})});T('key repeat ignored',await kv(()=>X.held.size),3);
await P_.down('Digit5');await kw(100);await kshot('k-free');T('chord key with melody',await kv(()=>[X.held.size,document.querySelector('#cp .on')?.textContent.trim()]),[4,'5G']);await P_.up('Digit5');
await P_.down('Space');await kw();for(const x of ['KeyA','KeyD','KeyG'])await P_.up(x);await kw();T('Space sustains',await kv(()=>[X.held.size,[...X.ringing].length>=3]),[0,true]);await P_.up('Space');await kw();T('sustain released',await kv(()=>X.ringing.size),0);
await P_.down('KeyA');await P_.press('KeyX');await P_.up('KeyA');await kw();T('octave change leaves no stuck note',await kv(()=>[X.S.oct,X.held.size]),[5,0]);await P_.press('KeyZ');
const v0=await kv(()=>X.S.volume);await P_.press('Minus');T('volume down',await kv(()=>X.S.volume),v0-5);T('volume shown',await k.textContent('#pS'),'Volume '+(v0-5)+'%');await P_.press('Equal');T('volume up',await kv(()=>X.S.volume),v0);
await P_.press('KeyV');T('louder',await kv(()=>X.S.dyn),3);await P_.press('KeyC');await P_.press('KeyB');await kw();T('lock',await k.textContent('#susB'),'SpaceLocked');await P_.press('KeyB');
T('page shortcuts blocked, browser ones left alone',await kv(()=>{const f=(code,key,o)=>{const e=new KeyboardEvent('keydown',{code,key,cancelable:true,bubbles:true,...o});dispatchEvent(e);dispatchEvent(new KeyboardEvent('keyup',{code,key}));return e.defaultPrevented};return[f('Quote',"'"),f('Slash','/'),f('Space',' '),f('Backspace','Backspace'),f('KeyR','r',{ctrlKey:true}),f('KeyL','l',{metaKey:true}),f('F5','F5'),f('Tab','Tab')]}),[true,true,true,true,false,false,false,false]);
T('Russian layout plays the same note',await kv(()=>{kd('KeyA',{key:'ф'});const m=[...X.held.values()][0].m[0]-X.root();ku('KeyA');return m}),0);
await P_.down('KeyA');await kv(()=>kd('MetaLeft',{key:'Meta',metaKey:true}));await kw();T('Cmd releases notes',await kv(()=>X.held.size),0);await P_.up('KeyA');
await P_.down('KeyA');await P_.down('Space');await kv(()=>dispatchEvent(new Event('blur')));await kw();T('focus loss releases all',await kv(()=>[X.held.size,X.ringing.size]),[0,0]);await P_.up('KeyA');await P_.up('Space');
// Every song, whole length, both parts, keyboard only
T('every song within the 20 keys',await kv(()=>X.SONGS.filter(s=>s.notes.some(n=>n.ms.some(m=>!NK[m-s.root]))||s.chords.some(c=>!CK[c.c])).map(s=>s.id)),[]);
T('no key is needed twice at once',await kv(()=>{const bad=[];for(const s of X.SONGS){const g=X.build(s,'both',100);for(const n of g.notes)if(g.notes.some(o=>o!==n&&o.m===n.m&&o.t>=n.t&&o.t<n.e))bad.push(s.id)}return bad}),[]);
for(const [s,q] of [['twinkle','melody'],['ode','both'],['jingle','melody'],['saints','both'],['silent','melody'],['minuet','both'],['canon','both'],['green','both'],['elise','both'],['silent','both']]){
  await kv(([s,q])=>{X.S.speed=130;X.startSong(s,q);X.G.parts=q},[s,q]);
  const lb=await kv(()=>X.G.notes.every(n=>n.lab)&&X.G.chords.every(c=>c.lab.length===1&&c.lab[0]===String(CK[c.c])));
  await kv(b=>keybot(b),q==='both');await kw(4500);if(s==='green')await kshot('k-green');if(s==='ode')await kshot('k-ode');
  const w0=await kv(()=>{const G=X.G;return[G.x,G.stray,G.short,G.p>3]});let full=true;
  if(s==='twinkle'||s==='elise'){await k.waitForFunction(()=>X.mode==='result',{timeout:60000});full=await kv(()=>X.G.x+X.G.stray+X.G.short===0&&X.G.p+X.G.g===X.G.notes.length+(X.G.both?X.G.chords.length:0))}
  await kv(()=>clearInterval(kt_));T('keyboard plays '+s+' '+q,[w0,lb,full],[[0,0,0,true],true,true]);
}
await kshot('k-result');
// Holds: released early is noticed, held to the end is not
await kv(()=>{X.S.speed=100;X.startSong('twinkle','melody')});const hold=await kv(()=>X.G.notes.findIndex(n=>n.hold));T('twinkle has holds',hold,6);
await kv(()=>new Promise(r=>{const g=X.G,p=g.notes.slice(0,7);let i=0;const iv=setInterval(()=>{const s=X.seenAt(performance.now());if(i<p.length&&s>=p[i].t){const c=NK[p[i].m-g.song.root];kd(c);setTimeout(()=>ku(c),i===6?120:200);i++}if(i===p.length&&s>p[6].t+.6){clearInterval(iv);r()}},2)}));
T('early release of a held key',await kv(()=>[X.G.short,X.G.x,X.G.p+X.G.g]),[1,0,7]);
// Switching devices mid-song
await kv(()=>{P[0]=mk();X.startSong('ode','melody')});await kw(500);T('song starts with key labels',await kv(()=>X.inp),'keys');
await kv(()=>{window.seq=[];const g=X.G,MI=[14,13,12,15,2,0,3,1];let i=0;const dev=['k','p','k','p','p','p','p','k','p'];window.sw=setInterval(()=>{const s=X.seenAt(performance.now()),n=g.notes[i];if(!n||i>=dev.length){clearInterval(sw);return}if(s>=n.t){const c=NK[n.m-g.song.root];if(dev[i]==='k'){kd(c);setTimeout(()=>ku(c),200)}else{H([MI[n.i]]);setTimeout(()=>H([]),200)}const j=i++;setTimeout(()=>seq.push(X.inp),40)}},2)});
await k.waitForFunction(()=>seq.length===9,{timeout:20000});await kw(300);
T('labels settle on a device, no flicker',await kv(()=>seq),['keys','keys','keys','keys','keys','pad','pad','pad','pad']);T('mixed devices score cleanly',await kv(()=>[X.G.x,X.G.stray,X.G.short,X.G.p+X.G.g,X.held.size]),[0,0,0,9,0]);
await kv(()=>{kd('KeyA');H([14])});await kw();await kv(()=>{ku('KeyA')});await kw();T('same note on two devices: one release keeps it',await kv(()=>X.held.size),1);await kv(()=>H([]));await kw();T('both released',await kv(()=>X.held.size),0);
// Separate latency per device
await kv(()=>{X.home();X.S.inLat=100;X.S.inLatK=0;X.startSong('twinkle','melody');keybot(false)});await kw(8000);T('gamepad delay does not touch keyboard timing',await kv(()=>{clearInterval(kt_);const e=X.G.errs;return e.length>4&&Math.abs(e.reduce((a,b)=>a+b,0)/e.length)<.012}),true);
await kv(()=>{X.S.inLat=0;X.home();P[0]=null});await kw(150);
// Mode selector
await k.selectOption('#h-input','pad');T('manual gamepad mode',await kv(()=>X.inp),'pad');await P_.press('ArrowDown');T('manual mode stays put',await kv(()=>X.inp),'pad');
await k.selectOption('#h-input','touch');await kv(()=>X.startSong('ode','melody'));T('touch mode shows note names',await kv(()=>X.G.notes[0].lab.main),['F♯']);await kv(()=>X.home());
await k.selectOption('#h-input','keys');T('manual keyboard mode',await kv(()=>X.inp),'keys');await k.selectOption('#h-input','auto');
// Settings, guide, remapping
await kv(()=>document.getElementById('setBtn').focus());await P_.press('Enter');T('settings open on Keys',[await kmode(),await k.isVisible('.kb'),await k.getAttribute('.kb','role')],['set',true,'img']);await kshot('k-set');
const s2=new Set();for(let i=0;i<45;i++){await P_.press('ArrowDown');s2.add(await kid())}T('arrows reach every key row',await kv(a=>[...document.querySelectorAll('#body button')].filter(e=>!a.includes(e.id)).map(e=>e.id),[...s2]),[]);
const cap=async(row,key)=>{await kv(r=>document.getElementById(r).focus(),row);await P_.press('Enter');await P_.press(key);await kw(30)},M=()=>kv(()=>X.S.keys);
const gp=await kv(()=>JSON.stringify(X.S.maps));
await cap('k-n0','KeyQ');T('remap to a free key',(await M()).n0,'KeyQ');await cap('k-n0','KeyS');let m1=await M();T('taken key swaps',[m1.n0,m1.n2],['KeyS','KeyQ']);T('no key bound twice',new Set(Object.values(m1)).size,Object.values(m1).length);
await cap('k-n0','Tab');T('system key refused',[(await M()).n0,(await k.textContent('#foot')).includes('uses that key')],['KeyS',true]);await P_.press('Escape');T('Esc cancels capture',[await kmode(),(await M()).n0],['set','KeyS']);
T('gamepad map untouched',await kv(()=>JSON.stringify(X.S.maps)),gp);T('guide follows remap',await kv(()=>[...document.querySelectorAll('.kb span')].find(e=>e.firstChild.textContent==='S').lastChild.textContent),'C');
await kv(()=>document.getElementById('k-lock').focus());await P_.press('Delete');T('Delete clears',(await M()).lock,null);
await P_.press('PageDown');T('PgDn changes tab',await k.getAttribute('[data-t=feel]','aria-selected'),'true');await P_.press('PageUp');await P_.press('ArrowUp');T('up goes to tabs',await kv(()=>document.activeElement.dataset.t),'keys');await P_.press('ArrowRight');T('right picks tab',await k.getAttribute('[data-t=feel]','aria-selected'),'true');await P_.press('Escape');T('Esc leaves settings',await kmode(),'home');
await kw(250);await k.reload();await kw(200);T('key map persists',await kv(()=>[X.S.keys.n0,X.S.keys.n2,X.S.keys.lock]),['KeyS','KeyQ',null]);
await kv(()=>X.startSong('twinkle','melody'));T('falling notes follow remap',await kv(()=>X.G.notes[0].lab.main),['S']);await P_.press('Escape');await kv(()=>document.getElementById('paSet').click());
await kv(()=>document.getElementById('rKeys').focus());await P_.press('Enter');T('reset asks first',(await M()).n0,'KeyS');await P_.press('Enter');T('keyboard reset',await kv(()=>X.KACT.every(a=>X.S.keys[a.id]===a.k)),true);await P_.press('Escape');await P_.press('Escape');await kv(()=>X.home());
// Calibration by key goes to the keyboard's own value
await kv(()=>{document.getElementById('setBtn').click();document.querySelector('[data-t=timing]').click();document.getElementById('calBtn').click()});
for(const [off_,ph] of [[.03,0],[.13,1]]){await P_.press('Enter');await kv(([d,ph])=>new Promise(r=>{const K=X.K;let i=1;const iv=setInterval(()=>{if(!X.K.run){clearInterval(iv);r();return}const t=(ph?performance.now()/1000+X.off:performance.now()/1000)-K.t0;if(t>=i*.7+d){kd('KeyF');ku('KeyF');i++}},1)}),[off_,ph]);await kw(120)}
T('keyboard calibration',await kv(()=>[Math.abs(X.S.inLatK-30)<8,Math.abs(X.S.auLat-100)<12,X.S.inLat]),[true,true,0]);await P_.press('Enter');await kv(()=>{X.S.auLat=-1;X.home()});
// Layouts
for(const [vw,vh] of [[1920,1000],[1280,760],[1024,600],[390,844],[320,568],[844,390]]){await k.setViewportSize({width:vw,height:vh});await kw(120);const n=vw+'x'+vh;
  T('home fits '+n,await kv(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('header .b')].filter(e=>!e.hidden).at(-1).getBoundingClientRect().right<=innerWidth));if(vw===390||vw===844)await kshot('k-home-'+vw);
  await kv(()=>{document.getElementById('setBtn').click();document.querySelector('[data-t=keys]').click();document.getElementById('body').scrollTop=0});await kw(60);
  T('keyboard guide fits '+n,await kv(()=>{const q=document.querySelector('.kb').getBoundingClientRect(),nv=document.querySelector('nav');return nv.scrollWidth<=nv.clientWidth&&[...document.querySelectorAll('.kb span')].every(e=>{const r=e.getBoundingClientRect();return r.right<=q.right+1&&e.lastChild.getBoundingClientRect().width<=r.width-3})}));if(vw!==1024)await kshot('k-guide-'+vw);
  await kv(()=>{X.home();X.freePlay()});await kw(80);T('free play fits '+n,await kv(()=>[...document.querySelectorAll('#mods>*,#cp button')].every(e=>e.scrollWidth<=e.clientWidth+1)));if(vw!==1024)await kshot('k-free-'+vw);await kv(()=>X.home())}
await d.close();
}
// Touch: labels change on a phone only for musical presses while a song runs
await ev(()=>{X.home();P[0]=null});await w(100);await p.setViewportSize({width:390,height:844});await p.tap('#oT');T('touch without a controller',await ev(()=>X.inp),'touch');
await ev(()=>X.startSong('ode','melody'));T('note names for touch',await ev(()=>X.G.notes[0].lab.main),['F♯']);await w(300);await shot('touch-song');await ev(()=>X.freePlay());await w(100);await shot('touch-free');await ev(()=>{X.home();P[0]=mk()});await w(500);await tap(12);T('controller takes over',await ev(()=>X.inp),'pad');
// About dialog
const URL_='https://github.com/13e01/thumb-piano',abt=()=>p.isVisible('#about');
await p.setViewportSize({width:390,height:844});await w();
for(let i=0;i<20&&!['setBtn','infoBtn'].includes(await id());i++)await tap(12);await tap(15);T('gamepad reaches info button',await id(),'infoBtn');await shot('home-info');
await tap(0);T('gamepad opens About',[await abt(),await mode(),await id()],[true,'about','abStar']);
T('links',await ev(()=>[...document.querySelectorAll('#about a')].map(a=>[a.textContent.trim(),a.href,a.target,a.rel])),[['Star on GitHub',URL_,'_blank','noopener'],['View source code',URL_,'_blank','noopener']]);
await shot('about-p');
const ab=new Set();for(let i=0;i<5;i++){ab.add(await id());await tap(13)}T('gamepad reaches every control',[...ab].sort(),['abSrc','abStar','abX']);
const quiet=()=>ev(()=>[X.held.size,X.ringing.size,X.mode,X.G===null]);
await ev(()=>{P[0].axes=[0,-1,0,0];H([14,12,2,3,6])});await w(150);await p.keyboard.down('KeyD');await w();T('no notes while open',await quiet(),[0,0,'about',true]);await p.keyboard.up('KeyD');await ev(()=>{P[0].axes=[0,0,0,0]});await H([]);
await ev(()=>{window.opened=[];window.realOpen=window.open;window.open=(u,t)=>{opened.push([u,t]);return null};document.getElementById('abStar').focus()});await tap(0);
T('gamepad opens link in new tab',await ev(()=>opened),[[URL_,'_blank']]);T('blocked tab explained',await p.isVisible('#abM'));await shot('about-blocked');await ev(()=>{window.open=realOpen});
await tap(1);T('B closes, focus returns',[await abt(),await mode(),await id()],[false,'home','infoBtn']);
await tap(0);await tap(9);T('Menu closes',await abt(),false);
await p.keyboard.press('Enter');T('Enter opens',await abt(),true);await p.keyboard.press('Escape');T('Esc closes',await abt(),false);
await c.route('https://github.com/**',r=>r.fulfill({body:'ok'}));
T('About text',(await p.textContent('#about .ld')).includes('gamepads, keyboards and touchscreens'));
for(const [vw,vh] of [[320,568],[360,640],[390,844],[568,320],[640,360],[844,390]]){
  await p.setViewportSize({width:vw,height:vh});await w(120);
  T('header fits '+vw+'x'+vh,await ev(()=>{const h=document.querySelector('header'),b=[...h.children].filter(e=>!e.hidden).map(e=>e.getBoundingClientRect());return h.scrollWidth<=innerWidth&&b.at(-1).right<=innerWidth&&b.every((r,i)=>!i||r.left>=b[i-1].right-1)}));
  await p.tap('#infoBtn');const g=await ev(()=>{const b=document.querySelector('#about .box'),r=b.getBoundingClientRect();return{open:!document.getElementById('about').hidden,fits:r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight,scroll:b.scrollHeight-b.clientHeight,small:[...b.querySelectorAll('a,button')].filter(e=>e.getBoundingClientRect().height<44).length}});
  T('About fits '+vw+'x'+vh,g,{open:true,fits:true,scroll:0,small:0});await shot('about-'+vw);
  if(vw===844){await p.setViewportSize({width:390,height:844});await w(120);T('stays open on rotation',await abt());await p.setViewportSize({width:844,height:390});await w(120)}
  if(vw%4)await p.touchscreen.tap(4,vh-4);else await p.tap('#abX');await w();T('touch closes '+vw,await abt(),false);
}
await p.tap('#infoBtn');for(const s of ['#abStar','#abSrc']){const [n]=await Promise.all([c.waitForEvent('page'),p.tap(s)]);await n.waitForLoadState();T('touch opens new tab '+s,n.url(),URL_);await n.close();await w()}
T('game page stayed',[await mode(),p.url().startsWith('file:')],['about',true]);await p.tap('#abX');await w();
await ev(()=>{navigator.getGamepads=()=>{throw new DOMException('x','SecurityError')}});await w(100);console.log('   blocked:',await p.textContent('#note'));
console.log({ok,bad,errs,screenshots:OUT});await b.close();if(bad||errs.length)process.exit(1);
})().catch(e=>{console.error(e);process.exit(1)});
