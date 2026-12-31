'use strict';
// Visual matching uses the same Hebrew Unicode letters drawn in two independent fonts.
// Every standard letter and all five final forms are in the reference chart.
const handwritingStandard=Array.from('אבגדהוזחטיכלמנסעפצקרשת');
const handwritingFinals=Array.from('ךםןףץ');
const handwritingAlphabet=[
 ['א','אלף'],['ב','בית'],['ג','גימל'],['ד','דלת'],['ה','הא'],
 ['ו','וו'],['ז','זין'],['ח','חית'],['ט','טית'],['י','יוד'],
 ['כ','כף'],['ך','כף סופית'],['ל','למד'],['מ','מם'],['ם','מם סופית'],
 ['נ','נון'],['ן','נון סופית'],['ס','סמך'],['ע','עין'],['פ','פא'],['ף','פא סופית'],
 ['צ','צדי'],['ץ','צדי סופית'],['ק','קוף'],['ר','ריש'],['ש','שין'],['ת','תו']
];
const handwritingLetters=handwritingAlphabet.map(([letter])=>letter);
const handwritingNames=new Map(handwritingAlphabet);
const handwritingGame={direction:'print',round:[],index:0,firstTry:[]};
const handwritingScriptLabel=style=>style==='hand'?'כתב':'דפוס';
const handwritingOther=style=>style==='hand'?'print':'hand';
function handwritingGlyph(letter,style){
 return `<span class="handwriting-glyph glyph-${style}" aria-hidden="true">${letter}</span>`;
}
function buildHandwritingRound(){
 // Ten unique prompts, with two final forms so they receive regular practice.
 return shuffled([...shuffled(handwritingStandard).slice(0,8),...shuffled(handwritingFinals).slice(0,2)]).map(answer=>({
  answer,choices:shuffled([answer,...shuffled(handwritingLetters.filter(letter=>letter!==answer)).slice(0,2)])
 }));
}
function stopHandwritingSounds(){
 clearGameTransition();
 window.speechSynthesis?.cancel();
 stopListeningAudio();
 stopAnswerFeedback();
}
async function showHandwritingMenu(){
 stopHandwritingSounds();
 app.innerHTML=`<section class="results card"><h1 tabindex="-1">דפוס וכתב יד ✎</h1><p role="status">מכינים את אותיות הכתב…</p><button class="secondary" id="handwriting-loading-home">לכל המשחקים</button></section>`;
 const screen=app.firstElementChild;
 screen.querySelector('h1').focus();
 screen.querySelector('#handwriting-loading-home').onclick=chooseGame;
 // Do not show a print fallback as though it were handwriting if the font failed.
 try{
  const fonts=await document.fonts.load('64px "Gveret Levin"',handwritingLetters.join(''));
  if(!fonts.some(font=>font.status==='loaded'))throw new Error('Handwriting font not loaded');
 }catch(_){
  if(app.firstElementChild!==screen)return;
  screen.querySelector('[role=status]').textContent='לא הצלחנו לטעון את אותיות הכתב. אפשר לנסות שוב.';
  const retry=document.createElement('button');
  retry.className='primary';retry.textContent='נסו שוב';retry.onclick=showHandwritingMenu;
  screen.insertBefore(retry,screen.querySelector('#handwriting-loading-home'));
  return;
 }
 if(app.firstElementChild!==screen)return;
 renderHandwritingMenu();
}
function renderHandwritingMenu(){
 stopHandwritingSounds();
 app.innerHTML=`<section class="results card"><span class="eyebrow">שתי צורות, אותה האות</span><h1 tabindex="-1">דפוס וכתב יד ✎</h1><p>מכירים את צורות האותיות ומוצאים את הזוג המתאים. בכל משחק 10 אותיות, כולל אותיות סופיות.</p>
 <div class="mode-options handwriting-modes">
 <button type="button" class="mode-card" data-hand-direction="print"><div class="handwriting-pair" aria-hidden="true">${handwritingGlyph('א','print')}<span>←</span>${handwritingGlyph('א','hand')}</div><strong>מדפוס לכתב</strong><small>מוצאים את האות בכתב יד</small></button>
 <button type="button" class="mode-card" data-hand-direction="hand"><div class="handwriting-pair" aria-hidden="true">${handwritingGlyph('מ','hand')}<span>←</span>${handwritingGlyph('מ','print')}</div><strong>מכתב לדפוס</strong><small>מוצאים את האות בדפוס</small></button>
 <button type="button" class="mode-card handwriting-reference" id="handwriting-chart"><span aria-hidden="true">📚</span><strong>לוח האותיות</strong><small>כל האותיות בדפוס ובכתב, זו לצד זו</small></button></div><button class="secondary" id="handwriting-games">לכל המשחקים</button></section>`;
 app.querySelector('h1').focus();
 app.querySelectorAll('[data-hand-direction]').forEach(button=>button.onclick=()=>startHandwritingGame(button.dataset.handDirection));
 app.querySelector('#handwriting-chart').onclick=showHandwritingChart;
 app.querySelector('#handwriting-games').onclick=chooseGame;
}
function showHandwritingChart(){
 stopHandwritingSounds();
 app.innerHTML=`<section class="results card handwriting-chart"><span class="eyebrow">אותיות א–ת וחמש אותיות סופיות</span><h1 tabindex="-1">לוח האותיות שלי</h1><p>מסתכלים על כל אות בשתי הצורות.</p>
 <div class="handwriting-grid">${handwritingAlphabet.map(([letter,name])=>`<div class="handwriting-card" aria-label="${name} בדפוס ובכתב"><strong>${name}</strong><div class="handwriting-pair"><div><small>דפוס</small>${handwritingGlyph(letter,'print')}</div><div><small>כתב</small>${handwritingGlyph(letter,'hand')}</div></div></div>`).join('')}</div>
 <div class="actions"><button class="primary" id="handwriting-practice">בואו נשחק!</button><button class="secondary" id="handwriting-chart-back">חזרה</button></div></section>`;
 app.querySelector('#handwriting-practice').onclick=()=>startHandwritingGame('print');
 app.querySelector('#handwriting-chart-back').onclick=renderHandwritingMenu;
 app.querySelector('h1').focus();
}
function startHandwritingGame(direction){
 if(direction!=='print'&&direction!=='hand')return;
 stopHandwritingSounds();
 handwritingGame.direction=direction;handwritingGame.index=0;
 handwritingGame.firstTry=[];handwritingGame.round=buildHandwritingRound();
 renderHandwritingQuestion();
}
function renderHandwritingQuestion(){
 stopHandwritingSounds();
 const q=handwritingGame.round[handwritingGame.index];
 const direction=handwritingGame.direction,target=handwritingOther(direction);
 const ordinal=handwritingGame.index+1,total=handwritingGame.round.length;
 let attempts=0,solved=false;
 app.innerHTML=`<section class="game handwriting-game"><div class="topline"><span>${escapeHtml(state.name)} · דפוס וכתב יד</span><span>אות ${ordinal} מתוך ${total}</span></div>
 <div class="progress" aria-label="אות ${ordinal} מתוך ${total}">${handwritingGame.round.map((_,i)=>`<i class="${i<handwritingGame.index?'done':i===handwritingGame.index?'current':''}"></i>`).join('')}</div>
 <div class="card question-card"><span class="eyebrow">${handwritingScriptLabel(direction)} ↔ ${handwritingScriptLabel(target)}</span><h2 tabindex="-1">איזו אות מתאימה ב${handwritingScriptLabel(target)}?</h2>
 <div class="handwriting-prompt" role="img" aria-label="${handwritingNames.get(q.answer)} ב${handwritingScriptLabel(direction)}"><small>${handwritingScriptLabel(direction)}</small>${handwritingGlyph(q.answer,direction)}</div>
 <p class="hint">אות אחת יכולה להיראות שונה בכתב ובדפוס.</p>
 <div class="answers handwriting-answers" role="group" aria-label="בחירת אות ב${handwritingScriptLabel(target)}">${q.choices.map((letter)=>`<button type="button" class="letter" data-hand-letter="${letter}" aria-label="${handwritingNames.get(letter)} ב${handwritingScriptLabel(target)}">${handwritingGlyph(letter,target)}</button>`).join('')}</div>
 <div class="feedback" role="status" aria-live="polite">${personalized('בחר את האות המתאימה.','בחרי את האות המתאימה.')}</div>
 <button type="button" class="primary next" id="handwriting-next" hidden>${ordinal===total?'לסיכום ההצלחות':'לאות הבאה ✦'}</button></div>
 <button type="button" class="text-button" id="handwriting-home">חזרה לדפוס וכתב</button></section>`;
 const screen=app.firstElementChild;
 const buttons=Array.from(screen.querySelectorAll('[data-hand-letter]'));
 const feedback=screen.querySelector('.feedback'),next=screen.querySelector('#handwriting-next');
 buttons.forEach(button=>button.onclick=()=>{
  if(solved||button.disabled||app.firstElementChild!==screen)return;
  attempts++;
  const correct=button.dataset.handLetter===q.answer;
  playAnswerFeedback(correct);
  if(!correct){
   button.classList.add('wrong');button.disabled=true;
   feedback.textContent='ניסיון טוב! נסו להתאים אות אחרת.';
   const remaining=buttons.find(choice=>!choice.disabled);remaining?.focus();
   return;
  }
  solved=true;handwritingGame.firstTry.push(attempts===1);
  buttons.forEach(choice=>choice.disabled=true);button.classList.add('correct');
  feedback.classList.add('good');
  feedback.textContent=`כל הכבוד, ${state.name}! זו האות ${handwritingNames.get(q.answer)}.`;
  next.hidden=false;next.focus();
 });
 next.onclick=()=>{
  if(!solved||app.firstElementChild!==screen)return;
  handwritingGame.index++;
  handwritingGame.index===total?showHandwritingResults():renderHandwritingQuestion();
 };
 screen.querySelector('#handwriting-home').onclick=renderHandwritingMenu;
 screen.querySelector('h2').focus();
}
function showHandwritingResults(){
 stopHandwritingSounds();
 const total=handwritingGame.round.length,first=handwritingGame.firstTry.filter(Boolean).length;
 app.innerHTML=`<section class="results card"><div class="medal" aria-hidden="true">🌟</div><span class="eyebrow">התאמנו דפוס לכתב!</span><h1 tabindex="-1">כל הכבוד, ${escapeHtml(state.name)}!</h1><p>מצאת את הזוג המתאים לכל ${total} האותיות.</p><div class="stats"><div class="stat"><strong>${first} מתוך ${total}</strong>אותיות שזיהית בניסיון הראשון</div></div>
 <div class="result-list">${handwritingGame.round.map((q,i)=>`<div class="result-item hand-result-item"><div class="handwriting-pair" aria-label="${handwritingNames.get(q.answer)}">${handwritingGlyph(q.answer,'print')}${handwritingGlyph(q.answer,'hand')}</div><div><strong>${handwritingNames.get(q.answer)}</strong><small>${handwritingGame.firstTry[i]?'✓ הצלחה בניסיון הראשון!':'♡ הצלחה אחרי תרגול!'}</small></div></div>`).join('')}</div>
 <div class="actions"><button class="primary" id="handwriting-replay">שוב באותו משחק</button><button class="secondary" id="handwriting-change">בחירת משחק דפוס וכתב</button><button class="secondary" id="handwriting-all">לכל המשחקים</button></div></section>`;
 app.querySelector('#handwriting-replay').onclick=()=>startHandwritingGame(handwritingGame.direction);
 app.querySelector('#handwriting-change').onclick=renderHandwritingMenu;
 app.querySelector('#handwriting-all').onclick=chooseGame;
 app.querySelector('h1').focus();
}
