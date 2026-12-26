const $=s=>document.querySelector(s),host=chrome.webview.hostObjects.sync.vault,dlg=$('dialog')
const names=['Notes','Snippets','Flashcards','Favorites','All materials'],icons=['notebook-text','code-xml','layers','star','library']
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ico=n=>n?'<i data-lucide="'+n+'"></i>':''
const btn=(a,i,t='',cl='',hint='')=>'<button data-a="'+esc(a)+'" class="'+cl+'" title="'+esc(hint)+'">'+ico(i)+t+'</button>'
const unique=a=>[...new Set(a)]
const cats=()=>unique(db.items.map(x=>x.cat)), tags=()=>unique(db.items.flatMap(x=>x.tags))
const palette=['#f6ce52','#769dff','#ff865c','#57cfe9','#5cacff','#f57b60','#6dd6aa','#c296fb']
const known=['JavaScript','CSS','HTML','React','TypeScript','Git And GitHub','Python','Node.js','SQL']
function badge(c,dot=false){
let n=known.indexOf(c),color=palette[n<0?7:n%8]
return '<span class="'+(dot?'dot':'badge')+'" style="--tone:'+color+'">'+(dot?'':(['JS','#','&lt;/&gt;','⚛','TS','Git','Py','N','DB'][n]||esc(c.slice(0,2).toUpperCase())))+'</span>'}
function parse(s){
let d=JSON.parse(s)
if(d?.version!==1||!Array.isArray(d.items)||!['light','dark'].includes(d.theme)||!d.items.every(x=>x&&[0,1,2].includes(x.type)&&['title','cat','body','id'].every(k=>typeof x[k]==='string'&&x[k].trim())&&/^[a-zA-Z0-9-]+$/.test(x.id)&&typeof x.fav==='boolean'&&Array.isArray(x.tags)&&x.tags.every(t=>typeof t==='string'&&t.trim())&&[x.date,x.level,x.due,x.reviews].every(t=>Number.isSafeInteger(t)&&t>=0&&t<8640000000000000)&&x.level<=3)||unique(d.items.map(x=>x.id)).length!==d.items.length)throw Error('Incorrect database DevVault')
if(d.history!==undefined&&(!Array.isArray(d.history)||d.history.some(h=>!h||typeof h.cat!=='string')))throw Error();for(let x of d.items){if(x.problem&&!x.answer)throw Error();if(x.diff!==undefined&&![1,2,3].includes(x.diff))throw Error();for(let k of ['lang','front','hint','ref','answer','problem','explain'])if(x[k]!==undefined&&typeof x[k]!=='string')throw Error()}return d}
function start(){let next=localize(upgraded(db));if(db!==next)commit(next);render()}
let raw=host.ReadData(),db
try{db=raw?parse(raw):structuredClone(seed)}
catch{
 db=structuredClone(seed);db.items=[]
 setTimeout(()=>{alert('The database file is damaged. Before making changes, restore the copy in the settings. The source file is saved in the data folder.');action('restore')},200)
}
if(!raw)host.Save(JSON.stringify(db))
let page=0,cat='',tag='',q='',id='',sort=false,shown=false,editing=false,timer,session=null
const current=()=>db.items.find(x=>x.id===id)
function toast(t){let el=$('#toast');el.textContent=t;el.className='show';clearTimeout(timer);timer=setTimeout(()=>el.className='',2600)}
function commit(next){
try{let s=JSON.stringify(next);parse(s);host.Save(s);db=next;return true}catch{alert('Failed to save data. Check free space and permissions.');return false}}
function saveItems(items){return commit({...db,items})}
function matches(){let a=db.items.filter(x=>(page===4||page===x.type||page===3&&x.fav)&&(!rank||x.diff===rank)&&(!cat||x.cat===cat)&&(!tag||x.tags.includes(tag))&&(!q||[x.title,x.cat,x.body,x.front,...x.tags].join(' ').toLowerCase().includes(q.trim().toLowerCase())))
return sort?a.sort((a,b)=>a.title.localeCompare(b.title,'en')):a.sort((a,b)=>(page===2?Number(a.due>Date.now())-Number(b.due>Date.now()):0)||b.date-a.date)}
const date=t=>new Date(t).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'})
const draw=()=>lucide.createIcons({attrs:{'stroke-width':1.8}})
function sidebar(){
document.body.className=db.theme;post(db.theme)
let cards=db.items.filter(x=>x.type===2),learned=cards.filter(x=>x.level===3).length
$('aside').innerHTML='<div class="logo"><b>'+ico('code-xml')+'</b>DevVault</div><nav>'+
[4,0,1,2,3].map(i=>btn('page'+i,icons[i],names[i]+'<small>'+db.items.filter(x=>i===4||i===x.type||i===3&&x.fav).length+'</small>',page===i&&!cat?'active':'')).join('')+
btn('maps','map','Learning paths')+btn('interviews','messages-square','Interview practice')+'<h5>Categories</h5>'+cats().map((c,i)=>btn('cat'+i,'',badge(c,true)+'<span class="cut">'+esc(c)+'</span><small>'+db.items.filter(x=>x.cat===c).length+'</small>',c===cat?'active':'')).join('')+
'</nav><footer>'+btn('progress','chart-no-axes-column','Progress <small>'+learned+' / '+cards.length+'</small>')+'<div class="track"><div style="width:'+100*learned/(cards.length||1)+'%"></div></div><div class="row">'+btn('settings','settings','Settings')+btn('theme',db.theme==='dark'?'sun':'moon','','','Change subject')+'</div></footer>'}
function render(){
sidebar()
$('section').innerHTML='<header><strong>'+esc(cat||names[page])+'</strong>'+btn('new','plus','','primary','Create (Ctrl+N)')+'</header><div class="search">'+ico('search')+'<input id="query" placeholder="Search…" value="'+esc(q)+'"><kbd>Ctrl K</kbd></div><div class="filters">'+btn('tags','tags',esc(tag||'Tags')+ico('chevron-down'),tag?'purple':'')+btn('sort','arrow-down-wide-narrow',sort?'Alphabetically':'By date')+'</div><div class="levelbar">'+btn('difficulty','sliders-horizontal',ranks[rank]+ico('chevron-down'),rank||cat?'purple':'')+'<small id="hits"></small></div><div id="list"></div>'
$('#query').oninput=e=>{q=e.target.value;shown=false;session=null;list()}
list()}
function list(){
let a=matches();$('#hits').textContent=a.length
if(!a.some(x=>x.id===id)){shown=false;id=a[0]?.id||''}
$('#list').innerHTML=(page===2&&a.length?btn('study','play','Repeat now','study'):'')+a.slice(0,limit).map(x=>btn('open'+x.id,'','<div class="row">'+badge(x.cat)+'<b class="cut">'+esc(x.title)+'</b>'+(x.fav?ico('star'):'')+'</div><div class="meta cut">'+esc(ranks[x.diff]||x.cat)+' · '+(x.type===2?(x.due>Date.now()?'To '+date(x.due):'To repeat'):esc(x.tags.slice(0,2).map(t=>'#'+t).join('  ')||names[x.type]))+'</div>','entry '+(x.id===id?'selected':''))).join('')+(a.length>limit?btn('nextpage','chevrons-down','Show more','study'):'')+(!a.length?'<p class="center">No entries</p>':'')
detail()}
function codeBlock(code,lang){
let key=lang.toLowerCase(),value=hljs.getLanguage(key)?hljs.highlight(code,{language:key,ignoreIllegals:true}).value:hljs.highlightAuto(code).value
return '<div class="block"><div class="row">'+ico('code-xml')+esc(['js','javascript'].includes(key)?'JavaScript':lang||'Code')+btn('copy','copy','Copy')+'</div><pre><code>'+value+'</code></pre></div>'}
function markdown(s){
let box=document.createElement('div')
box.innerHTML=DOMPurify.sanitize(marked.parse(s),{ALLOWED_TAGS:'h1 h2 h3 h4 h5 h6 p ul ol li table thead tbody tr td th strong em del hr br blockquote pre code'.split(' '),ALLOWED_ATTR:['class'],ALLOW_DATA_ATTR:false})
box.querySelectorAll('[class]').forEach(el=>{if(el.tagName!=='CODE'||!/^language-[\w+#-]+$/.test(el.className))el.removeAttribute('class')})
box.querySelectorAll('pre code').forEach(el=>el.parentElement.outerHTML=codeBlock(el.textContent.replace(/\n$/,''),el.className.slice(9)))
return box.innerHTML}
function detail(){
let x=current()
$('main').innerHTML=!x?'<div class="empty">'+ico('search-x')+'<h2>It\'s empty here yet</h2>'+btn('reset','','Reset filters')+btn('new','plus','Create','primary')+'</div>':
'<header>'+ico(icons[x.type])+names[x.type]+ico('chevron-right')+'<span class="cut">'+esc(x.cat)+'</span><div class="space"></div>'+btn('fav','star','',x.fav?'gold':'','Favorites')+btn('edit','pencil','Change','outline','Ctrl+E')+btn('more','ellipsis','','','Actions')+'</header><article><div class="paper">'+
(session?'<p>Remaining in session — '+session.length+'</p>':'')+'<h1>'+esc(x.title)+'</h1><div class="row info">'+badge(x.cat)+esc(x.cat)+'<span>·</span>'+(x.diff?ico('signal')+ranks[x.diff]:ico('calendar-days')+date(x.date))+'</div><div class="chips">'+x.tags.map(t=>btn('tag'+tags().indexOf(t),'','#'+esc(t))).join('')+'</div>'+lessonButtons(x)+'<hr>'+
(x.type===0?markdown(x.body):x.type===1?codeBlock(x.body,x.lang||x.cat)+(x.hint?'<p>'+esc(x.hint)+'</p>':'')+related(x):(x.front?codeBlock(x.front,x.lang||x.cat):'')+'<p>Repetition · step '+x.level+' from 3　·　Repetitions — '+x.reviews+'</p><p>'+(x.due>Date.now()?'Next rep — '+date(x.due):'Can you repeat now?')+'</p>'+(shown?markdown(x.body)+related(x)+'<div class="row grades">'+btn('again','rotate-ccw','Again')+btn('know','check','I remember','primary')+'</div>':btn('answer','eye','Show answer','primary')))+'</div></article>'
draw()}
function modal(title,html){dlg.innerHTML='<header><strong>'+title+'</strong>'+btn('close','x')+'</header><div class="inside">'+html+'</div>';if(!dlg.open)dlg.showModal();draw()}
function go(p,c='',t=''){rank=0;limit=50;page=p;cat=c;tag=t;id=q='';session=null;shown=false;render()}
function editor(x,type){
editing=true;host.Editing(true)
dlg.className='editor'
modal(x?'Edit entry':['New notes','New snippet','New card'][type],
'<input id="title" placeholder="'+(type===2?'Question':'Name')+'"><div class="row"><input id="cat" list="options" placeholder="Category/language"><datalist id="options">'+unique([...known,...cats()]).map(c=>'<option value="'+esc(c)+'">').join('')+'</datalist><input id="tags" placeholder="Tags separated by commas"></div><select id="diff">'+['Without level',...ranks.slice(1)].map((r,i)=>'<option value="'+i+'">'+r+'</option>').join('')+'</select><div class="row tools">'+(type===1?'Code':(type===2?'Answer · Markdown':'Markdown')+btn('bold','bold')+btn('heading','heading-2')+btn('code','code-xml'))+btn('preview','columns-2','Preview')+'</div><div class="split"><textarea id="body" spellcheck="false"></textarea><div hidden id="preview" class="paper"></div></div><div class="row end">'+btn('close','','Cancel')+btn('save','check','Save','primary','Ctrl+S')+'</div>')
dlg.dataset.type=type;dlg.dataset.id=x?.id||''
$('#diff').value=x?.diff||rank;$('#title').value=x?.title||'';$('#cat').value=x?.cat||cat;$('#tags').value=x?.tags.join(', ')||tag;$('#body').value=x?.body||''
$('#body').oninput=$('#cat').oninput=preview;$('#title').focus()}
function preview(){let el=$('#preview');if(!el.hidden)el.innerHTML=dlg.dataset.type==='1'?codeBlock($('#body').value,$('#cat').value):markdown($('#body').value);draw()}
function closeDialog(force=false){if(editing&&!force&&!confirm('Close the editor without saving?'))return
editing=false;host.Editing(false);dlg.close();dlg.className=''}
dlg.oncancel=e=>{e.preventDefault();closeDialog()}
function save(){
let x=db.items.find(x=>x.id===dlg.dataset.id),v={...(x||{}),id:x?.id||(Date.now()+'-'+crypto.getRandomValues(new Uint32Array(1))[0]),diff:+$('#diff').value||undefined,type:+dlg.dataset.type,cat:$('#cat').value.trim(),title:$('#title').value.trim(),body:$('#body').value,tags:unique($('#tags').value.split(',').map(t=>t.trim().replace(/^#+/,'').trim()).filter(Boolean)),fav:x?.fav||false,date:Date.now(),level:x?.level||0,due:x?.due||0,reviews:x?.reviews||0}
if(!v.cat||!v.title||!v.body.trim())return alert('Fill in the title, category and content.')
if(saveItems([v,...db.items.filter(i=>i.id!==v.id)])){closeDialog(true);go(v.type);id=v.id;list();toast('Saved')}}
function settings(){modal('Settings',btn('theme','sun','Subject · '+(db.theme==='dark'?'Dark':'Light'))+btn('language','languages','English / Russian')+btn('refill','library','Add missing lessons')+btn('folder','folder-open','Data folder')+btn('export','download','Export database to JSON')+btn('import','upload','Import database from JSON')+btn('backup','database-backup','Create a backup')+btn('restore','history','Restore from copy')+'<p>20 previous versions are automatically saved. Manual copies are stored separately.</p>'+(db.items.some(x=>x.id.startsWith('demo'))?btn('clear','trash-2','Remove version 1 examples.0','danger'):'')+'<p>DevVault 2.1　·　Data on this device</p>')}
function replace(s){
if(!s)return
let next
try{next=parse(s)}catch{return alert('The file does not match the format DevVault. The base has not been changed.')}
if(confirm('Replace the current database? Records in the file — '+next.items.length+'. A backup will be created.')){host.Backup(JSON.stringify(db));if(commit(upgraded(next))){closeDialog();go(4);toast('The base has been restored')}}}
function backupLabel(n){
let m=n.match(/^(auto|copy)-(\d{4})(\d\d)(\d\d)-(\d\d)(\d\d)(\d\d)/)
return m?(m[1]==='auto'?'Auto':'Copy')+' · '+m[4]+'.'+m[3]+'.'+m[2]+'　'+m[5]+':'+m[6]+':'+m[7]:esc(n)
}
function action(a,b){
let x=current()
if(learnAction(a,x))return
if(a.startsWith('page'))return go(+a.slice(4))
if(a.startsWith('cat'))return go(4,cats()[+a.slice(3)])
if(a.startsWith('open')){id=a.slice(4);shown=false;session=null;document.querySelectorAll('.entry').forEach(el=>el.classList.toggle('selected',el===b));return detail()}
if(a.startsWith('make'))return editor(null,+a.slice(4))
if(a.startsWith('file'))return replace(host.Restore(a.slice(4)))
if(/^tag\d/.test(a)){closeDialog();tag=tags()[+a.slice(3)]||'';session=null;shown=false;return render()}
switch(a){
case 'reset':go(page);break
case 'tags':modal('Filter by tag',btn('tag9999999','list','All tags')+tags().map((t,i)=>btn('tag'+i,'hash',esc(t))).join(''));break
case 'sort':sort=!sort;render();break
case 'close':closeDialog();break
case 'new':if(page<3)editor(null,page);else modal('Create',icons.slice(0,3).map((n,i)=>btn('make'+i,n,['Abstract','Snippet','Card'][i])).join(''));break
case 'edit':if(x)editor(x,x.type);break
case 'save':save();break
case 'preview':$('#preview').hidden=!$('#preview').hidden;preview();break
case 'bold':case 'heading':case 'code':{
let f=$('#body'),s=f.selectionStart,e=f.selectionEnd,l={bold:'**',heading:'## ',code:'```\n'}[a]
f.setRangeText(l+f.value.slice(s,e)+(a==='code'?'\n```':a==='bold'?l:''),s,e,'end');f.focus();preview();break}
case 'copy':host.CopyText(b.closest('.block').querySelector('code').textContent);b.textContent='Copied';setTimeout(()=>{b.textContent='Copy'},1500);break
case 'fav':if(saveItems(db.items.map(i=>i===x?{...x,fav:!x.fav}:i)))render();break
case 'more':modal('Actions',btn('copyall','copy','Copy content')+btn('duplicate','files','Create a copy')+btn('delete','trash-2','Delete','danger'));break
case 'copyall':host.CopyText(x.body);closeDialog();toast('Copied');break
case 'duplicate':editor({...x,id:'',title:x.title+' (copy)'},x.type);break
case 'delete':if(confirm('Delete «'+x.title+'»?')&&saveItems(db.items.filter(i=>i!==x))){closeDialog();session=null;shown=false;render()}break
case 'theme':if(commit({...db,theme:db.theme==='dark'?'light':'dark'})){render();if(dlg.open)settings()}break
case 'settings':settings();break
case 'folder':host.Folder();break
case 'export':if(!host.Testing())post('export');else if(host.ExportData(JSON.stringify(db,null,2)))alert('The database has been exported.');break
case 'import':if(host.Testing())replace(host.ImportData());else post('import');break
case 'backup':host.Backup(JSON.stringify(db));alert('The backup has been created.');break
case 'restore':modal('Backups',host.Backups().split('|').filter(Boolean).sort((a,b)=>b.slice(5).localeCompare(a.slice(5))).map(n=>btn('file'+n,'history',backupLabel(n),'',n)).join('')||'No copies yet');break
case 'clear':if(confirm('Delete version 1.0 examples, including modified ones?')&&saveItems(db.items.filter(i=>!i.id.startsWith('demo')))){closeDialog();go(0)}break
case 'progress':{
let cards=db.items.filter(i=>i.type===2)
modal('Learning progress','<p>Lessons completed — '+db.items.filter(x=>x.done&&x.type===0).length+' · Solved exercises — '+db.items.filter(x=>x.solved).length+' · Training — '+(db.history||[]).length+'</p><h2>Learned '+cards.filter(i=>i.level===3).length+' from '+cards.length+'</h2><p>Total reps — '+cards.reduce((n,i)=>n+i.reviews,0)+'</p><p>To repeat today — '+cards.filter(i=>i.due<=Date.now()).length+'</p><p>Three correct answers in a row secure the card. Repetition intervals are 1, 3 and 7 days. The error resets the level.</p>'+btn('cards','layers','Go to cards','primary'));break}
case 'cards':closeDialog();go(2);break
case 'study':session=matches().filter(i=>i.due<=Date.now()).slice(0,20).map(i=>i.id);if(!session.length)session=matches().slice(0,20).map(i=>i.id);id=session[0];shown=false;list();break
case 'answer':shown=true;detail();break
case 'again':case 'know':{
let level=a==='again'?0:Math.min(3,x.level+1)
if(!saveItems(db.items.map(i=>i===x?{...x,level,due:Date.now()+[0,1,3,7][level]*86400000,reviews:x.reviews+1}:i)))break
shown=false
if(session){session.shift();if(a==='again')session.push(id);if(session.length)id=session[0];else{session=null;toast('Repetition complete')}}else toast(level?'Progress saved':'The card was left for repetition')
render();break}
}}
chrome.webview.addEventListener('message',e=>{
 if(e.data==='exported')alert('The database has been exported.')
 else if(e.data.startsWith('import'))replace(e.data.slice(6))
})
document.onclick=e=>{let b=e.target.closest('button');if(b)try{action(b.dataset.a,b)}catch(err){console.error(err);alert('The action failed. '+err.message)}}
document.onkeydown=e=>{
let k=e.code
if(editing&&k==='Tab'&&e.target.id==='body'){e.preventDefault();let f=e.target;f.setRangeText('  ',f.selectionStart,f.selectionEnd,'end');preview()}
if(!e.ctrlKey)return
if(editing&&k==='KeyS'){e.preventDefault();save()}
if(dlg.open)return
if(k==='KeyK'){e.preventDefault();$('#query').select()}
if(k==='KeyN'||k==='KeyE'){e.preventDefault();action(k==='KeyN'?'new':'edit')}}



