const assert = require('node:assert/strict');
const {readFileSync, existsSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const root=join(__dirname,'..');
const context=vm.createContext({});
for(const file of ['missing-game.js','listening-game.js']){
 vm.runInContext(readFileSync(join(root,file),'utf8'),context);
}
const letters=vm.runInContext('listeningLetters',context);
assert.equal(letters.length,22);
assert.equal(new Set(letters.map(([letter])=>letter)).size,22);
for(let i=0;i<letters.length;i++){
 const file=join(root,'assets','letter-audio',String(i+1).padStart(2,'0')+'.mp3');
 assert.ok(existsSync(file),file);
 assert.ok(readFileSync(file).length>1000,file);
}
const seen=new Set();
for(let run=0;run<500;run++){
 const round=vm.runInContext('buildListeningRound()',context);
 assert.equal(round.length,10);
 assert.equal(new Set(round.map(q=>q.answer)).size,10);
 for(const q of round){
  assert.equal(q.choices.length,3);
  assert.equal(new Set(q.choices).size,3);
  assert.ok(q.choices.includes(q.answer));
  const index=letters.findIndex(([letter])=>letter===q.answer);
  assert.equal(q.name,letters[index][1]);
  assert.equal(q.audio,'assets/letter-audio/'+String(index+1).padStart(2,'0')+'.mp3?v=noa4');
  seen.add(q.answer);
 }
}
assert.equal(seen.size,22);
console.log('500 randomized rounds verified; all 22 audio assets mapped correctly.');
