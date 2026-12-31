'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const context=vm.createContext({});
for(const file of ['missing-game.js','listening-game.js','sky-game.js'])vm.runInContext(read(file),context);
const words=vm.runInContext('skyWords',context),alphabet=vm.runInContext('skyAlphabet',context);
assert.equal(alphabet.join(''),'אבגדהוזחטיכלמנסעפצקרשת');
for(const [letter,list] of Object.entries(words)){
 assert.equal(list.length,4);assert.equal(new Set(list).size,4);
 assert.ok(list.every(word=>word.startsWith(letter)&&/^[א-ת]{2,6}$/.test(word)));
}
assert.equal(vm.runInContext('listeningLetters.map(([l])=>l).join(\'\')',context),alphabet.join(''));
const seen=new Set();
for(let i=0;i<1000;i++){
 const round=vm.runInContext('buildSkyRound()',context);
 assert.equal(round.length,10);assert.equal(new Set(round.map(q=>q.letter)).size,10);
 for(const q of round){
  seen.add(q.letter);assert.equal(q.words.length,3);assert.equal(new Set(q.words).size,3);assert.equal(q.words.filter(w=>w.startsWith(q.letter)).length,1);
 }
}
assert.equal(seen.size,22);
assert.match(read('index.html'),/sky\.css\?v=1/);
assert.match(read('index.html'),/sky-game\.js\?v=1.*app\.js\?v=12/);
assert.match(read('app.js'),/querySelector\('#sky'\)\.onclick=showSkyMenu/);
assert.match(read('sky-game.js'),/prefers-reduced-motion/);
assert.match(read('sky-game.js'),/visibilitychange/);
assert.match(read('sky-game.js'),/document\.fonts\.load/);
console.log('22 targets, 88 correct words, 1000 ten-wave rounds, matching, audio-index compatibility, accessibility and entry wiring verified.');
// Exercise the real music scheduler against mocked browser audio objects.
let created=0,stopped=0,timerId=0;const timers=new Map();
class MockAudioContext{
 constructor(){this.state='running';this.currentTime=0;this.destination={};}
 resume(){return Promise.resolve();}
 createOscillator(){created++;return {frequency:{},connect(){},disconnect(){},start(){},stop(at){if(at===undefined)stopped++;}};}
 createGain(){return {gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}};}
}
const audioContext=vm.createContext({window:{AudioContext:MockAudioContext},document:{hidden:false},setInterval(fn){timers.set(++timerId,fn);return timerId;},clearInterval(id){timers.delete(id);},stopListeningAudio(){},stopAnswerFeedback(){}});
vm.runInContext(read('sky-game.js'),audioContext);
vm.runInContext('startSkyMusic();startSkyMusic()',audioContext);
assert.equal(timers.size,1,'no duplicate music timers');assert.equal(created,1);
vm.runInContext('stopSkyMusic()',audioContext);assert.equal(timers.size,0);assert.equal(stopped,1);
vm.runInContext('sky.music=false;startSkyMusic()',audioContext);assert.equal(timers.size,0);
vm.runInContext('sky.music=true;document.hidden=true;startSkyMusic()',audioContext);assert.equal(timers.size,0);
vm.runInContext('document.hidden=false;startSkyMusic();stopSkyGame()',audioContext);assert.equal(timers.size,0);assert.equal(stopped,2);
// Guard the order of ducking before existing letter clips and answer sounds.
assert.match(read('sky-game.js'),/speakStop\(\);quiet\(\);stopAnswerFeedback\(\);const current/);
assert.match(read('sky-game.js'),/speakStop\(\);duck\(\);playAnswerFeedback\(false\)/);
assert.match(read('sky-game.js'),/resolved=true;stopFrame\(\);quiet\(\);speakStop\(\)/);
console.log('Music scheduler: single timer, note cancellation on exit, mute and hidden-page guard, audio duck ordering verified.');
