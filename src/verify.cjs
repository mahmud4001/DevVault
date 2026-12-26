const fs=require('fs'),ts=require('./package/lib/typescript'),vm=require('vm'),cp=require('child_process')
let count={},all=require('./course.json'),program=''
for(let x of all.filter(x=>x.front)){
 let c=x.front
 if(['TypeScript','React'].includes(x.cat)){
 let r=ts.transpileModule(c,{fileName:x.cat==='React'?'x.jsx':'x.ts',reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ESNext,jsx:ts.JsxEmit.React}})
 if(r.diagnostics.length)throw Error(c)
 if(x.cat==='TypeScript')program+='{'+c+'}\n'
 }else if(x.cat==='Python')cp.execFileSync('py/python.exe',['-X','utf8','-c',c])
 else if(x.cat==='Node.js'){fs.writeFileSync('sample.cjs',c);cp.execFileSync(process.execPath,['sample.cjs'])}
 else if(x.cat==='JavaScript'){
 new vm.Script(c)
 if(!/document|CustomEvent/.test(c))vm.runInNewContext(c,{AbortController,Event,EventTarget,URL,URLSearchParams,Response,structuredClone,queueMicrotask,console:{log:()=>{}}})
 }
 count[x.cat]=(count[x.cat]||0)+1
}
fs.writeFileSync('check.ts',program)
cp.execFileSync(process.execPath,['package/lib/tsc.js','--target','es2022','--strict','--noEmit','check.ts'],{stdio:'inherit'})
console.log(count)
