const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),{DatabaseSync}=require('node:sqlite'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dbFile=path.join(require('node:os').tmpdir(),'tin10-storage-test-'+require('node:crypto').randomUUID()+'.sqlite');
let sql=new DatabaseSync(dbFile);
require('node:test').after(()=>{sql.close();fs.unlinkSync(dbFile)});
sql.exec(fs.readFileSync(path.join(root,'drizzle/0000_watery_pride.sql'),'utf8'));
const adapter={prepare(query){return{query,args:[],bind(...args){return{...this,args}},async run(){const result=sql.prepare(this.query).run(...this.args);return{meta:{changes:Number(result.changes)},results:[]}}}},withSession(){return this},async batch(statements){sql.exec('BEGIN IMMEDIATE');try{const results=statements.map(s=>{const stmt=sql.prepare(s.query);if(/^\s*SELECT/i.test(s.query))return{results:stmt.all(...s.args),meta:{changes:0}};return{results:[],meta:{changes:Number(stmt.run(...s.args).changes)}}});sql.exec('COMMIT');return results}catch(e){sql.exec('ROLLBACK');throw e}}};
const env={DB:adapter,MIDTERM_ADMIN_PASSWORD:'cloud-test-password',MIDTERM_SESSION_SECRET:'cloud-test-secret-with-more-than-thirty-two-characters'};
const load=Module._load,resolve=Module._resolveFilename;
const background=[];
Module._load=function(name,...args){return name==='cloudflare:workers'?{env,waitUntil(p){background.push(p)}}:load.call(this,name,...args)};
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(root,name.slice(2)):name,...args)};
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,esModuleInterop:true}}).outputText,f);
const server=require('../lib/midterm-server.ts'),{GET,POST}=require('../app/api/giua-ki-1/route.ts'),{NextRequest}=require('next/server');
const {scoreObjective}=require('../lib/midterm-scoring.ts');
async function call(action,body={},cookie='',method='POST'){
 const req=new NextRequest('https://exam.example/api/giua-ki-1'+(method==='GET'?'?action='+action:''),{method,headers:{origin:'https://exam.example',cookie,'content-type':'application/json'},...(method==='POST'?{body:JSON.stringify({action,...body})}:{})});
 const r=await(method==='GET'?GET(req):POST(req));return{status:r.status,body:r.headers.get('content-type').includes('json')?await r.json():await r.text(),cookie:r.headers.get('set-cookie')?.split(';')[0]??''};
}
test('Cloud password derivation, safe paper and exact true false scale',async()=>{
 const hash=await server.hashCode('room-code');assert.ok(await server.checkCode('room-code',hash));assert.equal(await server.checkCode('wrong',hash),false);
 const p=server.createPaper();assert.deepEqual([p.mc.length,p.tf.length,p.essays.length],[16,3,2]);assert.equal(new Set(p.mc.map(q=>q.lesson)).size,7);assert.ok(!JSON.stringify(server.publicPaper(p)).includes('"answer":'));
 for(let i=0;i<=4;i++){const a=server.emptyAnswers();a.tf[0]=p.tf[0].statements.map((s,n)=>n<i?s.answer:!s.answer);assert.equal(server.objectiveScore(p,a),[0,.1,.25,.5,1][i])}
});
test('D1 room lifecycle, persisted answers, teacher-only start, score and export',async()=>{
 const teacher=(await call('login',{password:env.MIDTERM_ADMIN_PASSWORD})).cookie;assert.ok(teacher);
 const config={roomId:'10A1',opensAt:new Date(Date.now()-60000).toISOString(),closesAt:new Date(Date.now()+7200000).toISOString(),duration:45,code:'class-code',roster:['Học Sinh Thử','Nguyễn Văn An']};
 assert.equal((await call('configure',config,teacher)).status,200);
 assert.equal((await call('join',{roomId:'10A1',name:'A',code:config.code})).status,400);
 assert.equal((await call('join',{roomId:'10A1',name:'Học Sinh Thử',code:'wrong-code'})).status,403);
 const joined=await call('join',{roomId:'10A1',name:'  hoc   SINH thu  ',code:config.code});assert.equal(joined.status,200);assert.equal(joined.body.attempt.paper,null);assert.equal(joined.body.attempt.name,'hoc SINH thu');assert.match(joined.body.attempt.studentId,/^HS[A-F0-9]{24}$/);
 assert.equal((await call('student-logout',{},joined.cookie)).status,409);
 const resaved=await call('configure',{...config,roster:[...config.roster].reverse()},teacher);assert.equal(resaved.status,200);assert.equal(resaved.body.rooms[0].roster.find(s=>s.id===joined.body.attempt.studentId).name,'hoc SINH thu');
 assert.equal((await call('configure',{...config,roster:undefined},teacher)).status,200);
 assert.equal((await call('start',{roomId:'10A1'},joined.cookie)).status,401);assert.equal((await call('start',{roomId:'10A1'},teacher)).status,200);
 const status=await call('status',{},joined.cookie,'GET');assert.equal(status.body.attempt.paper.mc.length,16);
 const answers=server.emptyAnswers();answers.mc[0]=1;answers.essays[0]='Bài kiểm tra lưu trực tuyến.';
 assert.equal((await call('save',{revision:1,answers},joined.cookie)).status,200);assert.deepEqual((await call('status',{},joined.cookie,'GET')).body.attempt.answers,answers);
 assert.equal((await call('submit',{revision:1,answers},joined.cookie)).status,200);const submitted=await call('status',{},joined.cookie,'GET');assert.equal(submitted.body.attempt.paper,null);assert.equal(submitted.body.attempt.objectiveScore,undefined);assert.equal(submitted.body.attempt.objectiveResult.mcTotal,16);assert.equal(submitted.body.attempt.objectiveResult.tfItems.length,3);
 const dashboard=await call('admin',{},teacher,'GET'),split=dashboard.body.attempts[0].objectiveBreakdown;assert.equal(split.mc+split.tf,submitted.body.attempt.objectiveScore??dashboard.body.attempts[0].objectiveScore);assert.equal(submitted.body.attempt.objectiveBreakdown,undefined);assert.equal(submitted.body.attempt.objectiveResult.total,split.mc+split.tf);
 assert.equal((await call('grade',{roomId:'10A1',attemptId:status.body.attempt.id,scores:[1,1.5],feedback:'Đã chấm'},teacher)).status,200);const csv=await call('export',{},teacher,'GET');assert.equal(csv.status,200);assert.ok(csv.body.includes('TNKQ /4'));assert.ok(csv.body.includes('Đúng–sai /3'));
 const retained=await server.transaction(s=>JSON.stringify({answers:s.attempts[0].answers,score:s.attempts[0].objectiveScore,essays:s.attempts[0].essayScores}));const exited=await call('student-logout',{},joined.cookie);assert.equal(exited.status,200);assert.equal(exited.cookie,'midterm_student=');assert.equal((await call('status',{},joined.cookie,'GET')).status,401);assert.equal(await server.transaction(s=>JSON.stringify({answers:s.attempts[0].answers,score:s.attempts[0].objectiveScore,essays:s.attempts[0].essayScores})),retained);
});
test('Separate TNKQ and true-false scores use the exact 1, 2, 3 and 4 statement scale',()=>{
 const p=server.createPaper(),answers=server.emptyAnswers();answers.mc=p.mc.map(q=>q.answer);answers.tf=p.tf.map((q,i)=>q.statements.map((s,j)=>j<i+1?s.answer:!s.answer));
 const result=scoreObjective(p,answers);assert.equal(result.mc,4);assert.equal(result.mcCorrect,16);assert.equal(result.tf,0.85);assert.equal(result.total,4.85);assert.deepEqual(result.tfItems,[{correct:1,points:0.1},{correct:2,points:0.25},{correct:3,points:0.5}]);
 assert.equal(scoreObjective(p,server.emptyAnswers()).total,0);
});
test('Names-only roster accepts the teacher input and keeps internal IDs when reordered',()=>{
 const room=server.initialState().rooms[0];room.roster=server.prepareRoster(room,['  Nguyễn   Văn An  ','Trần Thị Bình']);assert.equal(room.roster[0].name,'Nguyễn Văn An');
 const reordered=server.prepareRoster(room,['Trần Thị Bình','Nguyễn Văn An','Lê Văn Cường']);assert.equal(reordered[1].id,room.roster[0].id);assert.equal(new Set(reordered.map(s=>s.id)).size,3);
 assert.throws(()=>server.prepareRoster(room,['Nguyễn Văn An','nguyen van an']));assert.throws(()=>server.prepareRoster(room,[]));
});
test('D1 compare-and-swap keeps all concurrent writes, rejects invalid arrays and elapsed exams',async()=>{
 const count=await server.transaction(s=>s.audit.length);
 const results=await Promise.allSettled(Array.from({length:8},(_,i)=>server.transaction(s=>s.audit.push({at:Date.now(),roomId:'test',action:String(i)}))));
 for(const r of results)assert.equal(r.status,'fulfilled',r.reason?.message);assert.equal(await server.transaction(s=>s.audit.length),count+8);
 assert.throws(()=>server.validateAnswers({mc:[],tf:[],essays:[]}));
 await server.transaction(s=>{const r=s.rooms.find(r=>r.id==='10A1');r.endsAt=Date.now()-1;r.status='running'});
 assert.equal(await server.transaction(s=>s.rooms.find(r=>r.id==='10A1').status),'closed');
});
test('Reset closed room deletes only its persisted attempts and permits a fresh exam',async()=>{
 const teacher=(await call('login',{password:env.MIDTERM_ADMIN_PASSWORD})).cookie;
 const config={roomId:'10A3',opensAt:new Date(Date.now()-60000).toISOString(),closesAt:new Date(Date.now()+7200000).toISOString(),duration:45,code:'other-class-code',roster:['Học Sinh Lớp Khác']};
 assert.equal((await call('reopen',{roomId:'10A4',confirmReset:true},teacher)).status,200);
 assert.equal((await call('configure',config,teacher)).status,200);
 const other=await call('join',{roomId:'10A3',name:'Học Sinh Lớp Khác',code:config.code});assert.equal(other.status,200);
 assert.equal((await call('start',{roomId:'10A3'},teacher)).status,200);
 assert.equal((await call('reopen',{roomId:'10A3',confirmReset:true},teacher)).status,409);
 const kept=await server.transaction(s=>JSON.stringify({room:s.rooms.find(r=>r.id==='10A3'),attempts:s.attempts.filter(a=>a.roomId==='10A3')}));
 const targetBefore=await server.transaction(s=>s.attempts.filter(a=>a.roomId==='10A1').map(a=>a.id));assert.ok(targetBefore.length);
 assert.equal((await call('reopen',{roomId:'10A1',confirmReset:true})).status,401);
 assert.equal((await call('reopen',{roomId:'10A1'},teacher)).status,400);
 const reset=await call('reopen',{roomId:'10A1',confirmReset:true},teacher);assert.equal(reset.status,200);
 const room=reset.body.rooms.find(r=>r.id==='10A1');assert.equal(room.status,'draft');assert.equal(room.startedAt,null);assert.equal(room.endsAt,null);assert.equal(room.opensAt,'');assert.equal(room.closesAt,'');assert.equal(reset.body.attempts.some(a=>a.roomId==='10A1'),false);
 const loaded=await call('admin',{},teacher,'GET');assert.equal(loaded.body.attempts.some(a=>a.roomId==='10A1'),false);
 for(const id of targetBefore)assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM exam_documents WHERE key = ?').get('attempt:'+id).n,0);
 assert.equal(await server.transaction(s=>JSON.stringify({room:s.rooms.find(r=>r.id==='10A3'),attempts:s.attempts.filter(a=>a.roomId==='10A3')})),kept);
 assert.equal((await call('reopen',{roomId:'10A1',confirmReset:true},teacher)).status,200);
 const fresh={...config,roomId:'10A1',code:'fresh-class-code',roster:['Học Sinh Ca Mới']};assert.equal((await call('configure',fresh,teacher)).status,200);
 const joined=await call('join',{roomId:'10A1',name:'Học Sinh Ca Mới',code:fresh.code});assert.equal(joined.status,200);assert.equal(joined.body.attempt.paper,null);assert.ok(!targetBefore.includes(joined.body.attempt.id));assert.equal((await call('start',{roomId:'10A1'},teacher)).status,200);
});
test('Students join without a preloaded roster; duplicate names and late entry remain protected',async()=>{
 const teacher=(await call('login',{password:env.MIDTERM_ADMIN_PASSWORD})).cookie;
 const config={roomId:'10A4',opensAt:new Date(Date.now()-60000).toISOString(),closesAt:new Date(Date.now()+7200000).toISOString(),duration:45,code:'open-class-code'};
 const saved=await call('configure',config,teacher);assert.equal(saved.status,200);assert.deepEqual(saved.body.rooms[2].roster,[]);
 assert.equal((await call('join',{roomId:'10A4',name:'Nguyễn Văn Mới',code:'wrong'})).status,403);
 assert.equal(await server.transaction(s=>s.rooms[2].roster.length),0);
 const a=await call('join',{roomId:'10A4',name:'  Nguyễn   Văn Mới  ',code:config.code});assert.equal(a.status,200);assert.equal(a.body.attempt.name,'Nguyễn Văn Mới');assert.equal(a.body.attempt.paper,null);
 assert.equal((await call('join',{roomId:'10A4',name:'nguyen van moi',code:config.code})).status,409);
 assert.equal((await call('join',{roomId:'10A4',name:'nguyen van moi',code:config.code},a.cookie)).status,200);
 assert.equal(await server.transaction(s=>s.rooms[2].roster.length),1);
 assert.equal((await call('configure',config,teacher)).status,200);
 assert.equal((await call('start',{roomId:'10A4'},teacher)).status,200);
 assert.equal((await call('join',{roomId:'10A4',name:'Học Sinh Đến Muộn',code:config.code})).status,403);
 assert.equal(await server.transaction(s=>s.rooms[2].roster.length),1);
 assert.equal((await call('close',{roomId:'10A4'},teacher)).status,200);
 assert.equal((await call('reopen',{roomId:'10A4',confirmReset:true},teacher)).status,200);
 assert.equal(await server.transaction(s=>s.rooms[2].roster.length),0);
});

