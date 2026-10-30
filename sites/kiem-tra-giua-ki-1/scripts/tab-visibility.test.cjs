const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const compile=(file,requireFn)=>{const module={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(path.join(__dirname,'..',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.ReactJSX}}).outputText)(requireFn,module,module.exports);return module.exports;};
const drafts=compile('lib/midterm-draft.ts',require);
test('Visibility listener survives countdown renders, sends latest draft on return and resumes pending changes after reload',async()=>{
 const originals=Object.fromEntries(['window','document','localStorage','fetch','setInterval','clearInterval','setTimeout','clearTimeout'].map(k=>[k,global[k]]));
 const store=new Map(),timers=new Map(),listeners=new Map();let counter=0,slots=[],cursor=0,effects=[],requests=[];
 const depsEqual=(a,b)=>a&&b&&a.length===b.length&&a.every((v,i)=>Object.is(v,b[i]));
 const react={useState(initial){const i=cursor++;if(!slots[i])slots[i]={value:typeof initial==='function'?initial():initial};return[slots[i].value,v=>{slots[i].value=typeof v==='function'?v(slots[i].value):v;}];},useRef(initial){const i=cursor++;return(slots[i]??={current:initial});},useCallback(fn,deps){const i=cursor++;if(!slots[i]||!depsEqual(slots[i].deps,deps))slots[i]={fn,deps};return slots[i].fn;},useEffect(fn,deps){const i=cursor++;if(!slots[i]||!depsEqual(slots[i].deps,deps)){slots[i]?.cleanup?.();slots[i]={deps};effects.push(()=>{slots[i].cleanup=fn();});}}};
 const empty=()=>({mc:Array(16).fill(null),tf:Array.from({length:3},()=>Array(4).fill(null)),essays:['','']});
 let view={now:Date.now(),room:{id:'10A1',status:'running',endsAt:Date.now()+600000,duration:45},attempt:{id:'visibility-fixture',name:'Học sinh',studentId:'HS1',revision:0,savedAt:null,submittedAt:null,paperVersion:1,tabSwitchCount:0,answers:empty(),paper:{mc:Array.from({length:16},()=>({q:'Câu thử',options:['A','B','C','D']})),tf:[],essays:[]}}};
 global.window={addEventListener(){},removeEventListener(){}};global.document={hidden:false,addEventListener:(k,v)=>listeners.set(k,v),removeEventListener:(k,v)=>{if(listeners.get(k)===v)listeners.delete(k);}};
 global.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 global.setInterval=(fn,ms)=>{const id=++counter;timers.set(id,{fn,ms,interval:true});return id;};global.clearInterval=id=>timers.delete(id);
 global.setTimeout=(fn,ms)=>{const id=++counter;timers.set(id,{fn,ms,interval:false});return id;};global.clearTimeout=id=>timers.delete(id);
 global.fetch=async(url,options)=>{if(options?.method==='POST'){const b=JSON.parse(options.body);requests.push(b);if(b.action==='tab-switch')view={...view,attempt:{...view.attempt,paperVersion:b.paperVersion+1,tabSwitchCount:view.attempt.tabSwitchCount+1,revision:0,answers:empty()}};return {ok:true,json:async()=>structuredClone(view)};}return{ok:true,json:async()=>url.includes('status')?structuredClone(view):{configured:true,rooms:[]}};};
 const Component=compile('components/MidtermStudent.tsx',name=>name==='react'?react:name==='react/jsx-runtime'?{jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props}),Fragment:'fragment'}:name==='@/lib/midterm-types'?{MIDTERM_CLASSES:['10A1','10A3','10A4']}:name==='@/lib/midterm-draft'?drafts:name==='@/lib/timeout-signal'?compile('lib/timeout-signal.ts',require):name==='@/lib/midterm-network'?compile('lib/midterm-network.ts',require):name==='./MidtermPasswordInput'?{default:()=>null}:require(name)).default;
 const render=()=>{cursor=0;const tree=Component();const run=effects;effects=[];run.forEach(f=>f());return tree;};
 const settle=async()=>{for(let i=0;i<12;i++)await Promise.resolve();};
 const text=tree=>typeof tree==='string'?tree:Array.isArray(tree)?tree.map(text).join(' '):tree?.props?text(tree.props.children):'';
 const cleanup=()=>{slots.forEach(s=>s?.cleanup?.());slots=[];timers.clear();listeners.clear();};
 try{
 render();await settle();render();const initialListener=listeners.get('visibilitychange');const retryId=[...timers].find(([,t])=>t.ms===3000)[0];const autoSaveId=[...timers].find(([id,t])=>t.ms>=3000&&t.ms<4000&&id!==retryId)[0];
 // Countdown updates render every second; these must not restart the 3-second retry.
 for(let i=0;i<4;i++){[...timers.values()].find(t=>t.ms===1000).fn();render();assert.equal(listeners.get('visibilitychange'),initialListener);assert.ok(timers.has(retryId));assert.ok(timers.has(autoSaveId),'Countdown must not restart autosave');}
 const findRadio=t=>Array.isArray(t)?t.map(findRadio).find(Boolean):t?.props?.type==='radio'?t:t?.props?findRadio(t.props.children):null;const radio=findRadio(render());assert.ok(radio);radio.props.onChange();render();timers.get(autoSaveId).fn();await settle();render();assert.equal(requests.at(-1).action,'save');assert.equal(requests.at(-1).answers.mc[0],0);requests.length=0;global.document.hidden=true;initialListener();render();const pending=JSON.parse(store.get('midterm:tab-event:visibility-fixture'));assert.equal(pending.paperVersion,1);assert.equal(pending.revision,1);assert.equal(pending.answers.mc[0],0);assert.equal(pending.attemptId,view.attempt.id);assert.equal(requests.length,0);assert.ok(text(render()).includes('Đang tải đề mới'));
 global.document.hidden=false;initialListener();await settle();const after=render();const findDialog=t=>Array.isArray(t)?t.map(findDialog).find(Boolean):t?.props?.role==='alertdialog'?t:t?.props?findDialog(t.props.children):null;assert.ok(findDialog(after));assert.ok(text(after).includes('CẢNH BÁO: ĐÃ CHUYỂN TAB!'));const findAck=t=>Array.isArray(t)?t.map(findAck).find(Boolean):t?.type==='button'&&text(t).includes('Tôi đã hiểu')?t:t?.props?findAck(t.props.children):null;findAck(after).props.onClick();assert.ok(!findDialog(render()));[...timers.values()].find(t=>t.ms===4000).fn();await settle();assert.ok(!findDialog(render()));assert.equal(requests.length,1);assert.equal(requests[0].action,'tab-switch');assert.equal(view.attempt.paperVersion,2);assert.equal(store.has('midterm:tab-event:visibility-fixture'),false);assert.ok(!text(after).includes('Đang tải đề mới'));
 // Reopening the page with a durable pending marker must retry while visible.
 const event={...pending,paperVersion:2,eventId:require('node:crypto').randomUUID()};store.set('midterm:tab-event:visibility-fixture',JSON.stringify(event));cleanup();render();await settle();render();assert.ok(text(render()).includes('Đang tải đề mới'));
 [...timers.values()].find(t=>t.ms===3000).fn();await settle();render();assert.equal(requests.length,2);assert.equal(requests[1].eventId,event.eventId);assert.equal(view.attempt.paperVersion,3);assert.ok(findDialog(render()));assert.equal(store.has('midterm:tab-event:visibility-fixture'),false);

 const poll=[...timers.values()].find(t=>t.ms===4000);
 const goodFetch=global.fetch;
 global.fetch=async()=>({ok:false,status:503,json:async()=>({error:'Phòng thi đang bận'})});poll.fn();await settle();assert.ok(text(render()).includes('Tiến độ bài làm'),'503 must preserve the current paper');
 global.fetch=goodFetch;
 // A delayed unauthorized response must not override a newer successful save.
 let pendingStatus;
 global.fetch=async(url,options)=>{if(options?.method==='POST'){const b=JSON.parse(options.body);view={...view,now:Date.now()+1000,attempt:{...view.attempt,revision:b.revision,answers:b.answers}};return{ok:true,json:async()=>structuredClone(view)};}return new Promise(resolve=>{pendingStatus=resolve;});};
 poll.fn();await settle();
 findRadio(render()).props.onChange();render();
 [...timers].find(([id,t])=>t.ms>=3000&&t.ms<4000&&id!==[...timers].find(([,t])=>t.ms===3000)[0])[1].fn();await settle();render();
 pendingStatus({ok:false,status:401,json:async()=>({error:'Em cần vào lại phòng'})});await settle();
 assert.ok(text(render()).includes('Tiến độ bài làm'),'A delayed 401 must not revoke a newer successfully saved session');

 // Reload must keep restoring an unknown session after a transient failure.
 const findForm=t=>Array.isArray(t)?t.map(findForm).find(Boolean):t?.type==='form'?t:t?.props?findForm(t.props.children):null;
 for(const mode of ['busy','offline','timeout','bad-json','public-offline','unauthorized']){
  cleanup();let failFirst=true,statusCalls=0;
  const draftAnswers=empty();draftAnswers.mc[0]=2;draftAnswers.essays[0]='Bản nháp trước khi tải lại';
  const revision=view.attempt.revision+1;
  store.set('midterm:'+view.attempt.id+':paper:'+view.attempt.paperVersion,JSON.stringify({revision,answers:draftAnswers}));
  let savedBody;
  global.fetch=async(url,options)=>{
   if(options?.method==='POST'){savedBody=JSON.parse(options.body);return{ok:true,json:async()=>structuredClone(view)};}
   if(!url.includes('status')){if(mode==='public-offline')throw TypeError('offline');return{ok:true,json:async()=>({configured:true,rooms:[]})};}
   statusCalls++;
   if(mode==='unauthorized')return{ok:false,status:401,json:async()=>({error:'Em cần vào lại phòng'})};
   if(failFirst&&mode==='busy')return{ok:false,status:503,json:async()=>({error:'Phòng đang bận'})};
   if(failFirst&&mode==='offline')throw TypeError('offline');
   if(failFirst&&mode==='timeout')throw Object.assign(Error('timeout'),{name:'TimeoutError'});
   if(failFirst&&mode==='bad-json')return{ok:true,json:async()=>{throw SyntaxError('Unexpected HTML response');}};
   return{ok:true,json:async()=>structuredClone(view)};
  };
  render();await settle();let tree=render();
  if(mode==='unauthorized'){assert.ok(findForm(tree),'Confirmed 401 should allow login');continue;}
  if(mode!=='public-offline'){
   assert.ok(!findForm(tree),mode+': transient errors must not show login');
   assert.ok(text(tree).includes('Đang kiểm tra và khôi phục phiên'));
   failFirst=false;[...timers.values()].find(t=>t.ms===4000).fn();await settle();tree=render();
   assert.equal(statusCalls,2,mode+': unresolved sessions must retry status, not just schedules');
  }
  assert.ok(text(tree).includes('Tiến độ bài làm'),mode+': recover the existing paper');
  assert.ok(!findForm(tree));assert.equal(store.has('midterm:'+view.attempt.id+':paper:'+view.attempt.paperVersion),true);
  const retryTimer=[...timers].find(([,t])=>t.ms===3000)[0];[...timers].find(([id,t])=>t.ms>=3000&&t.ms<4000&&id!==retryTimer)[1].fn();await settle();
  assert.equal(savedBody.action,'save');assert.equal(savedBody.revision,revision);assert.deepEqual(savedBody.answers,draftAnswers,mode+': resend the local draft on recovery');
 }
 }finally{cleanup();for(const[k,v]of Object.entries(originals))if(v===undefined)delete global[k];else global[k]=v;}
});
