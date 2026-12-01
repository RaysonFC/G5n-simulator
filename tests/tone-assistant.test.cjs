const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..');
const db=vm.runInNewContext(fs.readFileSync(path.join(root,'fx-database.js'),'utf8')+'\nFX_DB');
const build=require('../tone-assistant.js');
test('all styles and roles stay within schema and preserve database',()=>{
 const before=JSON.stringify(db);
 for(const style of ['Clean','Crunch','Rock','Metal','Worship'])for(const solo of [false,true])for(const bpm of [40,120,240]){
 const p=build(db,style,solo,bpm);
 assert.ok(p.chain.length<=9);assert.equal(p.chain[0].name,'PDL Vol');assert.equal(p.chain[1].name,'ZNR');
 assert.ok(p.chain.some(f=>f.cat==='CABINET'));
 for(const f of p.chain)for(const v of f.params)assert.ok(v.v>=(v.min??0)&&v.v<=v.max);
 }
 assert.equal(JSON.stringify(db),before);
});
test('reject invalid inputs',()=>{assert.throws(()=>build(db,'bad',false,120));assert.throws(()=>build(db,'Clean',false,0));});
