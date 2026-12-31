'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const ctx=vm.createContext({});
for(const file of ['missing-game.js','handwriting-game.js'])vm.runInContext(read(file),ctx);
const letters=vm.runInContext('handwritingLetters',ctx);
assert.equal(letters.length,27);
assert.equal(new Set(letters).size,27);
assert.deepEqual(new Set(letters),new Set(Array.from('אבגדהוזחטיכלמנסעפצקרשתךםןףץ')));
const seen=new Set();
for(let i=0;i<1000;i++){
 const round=vm.runInContext('buildHandwritingRound()',ctx);
 assert.equal(round.length,10);
 assert.equal(new Set(round.map(q=>q.answer)).size,10);
 assert.equal(round.filter(q=>'ךםןףץ'.includes(q.answer)).length,2);
 for(const q of round){
  assert.equal(q.choices.length,3);
  assert.equal(new Set(q.choices).size,3);
  assert.ok(q.choices.includes(q.answer));
  assert.ok(q.choices.every(c=>letters.includes(c)));
  seen.add(q.answer);
 }
}
assert.equal(seen.size,27);
assert.equal(vm.runInContext("handwritingOther('print')",ctx),'hand');
assert.equal(vm.runInContext("handwritingOther('hand')",ctx),'print');
assert.match(read('index.html'),/handwriting\.css\?v=1/);
assert.match(read('index.html'),/handwriting-game\.js\?v=1.*app\.js\?v=11/);
assert.match(read('app.js'),/querySelector\('#handwriting'\)\.onclick=showHandwritingMenu/);
assert.match(read('handwriting-game.js'),/playAnswerFeedback\(correct\)/);
const data=read('handwriting.css').match(/data:font\/ttf;base64,([A-Za-z0-9+/=]+)/);
assert.ok(data,'local handwriting font embedded');
const font=Buffer.from(data[1],'base64');
assert.ok(font.length>10000);
assert.equal(font.readUInt32BE(0),65536,'valid TrueType file signature');
assert.match(read('assets/handwriting-font-OFL.txt'),/SIL OPEN FONT LICENSE/i);
console.log('All 27 letter forms, 1,000 randomized rounds, both directions, locally embedded licensed font, and entry-point wiring verified.');
