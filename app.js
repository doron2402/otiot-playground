'use strict';
/** @typedef {{word:string, asset:string, kind:'start'|'end', answer:string, choices:string[]}} Question */
/** @typedef {'start'|'end'} GameMode */
/** @type {{word:string, asset:string}[]} Shared pictures; each mode has its own ten questions. */
const pictures = [
 {word:'עוגה',asset:'cake'}, {word:'חתול',asset:'cat'},
 {word:'דג',asset:'fish'}, {word:'כלב',asset:'dog'},
 {word:'פרפר',asset:'butterfly'}, {word:'בית',asset:'house'},
 {word:'תפוח',asset:'apple'}, {word:'פיל',asset:'elephant'},
 {word:'פרח',asset:'flower'}, {word:'בלון',asset:'balloon'}
];
/** @type {Question[]} */
let questions = [];
/** @type {{name:string, gender:string, mode:GameMode, index:number, answers:string[]}} */
const state = {name:'',gender:'',mode:'start',index:0,answers:[]};
/** Derive the correct written letter, preserving final forms. @param {GameMode} mode @returns {Question[]} */
function buildQuestions(mode){
 return pictures.map((picture,index)=>{
  const answer=mode==='start'?picture.word[0]:picture.word.slice(-1);
  const distractors=['ג','ל','ב','ת','ק','ע','פ','ח'].filter(letter=>letter!==answer);
  const choices=distractors.slice(index%5,index%5+2);
  choices.splice(index%3,0,answer);
  return {...picture,kind:mode,answer,choices};
 });
}
const app = document.getElementById('app');
/** @type {ReturnType<typeof setTimeout>|null} */
let questionTimer=null;
function clearGameTransition(){if(questionTimer!==null){clearTimeout(questionTimer);questionTimer=null;}}
/** Leave encouragement visible briefly, and never advance a screen the player has left.
 * @param {()=>void} next
 */