test('Reset waiting and draft rooms clears old configuration durably',async()=>{
 const teacher=(await call('login',{password:env.MIDTERM_ADMIN_PASSWORD})).cookie;
 const config={roomId:'10A4',opensAt:new Date(Date.now()-60000).toISOString(),closesAt:new Date(Date.now()+7200000).toISOString(),duration:45,code:'waiting-reset-code'};
 assert.equal((await call('configure',config,teacher)).status,200);
 const a=await call('join',{roomId:'10A4',name:'Học Sinh Test',code:config.code});assert.equal(a.status,200);
 assert.equal((await call('reopen',{roomId:'10A4'},teacher)).status,400);
 assert.equal((await call('reopen',{roomId:'10A4',confirmReset:true},teacher)).status,200);
 const state=await server.transaction(s=>({room:s.rooms[2],attempts:s.attempts.filter(a=>a.roomId==='10A4')}));
 assert.equal(state.room.status,'draft');assert.equal(state.room.codeHash,'');assert.equal(state.room.opensAt,'');assert.equal(state.room.closesAt,'');assert.deepEqual(state.room.roster,[]);assert.deepEqual(state.attempts,[]);
 assert.equal((await call('status',{},a.cookie,'GET')).status,401);
 assert.equal((await call('reopen',{roomId:'10A4',confirmReset:true},teacher)).status,200);
});

test('Teacher changes password durably, revokes old admin sessions and preserves exam records',async()=>{
 const old=(await call('login',{password:env.MIDTERM_ADMIN_PASSWORD})).cookie,newPassword='new-unit-test-password-123';
 const before=await server.transaction(s=>JSON.stringify({rooms:s.rooms,attempts:s.attempts}));
 const body={currentPassword:env.MIDTERM_ADMIN_PASSWORD,newPassword,confirmPassword:newPassword};
 assert.equal((await call('change-password',body)).status,401);
 assert.equal((await call('change-password',{...body,currentPassword:'wrong'},old)).status,403);
 assert.equal((await call('change-password',{...body,confirmPassword:'different'},old)).status,400);
 const changed=await call('change-password',body,old);assert.equal(changed.status,200);assert.ok(changed.cookie);
 assert.equal((await call('admin',{},old,'GET')).status,401);
 assert.equal((await call('login',{password:env.MIDTERM_ADMIN_PASSWORD})).status,401);
 const login=await call('login',{password:newPassword});assert.equal(login.status,200);
 const dashboard=await call('admin',{},login.cookie,'GET');assert.equal(dashboard.status,200);assert.ok(!JSON.stringify(dashboard.body).includes('adminPasswordHash'));assert.ok(!JSON.stringify(dashboard.body).includes(newPassword));
 const stored=await server.transaction(s=>s.security.adminPasswordHash);assert.notEqual(stored,newPassword);assert.ok(await server.checkCode(newPassword,stored));
 assert.equal(await server.transaction(s=>JSON.stringify({rooms:s.rooms,attempts:s.attempts})),before);
});

test('Full backup is teacher-only, survives a database reopen and retains reset papers without secrets',async()=>{
 const teacher=(await call('login',{password:'new-unit-test-password-123'})).cookie;
 assert.equal((await call('backup',{},'', 'GET')).status,401);
 const before=await call('backup',{},teacher,'GET');assert.equal(before.status,200);
 const backup=before.body;assert.equal(backup.format,'tin10-midterm-backup');assert.ok(backup.archivedAttempts.length>0);
 const archived=backup.archivedAttempts.find(a=>a.answers.essays[0]==='Bài kiểm tra lưu trực tuyến.');assert.ok(archived);assert.deepEqual(archived.essayScores,[1,1.5]);assert.ok(archived.paper.mc.length===16);assert.ok(archived.submittedAt);
 const text=JSON.stringify(backup);for(const key of ['tokenHash','codeHash','adminPasswordHash','adminSessionVersion'])assert.equal(text.includes('"'+key+'"'),false);
 sql.close();sql=new DatabaseSync(dbFile);
 const after=await call('backup',{},teacher,'GET');assert.equal(after.status,200);assert.deepEqual(after.body.attempts,backup.attempts);assert.deepEqual(after.body.archivedAttempts,backup.archivedAttempts);
 const active=await call('admin',{},teacher,'GET');assert.ok(active.body.attempts.every(a=>!backup.archivedAttempts.some(old=>old.id===a.id)));
});

