'use strict';
/** @typedef {{word:string,asset:string}} MissingWord */
/** Every word has at least three letters, so all difficulty levels hide exactly their stated count. @type {MissingWord[]} */
const missingWords=[{word:'עוגה',asset:'cake'},{word:'חתול',asset:'cat'},{word:'כלב',asset:'dog'},{word:'פרפר',asset:'butterfly'},{word:'בית',asset:'house'},{word:'תפוח',asset:'apple'},{word:'פיל',asset:'elephant'},{word:'פרח',asset:'flower'},{word:'בלון',asset:'balloon'},{word:'תות',asset:'strawberry'}];
/** @type {{level:number,index:number,attempts:number[]}} */
const missingGame={level:1,index:0,attempts:[]};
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
 window.speechSynthesis?.cancel();
 app.innerHTML=`<section class="results card"><span class="eyebrow">מגלים את האות הנעלמת</span><h1 tabindex="-1">איזו רמה נבחר?</h1><p>תמונה, מילה ואותיות שמחכות לחזור למקום.<br>בכל רמה 10 מילים להשלמה.</p><div class="level-options">${[{level:1,title:'קל',text:'אות אחת חסרה',icon:'🌱'},{level:2,title:'בינוני',text:'שתי אותיות חסרות',icon:'🌿'},{level:3,title:'מאתגר',text:'שלוש אותיות חסרות',icon:'🌳'}].map(l=>`<button class="level-card" data-level="${l.level}"><span aria-hidden="true">${l.icon}</span><strong>${l.title}</strong><small>${l.text}</small></button>`).join('')}</div><button class="secondary" id="missing-games">לכל המשחקים</button></section>`;
 app.querySelector('h1').focus();
 app.querySelectorAll('[data-level]').forEach(button=>button.onclick=()=>startMissingGame(Number(button.dataset.level)));
 app.querySelector('#missing-games').onclick=chooseGame;
}
/** @param {number} level */
function startMissingGame(level){
 if(![1,2,3].includes(level))return;
 missingGame.level=level;missingGame.index=0;missingGame.attempts=[];renderMissingQuestion();
}
function renderMissingQuestion(){
 const item=missingWords[missingGame.index],question=makeMissingQuestion(item,missingGame.level);
 /** @type {Record<number,string>} */
 const answers={};let selected=question.holes[0],attempts=0,solved=false;
 const levelLabel=['','קל','בינוני','מאתגר'][missingGame.level];
 app.innerHTML=`<section class="game missing-game"><div class="topline"><span>${escapeHtml(state.name)} · רמה: ${levelLabel}</span><span>מילה ${missingGame.index+1} מתוך 10</span></div><div class="progress" aria-label="מילה ${missingGame.index+1} מתוך 10">${missingWords.map((_,i)=>`<i class="${i<missingGame.index?'done':i===missingGame.index?'current':''}"></i>`).join('')}</div><div class="card question-card"><span class="eyebrow">${missingGame.level===1?'אות אחת נעלמה!':missingGame.level===2?'שתי אותיות נעלמו!':'שלוש אותיות נעלמו!'}</span><h2 tabindex="-1">נשלים את המילה?</h2><div class="picture"><img src="assets/${item.asset}.svg" alt="${item.word}"></div><button class="listen" id="missing-listen">♫ לשמוע את המילה</button><div class="word-slots" role="group" aria-label="המילה להשלמה, מימין לשמאל">${question.letters.map((letter,index)=>question.holes.includes(index)?`<button class="word-slot blank" data-slot="${index}" aria-label="מקום ${index+1}, אות חסרה" aria-pressed="${index===selected}">?</button>`:`<span class="word-slot fixed" aria-label="מקום ${index+1}, האות ${letter}">${letter}</span>`).join('')}</div><p class="hint">בוחרים משבצת ואז אות. אפשר לבחור באותה אות יותר מפעם אחת.</p><div class="missing-choices" role="group" aria-label="אותיות לבחירה">${question.choices.map(letter=>`<button class="letter missing-letter" data-letter="${letter}" aria-label="האות ${letter}">${letter}</button>`).join('')}</div><div class="feedback" role="status" aria-live="polite">${personalized('בחר','בחרי')} אות למשבצת המסומנת.</div><div class="actions"><button class="secondary" id="erase-letter">מחיקת האות שבחרתי</button><button class="primary" id="check-word" disabled>בדיקת המילה</button><button class="primary" id="missing-next" hidden>${missingGame.index===9?'לסיכום ההצלחות':'למילה הבאה'}</button></div></div><button class="text-button" id="change-level">לבחירת רמה אחרת</button></section>`;
 const feedback=app.querySelector('.feedback');
 const refresh=()=>{
  app.querySelectorAll('[data-slot]').forEach(button=>{const index=Number(button.dataset.slot);button.textContent=answers[index]||'?';button.setAttribute('aria-pressed',String(index===selected&&!solved));button.setAttribute('aria-label',`מקום ${index+1}, ${answers[index]?'האות '+answers[index]:'אות חסרה'}`);button.disabled=solved;});
  app.querySelector('#check-word').disabled=solved||question.holes.some(index=>!answers[index]);
  app.querySelector('#erase-letter').disabled=solved||!answers[selected];
 };
 app.querySelectorAll('[data-slot]').forEach(button=>button.onclick=()=>{selected=Number(button.dataset.slot);refresh();});
 app.querySelectorAll('[data-letter]').forEach(button=>button.onclick=()=>{
  if(solved)return;
  answers[selected]=button.dataset.letter;
  const slot=app.querySelector(`[data-slot="${selected}"]`);slot.classList.remove('incorrect','correct-slot');
  const empty=question.holes.find(index=>!answers[index]);if(empty!==undefined)selected=empty;
  feedback.textContent=empty===undefined?'כל המשבצות מלאות. אפשר לבדוק את המילה!':'ממשיכים למשבצת הבאה!';refresh();
 });
 app.querySelector('#erase-letter').onclick=()=>{delete answers[selected];app.querySelector(`[data-slot="${selected}"]`).classList.remove('incorrect','correct-slot');refresh();};
 app.querySelector('#check-word').onclick=()=>{
  if(solved||question.holes.some(index=>!answers[index]))return;
  attempts++;
  const wrong=question.holes.filter(index=>answers[index]!==question.letters[index]);
  question.holes.forEach(index=>{const slot=app.querySelector(`[data-slot="${index}"]`);slot.classList.toggle('incorrect',wrong.includes(index));slot.classList.toggle('correct-slot',!wrong.includes(index));});
  if(wrong.length){selected=wrong[0];feedback.textContent='ניסיון טוב! ננסה שוב את המשבצות הכתומות. האותיות הנכונות כבר במקום.';refresh();return;}
  solved=true;missingGame.attempts.push(attempts);
  feedback.classList.add('good');feedback.textContent=`כל הכבוד, ${state.name}! השלמת את המילה ${item.word}!`;
  app.querySelectorAll('[data-letter]').forEach(button=>button.disabled=true);
  app.querySelector('#check-word').hidden=true;app.querySelector('#erase-letter').hidden=true;app.querySelector('#missing-next').hidden=false;refresh();
 };
 app.querySelector('#missing-next').onclick=()=>{window.speechSynthesis?.cancel();missingGame.index++;missingGame.index===missingWords.length?showMissingResults():renderMissingQuestion();};
 app.querySelector('#change-level').onclick=showMissingLevels;
 const listen=app.querySelector('#missing-listen');listen.hidden=!('speechSynthesis' in window);
 listen.onclick=()=>{window.speechSynthesis.cancel();const speech=new SpeechSynthesisUtterance(item.word);speech.lang='he-IL';speech.rate=.8;speech.onerror=()=>{feedback.textContent='ההקראה אינה זמינה כאן. אפשר לבקש ממבוגר לומר מה בתמונה.';};window.speechSynthesis.speak(speech);};
 refresh();app.querySelector('h2').focus();
}
function showMissingResults(){
 const firstTry=missingGame.attempts.filter(count=>count===1).length;
 app.innerHTML=`<section class="results card"><div class="medal" aria-hidden="true">🌟</div><h1 tabindex="-1">כל הכבוד, ${escapeHtml(state.name)}!</h1><p>השלמת את כל 10 המילים ברמת ${['','קל','בינוני','מאתגר'][missingGame.level]}!</p><div class="stats"><div class="stat"><strong>${firstTry} מתוך 10</strong>מילים שהשלמת בניסיון הראשון</div><div class="stat"><strong>${10*missingGame.level}</strong>אותיות שהחזרת למקום</div></div><h2>ההצלחות שלך</h2><div class="result-list">${missingWords.map((item,index)=>`<div class="result-item"><img src="assets/${item.asset}.svg" alt=""><div><strong>${item.word}</strong><small>${missingGame.attempts[index]===1?'✓ הצלחה בניסיון הראשון!':'✓ הצלחה אחרי תרגול והתמדה!'}</small></div></div>`).join('')}</div><div class="actions"><button class="primary" id="missing-replay">שוב באותה רמה</button><button class="secondary" id="missing-levels">לבחירת רמה</button><button class="secondary" id="missing-home">לכל המשחקים</button></div></section>`;
 app.querySelector('#missing-replay').onclick=()=>startMissingGame(missingGame.level);app.querySelector('#missing-levels').onclick=showMissingLevels;app.querySelector('#missing-home').onclick=chooseGame;app.querySelector('h1').focus();
}
