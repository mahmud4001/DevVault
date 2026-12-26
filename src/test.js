function runTests(){
let report=[],check=(v,n)=>{if(!v)throw Error(n);report.push(n)},click=a=>{let el=$('[data-a="'+a+'"]');if(!el)throw Error(a);el.click()}
window.confirm=()=>true;window.alert=m=>report.push(m)
try{
let original=JSON.stringify(seed);commit(parse(original));go(0)
click('new');$('#title').value='Test';$('#cat').value='TestDB';$('#tags').value='test,db';$('#body').value='## Hello\n**Bold** <img src=x onerror=alert(1)>'
click('preview');check($('#preview strong')&&!$('#preview img'),'preview');click('save')
check(current().title==='Test'&&parse(host.ReadData()).items[0].title==='Test','save')
click('edit');$('#title').value='Unique SQL';click('save');click('fav');click('page3');check(current().title==='Unique SQL','edit fav')
click('cat'+cats().indexOf('TestDB'));check(matches().length===1,'category')
click('tags');click('tag'+tags().indexOf('db'));check(matches().length===1,'tag')
go(4);$('#query').value='Unique SQL';$('#query').dispatchEvent(new Event('input'));check(matches().length===1,'search')
click('sort');click('sort');click('settings');click('export');click('backup');let backup=host.Backups().split('|').find(n=>n.startsWith('copy'));click('close')
click('more');click('delete');check(!matches().length,'delete')
click('settings');click('import');check(current().title==='Unique SQL','import');click('theme');check(document.body.classList.contains('light'),'theme')
click('settings');click('restore');click('file'+backup);check(db.theme==='dark','restore')
click('page1');check($('pre span'),'syntax');click('copy')
click('page2');click('study');let first=current();click('answer');click('again');check(db.items.find(i=>i.id===first.id).reviews===1,'again')
for(let i=0;i<20;i++){click('answer');click('know')}
check(!session&&db.items.filter(i=>i.level===1).length===20,'study');click('progress');click('close')
check(db.items.length===1316,'preserve')
for(let i of [1,2]){
go(i);click('new');$('#title').value='Example';$('#cat').value='Python';$('#body').value='print(42)';click('save')
check(current().type===i&&current().body==='print(42)','create '+i)
click('more');click('duplicate');click('save');check(current().title.includes('копия'),'duplicate '+i)
}
let before=host.ReadData();replace('{"version":1}');check(before===host.ReadData(),'reject invalid')
commit(parse(original));go(0)
check(seed.items.length===1315,'1315')
let old={version:1,theme:'light',items:[{...db.items.at(-1),id:'demo15',reviews:22,level:2,fav:true}]}
replace(JSON.stringify(old))
check(db.items.length===1316&&db.items[0].reviews===22&&db.items[0].fav&&db.theme==='light'&&upgraded(db).items.length===1316,'migration')
commit(parse(original));go(0)
click('difficulty');click('rank3');check(matches().length&&matches().every(x=>x.diff===3),'level')
click('maps');click('path2');click('jumpcourse-2-0-0');click('practice');click('verify');check(!current().solved,'wrong answer');$('#guess').value='+';click('verify');check(current().solved,'practice');click('close');click('done');click('map')
check(current().done&&parse(host.ReadData()).items.find(x=>x.id===id).done,'roadmap')
click('close');click('jumpcourse-2-2-0');click('answer');click('jumpcourse-2-0-0')
check(current().type===0,'links')
click('interviews');click('prep1');click('round0')
for(let i=0;i<10;i++){click('reveal');click(i<7?'right':'wrong')}
check(parse(host.ReadData()).history[0].score===7,'interview')
click('close');go(4);click('nextpage');check(document.querySelectorAll('.entry').length===100,'pagination')
click('more');click('delete');click('settings');click('refill');check(db.items.length===1315,'refill')
for(let x of db.items.filter(x=>x.front)){
 if(x.cat==='CSS'){let sheet=new CSSStyleSheet();sheet.replaceSync(x.front);if(sheet.cssRules.length===0)throw Error(x.title)}
 if(x.cat==='HTML'){let doc=new DOMParser().parseFromString(x.front,'text/html');if(!doc.body)throw Error(x.title)}
}
check(true,'HTML CSS parsing')
{console.log(2 + '3');}
{console.log(Number(' 42 '));}
{console.log(0 === false);}
{console.log(Number.isNaN(Number('нет')));}
{console.log(Boolean([]));}
{console.log(0 || 10);}
{console.log(null ?? 7);}
{console.log(3 > 2 ? 'да' : 'нет');}
{console.log(({}).user?.name);}
{console.log(false && console.log('тест'));}
{console.log('  a b  '.trim());}
{console.log('DevVault'.includes('vault'));}
{console.log('abcdef'.slice(1,4));}
{console.log('a,,b'.split(','));}
{console.log('a-b-c'.replaceAll('-', '/'));}
{console.log(Math.floor(-2.7));}
{console.log(Math.trunc(-2.7));}
{console.log(Math.max(0, Math.min(100, 125)));}
{console.log(parseInt('24px', 10));}
{console.log((3.5).toFixed(2));}
{console.log([3,7,9].at(-1));}
{console.log([1,2].push(3));}
{console.log([4,5].shift());}
{console.log([1,2].concat([3,4]));}
{console.log(['a','b'].join(' / '));}
{console.log([1,2,3].map(n => n * 2));}
{console.log([1,2,3].filter(n => n % 2));}
{console.log([4,7,9].find(n => n > 5));}
{console.log([2,3,4].reduce((s,n) => s+n, 0));}
{console.log([1,2].flatMap(n => [n,-n]));}
{console.log([2,4,5].some(x => x % 2 === 1));}
{console.log([].every(x => x > 0));}
{console.log([1,4,7].findIndex(x => x > 3));}
{console.log([10,2,1].sort((a,b) => a-b));}
{console.log([1,2,3].toReversed());}
{console.log(Object.keys({a:1,b:2}));}
{console.log(Object.values({tea:2,cake:5}));}
{console.log(Object.entries({x:4}));}
{console.log(Object.fromEntries([['x',1],['x',3]]));}
{console.log(Object.hasOwn({x:undefined},'x'));}
{console.log(((x=5) => x)(undefined));}
{console.log(((...args) => args.length)(1,2,3));}
{console.log(((x) => y => x+y)(4)(3));}
{console.log((({name}) => name)({name:'Маша'}));}
{console.log(((fn,x) => fn(fn(x)))(n => n+1, 5));}
{console.log([...new Set([3,1,3])]);}
{console.log(new Set([NaN]).has(NaN));}
{console.log(new Map().set('a',4).get('a'));}
{console.log(new Map([[1,'a'],['1','b']]).size);}
{console.log(new Set([1]).delete(2));}
{console.log(JSON.stringify({x:1,y:undefined}));}
{console.log(JSON.parse('{"count":3}').count);}
{console.log(JSON.stringify({a:1,b:2},['b']));}
{console.log(JSON.parse('{"n":"5"}',(k,v)=>k==='n'?Number(v):v));}
{console.log(structuredClone({a:[1,2]}));}
{console.log(new Date(0).toISOString());}
{console.log(new Date(Date.UTC(2025,1,1)).getUTCMonth());}
{console.log((Date.parse('2025-01-03')-Date.parse('2025-01-01'))/86400000);}
{console.log(new Intl.NumberFormat('ru',{style:'percent'}).format(.25));}
{console.log(new Intl.PluralRules('ru').select(22));}
{console.log(document.querySelector('main'));}
{console.log(document.querySelectorAll('li').length);}
{console.log(document.createElement('button').tagName);}
{console.log(document.createTextNode('<b>текст</b>').data);}
{console.log(document.body.matches('body'));}
{const t=new EventTarget(); t.addEventListener('go',()=>console.log(1),{once:true}); t.dispatchEvent(new Event('go'));}
{console.log(new CustomEvent('price',{detail:42}).detail);}
{const e=new Event('go',{cancelable:true}); e.preventDefault(); console.log(e.defaultPrevented);}
{console.log(new Event('go',{bubbles:true}).bubbles);}
{const t=new EventTarget(); const fn=()=>console.log(1); t.addEventListener('go',fn); t.removeEventListener('go',fn);}
{Promise.resolve(2).then(x=>x*3).then(console.log);}
{Promise.reject(new Error('нет')).catch(e=>e.message).then(console.log);}
{Promise.resolve(3).finally(()=>5).then(console.log);}
{(async()=>42)().then(console.log);}
{queueMicrotask(()=>console.log(2)); console.log(1);}
{Promise.all([Promise.resolve(2),1]).then(console.log);}
{Promise.allSettled([1,Promise.reject('x')]).then(console.log);}
{Promise.any([Promise.reject(1),2]).then(console.log);}
{Promise.race([Promise.resolve('a'),Promise.resolve('b')]).then(console.log);}
{const c=new AbortController(); c.abort(); console.log(c.signal.aborted);}
{console.log(new URL('/docs','https://example.org/a/').pathname);}
{console.log(new URLSearchParams('x=1&x=2').getAll('x'));}
{console.log(new URLSearchParams({q:'a b'}).toString());}
{console.log(new Response(null,{status:404}).ok);}
{new Response('{"n":2}').json().then(console.log);}
{console.log(Object.create({role:'user'}).role);}
{console.log(Object.getPrototypeOf(Object.create(null)));}
{console.log('toString' in {});}
{console.log((function(){return this.x}).bind({x:8})());}
{console.log(({get total(){return 2*3}}).total);}
{console.log([7,8].values().next());}
{console.log([].values().next().done);}
{console.log([...['a','b'].keys()]);}
{console.log((function*(){yield 5; yield 6})().next().value);}
{console.log([...(function*(){yield* [2,3]; yield 4})()]);}
{console.log(Object.isFrozen(Object.freeze({a:[]} ).a));}
{console.log(Reflect.set(Object.preventExtensions({}),'x',1));}
{console.log(Reflect.deleteProperty(Object.seal({a:1}),'a'));}
{console.log(Object.getOwnPropertyDescriptor({x:4},'x').writable);}
{console.log(new Error('Чтение',{cause:new Error('Файл')}).cause.message);}
check(true,'JS 100')
commit(parse(original));go(0,'JavaScript');
$('#toast').className='';setTimeout(()=>post('PASS '+report.join(', ')),500)
}catch(e){post('FAIL '+e.stack+' '+report.join(', '))}}