test('A failed archival write rolls back room reset and all attempt deletions',async()=>{
 const teacher=(await call('login',{password:'new-unit-test-password-123'})).cookie;
 const before=await server.transaction(s=>JSON.stringify(s));
 const original=adapter.batch;
 adapter.batch=async function(statements){if(statements.some(s=>s.query.startsWith('INSERT INTO exam_documents')&&String(s.args[0]).startsWith('archive:'))){sql.exec('BEGIN IMMEDIATE');try{const first=statements[0];sql.prepare(first.query).run(...first.args);throw Error('simulated disk failure')}catch(e){sql.exec('ROLLBACK');throw e}}return original.call(this,statements)};
 try {const response=await call('reopen',{roomId:'10A1',confirmReset:true},teacher);assert.equal(response.status,409);await call('close',{roomId:'10A1'},teacher);const closed=await server.transaction(s=>JSON.stringify(s));assert.equal((await call('reopen',{roomId:'10A1',confirmReset:true},teacher)).status,503);assert.equal(await server.transaction(s=>JSON.stringify(s)),closed);} finally{adapter.batch=original}
 assert.ok(before);
});

test('A class of 120 concurrent saves retains every acknowledged revision',async()=>{
 const results=await Promise.allSettled(Array.from({length:120},(_,i)=>server.transaction(s=>s.audit.push({at:Date.now(),roomId:'load-test',action:'save-'+i}))));
 const acknowledged=results.flatMap((r,i)=>r.status==='fulfilled'?[i]:[]);
 assert.equal(acknowledged.length,120,JSON.stringify(results.filter(r=>r.status==='rejected').map(r=>r.reason?.message)));
 const saved=await server.transaction(s=>s.audit.filter(a=>a.roomId==='load-test').map(a=>a.action));assert.equal(new Set(saved).size,120);for(const i of acknowledged)assert.ok(saved.includes('save-'+i));
});

test('Draft receipts keep unsent answers and reject malformed browser data',()=>{
 const {validDraft,draftReceived}=require('../lib/midterm-draft.ts');const draft={revision:4,answers:server.emptyAnswers()};draft.answers.essays[0]='Nội dung chưa tới máy chủ';
 assert.equal(validDraft(draft),true);assert.equal(validDraft({...draft,answers:{...draft.answers,tf:[[null],[],[]]}}),false);
 assert.equal(draftReceived(draft,{revision:3,answers:server.emptyAnswers()}),false);
 assert.equal(draftReceived(draft,{revision:4,answers:server.emptyAnswers()}),false);
 assert.equal(draftReceived(draft,structuredClone(draft)),true);
 assert.equal(draftReceived(draft,{...structuredClone(draft),revision:5}),true);
});

test('Expired exam is graded before being archived by a room reset',async()=>{
 const teacher=(await call('login',{password:'new-unit-test-password-123'})).cookie;
 const expected=await server.transaction(s=>{const room=s.rooms[1];room.status='running';room.endsAt=Date.now()-1;const a=s.attempts.find(a=>a.roomId===room.id);return {id:a.id,score:server.objectiveScore(a.paper,a.answers)}});
 assert.equal((await call('reopen',{roomId:'10A3',confirmReset:true},teacher)).status,200);
 const archived=(await call('backup',{},teacher,'GET')).body.archivedAttempts.find(a=>a.id===expected.id);assert.ok(archived.submittedAt);assert.equal(archived.objectiveScore,expected.score);
});

test('Lost acknowledgements, stale saves and duplicate submissions preserve the final answers',async()=>{
 const teacher=(await call('login',{password:'new-unit-test-password-123'})).cookie;
 const config={roomId:'10A4',opensAt:new Date(Date.now()-60000).toISOString(),closesAt:new Date(Date.now()+7200000).toISOString(),duration:45,code:'reliability-test-code'};
 assert.equal((await call('configure',config,teacher)).status,200);
 const joined=await call('join',{roomId:'10A4',name:'Học Sinh Lưu Bài',code:config.code});assert.equal(joined.status,200);await call('start',{roomId:'10A4'},teacher);
 const first=server.emptyAnswers();first.mc[0]=1;const latest=structuredClone(first);latest.mc[1]=2;latest.essays[0]='Bài làm cần được giữ nguyên';
 assert.equal((await call('save',{revision:1,answers:first},joined.cookie)).status,200);
 assert.equal((await call('save',{revision:2,answers:latest},joined.cookie)).status,200);
 const stale=await call('save',{revision:1,answers:first},joined.cookie);assert.equal(stale.body.attempt.revision,2);assert.deepEqual(stale.body.attempt.answers,latest);
 assert.equal((await call('save',{revision:2,answers:first},joined.cookie)).status,409);
 const submitted=await call('submit',{revision:2,answers:latest},joined.cookie);assert.equal(submitted.status,200);
 const duplicate=await call('submit',{revision:2,answers:latest},joined.cookie);assert.equal(duplicate.body.attempt.submittedAt,submitted.body.attempt.submittedAt);
 const late=await call('save',{revision:3,answers:first},joined.cookie);assert.deepEqual(late.body.attempt.answers,latest);assert.equal(late.body.attempt.revision,2);
});

