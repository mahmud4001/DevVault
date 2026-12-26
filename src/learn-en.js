const ranks=['All levels','Beginner','Intermediate','Advanced']
let rank=0,limit=50,quiz=null,route='',routeUnit=-1
const courses=unique(seed.items.map(x=>x.cat))
function upgraded(d){
 if(d.course===2)return d
 const ids=new Set(d.items.map(i=>i.id))
 return {...d,course:2,items:[...d.items,...seed.items.filter(i=>!ids.has(i.id))]}
}
function specific(ref){
 let item=db.items.find(y=>y.id===ref)
 if(!item)return toast('Material removed')
 if(dlg.open)closeDialog()
 quiz=null;go(item.type,item.cat);id=ref;limit=Math.max(50,matches().findIndex(y=>y.id===id)+1);list()
 $('.selected')?.scrollIntoView({block:'nearest'})
}
function pick(title,fn){
 modal(title,courses.map((c,i)=>btn(fn+i,'',badge(c)+esc(c)+'<small>'+db.items.filter(y=>y.cat===c&&y.type===(fn==='path'?0:2)).length+'</small>')).join(''))
}
function lessons(c){return db.items.filter(y=>y.type===0&&y.cat===c&&y.id.startsWith('course-')).sort((a,b)=>+a.id.split('-').pop()- +b.id.split('-').pop())}
function roadmap(c){
 route=c
 const xs=lessons(c),next=xs.find(y=>!y.done),n=xs.filter(y=>y.done).length
 dlg.className='road'
 modal('Map · '+esc(c),'<div class="row">'+btn('maps','arrow-left','All cards')+'<span class="space">'+n+' from '+xs.length+' studied</span></div><div class="track"><div style="width:'+100*n/(xs.length||1)+'%"></div></div>'+
 (next?btn('jump'+next.id,'play',n?'Continue':'Start training','primary'):xs.length?'<p>All topics covered</p>':'<p>No lessons. Restore the library in settings.</p>')+
 unique(xs.map(y=>y.unit)).map((u,i)=>{
 let ys=xs.filter(y=>y.unit===u),first=ys[0],done=ys.filter(y=>y.done).length
 return '<details '+(u===(routeUnit>=0?routeUnit:next?.unit)?'open':'')+'><summary>'+(i+1)+'. '+esc(first.tags[0]||first.title)+'<small>'+done+'/'+ys.length+'</small></summary><p>'+ranks[first.diff]+'</p>'+ys.map(y=>btn('jump'+y.id,y.done?'circle-check':'circle',esc(y.title),y.done?'purple':'')).join('')+'</details>'}).join(''))
}
function lessonButtons(x){
if(x.type!==0||!x.id.startsWith('course-'))return ''
let a=lessons(x.cat),n=a[a.indexOf(x)+1],card=db.items.find(y=>y.ref===x.id&&y.type===2&&y.front)
return '<div class="row lesson">'+btn('done',x.done?'circle-check':'circle',x.done?'Studied':'Mark studied','outline')+btn('map','map','Map')+(x.problem?btn('practice','square-terminal',x.solved?'Solved':'Practice'):'')+(card?btn('jump'+card.id,'layers','Card'):'')+(n?btn('jump'+n.id,'arrow-right','Next','purple'):'')+'</div>'
}
function related(x){
 let y=x.ref&&db.items.find(y=>y.id===x.ref)
 return y?btn('jump'+y.id,'notebook-text','Open analysis','purple'):''
}
function interviews(c){
 route=c
 let xs=db.items.filter(y=>y.type===2&&y.cat===c&&(y.front||y.interview))
 modal('Interview · '+esc(c),'<p>Up to 10 questions without repetitions. Give the answer out loud, then compare it with the analysis. Workout scores are saved separately from reps.</p>'+
 ranks.map((r,i)=>{let n=xs.filter(y=>!i||y.diff===i).length;return n?btn('round'+i,'play',r+'<small>'+n+' questions</small>'):''}).join('')+btn('interviews','arrow-left','Other directions')+'<h3>Latest results</h3>'+((db.history||[]).filter(h=>h.cat===c).slice(0,5).map(h=>'<p>'+esc(h.date)+' · '+esc(ranks[h.rank])+' · '+esc(h.score)+'/'+esc(h.total)+'</p>').join('')||'<p>There are no completed workouts yet</p>'))
}
function round(n){
 let xs=db.items.filter(y=>y.cat===route&&y.type===2&&(y.front||y.interview)&&(!n||y.diff===n))
 const shuffle=arr=>arr.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])
 let qs=shuffle(xs.filter(y=>y.interview)).slice(0,3)
 qs.push(...shuffle(xs.filter(y=>!qs.includes(y))).slice(0,10-qs.length))
 quiz={qs,i:0,miss:[],rank:n};question(false)
}
function question(reveal){
 let {qs,i,miss}=quiz,x=qs[i]
 dlg.className='road'
 modal(esc(route)+' · '+(i+1)+' / '+qs.length,'<div class="track"><div style="width:'+100*i/qs.length+'%"></div></div><p>'+ranks[x.diff]+' · '+esc(x.tags[0]||'')+'</p><h2>'+esc(x.title.split('? · ')[0]+(x.front?'?':''))+'</h2>'+(x.front?codeBlock(x.front,x.lang||x.cat):'')+
 (reveal?'<div class="paper">'+markdown(x.body)+'</div><div class="row">'+btn('wrong','rotate-ccw','Need to repeat','outline')+btn('right','check','Answered correctly','primary')+'</div>':btn('reveal','eye','Check answer','primary')))
}
function grade(ok){
 let {qs,i,miss,rank}=quiz
 if(!ok)miss.push(qs[i])
 if(++quiz.i<qs.length)return question(false)
 let h={cat:route,score:qs.length-miss.length,total:qs.length,date:new Date().toLocaleString('en'),rank}
 commit({...db,history:[h,...(db.history||[])].slice(0,100)})
 modal('Result of the interview','<h2>'+h.score+' from '+h.total+' right</h2>'+(miss.length?'<p>Topics to review</p>'+miss.map(x=>btn('jump'+(x.ref||x.id),'book-open',esc(x.title))).join(''):'<p>All answers are correct</p>')+btn('round'+rank,'refresh-cw','New round','primary')+btn('interviews','history','Results and topics'))
}
function learnAction(a,x){
if(a.startsWith('path')){routeUnit=-1;roadmap(courses[+a.slice(4)])}
else if(a.startsWith('prep'))interviews(courses[+a.slice(4)])
else if(a.startsWith('round'))round(+a.slice(5))
else if(a.startsWith('jump'))specific(a.slice(4))
else if(a.startsWith('rank')){rank=+a.slice(4);limit=50;shown=false;session=null;closeDialog();render()}
else if(a.startsWith('scope')){let c=cats()[+a.slice(5)]||'';closeDialog();cat=c;shown=false;session=null;limit=50;render()}
else switch(a){
case 'practice':
 dlg.className='road'
 modal('Practice · '+esc(x.title),'<p>Restore the fragment in place [___]. Enter it as in the example lesson.</p>'+codeBlock(x.problem,x.lang||x.cat)+'<div class="row"><input id="guess" autocomplete="off" spellcheck="false" placeholder="Missing fragment">'+btn('verify','check','Check','primary')+'</div><div id="feedback"></div>'+btn('solution','eye','Show solution'))
 $('#guess').onkeydown=e=>{if(e.key==='Enter')learnAction('verify',x)}
 $('#guess').focus();break
case 'verify':case 'solution':{
 let entry=$('#guess').value.trim(),correct=entry===x.answer||(x.cat==='SQL'&&entry.toUpperCase()===x.answer.toUpperCase())
 if(a==='solution'||correct){
 if(a==='verify'&&correct&&!x.solved&&saveItems(db.items.map(y=>y===x?{...x,solved:true}:y))){let pos=$('article').scrollTop;detail();$('article').scrollTop=pos}
 $('#feedback').innerHTML='<h3>'+(a==='solution'?'Solution':'Right')+' · <code>'+esc(x.answer)+'</code></h3><p>'+esc(x.explain)+'</p>'
 }else $('#feedback').textContent='Doesn\'t match yet. Check spelling and case.'
 break}
case 'language':if(editing)return;host.SetLanguage(host.Language()==='en'?'ru':'en');post('language');break
case 'maps':pick('Learning paths','path');break
case 'map':routeUnit=x.unit;roadmap(x.cat);break
case 'interviews':pick('Interview practice','prep');break
case 'reveal':question(true);break
case 'right':case 'wrong':grade(a==='right');break
case 'done':{let pos=$('article').scrollTop;if(saveItems(db.items.map(y=>x===y?{...x,done:!x.done}:y))){list();$('article').scrollTop=pos}break}
case 'difficulty':modal('Difficulty level',ranks.map((r,i)=>btn('rank'+i,i===rank?'check':'circle',r)).join('')+'<h3>Technology</h3>'+btn('scope-1','library','All categories')+cats().map((c,i)=>btn('scope'+i,'',badge(c)+esc(c))).join(''));break
case 'nextpage':{let t=$('#list').scrollTop;limit+=50;list();$('#list').scrollTop=t;break}
case 'refill':{let beforeCount=db.items.length,d=upgraded({...db,course:0});if(commit(d)){closeDialog();go(0);toast('Posts added — '+(d.items.length-beforeCount))}break}
default:return false
}
return true
}



