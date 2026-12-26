const fs=require('fs'),assert=require('node:assert/strict'),{DatabaseSync}=require('node:sqlite')
const data=[],sql=new DatabaseSync(':memory:')
const schema=`CREATE TABLE goods(id INTEGER PRIMARY KEY, name TEXT, kind TEXT, price INTEGER, stock INTEGER);
INSERT INTO goods VALUES
 (1,'Чай','напитки',20,5),
 (2,'Кофе','напитки',50,0),
 (3,'Чипсы','еда',50,NULL),
 (4,'Хлеб','еда',15,4);
CREATE TABLE sales(id INTEGER PRIMARY KEY, gid INTEGER, qty INTEGER);
INSERT INTO sales VALUES (1,1,2),(2,1,1),(3,4,3);`
sql.exec(schema)
const spec={'HTML':[40,30,50],'CSS':[60,50,70],'JavaScript':[100,80,120],'TypeScript':[40,30,50],'React':[50,40,60],'Node.js':[40,30,40],'Python':[50,40,60],'Git и GitHub':[25,25,30],'SQL':[35,30,40]}
const fence=(lang,s)=>'\n\n```'+lang+'\n'+s+'\n```\n\n'
const blanks=fs.readFileSync('answers.txt','utf8').trim().split(/\s+/); assert.equal(blanks.length,440); let idx=0
for(let [cat,[nn,ns,nc]] of Object.entries(spec)){
let src=cat.split(/[ .]/)[0],lang=({'Git':'bash','React':'jsx','Node':'javascript'})[src]||src.toLowerCase()
let groups=[],g
for(let line of fs.readFileSync(src+'.txt','utf8').trim().split(/\r?\n/)){
let [title,code,why,...rest]=line.replace('0 || 10','0 ¦¦ 10').split('|')
if(title.startsWith('@')){g={name:title.slice(1),context:code,task:why,qa:rest,topics:[]};groups.push(g);continue}
assert(why&&!rest.length,line)
code=code.replaceAll('¦','|').replaceAll('\\n','\n')
if(src==='CSS'&&!code.includes('{'))code='.box {\n  '+code.replaceAll('; ',';\n  ')+';\n}'
if(src==='JavaScript'&&!code.endsWith(';'))code='console.log('+code+');'
if(src==='React')code='import React from "react";\n\n'+code
let output=src==='SQL'?fence('json',JSON.stringify(sql.prepare(code).all())):''
g.topics.push({title,code,why,output})
}
let counts=[0,0,0],base='course-'+idx+++'-'
for(let [i,{name,context,task,qa,topics}] of groups.entries()){
assert.equal(topics.length,5)
let diff=1+Math.floor(i*3/groups.length)
const add=(type,title,body,extra={})=>data.push({id:base+type+'-'+counts[type]++,cat,type,title,body,tags:[name],level:0,date:0,fav:false,due:0,reviews:0,diff,unit:i,lang,...extra})
for(let [j,{title,code,why,output}] of topics.entries()){
let other=topics[(j+1)%5],ref=base+'0-'+counts[0],help=src==='SQL'?'\n\n## Учебная база SQLite\nВыполните один раз в пустой базе перед запросами.'+fence(lang,schema):''
let main=fence(lang,code)
let exercise=['Сначала запишите ожидаемый результат, затем проверьте его на примере.','Измените один параметр примера и объясните разницу в поведении.','Восстановите пример по памяти и проверьте, какую роль играет каждая его часть.','Подберите второй входной случай, в котором результат изменится.','Сопоставьте два приведённых фрагмента и объясните, когда полезен каждый.'][j]
let extra=qa.length?'\n\n## Вопрос на собеседовании\n**'+qa[j% (qa.length/2)*2]+'**\n\n'+qa[j%(qa.length/2)*2+1]:''
let body=context+'\n\n## '+title+main+why+(output?'\n\nРезультат на учебных данных'+output:'')+'\n\n## По теме · '+other.title+fence(lang,other.code)+other.why+'\n\n## Практика\n1. '+exercise+'\n2. '+task+extra+help
let answer=blanks.shift();assert(code.includes(answer),title);add(0,title,body,{done:false,answer,problem:code.replace(answer,'[___]'),explain:why})
if(Math.floor((i*5+j+1)*ns/nn)>Math.floor((i*5+j)*ns/nn))add(1,'Код · '+title,code,{ref,hint:why})
add(2,({HTML:'Как браузер обработает фрагмент',CSS:'Как изменится оформление',React:'Как ведёт себя компонент или функция',TypeScript:'Какой контракт задаёт код',Git:'Что сделает команда',SQL:'Какие данные вернёт запрос'}[src]||'Что произойдёт при выполнении')+'? · '+title,why+output,{front:code,ref})
}
for(let k=0;k<qa.length&&counts[2]-(i+1)*5<nc-nn;k+=2)add(2,qa[k],qa[k+1],{interview:true,ref:base+'0-'+(i*5)})
}
assert.deepEqual(counts,[nn,ns,nc]);console.log(cat,counts)
}
assert.equal(new Set(data.map(x=>x.id)).size,1315)
for(let type of [0,1,2]){let xs=data.filter(x=>x.type===type);assert.equal(new Set(xs.map(x=>x.cat+x.title)).size,xs.length);assert.equal(new Set(xs.map(x=>x.body)).size,xs.length)}
fs.writeFileSync('course.json',JSON.stringify(data))