test('Downloadable report contains complete essays and questions, escapes HTML and enforces teacher access',async()=>{
 assert.equal((await call('report',{},'', 'GET')).status,401);
 const teacher=(await call('login',{password:'new-unit-test-password-123'})).cookie;
 const response=await call('report',{},teacher,'GET');assert.equal(response.status,200);assert.ok(response.body.includes('Bài làm cần được giữ nguyên'));assert.ok(response.body.includes('Bài kiểm tra lưu trực tuyến.'));assert.ok(response.body.includes('Đáp án gợi ý và tiêu chí chấm'));
 const backup=(await call('backup',{},teacher,'GET')).body;const sample=structuredClone(backup.attempts.find(a=>a.paper));sample.name='<script>alert(1)</script>';sample.answers.essays[0]='<img src=x onerror=alert(1)>\nDòng tiếp theo';
 const {renderReport}=require('../lib/midterm-report.ts');const report=renderReport([sample],[],sample.roomId);assert.ok(report.includes('&lt;script&gt;'));assert.equal(report.includes('<script>'),false);assert.ok(report.includes('&lt;img'));assert.ok(report.includes('Dòng tiếp theo'));assert.ok(report.includes(sample.paper.essays[0].q.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')));
 const filtered=renderReport([sample],[],'10A3');if(sample.roomId!=='10A3')assert.ok(filtered.includes('Chưa có bài làm.'));
 fs.mkdirSync(path.join(root,'outputs'),{recursive:true});fs.writeFileSync(path.join(root,'outputs/sample-report.html'),report);
});

test('120 student API saves across three classes retain individual answers without overwriting',async()=>{
 const paper=server.createPaper();
 const students=await server.transaction(s=>s.rooms.flatMap(room=>{room.status='running';room.endsAt=Date.now()+3600000;return Array.from({length:40},(_,i)=>{const id='LOAD'+room.id+i;room.roster.push({id,name:'Học sinh thử '+id});const {attempt}=server.newAttempt(room,id);attempt.paper=paper;s.attempts.push(attempt);return{id:attempt.id,cookie:'midterm_student='+server.issueStudentSession(attempt)}})}));
 const responses=await Promise.all(students.map((student,i)=>{const answers=server.emptyAnswers();answers.mc[0]=i%4;answers.essays[0]='Bài riêng số '+i;return call('save',{revision:1,answers},student.cookie)}));
 responses.forEach(r=>assert.equal(r.status,200,r.body.error));
 const persisted=await server.transaction(s=>new Map(s.attempts.map(a=>[a.id,a])));students.forEach((student,i)=>{const a=persisted.get(student.id);assert.equal(a.revision,1);assert.equal(a.answers.mc[0],i%4);assert.equal(a.answers.essays[0],'Bài riêng số '+i)});
});

test('Class CSV export contains only the selected class and preserves essays safely',async()=>{
 const version=await server.transaction(s=>s.security.adminSessionVersion),teacher='midterm_admin='+server.signSession({role:'admin',sessionVersion:version});
 assert.equal((await call('export&roomId=10A1',{},'', 'GET')).status,401);
 assert.equal((await call('export&roomId=unknown',{},teacher,'GET')).status,400);
 const original=await server.transaction(s=>{const a=s.attempts.find(a=>a.roomId==='10A1');const old=a.answers.essays[0];a.answers.essays[0]='=HYPERLINK("https://example.invalid")\nNội dung tự luận có dấu';return {id:a.id,old}});
 const csv=await call('export&roomId=10A1',{},teacher,'GET');assert.equal(csv.status,200);assert.ok(csv.body.includes('"10A1"'));assert.equal(csv.body.includes('"10A3"'),false);assert.equal(csv.body.includes('"10A4"'),false);assert.ok(csv.body.includes('Nội dung tự luận có dấu'));assert.ok(csv.body.includes('"\'=HYPERLINK'));
 const all=await call('export',{},teacher,'GET');for(const room of ['10A1','10A3','10A4'])assert.ok(all.body.includes('"'+room+'"'));
 await server.transaction(s=>{s.attempts.find(a=>a.id===original.id).answers.essays[0]=original.old});
});

test('Teacher filters handle Vietnamese names, incomplete grades and stale connections without false alarms',()=>{
 const {hasName,needsGrading,unresponsive,remainingTime}=require('../lib/midterm-admin.ts');
 assert.ok(hasName('Đặng Thị Ánh','dang thi anh'));assert.ok(hasName('  NGUYỄN   Văn An ','nguyen van'));assert.ok(hasName('Trần Thị B',''));assert.equal(hasName('Nguyễn Văn An','Bình'),false);
 assert.equal(needsGrading({submittedAt:null,essayScores:[null,null]}),false);assert.equal(needsGrading({submittedAt:1,essayScores:[0,null]}),true);assert.equal(needsGrading({submittedAt:1,essayScores:[0,0]}),false);
 const a={submittedAt:null,lastSeen:1000};assert.equal(unresponsive(a,{status:'running'},26000),false);assert.equal(unresponsive(a,{status:'running'},26001),true);assert.equal(unresponsive({...a,submittedAt:2000},{status:'running'},99999),false);assert.equal(unresponsive(a,{status:'closed'},99999),false);
 assert.equal(remainingTime(62000,1000),'01:01');assert.equal(remainingTime(1000,2000),'00:00');assert.equal(remainingTime(null,2000),'00:00');
});


test('Tab return replaces questions atomically, keeps essays, fences stale saves and preserves deadline',async()=>{
 const teacher=(await call('login',{password:'new-unit-test-password-123'})).cookie;assert.ok(teacher);
 const fixture=await server.transaction(s=>{const r=s.rooms.find(r=>r.id==='10A3');r.status='running';r.endsAt=Date.now()+7200000;r.roster.push({id:'TABTEST',name:'Học Sinh Chuyển Tab'});const {attempt,token}=server.newAttempt(r,'TABTEST');s.attempts.push(attempt);return {id:attempt.id,deadline:r.endsAt,cookie:'midterm_student='+server.signSession({role:'student',id:attempt.id,token})};});
 const before=(await call('status',{},fixture.cookie,'GET')).body;assert.equal((await call('tab-switch',{attemptId:'different-student'},fixture.cookie)).status,409);
 const answers=server.emptyAnswers();answers.essays[0]='Tự luận trước khi chuyển tab <script>không chạy</script>';
 assert.equal((await call('save',{revision:1,answers,paperVersion:1},fixture.cookie)).status,200);
 const event={attemptId:fixture.id,eventId:require('node:crypto').randomUUID(),paperVersion:1,revision:2,answers:{...answers,essays:[answers.essays[0]+' bản nháp mới','Câu thứ hai']}};
 const switched=await Promise.all([call('tab-switch',event,fixture.cookie),call('tab-switch',event,fixture.cookie)]);
 switched.forEach(r=>{assert.equal(r.status,200);assert.equal(r.body.attempt.paperVersion,2);assert.equal(r.body.attempt.tabSwitchCount,1);assert.equal(r.body.room.endsAt,fixture.deadline);assert.deepEqual(r.body.attempt.answers,server.emptyAnswers());});
 const ids=p=>JSON.stringify([p.mc.map(q=>q.id).sort(),p.tf.map(q=>q.id).sort(),p.essays.map(q=>q.id).sort()]);assert.notEqual(ids(before.attempt.paper),ids(switched[0].body.attempt.paper));
 assert.equal((await call('save',{paperVersion:1,revision:99,answers},fixture.cookie)).status,409);
 assert.equal((await call('save',{revision:99,answers},fixture.cookie)).status,409);
 assert.equal((await call('save',{paperVersion:2,revision:1,answers},fixture.cookie)).status,200);
 assert.equal((await call('backup',{},fixture.cookie,'GET')).status,401);
 const backup=await call('backup',{},teacher,'GET'),history=(assert.equal(backup.status,200),backup.body.paperHistory).filter(a=>a.originalAttemptId===fixture.id);
 assert.equal(history.length,1);assert.deepEqual(history[0].answers,event.answers);assert.equal(history[0].paperVersion,1);assert.equal(history[0].tokenHash,undefined);assert.deepEqual(history[0].clientDraft.answers,event.answers);
 const report=await call('report',{},teacher,'GET');assert.ok(report.body.includes('Đề cũ đã đổi khi rời tab'));assert.ok(report.body.includes('&lt;script&gt;không chạy&lt;/script&gt;'));assert.ok(!report.body.includes('<script>không chạy</script>'));
 // A failed D1 batch must retain both the old paper and existing history.
 const batch=adapter.batch;adapter.batch=async statements=>{if(statements.some(s=>s.args?.some(a=>typeof a==='string'&&a.startsWith('archive:paper:'))))throw Error('injected archive failure');return batch.call(adapter,statements);};
 try{assert.equal((await call('tab-switch',{...event,paperVersion:2,eventId:require('node:crypto').randomUUID()},fixture.cookie)).status,503);}finally{adapter.batch=batch;}
 assert.equal((await call('status',{},fixture.cookie,'GET')).body.attempt.paperVersion,2);
 assert.equal((await call('submit',{paperVersion:2,revision:1,answers},fixture.cookie)).status,200);
 assert.equal((await call('tab-switch',{...event,paperVersion:2},fixture.cookie)).body.attempt.paperVersion,2);
 const elapsed=await server.transaction(s=>{const r=s.rooms.find(r=>r.id==='10A3');const {attempt,token}=server.newAttempt(r,'TABTEST');attempt.studentId='TABTIME';s.attempts.push(attempt);r.endsAt=Date.now()-100;return {id:attempt.id,cookie:'midterm_student='+server.signSession({role:'student',id:attempt.id,token})};});
 const late=await call('tab-switch',{...event,attemptId:elapsed.id,revision:50},elapsed.cookie);assert.equal(late.status,200);assert.equal(late.body.attempt.paperVersion,1);assert.notEqual(late.body.attempt.submittedAt,null);assert.deepEqual(late.body.attempt.answers,server.emptyAnswers());
 const waiting=await server.transaction(s=>{const r=s.rooms.find(r=>r.id==='10A4');r.status='waiting';r.roster.push({id:'WAITTEST',name:'Học Sinh Chờ'});const {attempt,token}=server.newAttempt(r,'WAITTEST');s.attempts.push(attempt);return 'midterm_student='+server.signSession({role:'student',id:attempt.id,token});});
 const waitingId=(await call('status',{},waiting,'GET')).body.attempt.id;const wait=await call('tab-switch',{...event,attemptId:waitingId},waiting);assert.equal(wait.status,200);assert.equal(wait.body.attempt.paper,null);assert.equal(wait.body.attempt.paperVersion,1);
});


test('Individual 45 minute deadlines auto-submit only the expired student, survive reconnect and allow machine reuse',async()=>{
 const teacher=server.signSession({role:'admin',sessionVersion:await server.transaction(s=>s.security?.adminSessionVersion??0)}),cookie='midterm_admin='+teacher;
 await server.transaction(s=>{const r=s.rooms[2];r.status='closed';for(const a of s.attempts.filter(a=>a.roomId===r.id))server.submit(a);});
 assert.equal((await call('reopen',{roomId:'10A4',confirmReset:true},cookie)).status,200);
 const config={roomId:'10A4',opensAt:new Date(Date.now()-60000).toISOString(),closesAt:new Date(Date.now()+3*3600000).toISOString(),duration:45,code:'individual-code',allowLate:true};
 assert.equal((await call('configure',config,cookie)).status,200);
 const first=await call('join',{roomId:'10A4',name:'Học Sinh Ca Một',code:config.code});assert.equal(first.status,200);
 assert.equal((await call('start',{roomId:'10A4'},cookie)).status,200);
 const firstView=(await call('status',{},first.cookie,'GET')).body;assert.equal(firstView.attempt.endsAt-firstView.attempt.startedAt,45*60000);assert.ok(firstView.room.endsAt>firstView.attempt.endsAt);
 const second=await call('join',{roomId:'10A4',name:'Học Sinh Ca Hai',code:config.code});assert.equal(second.status,200);assert.equal(second.body.attempt.endsAt-second.body.attempt.startedAt,45*60000);
 const answers=server.emptyAnswers();answers.essays[0]='Bài tự luận trước hạn cá nhân';assert.equal((await call('save',{revision:1,answers},first.cookie)).status,200);
 const originalEnd=second.body.attempt.endsAt;const changed=await call('tab-switch',{attemptId:second.body.attempt.id,paperVersion:1,eventId:require('crypto').randomUUID(),revision:0,answers:server.emptyAnswers()},second.cookie);assert.equal(changed.status,200);assert.equal(changed.body.attempt.endsAt,originalEnd);
 const expiredAt=await server.transaction(s=>{const a=s.attempts.find(a=>a.id===firstView.attempt.id);a.endsAt=Date.now()-10;return a.endsAt;});
 const lateAnswers=server.emptyAnswers();lateAnswers.essays[0]='Không được chấp nhận sau hạn';const late=await call('save',{revision:99,answers:lateAnswers},first.cookie);assert.equal(late.status,200);assert.equal(late.body.attempt.submittedAt,expiredAt);assert.deepEqual(late.body.attempt.answers,answers);assert.equal(late.body.room.status,'running');
 assert.equal((await call('status',{},second.cookie,'GET')).body.attempt.submittedAt,null);assert.equal((await call('status',{},second.cookie,'GET')).body.attempt.endsAt,originalEnd);
 assert.equal((await call('student-logout',{},first.cookie)).status,200);
 const third=await call('join',{roomId:'10A4',name:'Học Sinh Thay Máy',code:config.code});assert.equal(third.status,200);assert.notEqual(third.body.attempt.id,firstView.attempt.id);assert.equal(third.body.attempt.endsAt-third.body.attempt.startedAt,45*60000);assert.deepEqual(third.body.attempt.answers,server.emptyAnswers());
 // A new arrival must receive the full duration, rather than a shortened paper.
 await server.transaction(s=>{s.rooms[2].endsAt=Date.now()+30*60000;});const rejected=await call('join',{roomId:'10A4',name:'Học Sinh Quá Muộn',code:config.code});assert.equal(rejected.status,403);
 assert.equal(await server.transaction(s=>s.attempts.some(a=>a.name==='Học Sinh Quá Muộn')),false);
});

test('AI grades saved submissions against lesson rubrics without sending student identity',async()=>{
 const ai=require('../lib/midterm-ai.ts'),{validateAIResult}=require('../lib/midterm-ai-result.ts');
 const originalFetch=global.fetch;let calls=0,payload;
 const fixture=await server.transaction(s=>{const room=s.rooms.find(r=>r.id==='10A3');room.status='closed';const a={id:'ai-fixture',roomId:room.id,studentId:'PRIVATE-STUDENT',name:'Private name',tokenHash:'private-token',joinedAt:Date.now(),lastSeen:Date.now(),paper:server.createPaper(),answers:server.emptyAnswers(),revision:1,savedAt:Date.now(),submittedAt:Date.now(),objectiveScore:2,essayScores:[null,null],feedback:''};a.answers.essays=['Ví dụ hợp lí khác gợi ý',''];s.attempts.push(a);return structuredClone(a)},false);
 const result={essays:fixture.paper.essays.map(q=>({id:q.id,criteria:q.rubric.map((_,index)=>({index,credit:1,feedback:'Đạt nội dung tiêu chí.'})),feedback:'Đủ các ý.'}))};
 assert.deepEqual(validateAIResult(result,fixture).map(r=>r.score),[1.5,0]);
 for(const bad of [-1,2,NaN,'1']){const invalid=structuredClone(result);invalid.essays[0].criteria[0].credit=bad;assert.throws(()=>validateAIResult(invalid,fixture))}
 const swapped=structuredClone(result);swapped.essays.reverse();assert.throws(()=>validateAIResult(swapped,fixture));
 const missing=structuredClone(result);missing.essays[0].criteria.pop();assert.throws(()=>validateAIResult(missing,fixture));
 env.OPENAI_API_KEY='test-key-not-real';
 global.fetch=async(url,options)=>{calls++;assert.equal(url,'https://api.openai.com/v1/responses');payload=JSON.parse(options.body);return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify(result)}]}]})};
 try{
  await Promise.all([ai.gradeAttempt(fixture.id),ai.gradeAttempt(fixture.id)]);assert.equal(calls,1);
  const a=await server.transaction(s=>structuredClone(s.attempts.find(a=>a.id===fixture.id)),false);
  assert.deepEqual(a.essayScores,[1.5,0]);assert.equal(a.gradeSource,'ai');assert.equal(a.aiGrade.status,'done');assert.equal(a.aiGrade.results[0].criteria.length,fixture.paper.essays[0].rubric.length);
  const sent=JSON.stringify(payload);for(const secret of [fixture.name,fixture.studentId,fixture.tokenHash,fixture.roomId,fixture.id])assert.equal(sent.includes(secret),false);
  assert.equal(payload.store,false);const input=JSON.parse(payload.input);assert.deepEqual(input.essays[0].rubric,fixture.paper.essays[0].rubric);assert.equal(input.essays[0].suggestedAnswer,fixture.paper.essays[0].answer);
  await ai.gradeAttempt(fixture.id);assert.equal(calls,1);
 }finally{delete env.OPENAI_API_KEY;global.fetch=originalFetch}
});

