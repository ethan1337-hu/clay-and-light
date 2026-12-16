// Проверка логики обработчиков без браузера. Node.js 18+.
const assert = require('node:assert/strict');
const html = require('node:fs').readFileSync(__dirname + '/index.html','utf8');
const buttons = [...html.matchAll(/data-type="([^"]+)"/g)].map(m=>({dataset:{type:m[1]}}));
assert.equal(buttons.length,3);
const options = new Map([...html.matchAll(/<option value="([^"]+)">([^<]+)/g)].map(m=>[m[1],m[2]]));
let submit;
const elements = {type:{},status:{},registration:{scrollIntoView(){}},name:{focus(){}}};
const document = {
  getElementById: id=>elements[id],
  querySelectorAll: selector=>selector==='.pick'?buttons:[],
  querySelector: selector=>({addEventListener(event,fn){assert.equal(event,'submit');submit=fn}})
};
require('node:vm').runInNewContext(html.match(/<script>([\s\S]*?)<\/script>/)[1],{document});
for(const button of buttons){
  button.onclick();
  const key=button.dataset.type;
  assert.equal(elements.type.value,key);
  assert.equal(elements.status.hidden,true);
  assert.ok(options.has(key));
  elements.type.selectedOptions=[{text:options.get(key)}];
  let prevented=false;
  submit({preventDefault(){prevented=true}});
  assert.ok(prevented);
  assert.equal(elements.status.hidden,false);
  assert.ok(elements.status.textContent.includes(options.get(key)));
  console.log('OK', key);
}
