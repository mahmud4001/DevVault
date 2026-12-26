function runTests(){
 const ok=(x,n)=>{if(!x)throw Error(n)};
 try{
 ok(seed.items.length===1315,'catalog count');
 ok(document.documentElement.lang==='en','html lang');
 ok(!$('aside').innerText.includes('Конспекты'),'English navigation');
 const other=JSON.parse(host.OtherCourse());
 let old={version:1,course:2,theme:'dark',items:other.map(x=>({...x}))};
 old.items[0].fav=true;old.items[0].done=true;old.items[0].body='My edited lesson';
 let localized=localize(old);
 ok(localized.items[0].fav&&localized.items[0].done&&localized.items[0].body==='My edited lesson','preserve edits');
 ok(localized.items[1].body===seed.items[1].body,'translate existing lesson');
 commit(structuredClone(seed));go(0,'JavaScript');
 ok(current().title==='Addition and strings'||!/[А-Яа-я]/.test(current().title),'English lesson');
 action('maps');action('path2');ok(dlg.innerText.includes('JavaScript'),'roadmap');closeDialog();
 action('interviews');action('prep2');action('round0');
 for(let i=0;i<10;i++){action('reveal');action('right')}
 ok(db.history[0].score===10,'interview score');closeDialog();
 go(0,'JavaScript');action('practice');$('#guess').value=current().answer;action('verify');ok(current().solved,'practice');closeDialog();
 commit(structuredClone(seed));go(0,'JavaScript');
 setTimeout(()=>post('PASS English catalog, UI, preserved edits, roadmap, interview, practice'),300);
 }catch(e){post('FAIL '+e.stack)}
}
