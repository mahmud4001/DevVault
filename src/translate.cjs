const fs=require('fs');
const re=/[А-Яа-яЁё][А-Яа-яЁё0-9 ,—–«»…·:!?().%/+−]*[А-Яа-яЁё.!?…]|[А-Яа-яЁё]/g;
let cache=fs.existsSync('translations.json')?JSON.parse(fs.readFileSync('translations.json')):{};
const inputs=['app.js','learn.js','Main.cs','course.json'];
let texts=new Set();
for(const f of inputs){let s=fs.readFileSync(f,'utf8');for(const m of s.matchAll(re))texts.add(m[0]);}
(async()=>{let todo=[...texts].filter(t=>!cache[t]);console.log('segments',todo.length);for(let i=0;i<todo.length;i+=20){let batch=todo.slice(i,i+20);let url=new URL('https://translate.googleapis.com/translate_a/t');for(let [k,v]of Object.entries({client:'dict-chrome-ex',sl:'ru',tl:'en'}))url.searchParams.set(k,v);for(let t of batch)url.searchParams.append('q',t);let r=await fetch(url);if(!r.ok)throw Error(r.status);let a=await r.json();if(a.length!==batch.length)throw Error(JSON.stringify(a));a.forEach((v,j)=>cache[batch[j]]=typeof v==='string'?v:v[0]);fs.writeFileSync('translations.json',JSON.stringify(cache));if(i%200===0)console.log(i);await new Promise(r=>setTimeout(r,150));}
Object.assign(cache,{'Конспекты':'Notes','Карточки':'Flashcards','Начальный':'Beginner','Средний':'Intermediate','Продвинутый':'Advanced','Дорожные карты':'Learning paths','Собеседования':'Interview practice'});fs.writeFileSync('translations.json',JSON.stringify(cache));for(let f of ['app.js','learn.js']){let s=fs.readFileSync(f,'utf8');fs.writeFileSync(f.replace('.js','-en.js'),s.replace(re,t=>(cache[t]||t).replaceAll("'","\\'").replaceAll('"','&quot;')));}
let course=JSON.parse(fs.readFileSync('course.json'));function tr(s){return s.replace(re,t=>cache[t]||t)}
for(let x of course){for(let k of ['title','body','hint','explain'])if(x[k]){if(k==='body'&&x.type===1)continue;if(k==='body'){x[k]=x[k].split(/(```[\s\S]*?```)/g).map((s,i)=>i%2?s:tr(s)).join('')}else x[k]=tr(x[k]);}x.tags=x.tags.map(tr);}
fs.writeFileSync('course-en.json',JSON.stringify(course));console.log('DONE');})().catch(e=>{console.error(e);process.exitCode=1});
