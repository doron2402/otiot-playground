'use strict';
/** @typedef {{word:string,asset:string}} MissingWord */
/** Every word has at least three letters, so all difficulty levels hide exactly their stated count. @type {MissingWord[]} */
const missingWords=[{word:'עוגה',asset:'cake'},{word:'חתול',asset:'cat'},{word:'כלב',asset:'dog'},{word:'פרפר',asset:'butterfly'},{word:'בית',asset:'house'},{word:'תפוח',asset:'apple'},{word:'פיל',asset:'elephant'},{word:'פרח',asset:'flower'},{word:'בלון',asset:'balloon'},{word:'תות',asset:'strawberry'}];
missingWords.push(...[{"word": "ארנב", "asset": "word-1f430"}, {"word": "אריה", "asset": "word-1f981"}, {"word": "קוף", "asset": "word-1f435"}, {"word": "פרה", "asset": "word-1f42e"}, {"word": "פנדה", "asset": "word-1f43c"}, {"word": "קואלה", "asset": "word-1f428"}, {"word": "נמר", "asset": "word-1f42f"}, {"word": "שועל", "asset": "word-1f98a"}, {"word": "ברווז", "asset": "word-1f986"}, {"word": "ינשוף", "asset": "word-1f989"}, {"word": "נחש", "asset": "word-1f40d"}, {"word": "דבורה", "asset": "word-1f41d"}, {"word": "חילזון", "asset": "word-1f40c"}, {"word": "גירפה", "asset": "word-1f992"}, {"word": "זברה", "asset": "word-1f993"}, {"word": "פינגווין", "asset": "word-1f427"}, {"word": "אפרוח", "asset": "word-1f424"}, {"word": "תרנגולת", "asset": "word-1f414"}, {"word": "ציפור", "asset": "word-1f426"}, {"word": "תמנון", "asset": "word-1f419"}, {"word": "סרטן", "asset": "word-1f980"}, {"word": "דולפין", "asset": "word-1f42c"}, {"word": "כריש", "asset": "word-1f988"}, {"word": "אגס", "asset": "word-1f350"}, {"word": "תפוז", "asset": "word-1f34a"}, {"word": "לימון", "asset": "word-1f34b"}, {"word": "בננה", "asset": "word-1f34c"}, {"word": "אבטיח", "asset": "word-1f349"}, {"word": "ענבים", "asset": "word-1f347"}, {"word": "אפרסק", "asset": "word-1f351"}, {"word": "אננס", "asset": "word-1f34d"}, {"word": "גזר", "asset": "word-1f955"}, {"word": "תירס", "asset": "word-1f33d"}, {"word": "פטרייה", "asset": "word-1f344"}, {"word": "גלידה", "asset": "word-1f366"}, {"word": "פיצה", "asset": "word-1f355"}, {"word": "מכונית", "asset": "word-1f697"}, {"word": "אוטובוס", "asset": "word-1f68c"}, {"word": "כבאית", "asset": "word-1f692"}, {"word": "טרקטור", "asset": "word-1f69c"}, {"word": "קטר", "asset": "word-1f682"}, {"word": "מסוק", "asset": "word-1f681"}, {"word": "מטוס", "asset": "word-2708"}, {"word": "אופניים", "asset": "word-1f6b2"}, {"word": "מתנה", "asset": "word-1f381"}, {"word": "עפיפון", "asset": "word-1fa81"}, {"word": "רובוט", "asset": "word-1f916"}, {"word": "כתר", "asset": "word-1f451"}, {"word": "קקטוס", "asset": "word-1f335"}, {"word": "דקל", "asset": "word-1f334"}]);
/** Sample without replacement; replay starts a fresh independent round. */
function selectMissingRound(){return shuffled(missingWords).slice(0,10);}
/** @type {{level:number,index:number,attempts:number[],words:MissingWord[]}} */
const missingGame={level:1,index:0,attempts:[],words:[]};
/** @template T @param {T[]} values @returns {T[]} */
function shuffled(values){
 const result=[...values];
 for(let i=result.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
 return result;
}
/** @param {MissingWord} item @param {number} level */
function makeMissingQuestion(item,level){
 const letters=Array.from(item.word);
 const holes=shuffled(letters.map((_,index)=>index)).slice(0,level).sort((a,b)=>a-b);
 const correctLetters=[...new Set(holes.map(index=>letters[index]))];
 const distractors=shuffled(Array.from('אבגדהוזחטיכלמנסעפצקרשתןםףךץ').filter(letter=>!correctLetters.includes(letter))).slice(0,3);
 return {letters,holes,choices:shuffled([...correctLetters,...distractors])};
}
function showMissingLevels(){
 clearGameTransition();
 window.speechSynthesis?.cancel();
 app.innerHTML=`<section class="results card"><span class="eyebrow">מגלים את האות הנעלמת</span><h1 tabindex="-1">איזו רמה נבחר?</h1><p>תמונה, מילה ואותיות שמחכות לחזור למקום.<br>בכל משחק 10 מילים אקראיות מתוך ${missingWords.length} מילים!</p><div class="level-options">${[{level:1,title:'קל',text:'אות אחת חסרה',icon:'🌱'},{level:2,title:'בינוני',text:'שתי אותיות חסרות',icon:'🌿'},{level:3,title:'מאתגר',text:'שלוש אותיות חסרות',icon:'🌳'}].map(l=>`<button class="level-card" data-level="${l.level}"><span aria-hidden="true">${l.icon}</span><strong>${l.title}</strong><small>${l.text}</small></button>`).join('')}</div><button class="secondary" id="missing-games">לכל המשחקים</button></section>`;
 app.querySelector('h1').focus();
 app.querySelectorAll('[data-level]').forEach(button=>button.onclick=()=>startMissingGame(Number(button.dataset.level)));
 app.querySelector('#missing-games').onclick=chooseGame;
}
/** @param {number} level */
function startMissingGame(level){
 if(![1,2,3].includes(level))return;
 clearGameTransition();missingGame.level=level;missingGame.index=0;missingGame.attempts=[];missingGame.words=selectMissingRound();renderMissingQuestion();
}
function renderMissingQuestion(){
 clearGameTransition();
 const item=missingGame.words[missingGame.index],question=makeMissingQuestion(item,missingGame.level);
 /** @type {Record<number,string>} */
 const answers={};let selected=question.holes[0],attempts=0,solved=false;
 const levelLabel=['','קל','בינוני','מאתגר'][missingGame.level];
 app.innerHTML=`<section class="game missing-game"><div class="topline"><span>${escapeHtml(state.name)} · רמה: ${levelLabel}</span><span>מילה ${missingGame.index+1} מתוך 10</span></div><div class="progress" aria-label="מילה ${missingGame.index+1} מתוך 10">${missingGame.words.map((_,i)=>`<i class="${i<missingGame.index?'done':i===missingGame.index?'current':''}"></i>`).join('')}</div><div class="card question-card"><span class="eyebrow">${missingGame.level===1?'אות אחת נעלמה!':missingGame.level===2?'שתי אותיות נעלמו!':'שלוש אותיות נעלמו!'}</span><h2 tabindex="-1">נשלים את המילה?</h2><div class="picture"><img src="assets/${item.asset}.svg" alt="${item.word}"></div><button class="listen" id="missing-listen">♫ לשמוע את המילה</button><div class="word-slots" role="group" aria-label="המילה להשלמה, מימין לשמאל">${question.letters.map((letter,index)=>question.holes.includes(index)?`<button class="word-slot blank" data-slot="${index}" aria-label="מקום ${index+1}, אות חסרה" aria-pressed="${index===selected}">?</button>`:`<span class="word-slot fixed" aria-label="מקום ${index+1}, האות ${letter}">${letter}</span>`).join('')}</div><p class="hint">בוחרים משבצת ואז אות. אפשר לבחור באותה אות יותר מפעם אחת.</p><div class="missing-choices" role="group" aria-label="אותיות לבחירה">${question.choices.map(letter=>`<button class="letter missing-letter" data-letter="${letter}" aria-label="האות ${letter}">${letter}</button>`).join('')}</div><div class="feedback" role="status" aria-live="polite">${personalized('בחר','בחרי')} אות למשבצת המסומנת.</div><div class="actions"><button class="secondary" id="erase-letter">מחיקת האות שבחרתי</button></div></div><button class="text-button" id="change-level">לבחירת רמה אחרת</button></section>`;
 const feedback=app.querySelector('.feedback');
 const refresh=()=>{
  app.querySelectorAll('[data-slot]').forEach(button=>{const index=Number(button.dataset.slot);button.textContent=answers[index]||'?';button.setAttribute('aria-pressed',String(index===selected&&!solved));button.setAttribute('aria-label',`מקום ${index+1}, ${answers[index]?'האות '+answers[index]:'אות חסרה'}`);button.disabled=solved;});
  app.querySelector('#erase-letter').disabled=solved||!answers[selected];
 };
 app.querySelectorAll('[data-slot]').forEach(button=>button.onclick=()=>{selected=Number(button.dataset.slot);refresh();});
 app.querySelectorAll('[data-letter]').forEach(button=>button.onclick=()=>{
  if(solved)return;
  answers[selected]=button.dataset.letter;
  const slot=app.querySelector(`[data-slot="${selected}"]`);slot.classList.remove('incorrect','correct-slot');
  const empty=question.holes.find(index=>!answers[index]);if(empty!==undefined)selected=empty;
  feedback.textContent='ממשיכים למשבצת הבאה!';refresh();if(empty===undefined)checkWord();
 });
 app.querySelector('#erase-letter').onclick=()=>{delete answers[selected];app.querySelector(`[data-slot="${selected}"]`).classList.remove('incorrect','correct-slot');refresh();};
 const checkWord=()=>{
  if(solved||question.holes.some(index=>!answers[index]))return;
  attempts++;
  const wrong=question.holes.filter(index=>answers[index]!==question.letters[index]);
  playAnswerFeedback(wrong.length===0);
  question.holes.forEach(index=>{const slot=app.querySelector(`[data-slot="${index}"]`);slot.classList.toggle('incorrect',wrong.includes(index));slot.classList.toggle('correct-slot',!wrong.includes(index));});
  if(wrong.length){selected=wrong[0];feedback.textContent='ניסיון טוב! ננסה שוב את המשבצות הכתומות. האותיות הנכונות כבר במקום.';refresh();return;}
  solved=true;missingGame.attempts.push(attempts);
  feedback.classList.add('good');feedback.textContent=`כל הכבוד, ${state.name}! השלמת את המילה ${item.word}!`;
  app.querySelectorAll('[data-letter]').forEach(button=>button.disabled=true);
  app.querySelector('#erase-letter').hidden=true;refresh();
  scheduleGameTransition(()=>{window.speechSynthesis?.cancel();missingGame.index++;missingGame.index===missingGame.words.length?showMissingResults():renderMissingQuestion();});
 };
 app.querySelector('#change-level').onclick=showMissingLevels;
 const listen=app.querySelector('#missing-listen');listen.hidden=!('speechSynthesis' in window);
 listen.onclick=()=>{stopAnswerFeedback();window.speechSynthesis.cancel();const speech=new SpeechSynthesisUtterance(item.word);speech.lang='he-IL';speech.rate=.8;speech.onerror=()=>{feedback.textContent='ההקראה אינה זמינה כאן. אפשר לבקש ממבוגר לומר מה בתמונה.';};window.speechSynthesis.speak(speech);};
 refresh();app.querySelector('h2').focus();
}
function showMissingResults(){
 clearGameTransition();
 const firstTry=missingGame.attempts.filter(count=>count===1).length;
 app.innerHTML=`<section class="results card"><div class="medal" aria-hidden="true">🌟</div><h1 tabindex="-1">כל הכבוד, ${escapeHtml(state.name)}!</h1><p>השלמת את כל 10 המילים ברמת ${['','קל','בינוני','מאתגר'][missingGame.level]}!</p><div class="stats"><div class="stat"><strong>${firstTry} מתוך 10</strong>מילים שהשלמת בניסיון הראשון</div><div class="stat"><strong>${10*missingGame.level}</strong>אותיות שהחזרת למקום</div></div><h2>ההצלחות שלך</h2><div class="result-list">${missingGame.words.map((item,index)=>`<div class="result-item"><img src="assets/${item.asset}.svg" alt=""><div><strong>${item.word}</strong><small>${missingGame.attempts[index]===1?'✓ הצלחה בניסיון הראשון!':'✓ הצלחה אחרי תרגול והתמדה!'}</small></div></div>`).join('')}</div><div class="actions"><button class="primary" id="missing-replay">שוב באותה רמה</button><button class="secondary" id="missing-levels">לבחירת רמה</button><button class="secondary" id="missing-home">לכל המשחקים</button></div></section>`;
 app.querySelector('#missing-replay').onclick=()=>startMissingGame(missingGame.level);app.querySelector('#missing-levels').onclick=showMissingLevels;app.querySelector('#missing-home').onclick=chooseGame;app.querySelector('h1').focus();
}
