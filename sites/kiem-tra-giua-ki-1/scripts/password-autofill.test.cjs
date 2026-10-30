const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
require.extensions['.tsx']=(module,file)=>module._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText,file);
const Input=require('../components/MidtermPasswordInput.tsx').default;
const render=props=>renderToStaticMarkup(React.createElement(Input,{value:'synthetic-value',onChange(){},...props}));
test('Student room codes are masked access codes rather than saved login password fields',()=>{
 const html=render({purpose:'access-code',id:'midterm-student-room-code',name:'student-room-code',visibilityLabel:'mã vào phòng',autoComplete:'current-password'});
 assert.ok(html.includes('type="text"'));
 assert.ok(!html.includes('type="password"'));
 assert.ok(html.includes('autoComplete="one-time-code"'));
 assert.ok(!html.includes('current-password'));
 assert.ok(html.includes('-webkit-text-security:disc'));
 assert.ok(html.includes('data-lpignore="true"')&&html.includes('data-1p-ignore="true"'));
 assert.ok(html.includes('aria-label="Hiện mã vào phòng"'));
 assert.ok(html.includes('type="button"'));
});
test('Teacher login keeps its own password-manager identity and starts hidden',()=>{
 const html=render({id:'midterm-teacher-password',name:'teacher-password',autoComplete:'current-password',visibilityLabel:'mật khẩu quản lí'});
 assert.ok(html.includes('type="password"'));
 assert.ok(html.includes('autoComplete="current-password"'));
 assert.ok(html.includes('id="midterm-teacher-password"'));
 assert.ok(!html.includes('student-room-code'));
 assert.ok(html.includes('aria-pressed="false"'));
});
test('API keys are also excluded from login autofill',()=>{
 const html=render({purpose:'api-key',id:'provider-api-key',name:'provider-api-key',autoComplete:'current-password'});
 assert.ok(html.includes('type="text"'));
 assert.ok(html.includes('autoComplete="off"'));
 assert.ok(html.includes('-webkit-text-security:disc'));
 assert.ok(!html.includes('current-password'));
});
