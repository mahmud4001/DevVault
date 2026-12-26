const fs=require('fs'),cp=require('child_process'),path=require('path')
const temp=fs.mkdtempSync('gitlab-'),cwd=path.resolve(temp,'repo')
fs.mkdirSync(cwd)
function run(args,input=''){return cp.execFileSync('git',args,{cwd,input,env:{...process.env,GIT_CONFIG_GLOBAL:'NUL',GIT_CONFIG_NOSYSTEM:'1',GIT_TERMINAL_PROMPT:'0'}})}
function git(s){return run(s.split(' '))}
function write(s){fs.appendFileSync(path.join(cwd,'README.md'),s+'\n')}
git('init -b main');git('config user.name DevVault');git('config user.email dev@example.invalid')
write('Start');git('add README.md');git('commit -m initial')
git('init --bare ../remote.git');git('remote add origin ../remote.git');git('push -u origin main')
write('Section 1')
let xs=require('./course.json').filter(x=>x.cat==='Git и GitHub'&&x.front)
xs.forEach((x,i)=>{
 if(i===6)write('Section 2')
 if(i===12){write('New section');git('add README.md');git('commit -m notes')}
 let args=x.front.match(/"[^"]+"|\S+/g).slice(1).map(t=>t.replaceAll('"',''))
 run(args,i===6?'y\n':'')
})
console.log('PASS Git',xs.length)
