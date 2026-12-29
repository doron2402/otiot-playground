const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const sounds=[];let cancelled=0;
class FakeAudio {constructor(src){this.src=src;this.currentTime=2;this.paused=true;this.plays=0;sounds.push(this);} pause(){this.paused=true;} play(){this.paused=false;this.plays++;return Promise.resolve();}}
const context=vm.createContext({Audio:FakeAudio,window:{speechSynthesis:{cancel:()=>cancelled++}}});
vm.runInContext(fs.readFileSync(path.join(root,'game-audio.js'),'utf8'),context);
vm.runInContext('playAnswerFeedback(true)',context);assert.equal(sounds[0].plays,1);assert.equal(sounds[1].plays,0);assert.equal(sounds[0].currentTime,0);
vm.runInContext('playAnswerFeedback(false)',context);assert.equal(sounds[0].paused,true);assert.equal(sounds[1].plays,1);assert.equal(sounds[1].paused,false);assert.equal(cancelled,2);
vm.runInContext('stopAnswerFeedback()',context);assert.ok(sounds.every(s=>s.paused));
for(const [name,expected] of [['correct',.32],['wrong',.20]]){const wav=fs.readFileSync(path.join(root,'assets','game-audio',name+'.wav'));assert.equal(wav.toString('ascii',0,4),'RIFF');assert.equal(wav.readUInt32LE(24),22050);assert.ok(Math.abs(wav.readUInt32LE(40)/2/22050-expected)<.002);}
for(const f of ['listening-game.js','missing-game.js','app.js'])assert.match(fs.readFileSync(path.join(root,f),'utf8'),/playAnswerFeedback\(/);
console.log('Answer feedback sounds are short, interruptible, and integrated across all quizzes.');
