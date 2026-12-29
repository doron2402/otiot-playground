'use strict';
// Use letter names, not individual phonemes: several Hebrew letters share a sound.
const listeningLetters = [
 ['א','אָלֶף'], ['ב','בֵּית'], ['ג','גִּימֶל'], ['ד','דָּלֶת'], ['ה','הֵא'],
 ['ו','וָו'], ['ז','זַיִן'], ['ח','חֵית'], ['ט','טֵית'], ['י','יוֹד'],
 ['כ','כַּף'], ['ל','לָמֶד'], ['מ','מֵם'], ['נ','נוּן'], ['ס','סָמֶךְ'],
 ['ע','עַיִן'], ['פ','פֵּא'], ['צ','צָדִי'], ['ק','קוֹף'], ['ר','רֵישׁ'],
 ['ש','שִׁין'], ['ת','תָּו']
];
const listeningGame={round:[], index:0, firstTry:[]};
let listeningAudio=null;
function stopListeningAudio(){if(listeningAudio){listeningAudio.pause();listeningAudio=null;}}
function buildListeningRound(){
 return shuffled(listeningLetters).slice(0,10).map(([answer,name])=>({
  answer,name,audio:'assets/letter-audio/'+String(listeningLetters.findIndex(([letter])=>letter===answer)+1).padStart(2,'0')+'.mp3?v=noa4',choices:shuffled([answer,...shuffled(listeningLetters.filter(([letter])=>letter!==answer)).slice(0,2).map(([letter])=>letter)])
 }));
}
function startListeningGame(){
 clearGameTransition();
 window.speechSynthesis?.cancel();stopListeningAudio();
 listeningGame.round=buildListeningRound();
 listeningGame.index=0;
 listeningGame.firstTry=[];
 renderListeningQuestion();
}
function renderListeningQuestion(){
 clearGameTransition();
 const q=listeningGame.round[listeningGame.index], number=listeningGame.index+1;
 let attempts=0, solved=false, speechToken=0;
 app.innerHTML=`<section class="game listening-game">
 <div class="topline"><span>${escapeHtml(state.name)} · מקשיבים לאותיות</span><span>אות ${number} מתוך 10</span></div>
 <div class="progress" aria-label="אות ${number} מתוך 10">${listeningGame.round.map((_,i)=>`<i class="${i<listeningGame.index?'done':i===listeningGame.index?'current':''}"></i>`).join('')}</div>
 <div class="card question-card"><span class="eyebrow">מקשיבים ומזהים</span><h2 tabindex="-1">איזו אות אנחנו שומעים?</h2>
 <button type="button" class="sound-prompt" id="letter-listen" aria-label="השמעת שם האות"><span aria-hidden="true">🔊</span><strong>לשמוע שוב</strong></button>
 <p class="hint">מקשיבים לשם האות ובוחרים את האות ששמענו.</p>
 <div class="answers sound-answers" role="group" aria-label="בחירת האות ששמענו">${q.choices.map(letter=>`<button type="button" class="letter" data-sound-letter="${letter}" aria-label="האות ${letter}" disabled>${letter}</button>`).join('')}</div>
 <div class="feedback" role="status" aria-live="polite">לחצו על הרמקול כדי לשמוע את האות.</div>
 <button type="button" class="primary next" id="sound-next" hidden>${number===10?'לסיכום ההצלחות':'לאות הבאה ✦'}</button>
 </div><button type="button" class="text-button" id="sound-home">לכל המשחקים</button></section>`;
 const screen=app.firstElementChild, feedback=screen.querySelector('.feedback'), listen=screen.querySelector('#letter-listen');
 const choices=Array.from(screen.querySelectorAll('[data-sound-letter]'));
 const active=()=>app.firstElementChild===screen&&!solved;
 function unavailable(){
  if(!active())return;
  listen.classList.remove('speaking');
  feedback.textContent='לא הצלחנו להשמיע את האות. בדקו שהקול פעיל ואז נסו שוב.';
  listen.setAttribute('aria-busy','false');
 }
 function speakLetter(){
  if(!active())return;
  const token=++speechToken;
  stopListeningAudio();stopAnswerFeedback();
  const clip=new Audio(q.audio);
  listeningAudio=clip;
  const current=()=>active()&&token===speechToken;
  listen.setAttribute('aria-busy','true');
  listen.classList.add('speaking');
  clip.onplaying=()=>{if(current())feedback.textContent='מקשיבים…';};
  clip.onended=()=>{
   if(!current())return;
   listeningAudio=null;listen.classList.remove('speaking');listen.setAttribute('aria-busy','false');
   choices.forEach(button=>{if(!button.classList.contains('wrong'))button.disabled=false;});
   feedback.textContent=personalized('בחר את האות ששמעת.','בחרי את האות ששמעת.');
  };
  clip.onerror=()=>{if(current())unavailable();};
  clip.play().catch(()=>{if(current())unavailable();});
 }
 listen.onclick=speakLetter;
 choices.forEach(button=>button.onclick=()=>{
  if(!active()||button.disabled)return;
  attempts++;
  speechToken++;stopListeningAudio();
  listen.classList.remove('speaking');listen.setAttribute('aria-busy','false');
  playAnswerFeedback(button.dataset.soundLetter===q.answer);
  if(button.dataset.soundLetter!==q.answer){
   button.classList.add('wrong');button.disabled=true;
   feedback.textContent='ניסיון טוב! אפשר לשמוע שוב ולנסות אות אחרת.';
   return;
  }
  solved=true;speechToken++;stopListeningAudio();
  listeningGame.firstTry.push(attempts===1);
  choices.forEach(choice=>{choice.disabled=true;});
  button.classList.add('correct');feedback.classList.add('good');
  feedback.textContent=`כל הכבוד, ${state.name}! זאת האות ${q.answer}!`;
  listen.disabled=true;listen.classList.remove('speaking');listen.setAttribute('aria-busy','false');
  const next=screen.querySelector('#sound-next');next.hidden=false;next.focus();
 });
 screen.querySelector('#sound-next').onclick=()=>{
  if(!solved)return;
  listeningGame.index++;
  listeningGame.index===listeningGame.round.length?showListeningResults():renderListeningQuestion();
 };
 screen.querySelector('#sound-home').onclick=()=>{speechToken++;stopListeningAudio();chooseGame();};
 screen.querySelector('h2').focus();
 // Playback is initiated by a user click; explicit replay also works if autoplay is blocked.
 speakLetter();
}
function showListeningResults(){
 clearGameTransition();stopListeningAudio();
 const firstTry=listeningGame.firstTry.filter(Boolean).length;
 app.innerHTML=`<section class="results card"><div class="medal" aria-hidden="true">🌟</div><span class="eyebrow">מסע ההקשבה הסתיים!</span><h1 tabindex="-1">כל הכבוד, ${escapeHtml(state.name)}!</h1><p>הקשבת לשמות של 10 אותיות וזיהית את כולן.</p><div class="stats"><div class="stat"><strong>${firstTry} מתוך 10</strong>אותיות שזיהית בניסיון הראשון</div></div><div class="result-list">${listeningGame.round.map((q,i)=>`<div class="result-item"><span class="sound-result-letter">${q.answer}</span><div><strong>${q.name}</strong><small>${listeningGame.firstTry[i]?'✓ הצלחה בניסיון הראשון!':'♡ הצלחה אחרי תרגול!'}</small></div></div>`).join('')}</div><div class="actions"><button class="primary" id="sound-replay">שוב באותו משחק</button><button class="secondary" id="sound-games">לכל המשחקים</button></div></section>`;
 app.querySelector('#sound-replay').onclick=startListeningGame;
 app.querySelector('#sound-games').onclick=chooseGame;
 app.querySelector('h1').focus();
}
