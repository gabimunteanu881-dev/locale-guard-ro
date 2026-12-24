import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {check} from './check.js'
for (const [name,a,b,rules] of [
  ['reordering','{a} {{ b }}','{{b}} {a}',[]],
  ['duplicates','{a}{a}','{a}',['placeholders']],
  ['format','%1$s','%1$d',['placeholders']],
  ['legacy','and','şi',['romanian-cedilla']],
  ['decomposed','and','s\u0327i',['romanian-cedilla']],
  ['modern','and','și',[]],
  ['blank','x','  ',['empty']],
  ['arrays',[1,null],[1,{}],['type']],
  ['keys',{x:1},{y:1},['missing','extra']],
  ['inherited',{constructor:1},{},['missing']]
]) test(name,()=>assert.deepEqual(check(a,b,true).map(x=>x.rule),rules))
test('pointer',()=>assert.equal(check({'~/':1},{})[0].path,'/~0~1'))
test('optional Romanian',()=>assert.deepEqual(check('x','ş'),[]))
for (const [file,status] of [['examples/ro.json',0],['examples/broken.json',1],['check.js',2]]) {
  test(file,()=>{
    const result=spawnSync(process.execPath,['check.js','examples/en.json',file,'--ro','--json'],{encoding:'utf8'})
    assert.equal(result.status,status)
    if (status!==2) assert.equal(JSON.parse(result.stdout).length,status ? 3 : 0)
  })
}