test('Successful Gemini AI grading calls Google API, parses structured response, and assigns grades',async()=>{
 const ai=require('../lib/midterm-ai.ts'),originalFetch=global.fetch;let calls=0,targetUrl='',bodyJson;
 const fixture=await server.transaction(s=>{const a=s.attempts.find(a=>a.id==='ai-fixture');a.essayScores=[null,null];delete a.aiGrade;delete a.gradeSource;return structuredClone(a)},false);
 const result={essays:fixture.paper.essays.map(q=>({id:q.id,criteria:q.rubric.map((_,index)=>({index,credit:1,feedback:'Tốt.'})),feedback:'Đầy đủ nội dung.'}))};
 env.GEMINI_API_KEY='test-gemini-key';
 global.fetch=async(url,options)=>{calls++;targetUrl=url;assert.equal(options.headers['x-goog-api-key'],'test-gemini-key');bodyJson=JSON.parse(options.body);return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]})};
 try{
  await ai.gradeAttempt(fixture.id);
  assert.equal(calls,1);
  assert.ok(targetUrl.includes('generativelanguage.googleapis.com'));
  assert.equal(targetUrl.includes('test-gemini-key'),false);
  const a=await server.transaction(s=>structuredClone(s.attempts.find(a=>a.id===fixture.id)),false);
  assert.deepEqual(a.essayScores,[1.5,0]);
  assert.equal(a.gradeSource,'ai');
  assert.equal(a.aiGrade.status,'done');
  assert.ok(bodyJson.systemInstruction);
  assert.ok(bodyJson.generationConfig.responseSchema);
 }finally{delete env.GEMINI_API_KEY;global.fetch=originalFetch}
});

test('Gemini relay is used only when URL and secret are configured and forwards the secret header',async()=>{
 const ai=require('../lib/midterm-ai.ts'),originalFetch=global.fetch;let targetUrl='',relayHeader;
 const fixture=await server.transaction(s=>{const a=s.attempts.find(a=>a.id==='ai-fixture');a.essayScores=[null,null];delete a.aiGrade;delete a.gradeSource;return structuredClone(a)},false);
 const result={essays:fixture.paper.essays.map(q=>({id:q.id,criteria:q.rubric.map((_,index)=>({index,credit:1,feedback:'Tốt.'})),feedback:'Đầy đủ.'}))};
 env.GEMINI_API_KEY='test-gemini-key';env.MIDTERM_GEMINI_RELAY_URL='https://relay.example.test/api/gemini/';env.MIDTERM_GEMINI_RELAY_SECRET='relay-secret';
 global.fetch=async(url,options)=>{targetUrl=url;relayHeader=options.headers['x-relay-secret'];return Response.json({candidates:[{content:{parts:[{text:JSON.stringify(result)}]}}]})};
 try{
  await ai.gradeAttempt(fixture.id);
  assert.ok(targetUrl.startsWith('https://relay.example.test/api/gemini?model='));
  assert.equal(relayHeader,'relay-secret');
 }finally{delete env.GEMINI_API_KEY;delete env.MIDTERM_GEMINI_RELAY_URL;delete env.MIDTERM_GEMINI_RELAY_SECRET;global.fetch=originalFetch}
});

test('AI failures preserve saved answers; retries require teacher access; manual grades win races',async()=>{
 const ai=require('../lib/midterm-ai.ts'),originalFetch=global.fetch;
 const teacher=(await call('login',{password:env.MIDTERM_ADMIN_PASSWORD})).cookie;
 // Previous tests may have changed the password; issue a valid current session.
 const adminCookie=await server.transaction(s=>'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0}),false);
 const before=await server.transaction(s=>{const a=s.attempts.find(a=>a.id==='ai-fixture');a.essayScores=[null,null];delete a.aiGrade;delete a.gradeSource;return structuredClone(a)},false);
 env.OPENAI_API_KEY='test-key-not-real';global.fetch=async()=>Response.json({error:'secret-provider-error'},{status:429});
 try{
  await ai.gradeAttempt(before.id);let a=await server.transaction(s=>structuredClone(s.attempts.find(a=>a.id===before.id)),false);
  assert.equal(a.aiGrade.status,'failed');assert.deepEqual(a.essayScores,[null,null]);assert.deepEqual(a.answers,before.answers);assert.equal(a.submittedAt,before.submittedAt);
  assert.equal((await call('ai-retry',{roomId:a.roomId,attemptId:a.id})).status,401);
  let release,started;const fetching=new Promise(resolve=>started=resolve),response=new Promise(resolve=>release=resolve);
  global.fetch=async()=>{started();return response};
  await server.transaction(s=>{delete s.attempts.find(a=>a.id===before.id).aiGrade},false);
  const job=ai.gradeAttempt(before.id);await fetching;
  assert.equal((await call('grade',{roomId:a.roomId,attemptId:a.id,scores:[0.75,0.5],feedback:'Giáo viên đã đối chiếu'},adminCookie)).status,200);
  release(Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({essays:before.paper.essays.map(q=>({id:q.id,criteria:q.rubric.map((_,index)=>({index,credit:1,feedback:'Đạt'})),feedback:'Đạt'}))})}]}]}));
  await job;a=await server.transaction(s=>structuredClone(s.attempts.find(a=>a.id===before.id)),false);assert.deepEqual(a.essayScores,[0.75,0.5]);assert.equal(a.gradeSource,'teacher');assert.equal(a.feedback,'Giáo viên đã đối chiếu');
 }finally{delete env.OPENAI_API_KEY;global.fetch=originalFetch;await Promise.all(background)}
});

