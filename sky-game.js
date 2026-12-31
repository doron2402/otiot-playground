'use strict';
// Familiar short words, grouped by their actual first Hebrew letter (not sound).
const skyWords={
 'א':['אריה','אוטו','אף','אבא'],'ב':['בית','בלון','בננה','בובה'],'ג':['גמל','גזר','גלידה','גינה'],'ד':['דג','דוב','דלת','דגל'],
 'ה':['הר','היפו','הגה','הד'],'ו':['ורד','וילון','ורוד','וופל'],'ז':['זברה','זנב','זית','זר'],'ח':['חתול','חלון','חלב','חמור'],
 'ט':['טווס','טלפון','טיפה','טלה'],'י':['יד','ים','ילד','ירח'],'כ':['כלב','כדור','כובע','כבש'],'ל':['לב','לחם','לימון','לילה'],
 'מ':['מים','מטריה','מילה','מתנה'],'נ':['נר','נחש','נעל','נוצה'],'ס':['סוס','סירה','ספר','סל'],'ע':['עוגה','עין','ענן','עץ'],
 'פ':['פיל','פרח','פרפר','פרה'],'צ':['צב','ציפור','צפרדע','צלחת'],'ק':['קוף','קשת','קיפוד','קובייה'],'ר':['רכבת','רגל','רימון','רוח'],
 'ש':['שמש','שעון','שולחן','שנה'],'ת':['תפוח','תות','תיק','תוף']
};
const skyAlphabet=Object.keys(skyWords);
function buildSkyRound(){
 return shuffled(skyAlphabet).slice(0,10).map(letter=>({letter,words:shuffled([shuffled(skyWords[letter])[0],...shuffled(skyAlphabet.filter(l=>l!==letter)).slice(0,2).map(l=>shuffled(skyWords[l])[0])])}));
}
const sky={style:'print',still:false,music:true,round:[],index:0,caught:[],stop:null};
// A tiny original procedural tune with sparse plucked tones. No samples or external network.
const skyTune=[60,64,67,69,67,64,62,65,69,67,65,62,60,65,64,67];
let skyContext=null,skyMusicTimer=null,skyActiveNotes=new Set(),skyTuneIndex=0;
function stopSkyMusic(){
 if(skyMusicTimer!==null){clearInterval(skyMusicTimer);skyMusicTimer=null;}
 for(const note of skyActiveNotes){try{note.stop();}catch(_){}}
 skyActiveNotes.clear();
}
function startSkyMusic(){
 if(!sky.music||skyMusicTimer!==null||document.hidden)return;
 try{
  const AudioContextType=window.AudioContext||window.webkitAudioContext;
  if(!AudioContextType)return;
  skyContext??=new AudioContextType();
  skyContext.resume().catch(()=>{});
  const play=()=>{
   if(skyContext.state!=='running')return;
   const now=skyContext.currentTime,osc=skyContext.createOscillator(),gain=skyContext.createGain();
   osc.type='sine';osc.frequency.value=440*2**((skyTune[skyTuneIndex++%skyTune.length]-69)/12);
   gain.gain.setValueAtTime(.001,now);gain.gain.linearRampToValueAtTime(.035,now+.025);gain.gain.exponentialRampToValueAtTime(.001,now+.32);
   osc.connect(gain);gain.connect(skyContext.destination);skyActiveNotes.add(osc);
   osc.onended=()=>{skyActiveNotes.delete(osc);osc.disconnect();gain.disconnect();};osc.start(now);osc.stop(now+.33);
  };
  play();skyMusicTimer=setInterval(play,440);
 }catch(_){stopSkyMusic();}
}
function stopSkyGame(){
 if(sky.stop){sky.stop();sky.stop=null;}
 stopSkyMusic();stopListeningAudio();stopAnswerFeedback();
}
async function showSkyMenu(){
 stopSkyGame();clearGameTransition();window.speechSynthesis?.cancel();
 app.innerHTML=`<section class="results card"><span class="eyebrow">מילים נופלות מהעננים</span><h1 tabindex="-1">מטר מילים ☁️</h1><p>תופסים את המילה שמתחילה באות המתאימה. 10 עננים, בלי לחץ ובלי לאבד נקודות!</p><p id="sky-load" role="status">מכינים את אותיות הכתב…</p><div class="mode-options sky-modes"><button class="mode-card" data-sky-style="print"><span class="glyph-print" aria-hidden="true">א</span><strong>מילים בדפוס</strong><small>אותיות דפוס ברורות</small></button><button class="mode-card" data-sky-style="hand" disabled><span aria-hidden="true" id="sky-hand-icon">✎</span><strong>מילים בכתב יד</strong><small>מתרגלים לקרוא כתב</small></button></div><label class="sky-setting"><input type="checkbox" id="sky-still"> בלי תנועה · מילים מחכות לי</label><label class="sky-setting"><input type="checkbox" id="sky-music"> מוזיקה נעימה</label><button class="secondary" id="sky-games">לכל המשחקים</button></section>`;
 const screen=app.firstElementChild;
 const still=screen.querySelector('#sky-still'),music=screen.querySelector('#sky-music');
 still.checked=sky.still||window.matchMedia('(prefers-reduced-motion: reduce)').matches;music.checked=sky.music;
 screen.querySelectorAll('[data-sky-style]').forEach(button=>button.onclick=()=>{sky.still=still.checked;sky.music=music.checked;startSkyGame(button.dataset.skyStyle);});
 screen.querySelector('#sky-games').onclick=chooseGame;
 screen.querySelector('h1').focus();
 try{
  const loaded=await document.fonts.load('48px "Gveret Levin"',Object.values(skyWords).flat().join(''));
  if(!loaded.some(f=>f.status==='loaded'))throw Error('font');
  if(app.firstElementChild!==screen)return;
  screen.querySelector('[data-sky-style=hand]').disabled=false;screen.querySelector('#sky-load').hidden=true;const icon=screen.querySelector('#sky-hand-icon');icon.className='glyph-hand';icon.textContent='א';
 }catch(_){if(app.firstElementChild===screen)screen.querySelector('#sky-load').textContent='לא הצלחנו לטעון כתב יד. אפשר לשחק בדפוס, או לחזור ולנסות שוב.';}
}
function startSkyGame(style){
 if(!['print','hand'].includes(style))return;
 stopSkyGame();sky.style=style;sky.index=0;sky.caught=[];sky.round=buildSkyRound();renderSkyWave();
}
function renderSkyWave(){
 stopSkyGame();const q=sky.round[sky.index],n=sky.index+1;
 let resolved=false,paused=false,frame=0,last=0,elapsed=0,duckTimer=0,clip=null,token=0;
 const duration=14000;
 app.innerHTML=`<section class="game sky-game"><div class="topline"><span id="sky-score">⭐ מילים שנתפסו: ${sky.caught.filter(Boolean).length}</span><span>ענן ${n} מתוך ${sky.round.length}</span></div><div class="progress" aria-label="ענן ${n} מתוך ${sky.round.length}">${sky.round.map((_,i)=>`<i class="${i<sky.index?'done':i===sky.index?'current':''}"></i>`).join('')}</div><div class="card sky-card"><h2 tabindex="-1">איזו מילה מתחילה באות הזאת?</h2><div class="sky-target"><span class="handwriting-glyph glyph-${sky.style}" role="img" aria-label="האות ${q.letter}">${q.letter}</span><button type="button" class="listen" id="sky-listen" aria-label="השמעת שם האות">🔊 לשמוע</button></div><div class="sky-field${sky.still?' still':''}" role="group" aria-label="מילים מהעננים"><div class="sky-scenery" aria-hidden="true">☁️ <span>☀️</span> ☁️</div><div class="sky-lanes">${q.words.map(word=>`<button type="button" class="sky-word glyph-${sky.style}" data-sky-word="${word}">${word}</button>`).join('')}</div><div class="sky-ground" aria-hidden="true">✿　✦　✿　✦　✿</div></div><div class="feedback" role="status" aria-live="polite">לחצו על המילה המתאימה.</div><button type="button" class="primary" id="sky-next" hidden>${n===10?'לסיכום ההצלחות':'לענן הבא ✦'}</button><div class="sky-controls"><button type="button" id="sky-pause" class="secondary" ${sky.still?'hidden':''}>⏸ הפסקה</button><button type="button" class="secondary" id="sky-motion">${sky.still?'להפעיל תנועה':'בלי תנועה'}</button><button type="button" class="secondary" id="sky-toggle-music" aria-pressed="${sky.music}">${sky.music?'♫ מוזיקה פעילה':'♫ מוזיקה כבויה'}</button><button type="button" class="text-button" id="sky-skip">לדלג על הענן</button></div></div><button type="button" class="text-button" id="sky-home">לכל המשחקים</button></section>`;
 const screen=app.firstElementChild,field=screen.querySelector('.sky-field'),lanes=screen.querySelector('.sky-lanes'),feedback=screen.querySelector('.feedback'),next=screen.querySelector('#sky-next'),pause=screen.querySelector('#sky-pause'),listen=screen.querySelector('#sky-listen'),buttons=[...screen.querySelectorAll('[data-sky-word]')];
 const active=()=>app.firstElementChild===screen;
 function quiet(){clearTimeout(duckTimer);stopSkyMusic();}
 function speakStop(){token++;if(clip){clip.pause();clip=null;}listen.setAttribute('aria-busy','false');}
 function resumeMusic(){if(active()&&!resolved&&!paused&&!clip&&sky.music&&!document.hidden)startSkyMusic();}
 function duck(){quiet();duckTimer=setTimeout(resumeMusic,400);}
 function stopFrame(){cancelAnimationFrame(frame);frame=0;last=0;}
 function renderPosition(){lanes.style.top=`${Math.min(1,elapsed/duration)*Math.max(0,field.clientHeight-lanes.offsetHeight-35)}px`;}
 function tick(time){
  if(!active()||resolved||paused||sky.still||document.hidden)return;
  if(last)elapsed+=Math.min(time-last,100);last=time;renderPosition();
  if(elapsed>=duration){finish(null);return;}frame=requestAnimationFrame(tick);
 }
 function restartFrame(){stopFrame();if(!resolved&&!paused&&!sky.still&&!document.hidden)frame=requestAnimationFrame(tick);}
 function finish(word){
  if(resolved||!active())return;resolved=true;stopFrame();quiet();speakStop();
  sky.caught.push(word);screen.querySelector('#sky-score').textContent=`⭐ מילים שנתפסו: ${sky.caught.filter(Boolean).length}`;const correct=q.words.find(w=>w.startsWith(q.letter));
  buttons.forEach(b=>{b.disabled=true;if(b.dataset.skyWord===correct)b.classList.add('correct');});
  if(word){playAnswerFeedback(true);feedback.classList.add('good');feedback.textContent=`מעולה! המילה ${word} מתחילה באות ${q.letter}.`;}
  else{feedback.textContent=`הענן עבר. המילה המתאימה היא ${correct}. ממשיכים!`;}
  next.hidden=false;next.focus();screen.querySelector('#sky-skip').hidden=true;pause.hidden=true;
 }
 function handleVisibility(){if(document.hidden){quiet();stopFrame();}else{restartFrame();resumeMusic();}}
 document.addEventListener('visibilitychange',handleVisibility);window.addEventListener('pagehide',stopSkyGame,{once:true});
 sky.stop=()=>{document.removeEventListener('visibilitychange',handleVisibility);window.removeEventListener('pagehide',stopSkyGame);stopFrame();quiet();speakStop();};
 buttons.forEach(b=>b.onclick=()=>{
  if(!active()||resolved||paused||b.disabled)return;
  const word=b.dataset.skyWord;
  if(word.startsWith(q.letter)){finish(word);return;}
  speakStop();duck();playAnswerFeedback(false);b.disabled=true;b.classList.add('wrong');feedback.textContent='כמעט! חפשו מילה אחרת.';
 });
 listen.onclick=()=>{
  if(resolved||paused)return;speakStop();quiet();stopAnswerFeedback();const current=++token;
  const audio=new Audio('assets/letter-audio/'+String(skyAlphabet.indexOf(q.letter)+1).padStart(2,'0')+'.mp3?v=noa4');clip=audio;listen.setAttribute('aria-busy','true');
  const done=()=>{if(current!==token)return;clip=null;listen.setAttribute('aria-busy','false');resumeMusic();};
  audio.onended=done;audio.onerror=done;audio.play().catch(done);
 };
 pause.onclick=()=>{if(resolved)return;paused=!paused;pause.textContent=paused?'▶ להמשיך':'⏸ הפסקה';buttons.forEach(b=>{b.disabled=paused||b.classList.contains('wrong');});if(paused){quiet();stopFrame();speakStop();}else{restartFrame();resumeMusic();}};
 screen.querySelector('#sky-motion').onclick=()=>{if(resolved)return;sky.still=!sky.still;field.classList.toggle('still',sky.still);screen.querySelector('#sky-motion').textContent=sky.still?'להפעיל תנועה':'בלי תנועה';paused=false;pause.hidden=sky.still;pause.textContent='⏸ הפסקה';buttons.forEach(b=>b.disabled=b.classList.contains('wrong'));elapsed=0;renderPosition();restartFrame();resumeMusic();};
 screen.querySelector('#sky-toggle-music').onclick=e=>{sky.music=!sky.music;e.currentTarget.setAttribute('aria-pressed',String(sky.music));e.currentTarget.textContent=sky.music?'♫ מוזיקה פעילה':'♫ מוזיקה כבויה';sky.music?resumeMusic():quiet();};
 screen.querySelector('#sky-skip').onclick=()=>finish(null);
 next.onclick=()=>{if(!resolved||!active())return;++sky.index;sky.index===sky.round.length?showSkyResults():renderSkyWave();};
 screen.querySelector('#sky-home').onclick=()=>{stopSkyGame();chooseGame();};
 screen.querySelector('h2').focus();renderPosition();restartFrame();resumeMusic();
}
function showSkyResults(){
 stopSkyGame();const count=sky.caught.filter(Boolean).length;
 app.innerHTML=`<section class="results card"><div class="medal" aria-hidden="true">🌈</div><h1 tabindex="-1">איזה מסע נפלא!</h1><p>תפסת ${count} מתוך ${sky.round.length} מילים. כל ענן הוא הזדמנות ללמוד!</p><div class="result-list">${sky.round.map((q,i)=>`<div class="result-item"><strong class="glyph-${sky.style}">${q.letter} · ${q.words.find(w=>w.startsWith(q.letter))}</strong><small>${sky.caught[i]?'⭐ מצאת!':'♡ נתרגל שוב'}</small></div>`).join('')}</div><div class="actions"><button class="primary" id="sky-replay">שוב באותו משחק</button><button class="secondary" id="sky-menu">בחירת דפוס או כתב</button><button class="secondary" id="sky-all">לכל המשחקים</button></div></section>`;
 app.querySelector('h1').focus();app.querySelector('#sky-replay').onclick=()=>startSkyGame(sky.style);app.querySelector('#sky-menu').onclick=showSkyMenu;app.querySelector('#sky-all').onclick=chooseGame;
}
