const fs=require('fs'),assert=require('assert/strict');
const ru=JSON.parse(fs.readFileSync('course.json')),en=JSON.parse(fs.readFileSync('course-en.json'));
assert.equal(en.length,1315);
for(let i=0;i<ru.length;i++){
 assert.equal(en[i].id,ru[i].id);
 assert.equal(en[i].front,ru[i].front);
 assert.equal(en[i].problem,ru[i].problem);
 assert.equal(en[i].answer,ru[i].answer);
 if(ru[i].type===1)assert.equal(en[i].body,ru[i].body);
 assert.deepEqual(en[i].body.match(/```[\s\S]*?```/g),ru[i].body.match(/```[\s\S]*?```/g));
 assert(!/[А-Яа-яЁё]/.test(en[i].title),en[i].id);
}
console.log('PASS 1315 English materials, stable identifiers, unchanged code, practice and snippet content');