test('Committed submission and expiry schedule AI without blocking the receipt',async()=>{
 const originalFetch=global.fetch;
 const fixture=await server.transaction(s=>{const source=s.attempts.find(a=>a.id==='ai-fixture');const a=structuredClone(source);a.id='auto-ai-fixture';a.submittedAt=null;a.objectiveScore=null;a.essayScores=[null,null];a.answers.essays=['Ý đúng',''];delete a.aiGrade;delete a.gradeSource;s.attempts=[a];return a},false);
 let requests=0;env.OPENAI_API_KEY='test-key-not-real';
 global.fetch=async()=>{requests++;return Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({essays:fixture.paper.essays.map(q=>({id:q.id,criteria:q.rubric.map((_,index)=>({index,credit:0.5,feedback:'Đúng một phần'})),feedback:'Cần bổ sung ý.'}))})}]}]})};
 try{
  const receipt=await server.transaction(s=>{const a=s.attempts[0];server.submit(a);return {submittedAt:a.submittedAt,answers:structuredClone(a.answers)}});
  assert.ok(receipt.submittedAt);assert.deepEqual(receipt.answers,fixture.answers);await Promise.all(background);
  const a=await server.transaction(s=>structuredClone(s.attempts[0]),false);assert.equal(a.aiGrade.status,'done');assert.deepEqual(a.essayScores,[0.75,0]);assert.equal(requests,1);
  await server.transaction(s=>{const a=s.attempts[0],room=s.rooms.find(r=>r.id===a.roomId);a.submittedAt=null;a.essayScores=[null,null];delete a.aiGrade;delete a.gradeSource;room.status='running';room.individualTiming=true;room.endsAt=Date.now()+3600000;a.endsAt=Date.now()-1000;},false);
  await server.transaction(()=>{});await Promise.all(background);
  const expired=await server.transaction(s=>structuredClone(s.attempts[0]),false);assert.ok(expired.submittedAt);assert.equal(expired.aiGrade.status,'done');assert.equal(requests,2);
 }finally{delete env.OPENAI_API_KEY;global.fetch=originalFetch}
});

test('Teacher can save and delete AI settings without leaking keys into dashboard or backups',async()=>{
 const cookie=await server.transaction(s=>'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0}),false);
 const apiKey='synthetic-secret-for-config-test';
 assert.equal((await call('save-ai-config',{provider:'openai',apiKey,model:'gpt-4.1-mini'})).status,401);
 const saved=await call('save-ai-config',{provider:'openai',apiKey,model:'gpt-4.1-mini'},cookie);assert.equal(saved.status,200);assert.equal(saved.body.aiConfigured,true);assert.equal(JSON.stringify(saved.body).includes(apiKey),false);
 const backup=await call('backup',{},cookie,'GET');assert.equal(backup.status,200);assert.equal(JSON.stringify(backup.body).includes(apiKey),false);
 const before=await server.transaction(s=>JSON.stringify(s.attempts),false);
 const removed=await call('save-ai-config',{apiKey:''},cookie);assert.equal(removed.status,200);assert.equal(removed.body.aiConfigured,false);assert.equal(removed.body.aiConfigInfo,null);
 const after=await server.transaction(s=>({config:s.aiConfig,attempts:JSON.stringify(s.attempts)}),false);assert.equal(after.config,undefined);assert.equal(after.attempts,before);
 assert.equal(sql.prepare("SELECT count(*) AS n FROM exam_documents WHERE key='config:ai' OR key='archive:config:ai'").get().n,0);
});

test('Teacher explicitly regrades legacy scores through stored AI config, keeping old scores until success',async()=>{
 const originalFetch=global.fetch;let release,started;const entered=new Promise(r=>started=r),response=new Promise(r=>release=r);
 const fixture=await server.transaction(s=>{const a=s.attempts[0];a.essayScores=[0.2,0.25];a.feedback='Điểm tay cũ';delete a.gradeSource;delete a.aiGrade;delete a.gradeHistory;s.aiConfig={provider:'openai',apiKey:'synthetic-regrade-key',model:'gpt-4.1-mini',updatedAt:Date.now()};return {a:structuredClone(a),cookie:'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0})}},false);
 global.fetch=async()=>{started();return response};
 try{
  assert.equal((await call('ai-retry',{roomId:fixture.a.roomId,attemptId:fixture.a.id})).status,401);
  const receipt=await call('ai-retry',{roomId:fixture.a.roomId,attemptId:fixture.a.id},fixture.cookie);assert.equal(receipt.status,200);await entered;
  assert.deepEqual(receipt.body.attempts[0].essayScores,[0.2,0.25]);assert.equal(receipt.body.attempts[0].aiGrade.status,'queued');
  assert.equal((await call('ai-retry',{roomId:fixture.a.roomId,attemptId:fixture.a.id},fixture.cookie)).status,409);
  release(Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({essays:fixture.a.paper.essays.map(q=>({id:q.id,criteria:q.rubric.map((_,index)=>({index,credit:1,feedback:'Đạt'})),feedback:'Đủ ý.'}))})}]}]}));await Promise.all(background);
  const a=await server.transaction(s=>structuredClone(s.attempts[0]),false);assert.deepEqual(a.essayScores,[1.5,0]);assert.equal(a.gradeSource,'ai');assert.deepEqual(a.gradeHistory[0].scores,[0.2,0.25]);assert.equal(a.gradeHistory[0].feedback,'Điểm tay cũ');assert.equal(a.objectiveScore,fixture.a.objectiveScore);
 }finally{global.fetch=originalFetch}
});

