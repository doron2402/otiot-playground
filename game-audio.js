'use strict';
// Original, brief, low-volume feedback sounds; no speech service needed.
const answerFeedback = {
 correct: new Audio('assets/game-audio/correct.wav?v=1'),
 wrong: new Audio('assets/game-audio/wrong.wav?v=1')
};
for(const sound of Object.values(answerFeedback))sound.preload='auto';
function stopAnswerFeedback(){
 for(const sound of Object.values(answerFeedback)){
  sound.pause();
  try{sound.currentTime=0;}catch(_){}
 }
}
function playAnswerFeedback(correct){
 stopAnswerFeedback();
 window.speechSynthesis?.cancel();
 // Play from the answer click. Audio failures must never block play.
 const sound=answerFeedback[correct?'correct':'wrong'];
 try{sound.play()?.catch(()=>{});}catch(_){}
}
