const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..');
function load(file,globals={}){const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,{exports,AbortController,AbortSignal,setTimeout,Error,TypeError,...globals});return exports;}
test('Older browsers without AbortSignal.timeout can create and abort request signals',()=>{
 let fire;const {timeoutSignal}=load('lib/timeout-signal.ts',{AbortSignal:{},setTimeout(fn,ms){assert.equal(ms,30000);fire=fn}});
 const signal=timeoutSignal(30000);assert.equal(signal.aborted,false);fire();assert.equal(signal.aborted,true);
});
test('Native timeout remains usable on modern browsers',()=>{
 const signal=new AbortController().signal;let received;
 const {timeoutSignal}=load('lib/timeout-signal.ts',{AbortSignal:{timeout(ms){received=ms;return signal}}});
 assert.equal(timeoutSignal(15000),signal);assert.equal(received,15000);
});
test('All client components use the compatible helper rather than native timeouts',()=>{
 for(const file of fs.readdirSync(path.join(root,'components')).filter(f=>f.endsWith('.tsx'))){assert.equal(fs.readFileSync(path.join(root,'components',file),'utf8').includes('AbortSignal.timeout('),false,file);}
});
test('Connection and timeout failures have actionable Vietnamese messages',()=>{
 const {studentRequestError}=load('lib/midterm-network.ts');
 assert.match(studentRequestError(new TypeError('Failed to fetch')),/Wi-Fi/);
 const timeout=new Error('timeout');timeout.name='AbortError';assert.match(studentRequestError(timeout),/phản hồi chậm/);
 assert.equal(studentRequestError(new Error('Mã vào phòng chưa đúng.')),'Mã vào phòng chưa đúng.');
});