test('Regrade failure preserves grades and feedback; manual edits win over a regrade in flight',async()=>{
 const originalFetch=global.fetch;const fixture=await server.transaction(s=>({a:structuredClone(s.attempts[0]),cookie:'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0})}),false);
 try{
  global.fetch=async()=>Response.json({error:'quota'},{status:429});
  assert.equal((await call('ai-retry',{roomId:fixture.a.roomId,attemptId:fixture.a.id},fixture.cookie)).status,200);await Promise.all(background);
  let a=await server.transaction(s=>structuredClone(s.attempts[0]),false);assert.deepEqual(a.essayScores,fixture.a.essayScores);assert.equal(a.feedback,fixture.a.feedback);assert.equal(a.aiGrade.status,'failed');assert.equal(a.gradeHistory.length,1);
  let release,started;const entered=new Promise(r=>started=r),response=new Promise(r=>release=r);global.fetch=async()=>{started();return response};
  assert.equal((await call('ai-retry',{roomId:a.roomId,attemptId:a.id},fixture.cookie)).status,200);await entered;
  assert.equal((await call('grade',{roomId:a.roomId,attemptId:a.id,scores:[0.4,0.5],feedback:'Điểm giáo viên mới'},fixture.cookie)).status,200);
  release(Response.json({status:'completed',output:[{type:'message',content:[{type:'output_text',text:JSON.stringify({essays:a.paper.essays.map(q=>({id:q.id,criteria:q.rubric.map((_,index)=>({index,credit:1,feedback:'Đạt'})),feedback:'Đủ ý.'}))})}]}]}));await Promise.all(background);
  a=await server.transaction(s=>structuredClone(s.attempts[0]),false);assert.deepEqual(a.essayScores,[0.4,0.5]);assert.equal(a.feedback,'Điểm giáo viên mới');assert.equal(a.gradeSource,'teacher');
 }finally{global.fetch=originalFetch;await server.transaction(s=>{delete s.aiConfig},false)}
});

test('Legacy grades and active AI regrades have accurate teacher-facing statuses',()=>{
 const {gradingStatus,aiInProgress}=require('../lib/midterm-admin.ts');const a={submittedAt:1,essayScores:[0.2,0.25]};assert.equal(gradingStatus(a),'Đã chấm tự luận');
 const running={...a,gradeSource:'teacher',aiGrade:{status:'running',startedAt:Date.now()}};assert.equal(gradingStatus(running),'AI đang chấm lại · đang giữ điểm cũ');assert.equal(aiInProgress(running),true);
 assert.equal(gradingStatus({...running,aiGrade:{status:'failed'}}),'AI lỗi · đã giữ nguyên điểm cũ');assert.equal(gradingStatus({...a,gradeSource:'teacher'}),'Giáo viên đã chấm');
});

test('Connection errors report safe provider details instead of a storage failure',async()=>{
 const originalFetch=global.fetch;const cookie=await server.transaction(s=>'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0}),false);
 const cases=[[404,{},'Model'],[429,{},'hạn mức'],[403,{},'quyền'],[400,{error:{message:'API key not valid synthetic-secret'}},'Khóa API'],[500,{error:{message:'synthetic-secret'}},'HTTP 500']];
 try{
  for(const [status,body,message] of cases){global.fetch=async()=>Response.json(body,{status});const r=await call('test-ai-config',{provider:'gemini',model:'gemini-3.5-flash-lite',apiKey:'synthetic-secret'},cookie);assert.equal(r.status,502);assert.ok(r.body.error.includes(message));assert.equal(r.body.error.includes('synthetic-secret'),false);assert.equal(r.body.error.includes('Chưa lưu'),false)}
  global.fetch=async()=>{throw new DOMException('secret-url','TimeoutError')};const r=await call('test-ai-config',{provider:'gemini',model:'gemini-3.5-flash-lite',apiKey:'synthetic-secret'},cookie);assert.equal(r.status,502);assert.ok(r.body.error.includes('60 giây'));
 }finally{global.fetch=originalFetch}
});

test('Changing a model preserves the stored key and connection tests never run inside retryable storage callbacks',async()=>{
 const originalFetch=global.fetch;const cookie=await server.transaction(s=>{s.aiConfig={provider:'gemini',apiKey:'synthetic-key-to-keep',model:'gemini-1.5-flash',updatedAt:Date.now()};return 'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0})},false);
 try{
  const saved=await call('save-ai-config',{provider:'gemini',model:'gemini-3.5-flash-lite'},cookie);assert.equal(saved.status,200);assert.equal(saved.body.aiConfigInfo.model,'gemini-3.5-flash-lite');assert.equal(await server.transaction(s=>s.aiConfig.apiKey,false),'synthetic-key-to-keep');
  assert.equal((await call('save-ai-config',{provider:'openai',model:'gpt-4.1-mini'},cookie)).status,400);
  let release,entered,calls=0;const started=new Promise(r=>entered=r),response=new Promise(r=>release=r);global.fetch=async()=>{calls++;entered();return response};
  const request=call('test-ai-config',{provider:'gemini',model:'gemini-3.5-flash-lite'},cookie);await started;
  await server.transaction(s=>{s.audit.push({at:Date.now(),roomId:'admin',action:'Concurrent edit during connection test'})},false);
  release(Response.json({candidates:[{content:{parts:[{text:JSON.stringify({essays:[{id:'test-essay',criteria:[{index:0,credit:1,feedback:'Đúng'}],feedback:'Đạt'}]})}]}}]}));
  const result=await request;assert.equal(result.status,200);assert.equal(calls,1);assert.ok(result.body.message.includes('thành công'));
 }finally{global.fetch=originalFetch;await server.transaction(s=>{delete s.aiConfig},false)}
});

test('Legacy stored Gemini model upgrades without changing the key; the active model is shown in teacher settings',async()=>{
 const ai=require('../lib/midterm-ai.ts');for(const old of ['gemini-1.5-flash','gemini-1.5-flash-001','gemini-2.0-flash','gemini-2.0-flash-lite'])assert.equal(ai.compatibleAIModel('gemini',old),'gemini-3.5-flash-lite');assert.equal(ai.compatibleAIModel('gemini','gemini-3.1-flash-lite'),'gemini-3.1-flash-lite');assert.equal(ai.compatibleAIModel('openai','gpt-4.1-mini'),'gpt-4.1-mini');
 const cookie=await server.transaction(s=>{s.aiConfig={provider:'gemini',apiKey:'synthetic-stored-compatible-key',model:'gemini-1.5-flash',updatedAt:Date.now()};return 'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0})},false);
 const result=await call('admin',{},cookie,'GET');assert.equal(result.status,200);assert.equal(result.body.aiConfigInfo.model,'gemini-3.5-flash-lite');assert.equal(await server.transaction(s=>s.aiConfig.apiKey,false),'synthetic-stored-compatible-key');await server.transaction(s=>{delete s.aiConfig},false);
});

test('HTTP 400 location and free-tier restrictions are distinguished from invalid request schemas',async()=>{
 const {requestAI}=require('../lib/midterm-ai-error.ts'),originalFetch=global.fetch;
 try{for(const [message,expected] of [['User location is not supported for the API use.','vị trí mạng'],['Gemini API free tier is not available in your country.','miễn phí'],['Precondition failed.','FAILED_PRECONDITION']]){global.fetch=async()=>Response.json({error:{status:'FAILED_PRECONDITION',message}},{status:400});await assert.rejects(()=>requestAI('https://example.invalid',{}),e=>e.message.includes(expected))}}finally{global.fetch=originalFetch}
});

test('Browser AI grades require teacher auth, validate criteria, recompute totals and reject stale grades',async()=>{
 const {aiGradingBaseline}=require('../lib/midterm-ai-result.ts');
 const {a,cookie}=await server.transaction(s=>({a:structuredClone(s.attempts.find(a=>a.submittedAt!==null&&a.paper)),cookie:'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0})}),false);
 const result={essays:a.paper.essays.map(q=>({id:q.id,criteria:q.rubric.map((_,index)=>({index,credit:1,feedback:'Đạt'})),score:100,feedback:'Đủ ý.'}))};
 const body={roomId:a.roomId,attemptId:a.id,baseline:aiGradingBaseline(a),model:'gemini-3.5-flash-lite',result};
 assert.equal((await call('browser-ai-grade',body)).status,401);
 const invalid=structuredClone(body);invalid.result.essays[0].criteria[0].credit=2;
 assert.equal((await call('browser-ai-grade',invalid,cookie)).status,400);
 assert.deepEqual(await server.transaction(s=>s.attempts.find(v=>v.id===a.id).essayScores,false),a.essayScores);
 const saved=await call('browser-ai-grade',body,cookie);assert.equal(saved.status,200);
 const graded=await server.transaction(s=>structuredClone(s.attempts.find(v=>v.id===a.id)),false);
 assert.equal(graded.gradeSource,'ai');assert.equal(graded.aiGrade.status,'done');assert.deepEqual(graded.essayScores,a.answers.essays.map(v=>v.trim()?1.5:0));
 assert.equal((await call('browser-ai-grade',body,cookie)).status,409);
 assert.deepEqual(await server.transaction(s=>s.attempts.find(v=>v.id===a.id).essayScores,false),graded.essayScores);
 const stale={...body,baseline:aiGradingBaseline(graded)};
 await server.transaction(s=>{s.attempts.find(v=>v.id===a.id).feedback='Giáo viên vừa sửa'},false);
 assert.equal((await call('browser-ai-grade',stale,cookie)).status,409);
});
test('Disabled Google API is reported without swallowing the actionable error',async()=>{
 const {requestAI}=require('../lib/midterm-ai-error.ts'),original=global.fetch;
 try{global.fetch=async()=>Response.json({error:{message:'API has not been used in project synthetic-secret',details:[{reason:'SERVICE_DISABLED'}]}},{status:403});await assert.rejects(()=>requestAI('https://example.invalid',{}),e=>e.message.includes('chưa kích hoạt')&&!e.message.includes('synthetic-secret'));}finally{global.fetch=original}
});

test('40 simultaneous waiting-room joins survive database latency and hash each code only once',async()=>{
 const roomCode='load-room-code',codeHash=await server.hashCode(roomCode);
 await server.transaction(s=>{delete s.aiConfig;const r=s.rooms[0];Object.assign(r,{status:'waiting',startedAt:null,endsAt:null,opensAt:new Date(Date.now()-60000).toISOString(),closesAt:new Date(Date.now()+7200000).toISOString(),codeHash,roster:[]});s.attempts=s.attempts.filter(a=>a.roomId!==r.id)},false);
 const subtle=require('node:crypto').webcrypto.subtle;
 const originalBatch=adapter.batch.bind(adapter),originalDerive=subtle.deriveBits.bind(subtle);
 let batches=0,hashes=0;
 adapter.batch=async(...args)=>{batches++;await new Promise(r=>setTimeout(r,20));return originalBatch(...args)};
 subtle.deriveBits=async(...args)=>{hashes++;return originalDerive(...args)};
 const started=Date.now();
 try{
  const responses=await Promise.all(Array.from({length:40},(_,i)=>call('join',{roomId:'10A1',name:'Hoc sinh tai '+i,code:roomCode})));
  responses.forEach(r=>assert.equal(r.status,200,r.body.error));
  assert.equal(hashes,40,'Password verification must not repeat after a CAS conflict');
  assert.equal(new Set(responses.map(r=>r.body.attempt.id)).size,40);
  const state=await server.transaction(s=>({roster:s.rooms[0].roster,attempts:s.attempts.filter(a=>a.roomId==='10A1')}),false);
  assert.equal(state.roster.length,40);assert.equal(state.attempts.length,40);
  console.log(JSON.stringify({scenario:'40 concurrent joins; 20ms simulated database latency',succeeded:40,elapsedMs:Date.now()-started,passwordChecks:hashes,databaseBatches:batches}));
 }finally{adapter.batch=originalBatch;subtle.deriveBits=originalDerive;}
});

test('Room-code changes during a join retry invalidate the cached verification',async()=>{
 const oldCode='old-test-room-code',oldHash=await server.hashCode(oldCode),newHash=await server.hashCode('new-test-room-code');
 await server.transaction(s=>{const r=s.rooms[0];r.codeHash=oldHash},false);
 const original=adapter.batch.bind(adapter);let replaced=false;
 adapter.batch=async statements=>{
  if(!replaced&&statements[0].query.startsWith('UPDATE exam_meta')){
   replaced=true;
   sql.prepare("UPDATE exam_documents SET payload=json_set(payload,'$.codeHash',?) WHERE key='room:10A1'").run(newHash);
   sql.prepare("UPDATE exam_meta SET revision=revision+1 WHERE id='main'").run();
  }
  return original(statements);
 };
 try{const r=await call('join',{roomId:'10A1',name:'Hoc sinh doi ma',code:oldCode});assert.equal(replaced,true);assert.equal(r.status,403);assert.match(r.body.error,/Mã vào phòng/);}finally{adapter.batch=original;}
});

test('Public schedules and anonymous status checks never load all exam documents',async()=>{
 const original=adapter.batch.bind(adapter);const queries=[];
 adapter.batch=async statements=>{queries.push(...statements.map(s=>s.query));return original(statements)};
 try{
  const status=await call('status',{},'','GET');assert.equal(status.status,401);assert.equal(queries.length,0);
  const rooms=await call('',{},'','GET');assert.equal(rooms.status,200);assert.equal(rooms.body.rooms.length,3);
  assert.equal(queries.length,1);assert.ok(queries[0].includes("key LIKE 'room:%'"));
  assert.equal(JSON.stringify(rooms.body).includes('codeHash'),false);
 }finally{adapter.batch=original;}
});

test('39 waiting students poll without exam revision writes, start together and retain their sessions',async()=>{
 const roomId='10A3',now=Date.now();
 const fixture=await server.transaction(s=>{
  delete s.aiConfig;
  const room=s.rooms.find(r=>r.id===roomId);
  Object.assign(room,{status:'waiting',startedAt:null,endsAt:null,individualTiming:true,opensAt:new Date(now-60000).toISOString(),closesAt:new Date(now+7200000).toISOString(),duration:45,roster:[]});
  s.attempts=s.attempts.filter(a=>a.roomId!==roomId);
  const students=Array.from({length:39},(_,i)=>{
   const id='POLL'+i;room.roster.push({id,name:'Học sinh đồng thời '+i});
   const {attempt,token}=server.newAttempt(room,id);attempt.lastSeen=now-30000;s.attempts.push(attempt);
   return {id:attempt.id,cookie:'midterm_student='+server.signSession({role:'student',id:attempt.id,token})};
  });
  return {students,teacher:'midterm_admin='+server.signSession({role:'admin',sessionVersion:s.security?.adminSessionVersion??0})};
 },false);
 const original=adapter.batch.bind(adapter),queries=[];let maxReadRows=0;
 adapter.batch=async statements=>{await new Promise(r=>setTimeout(r,20));queries.push(...statements.map(s=>s.query));const result=await original(statements);if(statements[0].query.includes('key IN (?, ?,'))maxReadRows=Math.max(maxReadRows,result[0].results.length);return result;};
 const started=Date.now(),revision=sql.prepare("SELECT revision FROM exam_meta WHERE id='main'").get().revision;
 try{
  const waiting=await Promise.all(fixture.students.map(s=>call('status',{},s.cookie,'GET')));
  waiting.forEach(r=>{assert.equal(r.status,200);assert.equal(r.body.room.status,'waiting');assert.equal(r.body.attempt.paper,null);});
  assert.equal(sql.prepare("SELECT revision FROM exam_meta WHERE id='main'").get().revision,revision,'Presence must not invalidate teacher writes');
  assert.ok(!queries.some(q=>q.includes("key NOT LIKE 'archive:%'")),'Status must not scan all papers');
  const [start,...polls]=await Promise.all([call('start',{roomId},fixture.teacher),...fixture.students.map(s=>call('status',{},s.cookie,'GET'))]);
  assert.equal(start.status,200);polls.forEach(r=>assert.equal(r.status,200));
  const revisionAfterStart=sql.prepare("SELECT revision FROM exam_meta WHERE id='main'").get().revision;
  const running=await Promise.all(fixture.students.map(s=>call('status',{},s.cookie,'GET')));
  running.forEach((r,i)=>{assert.equal(r.status,200);assert.equal(r.body.attempt.id,fixture.students[i].id);assert.equal(r.body.attempt.paper.mc.length,16);assert.equal(r.body.attempt.submittedAt,null);});
  assert.equal(sql.prepare("SELECT revision FROM exam_meta WHERE id='main'").get().revision,revisionAfterStart);
  assert.ok(maxReadRows<=3);
  const dashboard=await call('admin',{},fixture.teacher,'GET');
  for(const student of fixture.students)assert.ok(dashboard.body.attempts.find(a=>a.id===student.id).lastSeen>=started);
  assert.equal((await call('reset-session',{roomId,attemptId:fixture.students[0].id},fixture.teacher)).status,200);
  assert.equal((await call('status',{},fixture.students[0].cookie,'GET')).status,401);
  console.log(JSON.stringify({scenario:'39 students; waiting polls + teacher start + running polls; 20ms database latency',maxReadRows,elapsedMs:Date.now()-started}));
 }finally{adapter.batch=original;}
});

test('200 generated papers keep the matrix, unique questions, correct shuffled keys and safe student payloads', () => {
  const bank = require('../data/review-10.ts');
  const lessons = [1, 2, 7, 8, 9, 10, 11];
  const all = [...bank.REVIEW_MC, ...bank.REVIEW_TF, ...bank.REVIEW_ESSAYS];
  assert.equal(new Set(all.map(q => q.id)).size, all.length, 'Bank question IDs must be unique');
  assert.deepEqual([bank.REVIEW_MC.length, bank.REVIEW_TF.length, bank.REVIEW_ESSAYS.length], [70, 12, 7]);
  for (const q of all) assert.ok(lessons.includes(q.lesson), q.id);
  for (const q of bank.REVIEW_MC) {
    assert.equal(q.options.length, 4, q.id);
    assert.ok(q.options.every(option => typeof option === 'string' && option.trim()), q.id);
    assert.equal(new Set(q.options).size, 4, q.id);
    assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, q.id);
  }
  for (const q of bank.REVIEW_TF) {
    assert.equal(q.statements.length, 4, q.id);
    assert.ok(q.statements.every(s => s.text.trim() && typeof s.answer === 'boolean'), q.id);
  }
  for (const q of bank.REVIEW_ESSAYS) {
    assert.ok(q.answer.trim() && q.rubric.length && q.rubric.every(s => s.trim()), q.id);
  }
  const sources = new Map(bank.REVIEW_MC.map(q => [q.id, q]));
  const assertSafe = value => {
    if (!value || typeof value !== 'object') return;
    for (const [key, child] of Object.entries(value)) {
      assert.ok(!['answer', 'rubric', 'explain', 'correctIndex'].includes(key), 'Student payload leaks ' + key);
      assertSafe(child);
    }
  };
  for (let i = 0; i < 200; i++) {
    const paper = server.createPaper();
    assert.deepEqual([paper.mc.length, paper.tf.length, paper.essays.length], [16, 3, 2]);
    for (const group of [paper.mc, paper.tf, paper.essays]) assert.equal(new Set(group.map(q => q.id)).size, group.length);
    assert.deepEqual([...new Set(paper.mc.map(q => q.lesson))].sort((a, b) => a - b), lessons);
    for (const [level, count] of [['nhan-biet', 6], ['thong-hieu', 5], ['van-dung', 3], ['van-dung-cao', 2]]) {
      assert.equal(paper.mc.filter(q => q.level === level).length, count);
    }
    assert.equal(paper.tf.filter(q => q.level === 'nhan-biet').length, 1);
    assert.equal(paper.tf.filter(q => q.level === 'thong-hieu').length, 1);
    assert.equal(paper.tf.filter(q => ['van-dung', 'van-dung-cao'].includes(q.level)).length, 1);
    assert.equal(paper.essays.filter(q => ['nhan-biet', 'thong-hieu'].includes(q.level)).length, 1);
    assert.equal(paper.essays.filter(q => ['van-dung', 'van-dung-cao'].includes(q.level)).length, 1);
    for (const q of paper.mc) {
      const source = sources.get(q.id);
      assert.equal(q.options[q.answer], source.options[source.answer], q.id + ': shuffled answer changed');
      assert.deepEqual([...q.options].sort(), [...source.options].sort(), q.id);
    }
    const correct = server.emptyAnswers();
    correct.mc = paper.mc.map(q => q.answer);
    correct.tf = paper.tf.map(q => q.statements.map(s => s.answer));
    assert.equal(scoreObjective(paper, correct).total, 7);
    assert.equal(scoreObjective(paper, server.emptyAnswers()).total, 0);
    assertSafe(server.publicPaper(paper));
  }
});
