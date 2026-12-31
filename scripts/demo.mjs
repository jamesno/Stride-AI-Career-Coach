// Build the fictional portfolio demo separately from the empty starter.
import {cpSync, readFileSync, writeFileSync} from 'node:fs'
cpSync('dist','demo',{recursive:true})
function patch(file, marker, replacement){
  const path='demo/'+file, s=readFileSync(path,'utf8')
  if(!s.includes(marker)) throw Error('Missing demo insertion point in '+file)
  writeFileSync(path,s.replace(marker,()=>replacement))
}
patch('profile.js','stride.plan.1','stride.sample.1')
patch('index.html','<main>',`<main><div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:14px;color:#505e72;font-size:13px"><strong style="color:#146459">Interactive demo</strong> Fictional records · Changes stay in this browser <button class="end outline" onclick="if(confirm('Replace your demo edits with the original sample?')){localStorage.removeItem(profile.key);location.reload()}">Reset demo</button></div>`)
patch('app.js','d=upgrade(d)',`d=upgrade(d)
d.skills=[
  {name:'SQL',level:3,evidence:'Compared incident counts across support teams.',practice:'Join incidents to teams and check the row count before and after the join.'},
  {name:'Data storytelling',level:4,evidence:'Presented a dashboard to a study group.',practice:'Explain the strongest trend in two sentences.'}
]
d.reviews=[{date:day(-2),win:'Published my first dashboard case study.',next:'Practice explaining one SQL query in a mock interview.',done:false}]
d.logs=[
  [0,1,1,'Tailored a résumé for an analyst role.'],
  [-1,3,1,'Checked query results against source totals.'],
  [-1,1,1,'Matched experience to three requirements.'],
  [-2,2,1,'Published a dashboard case study.'],
  [-4,3,2,'Practiced joins and aggregation.'],
  [-4,1,1,'Submitted a reporting analyst application.'],
  [-4,3,1,'Reviewed missing values.'],
  [-6,3,1,'Compared incident resolution times.'],
  [-8,3,1,'Explored ticket categories.']
].map(([offset,id,qty,note])=>({date:day(offset),id,qty,note,block:'',title:d.goals[id-1].title}))`)
