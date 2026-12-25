const test = require('node:test')
const assert = require('node:assert/strict')
const {activity, upgrade} = require('../dist/review')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')

test('Compares adjacent weeks and excludes older and future entries', () => {
  const logs = [-14,-13,-7,-1,0,0,1].map(date => ({date}))
  const a = activity(logs, n=>n)
  assert.deepEqual([a.current,a.previous,a.active],[3,2,2])
  assert.deepEqual(a.counts,[0,0,0,0,0,1,2])
})
test('Migrates an earlier plan without changing its history', () => {
  const original = {vision:'Build',goals:[],logs:[{qty:2}],chat:['Hello']}
  assert.deepEqual(upgrade(original),{...original,version:2,skills:[],reviews:[]})
})
test('Rejects invalid confidence scores and malformed reviews', () => {
  assert.throws(()=>upgrade({skills:[{name:'SQL',level:10,practice:'Join',evidence:''}]}))
  assert.throws(()=>upgrade({reviews:[{}]}))
})
function harness(storage){
  const elements = {}
  const context = vm.createContext({
    document:{querySelector:s=>elements[s]??={reset(){}},querySelectorAll:()=>[]},
    localStorage:storage||{getItem:()=>null,setItem:()=>{}}
  })
  const run = code=>vm.runInContext(code,context)
  for(const file of ['profile','review','development','app']){
    run(fs.readFileSync(path.join(__dirname,'../dist',file+'.js'),'utf8'))
  }
  return run
}
test('Renders all five views and escapes user text',()=>{
  const run=harness()
  for(let i=0;i<5;i++) assert.ok(run('page='+i+';render();$("#left").innerHTML').length>80)
  assert.match(run('d.vision="<script>";page=0;render();$("#left").innerHTML'),/&lt;script>/)
})
test('Skill coaching suggests the recorded exercise',()=>{
  const run=harness()
  run('d.skills=[{name:"SQL",practice:"Join two tables",level:2,evidence:""}]')
  assert.match(run('answer("Help me build a skill")'),/Join two tables/)
})
test('Weekly review remembers commitments until completed',()=>{
  const run=harness()
  run('d.reviews=[{date:day(),win:"Learned",next:"Practice joins",done:false}]')
  assert.match(run('weeklyText()'),/Practice joins/)
  assert.doesNotMatch(run('toggleReview(0);weeklyText()'),/Practice joins/)
})

const {readBackup} = require('../dist/review')
const backup = () => ({vision:'Demo',goals:[{id:1,title:'Practice',action:'Demo',target:2,due:'2027-03-01'}],logs:[{id:1,date:'2026-12-24',qty:1}],chat:[]})
test('Restore rejects duplicate goal IDs before replacement',()=>{
  const x=backup()
  x.goals.push({...x.goals[0],title:'Second'})
  assert.throws(()=>readBackup(x,'2026-12-24'),/duplicate/)
})
test('Today and future deadlines are valid, future and impossible check-ins are rejected',()=>{
  const x=backup()
  assert.equal(readBackup(x,'2026-12-24').logs.length,1)
  for(const invalid of ['2026-12-25','2026-02-30','2026-2-1']){
    x.logs[0].date=invalid
    assert.throws(()=>readBackup(x,'2026-12-24'),/check-in/)
  }
})
test('Old future-dated records do not inflate activity or completion',()=>{
  const run=harness()
  run('d.logs=[{id:1,date:day(1),qty:5},{id:1,date:day(),qty:1},{id:1,date:day(-6),qty:1}]')
  assert.equal(run('week()'),2)
  assert.equal(run('total(d.goals[0])'),2)
  assert.match(run('weeklyText()'),/^2 check-ins/)
  assert.match(run('answer("progress")'),/^2 check-ins/)
})
test('Explicit topics win over unrelated saved skills and single-letter substrings',()=>{
  const run=harness()
  run('d.skills=[{name:"R",level:1,practice:"Use ggplot"},{name:"SQL",level:2,practice:"Join orders"}]')
  for(const q of ['How should I practice Python?', 'Practice Power BI','Practice Java','Practice Tableau','Practice Rust']){
    const response=run('answer('+JSON.stringify(q)+')')
    assert.doesNotMatch(response,/Join orders|ggplot/)
    assert.match(response,new RegExp(q.replace(/^.*practice /i,'').replace('?',''),'i'))
  }
  assert.match(run('answer("Practice SQL")'),/Join orders/)
  assert.match(run('answer("Help me build a skill")'),/ggplot/)
})
test('An intervening write wins over a stale plan',()=>{
  let state=null
  const storage={getItem:()=>state,setItem:(_,v)=>{state=v}}
  const a=harness(storage), b=harness(storage)
  a('d.vision="First";save()')
  b('d.vision="Stale";save()')
  assert.equal(JSON.parse(state).vision,'First')
  assert.equal(b('d.vision'),'First')
  b('send("progress")')
  assert.equal(JSON.parse(state).vision,'First')
  assert.equal(JSON.parse(state).chat.length,2)
})
