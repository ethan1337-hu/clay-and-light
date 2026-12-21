// Проверка демонстрационного сценария на Node.js 18+, без пакетов.
const assert=require('node:assert/strict');
const html=require('node:fs').readFileSync(__dirname+'/index.html','utf8');
const buttons=[...html.matchAll(/data-type="([^"]+)"/g)].map(m=>({dataset:{type:m[1]}}));
assert.equal(buttons.length,3);
const event=(o={})=>({...o,addEventListener(type,fn){this[type]=fn}});
const type=event(), guests=event({value:'1',focus(){}}), status={}, estimate={}, form=event();
const elements={type,guests,status,estimate,registration:{scrollIntoView(){}}};
const document={getElementById:id=>elements[id],querySelectorAll:s=>s==='.pick'?buttons:[],querySelector:s=>s==='form'?form:null};
require('node:vm').runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document});
const expected=[['Первая чашка',4800],['Тарелка на каждый день',5800],['Ваза с характером',7200]];
const compact=s=>s.replace(/\s/g,'');
for(const [i,button] of buttons.entries()){
  button.onclick();guests.value='2';guests.input();
  assert.ok(estimate.textContent.includes(expected[i][0]));
  assert.ok(compact(estimate.textContent).includes(String(expected[i][1])));
  let prevented=false;form.submit({preventDefault(){prevented=true;}});
  assert.equal(prevented,true);assert.equal(status.hidden,false);
  assert.match(status.textContent,/Бронь не создана/);
  console.log('OK card / quote / receipt:',button.dataset.type);
}
type.value='cup';type.change();assert.equal(status.hidden,true);assert.equal(status.textContent,'');
for(const n of ['',0,7,1.5]){guests.value=String(n);guests.input();form.submit({preventDefault(){}});assert.equal(status.hidden,true);assert.match(estimate.textContent,/от 1 до 6/);}
assert.doesNotMatch(html,/<input[^>]*(?:type="email"|name="email")/);
console.log('OK changed selection, invalid counts and no personal fields');
