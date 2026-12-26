const ranks=['Все уровни','Начальный','Средний','Продвинутый']
let rank=0,limit=50,quiz=null,route='',routeUnit=-1
const courses=unique(seed.items.map(x=>x.cat))
function upgraded(d){
 if(d.course===2)return d
 const ids=new Set(d.items.map(i=>i.id))
 return {...d,course:2,items:[...d.items,...seed.items.filter(i=>!ids.has(i.id))]}
}
function specific(ref){
 let item=db.items.find(y=>y.id===ref)
 if(!item)return toast('Материал удалён')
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
 modal('Карта · '+esc(c),'<div class="row">'+btn('maps','arrow-left','Все карты')+'<span class="space">'+n+' из '+xs.length+' изучено</span></div><div class="track"><div style="width:'+100*n/(xs.length||1)+'%"></div></div>'+
 (next?btn('jump'+next.id,'play',n?'Продолжить':'Начать обучение','primary'):xs.length?'<p>Все темы пройдены</p>':'<p>Нет уроков. Восстановите библиотеку в настройках.</p>')+
 unique(xs.map(y=>y.unit)).map((u,i)=>{
 let ys=xs.filter(y=>y.unit===u),first=ys[0],done=ys.filter(y=>y.done).length
 return '<details '+(u===(routeUnit>=0?routeUnit:next?.unit)?'open':'')+'><summary>'+(i+1)+'. '+esc(first.tags[0]||first.title)+'<small>'+done+'/'+ys.length+'</small></summary><p>'+ranks[first.diff]+'</p>'+ys.map(y=>btn('jump'+y.id,y.done?'circle-check':'circle',esc(y.title),y.done?'purple':'')).join('')+'</details>'}).join(''))
}
function lessonButtons(x){
if(x.type!==0||!x.id.startsWith('course-'))return ''
let a=lessons(x.cat),n=a[a.indexOf(x)+1],card=db.items.find(y=>y.ref===x.id&&y.type===2&&y.front)
return '<div class="row lesson">'+btn('done',x.done?'circle-check':'circle',x.done?'Изучено':'Отметить изученным','outline')+btn('map','map','Карта')+(x.problem?btn('practice','square-terminal',x.solved?'Решено':'Практика'):'')+(card?btn('jump'+card.id,'layers','Карточка'):'')+(n?btn('jump'+n.id,'arrow-right','Далее','purple'):'')+'</div>'
}
function related(x){
 let y=x.ref&&db.items.find(y=>y.id===x.ref)
 return y?btn('jump'+y.id,'notebook-text','Открыть разбор','purple'):''
}
function interviews(c){
 route=c
 let xs=db.items.filter(y=>y.type===2&&y.cat===c&&(y.front||y.interview))
 modal('Собеседование · '+esc(c),'<p>До 10 вопросов без повторов. Дайте ответ вслух, затем сравните его с разбором. Оценки тренировки сохраняются отдельно от повторений.</p>'+
 ranks.map((r,i)=>{let n=xs.filter(y=>!i||y.diff===i).length;return n?btn('round'+i,'play',r+'<small>'+n+' вопросов</small>'):''}).join('')+btn('interviews','arrow-left','Другие направления')+'<h3>Последние результаты</h3>'+((db.history||[]).filter(h=>h.cat===c).slice(0,5).map(h=>'<p>'+esc(h.date)+' · '+esc(ranks[h.rank])+' · '+esc(h.score)+'/'+esc(h.total)+'</p>').join('')||'<p>Пока нет завершённых тренировок</p>'))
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
 (reveal?'<div class="paper">'+markdown(x.body)+'</div><div class="row">'+btn('wrong','rotate-ccw','Нужно повторить','outline')+btn('right','check','Ответил верно','primary')+'</div>':btn('reveal','eye','Сверить ответ','primary')))
}
function grade(ok){
 let {qs,i,miss,rank}=quiz
 if(!ok)miss.push(qs[i])
 if(++quiz.i<qs.length)return question(false)
 let h={cat:route,score:qs.length-miss.length,total:qs.length,date:new Date().toLocaleString('ru'),rank}
 commit({...db,history:[h,...(db.history||[])].slice(0,100)})
 modal('Итог собеседования','<h2>'+h.score+' из '+h.total+' верно</h2>'+(miss.length?'<p>Темы для повторения</p>'+miss.map(x=>btn('jump'+(x.ref||x.id),'book-open',esc(x.title))).join(''):'<p>Все ответы верны</p>')+btn('round'+rank,'refresh-cw','Новый раунд','primary')+btn('interviews','history','Результаты и темы'))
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
 modal('Практика · '+esc(x.title),'<p>Восстановите фрагмент на месте [___]. Введите его так, как в примере урока.</p>'+codeBlock(x.problem,x.lang||x.cat)+'<div class="row"><input id="guess" autocomplete="off" spellcheck="false" placeholder="Пропущенный фрагмент">'+btn('verify','check','Проверить','primary')+'</div><div id="feedback"></div>'+btn('solution','eye','Показать решение'))
 $('#guess').onkeydown=e=>{if(e.key==='Enter')learnAction('verify',x)}
 $('#guess').focus();break
case 'verify':case 'solution':{
 let entry=$('#guess').value.trim(),correct=entry===x.answer||(x.cat==='SQL'&&entry.toUpperCase()===x.answer.toUpperCase())
 if(a==='solution'||correct){
 if(a==='verify'&&correct&&!x.solved&&saveItems(db.items.map(y=>y===x?{...x,solved:true}:y))){let pos=$('article').scrollTop;detail();$('article').scrollTop=pos}
 $('#feedback').innerHTML='<h3>'+(a==='solution'?'Решение':'Верно')+' · <code>'+esc(x.answer)+'</code></h3><p>'+esc(x.explain)+'</p>'
 }else $('#feedback').textContent='Пока не совпадает. Проверьте написание и регистр.'
 break}
case 'language':if(editing)return;host.SetLanguage(host.Language()==='en'?'ru':'en');post('language');break
case 'maps':pick('Дорожные карты','path');break
case 'map':routeUnit=x.unit;roadmap(x.cat);break
case 'interviews':pick('Собеседования','prep');break
case 'reveal':question(true);break
case 'right':case 'wrong':grade(a==='right');break
case 'done':{let pos=$('article').scrollTop;if(saveItems(db.items.map(y=>x===y?{...x,done:!x.done}:y))){list();$('article').scrollTop=pos}break}
case 'difficulty':modal('Уровень сложности',ranks.map((r,i)=>btn('rank'+i,i===rank?'check':'circle',r)).join('')+'<h3>Технология</h3>'+btn('scope-1','library','Все категории')+cats().map((c,i)=>btn('scope'+i,'',badge(c)+esc(c))).join(''));break
case 'nextpage':{let t=$('#list').scrollTop;limit+=50;list();$('#list').scrollTop=t;break}
case 'refill':{let beforeCount=db.items.length,d=upgraded({...db,course:0});if(commit(d)){closeDialog();go(0);toast('Добавлено записей — '+(d.items.length-beforeCount))}break}
default:return false
}
return true
}