function scheduleGameTransition(next){
 clearGameTransition();const screen=app.firstElementChild;
 questionTimer=setTimeout(()=>{questionTimer=null;if(app.firstElementChild===screen)next();},1300);
}
/** Escape user input before inserting it into presentation markup. @param {string} value */
const escapeHtml = value => value.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const personalized = (male,female) => state.gender === 'boy' ? male : female;
function welcome(){
 clearGameTransition();
 window.speechSynthesis?.cancel();
 app.innerHTML = `<section class="welcome"><div class="intro"><span class="eyebrow">הרפתקה קטנה בעברית</span><h1>אות אחת,<br>עולם של גילויים.</h1><p>מגלים אות פותחת, מזהים אות סוגרת,<br>ויוצרים ציורים בצבעים שאוהבים!</p><div class="art" aria-hidden="true"><span class="tile">א</span><span class="tile">ב</span><span class="tile">ג</span></div></div><form class="card"><h2 class="form-title">נעים להכיר!</h2><label for="name">מה השם שלך?</label><input id="name" type="text" placeholder="השם הפרטי שלי" maxlength="30" autocomplete="given-name" required><fieldset><legend>אני...</legend><div class="gender"><label><input type="radio" name="gender" value="boy" required> <span aria-hidden="true">👦</span> בן</label><label><input type="radio" name="gender" value="girl" required> <span aria-hidden="true">👧</span> בת</label></div></fieldset><button class="primary wide" type="submit">שחק ✦</button><p class="small">בלי שעון, בלי לחץ. יש זמן לחשוב.</p></form></section>`;
 app.querySelector('form').addEventListener('submit',event=>{event.preventDefault();const input=app.querySelector('#name');const name=input.value.trim();if(!name){input.setCustomValidity('מה השם שלך?');input.reportValidity();return;}state.name=name;state.gender=new FormData(event.currentTarget).get('gender').toString();chooseGame();});
 app.querySelector('#name').addEventListener('input',event=>event.target.setCustomValidity(''));
}
/** Mode selection is separate from the quiz; player details remain in memory. */
function chooseGame(){
 stopSkyGame();
 clearGameTransition();
 window.speechSynthesis?.cancel();
 app.innerHTML=`<section class="results card"><span class="eyebrow">עולם של אותיות וצבעים</span><h1 tabindex="-1">${escapeHtml(state.name)}, במה נשחק?</h1><p>10 שאלות בכל משחק אותיות, או זמן ליצור ולצבוע!</p><div class="mode-options"><button class="mode-card" data-mode="start"><span aria-hidden="true">✦</span><strong>באיזו אות מתחיל?</strong><small>מגלים את האות הראשונה במילה</small></button><button class="mode-card" data-mode="end"><span aria-hidden="true">★</span><strong>באיזו אות מסתיים?</strong><small>מגלים את האות האחרונה במילה</small></button><button class="mode-card missing-mode" id="missing"><span aria-hidden="true">🧩</span><strong>האות הנעלמת</strong><small>משלימים מילים בשלוש רמות</small></button><button class="mode-card listening-mode" id="listening"><span aria-hidden="true">🔊</span><strong>שומעים ובוחרים</strong><small>מקשיבים לשם האות ובוחרים אותה</small></button><button class="mode-card handwriting-mode" id="handwriting"><span aria-hidden="true">✎</span><strong>דפוס וכתב יד</strong><small>מתאימים את אותה האות בשתי הצורות</small></button><button class="mode-card sky-mode" id="sky"><span aria-hidden="true">☁️</span><strong>מטר מילים</strong><small>תופסים מילים שמתחילות באות הנכונה</small></button><button class="mode-card coloring-mode" id="coloring"><span aria-hidden="true">🎨</span><strong>מציירים בצבעים</strong><small>צובעים ציור או מציירים בדף חופשי</small></button></div></section>`;
 app.querySelector('h1').focus();
 app.querySelector('#coloring').onclick=showColoring;
 app.querySelector('#missing').onclick=showMissingLevels;
 app.querySelector('#listening').onclick=startListeningGame;
 app.querySelector('#handwriting').onclick=showHandwritingMenu;
 app.querySelector('#sky').onclick=showSkyMenu;
 app.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>startGame(button.dataset.mode)));
}
/** @param {GameMode} mode */
function startGame(mode){
 clearGameTransition();
 state.mode=mode;state.index=0;state.answers=[];
 questions=buildQuestions(mode);renderQuestion();
}
function renderQuestion(){
 clearGameTransition();
 const q=questions[state.index];
 app.innerHTML=`<section class="game"><div class="topline"><span>${escapeHtml(state.name)}, ${personalized('אתה מגלה אותיות!','את מגלה אותיות!')}</span><span>שאלה ${state.index+1} מתוך 10</span></div><div class="progress" aria-label="שאלה ${state.index+1} מתוך 10">${questions.map((_,i)=>`<i class="${i<state.index?'done':i===state.index?'current':''}"></i>`).join('')}</div><div class="card question-card"><span class="eyebrow">${q.kind==='start'?'מגלים את האות הראשונה':'מגלים את האות האחרונה'}</span><h2 tabindex="-1">באיזו אות המילה ${q.kind==='start'?'מתחילה':'מסתיימת'}?</h2><div class="picture"><img src="assets/${q.asset}.svg" alt="${q.word}"></div><button class="listen" type="button">♫ לשמוע את המילה</button><div class="answers" aria-label="בחירת אות">${q.choices.map(c=>`<button class="letter" aria-label="האות ${c}">${c}</button>`).join('')}</div><div class="feedback" role="status" aria-live="polite">${personalized('בחר','בחרי')} את האות המתאימה לתמונה.</div><button class="primary next" hidden>${state.index===9?'לסיכום ההצלחות':'לתמונה הבאה'}</button><p class="hint">גם כשמתבלבלים, לומדים משהו חדש.</p></div></section>`;
 app.querySelector('h2').focus();
 const listen=app.querySelector('.listen');
 if(!('speechSynthesis' in window)){listen.hidden=true;}else listen.addEventListener('click',()=>{stopAnswerFeedback();window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(q.word);utterance.lang='he-IL';utterance.rate=.8;utterance.onerror=()=>{app.querySelector('.feedback').textContent='ההקראה אינה זמינה כאן. אפשר לבקש ממבוגר לומר מה רואים בתמונה.';};window.speechSynthesis.speak(utterance);});
 app.querySelectorAll('.letter').forEach(button=>button.addEventListener('click',()=>answer(button.textContent)));
 app.querySelector('.next').addEventListener('click',()=>{window.speechSynthesis?.cancel();state.index++;state.index===questions.length?results():renderQuestion();});
}
/** Lock each question after one answer so the summary records actual first-choice success. @param {string} choice */
function answer(choice){
 if(state.answers[state.index]!==undefined)return;
 const q=questions[state.index];state.answers[state.index]=choice;const correct=choice===q.answer;playAnswerFeedback(correct);
 app.querySelectorAll('.letter').forEach(button=>{button.disabled=true;if(button.textContent===q.answer)button.classList.add('correct');else if(button.textContent===choice)button.classList.add('wrong');});
 const feedback=app.querySelector('.feedback');feedback.classList.toggle('good',correct);
 feedback.textContent=(correct?`כל הכבוד, ${state.name}! `:'ניסיון טוב! לומדים יחד: ')+`${q.word} ${q.kind==='start'?'מתחילה':'מסתיימת'} באות ${q.answer}${q.answer==='ן'?' (נו״ן סופית)':''}.`+(correct?' הצלחת!':' בפעם הבאה יהיה קל יותר.');
 app.querySelector('.next').hidden=correct;app.querySelector('.hint').hidden=true;
 if(correct)scheduleGameTransition(()=>{window.speechSynthesis?.cancel();state.index++;state.index===questions.length?results():renderQuestion();});
}
function results(){
 clearGameTransition();
 const correct=questions.filter((q,i)=>state.answers[i]===q.answer);

 app.innerHTML=`<section class="results card"><div class="medal" aria-hidden="true">🌟</div><span class="eyebrow">כל המסע מאחוריך!</span><h1 tabindex="-1">כל הכבוד, ${escapeHtml(state.name)}!</h1><p class="score">סיימת 10 שאלות וגילית עולם של אותיות.<br>${correct.length?`הצלחת לזהות ${correct.length} מתוך 10 אותיות!`:'היום תרגלנו 10 מילים חדשות. כל ניסיון עוזר ללמוד!'}</p><div class="stats"><div class="stat"><strong>${correct.length} מתוך 10</strong>${state.mode==='start'?'אותיות בתחילת המילה':'אותיות בסוף המילה'}</div></div><h2>הגילויים שלך במסע</h2><p>${personalized('אתה יכול להיות גאה במאמץ שלך.','את יכולה להיות גאה במאמץ שלך.')} נמשיך ללמוד יחד!</p><div class="result-list">${questions.map((q,i)=>`<div class="result-item"><img src="assets/${q.asset}.svg" alt=""><div><strong>${q.word}</strong> · ${q.kind==='start'?'אות פותחת':'אות סוגרת'}: ${q.answer}<small>${state.answers[i]===q.answer?'✓ הצלחת לזהות!':'♡ נתרגל יחד בפעם הבאה'}</small></div></div>`).join('')}</div><div class="actions"><button class="primary" id="again">שוב באותו משחק</button><button class="secondary" id="switch">לבחירת משחק אחר</button><button class="secondary" id="new">שחקן או שחקנית חדשים</button></div></section>`;
 app.querySelector('h1').focus();app.querySelector('#again').onclick=()=>startGame(state.mode);app.querySelector('#switch').onclick=chooseGame;app.querySelector('#new').onclick=welcome;
}
welcome();
