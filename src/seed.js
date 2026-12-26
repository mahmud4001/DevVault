const seed={version:1,course:2,theme:'dark',items:JSON.parse(chrome.webview.hostObjects.sync.vault.Course())}
function localize(d){
 const other=new Map(JSON.parse(host.OtherCourse()).map(x=>[x.id,x])),target=new Map(seed.items.map(x=>[x.id,x]))
 let changed=false,items=d.items.map(x=>{
 let a=other.get(x.id),b=target.get(x.id)
 if(!a||!b)return x
 let y={...x}
 for(let k of ['title','body','hint','explain','tags']){
 if(JSON.stringify(x[k])===JSON.stringify(a[k])&&JSON.stringify(x[k])!==JSON.stringify(b[k])){y[k]=b[k];changed=true}
 }
 return y
 })
 return changed?{...d,items}:d
}
