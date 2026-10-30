"use client";
import { timeoutSignal } from "@/lib/timeout-signal";
import { studentRequestError } from "@/lib/midterm-network";
import MidtermPasswordInput from "./MidtermPasswordInput";


import { useCallback, useEffect, useRef, useState } from "react";
import { MIDTERM_CLASSES, type ExamAnswers, type StudentView } from "@/lib/midterm-types";
import { draftReceived, validDraft } from '@/lib/midterm-draft';

const api = "/api/giua-ki-1";
const empty = (): ExamAnswers => ({ mc: Array(16).fill(null), tf: Array.from({ length: 3 }, () => Array(4).fill(null)), essays: ["", ""] });
const time = (v: number | string | null) => v ? new Date(v).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }) : "Chưa đặt lịch";
type PublicRoom = { id: string; status: string; opensAt: string; closesAt: string; duration: number };
type TabEvent = {attemptId:string;eventId:string;paperVersion:number;revision:number;answers:ExamAnswers};
const draftKey=(id:string,version:number)=>`midterm:${id}:paper:${version}`;

function TabAlertIcon() {
  return <svg aria-hidden="true" viewBox="0 0 64 64" className="mx-auto h-16 w-16" fill="none"><path d="M17 48 23 19a9 9 0 0 1 18 0l6 29" fill="#ef4444" stroke="#172b4d" strokeWidth="3.5"/><path d="m32 22 3.5 7 7.5 1-5.5 5.5L39 43l-7-3.5L25 43l1.5-7.5L21 30l7.5-1z" fill="#fca5a5"/><rect x="12" y="47" width="40" height="9" rx="3" fill="#fff" stroke="#172b4d" strokeWidth="3.5"/><path d="M32 3v4M9 16l5 3M55 16l-5 3" stroke="#dc2626" strokeWidth="3" strokeLinecap="round"/></svg>;
}

export default function MidtermStudent() {
  const [rooms, setRooms] = useState<PublicRoom[]>([]), [roomId, setRoomId] = useState<string>("10A1");
  const [studentName, setStudentName] = useState(""), [code, setCode] = useState("");
  const [view, setView] = useState<StudentView | null>(null), [answers, setAnswers] = useState<ExamAnswers>(empty);
  const [notice, setNotice] = useState(""), [saveNote, setSaveNote] = useState("Chưa có thay đổi."), [busy, setBusy] = useState(false), [booting, setBooting] = useState(true);
  const [sessionLost, setSessionLost] = useState(false);
  const [unsentDraft, setUnsentDraft] = useState(false);
  const [switching,setSwitching]=useState(false);
  const [tabAlert,setTabAlert]=useState(0);
  const acknowledged=useRef({attemptId:"",count:0});
  const pending=useRef<TabEvent|null>(null), switchFlight=useRef(false);
  const clockOffset=useRef(0);
  const refreshing=useRef(false), publicRefreshAt=useRef(0);
  const autoSave=useRef<() => Promise<void>>(async () => {});
  const sessionChecked=useRef(false);
  const [now, setNow] = useState(Date.now()), [offset, setOffset] = useState(0), [kind, setKind] = useState<"mc" | "tf" | "essays">("mc"), [index, setIndex] = useState(0), [confirm, setConfirm] = useState(false);
  const local = useRef({ answers: empty(), revision: 0, savedRevision: 0, attemptId: "",paperVersion:1 });
  const current = useRef<StudentView | null>(null), flight = useRef<Promise<void> | null>(null), mounted = useRef(true);
  const apply = useCallback((next: StudentView) => {
    if (!mounted.current) return;
    const previous = current.current;
    const version=next.attempt.paperVersion??1, sameAttempt=previous?.attempt.id===next.attempt.id;
    if (sameAttempt && (next.now < previous.now || (previous.room.status === 'running' && next.room.status === 'waiting') || version<(previous.attempt.paperVersion??1) || (version===(previous.attempt.paperVersion??1)&&next.attempt.revision < previous.attempt.revision) || (previous.attempt.submittedAt !== null && next.attempt.submittedAt === null))) return;
    if (local.current.attemptId !== next.attempt.id || local.current.paperVersion!==version) {
      let restored: { answers: ExamAnswers; revision: number } | null = null;
      try { const raw = localStorage.getItem(draftKey(next.attempt.id,version)) ?? (version===1?localStorage.getItem('midterm:'+next.attempt.id):null); if (raw) { const saved = JSON.parse(raw); if (validDraft(saved) && !draftReceived(saved, next.attempt)) restored = saved; } } catch { /* Server copy remains authoritative if local storage is unavailable. */ }
      local.current = { attemptId: next.attempt.id,paperVersion:version, answers: restored?.answers ?? next.attempt.answers, revision: restored?.revision ?? next.attempt.revision, savedRevision: next.attempt.revision };
      setAnswers(local.current.answers);
      setKind('mc');setIndex(0);setConfirm(false);
      if(sameAttempt)setNotice('Đã đổi sang đề mới sau khi rời tab. Bài làm cũ được lưu để thầy đối chiếu; thời gian tiếp tục chạy.');
      setSaveNote(restored ? "Đang gửi lại bản nháp trên máy…" : "Đã khôi phục bản lưu trên máy chủ.");
    }
    try {
      const raw=localStorage.getItem('midterm:tab-event:'+next.attempt.id);
      const event=raw?JSON.parse(raw):pending.current;
      if(event&&event.attemptId===next.attempt.id&&typeof event.eventId==='string'&&Number.isSafeInteger(event.paperVersion)&&event.paperVersion===version&&validDraft(event)&&next.attempt.submittedAt===null&&next.room.status==='running'){pending.current=event as TabEvent;setSwitching(true);}
      else {pending.current=null;setSwitching(false);localStorage.removeItem('midterm:tab-event:'+next.attempt.id);}
    }catch{if(pending.current&&pending.current.paperVersion<version){pending.current=null;setSwitching(false);}}
    const count=next.attempt.tabSwitchCount??0;
    if(acknowledged.current.attemptId!==next.attempt.id)acknowledged.current={attemptId:next.attempt.id,count:0};
    try{const saved=Number(localStorage.getItem('midterm:tab-ack:'+next.attempt.id));if(Number.isSafeInteger(saved)&&saved>=0)acknowledged.current.count=Math.max(acknowledged.current.count,saved);}catch{}
    setTabAlert(next.room.status==='running'&&next.attempt.submittedAt===null&&count>acknowledged.current.count?count:0);
    const received = draftReceived(local.current, next.attempt);
    local.current.savedRevision = Math.max(local.current.savedRevision, next.attempt.revision);
    setUnsentDraft(!received);
    if (next.attempt.submittedAt !== null) {
      if (received) { try { localStorage.removeItem(draftKey(next.attempt.id,version));localStorage.removeItem('midterm:'+next.attempt.id); } catch {} }
      else setNotice('Máy chủ đã chốt bài nhưng còn bản nháp chưa đồng bộ trên máy này. Em tải bản nháp và báo thầy; phần này chưa được tính vào bài đã nộp.');
    }
    sessionChecked.current = true; setBooting(false);
    current.current = next; setView(next); clockOffset.current=next.now-Date.now();setOffset(clockOffset.current); setSessionLost(false);
  }, []);
  const refresh = useCallback(async () => {
    if (refreshing.current) return;
    refreshing.current = true;
    const snapshot = current.current;
    try {
      const r = await fetch(api + "?action=status", { cache: "no-store", signal: timeoutSignal(15000) });
      const data = await r.json() as StudentView & { error: string };
      if (r.ok) { setNotice(""); apply(data); }
      else if (r.status === 401) {
        if (!snapshot && !current.current) {
          sessionChecked.current = true; setBooting(false);
        } else if (snapshot && current.current === snapshot) {
          setNotice(data.error); setSessionLost(true);
        }
      } else {
        setNotice(data.error || 'Phòng thi đang phản hồi chậm. Đang thử kết nối lại; em giữ trang này.');
      }
    } catch {
      setNotice(current.current
        ? "Mất kết nối máy chủ. Giữ trang này; bản nháp trên máy sẽ được gửi lại khi có mạng. Chỉ bài đã tới máy chủ trước hết giờ mới được chấm."
        : 'Chưa xác nhận được phiên làm bài. Đang thử kết nối lại; em giữ trang này, không cần nhập lại họ tên và mã phòng.');
    }
    finally { refreshing.current = false; }
  }, [apply]);
  const refreshRooms = useCallback(async () => {
    publicRefreshAt.current = Date.now();
    try {
      const response = await fetch(api, { cache: "no-store", signal: timeoutSignal(15000) });
      const data = await response.json() as { rooms: PublicRoom[]; configured?: boolean };
      if (response.ok && mounted.current) { setRooms(data.rooms); if (data.configured === false) setNotice("Thầy đang chuẩn bị hệ thống. Em quay lại sau nhé."); }
    } catch { /* Keep the last schedule while offline. */ }
  }, []);
  useEffect(() => {
    mounted.current = true;
    // Schedule availability must not gate restoration of the student's cookie.
    // A timeout/503 is an unknown session, not evidence that the student logged out.
    void refreshRooms();
    void refresh();
    const poll = setInterval(() => {
      if (current.current || !sessionChecked.current) void refresh();
      else if (Date.now() - publicRefreshAt.current >= 15000) void refreshRooms();
    }, 4000), tick = setInterval(() => setNow(Date.now()), 1000);
    const online = () => { setNotice("Đã có mạng. Đang kiểm tra bản lưu…"); if (current.current || !sessionChecked.current) void refresh(); else void refreshRooms(); };
    window.addEventListener("online", online);
    const leave = (e: BeforeUnloadEvent) => { if (current.current?.room.status === "running" && !current.current.attempt.submittedAt && local.current.revision > local.current.savedRevision) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", leave);
    return () => { mounted.current = false; clearInterval(poll); clearInterval(tick); window.removeEventListener("online", online); window.removeEventListener("beforeunload", leave); };
  }, [refresh, refreshRooms]);
  async function switchPaper() {
    const event=pending.current, snapshot=current.current;
    if(!event||!snapshot||switchFlight.current||document.hidden)return;
    switchFlight.current=true;
    try {
      const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'tab-switch',...event}),signal:timeoutSignal(15000)});
      const data=await r.json() as StudentView & {error:string};if(!r.ok)throw Error(data.error);
      if(current.current?.attempt.id===snapshot.attempt.id)apply(data);
    }catch(e){setNotice((e instanceof Error?e.message:'Mất kết nối.')+' Giữ trang và thử tải đề mới.');}
    finally{switchFlight.current=false;}
  }
  useEffect(()=>{
    const visibility=()=>{
      const s=current.current;
      if(document.hidden&&s?.attempt.paper&&s.room.status==='running'&&s.attempt.submittedAt===null&&(s.attempt.endsAt??s.room.endsAt)&&Date.now()+clockOffset.current<(s.attempt.endsAt??s.room.endsAt)!&&!pending.current){
        const event={attemptId:s.attempt.id,eventId:typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''),paperVersion:local.current.paperVersion,revision:local.current.revision,answers:local.current.answers};
        pending.current=event;setSwitching(true);setConfirm(false);
        try{localStorage.setItem('midterm:tab-event:'+s.attempt.id,JSON.stringify(event));}catch{}
      }
      if(!document.hidden)void switchPaper();
    };
    document.addEventListener('visibilitychange',visibility);
    const retry=setInterval(()=>{if(pending.current&&!document.hidden)void switchPaper();},3000);
    return()=>{document.removeEventListener('visibilitychange',visibility);clearInterval(retry);};
  },[apply]);
  async function send(submitting = false): Promise<void> {
    if(pending.current)return;
    if (flight.current) { if (submitting) { await flight.current; return send(true); } return; }
    const snapshot = current.current;
    if (!snapshot || snapshot.room.status !== "running" || snapshot.attempt.submittedAt !== null) return;
    if (!submitting && local.current.revision <= local.current.savedRevision) return;
    if (submitting && local.current.revision === 0) local.current.revision = 1;
    const paperVersion=local.current.paperVersion,revision = local.current.revision, body = { action: submitting ? "submit" : "save",attemptId:snapshot.attempt.id, paperVersion,revision, answers: local.current.answers };
    const task = (async () => {
      setSaveNote(submitting ? "Đang nộp bài…" : "Đang lưu lên máy chủ…");
      try {
        const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: timeoutSignal(15000) });
        const data = await r.json() as StudentView & { error: string; configured?: boolean; rooms: PublicRoom[] }; if (!r.ok) throw Error(data.error);
        if(local.current.paperVersion!==paperVersion||pending.current)return;
        const received = draftReceived(local.current, data.attempt);
        apply(data);
        setSaveNote(data.attempt.submittedAt ? (received ? "Đã nộp bài thành công." : "Đã chốt bài; còn bản nháp chưa đồng bộ.") : (received ? "Đã lưu máy chủ lúc " + time(data.attempt.savedAt) : "Còn thay đổi đang chờ lưu…"));
        if (received) setNotice("");
      } catch (e) { if(local.current.paperVersion!==paperVersion||pending.current)return;setSaveNote("Chưa lưu được máy chủ. Giữ trang và thử gửi lại."); setNotice(e instanceof Error ? e.message : "Chưa lưu được bài. Em thử lại nhé.");void refresh(); }
    })();
    flight.current = task;
    try { await task; } finally { flight.current = null; }
  }
  autoSave.current = () => send();
  useEffect(() => { const timer = setInterval(() => void autoSave.current(), 3000 + Math.floor(Math.random() * 1000)); return () => clearInterval(timer); }, []);
  useEffect(() => { const timer = setTimeout(() => void autoSave.current(), 1200); return () => clearTimeout(timer); }, [answers]);
  function change(next: ExamAnswers) {
    if(pending.current)return;
    local.current.answers = next; local.current.revision++; setAnswers(next); setUnsentDraft(true); setSaveNote("Có thay đổi — đang chờ lưu…");
    try { localStorage.setItem(draftKey(local.current.attemptId,local.current.paperVersion), JSON.stringify({ revision: local.current.revision, answers: next })); }
    catch { setNotice("Trình duyệt không lưu được bản nháp trên máy. Cần giữ mạng và theo dõi thông báo lưu máy chủ."); }
  }
  async function join(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setNotice("");
    try { const r = await fetch(api, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "join", roomId, name: studentName, code }), signal: timeoutSignal(30000) }); const data = await r.json() as StudentView & { error: string; configured?: boolean; rooms: PublicRoom[] }; if (!r.ok) throw Error(data.error); apply(data); setCode(""); }
    catch (e) { setNotice(studentRequestError(e)); } finally { setBusy(false); }
  }
  async function leaveSubmitted() {
    if(busy)return;setBusy(true);setNotice('');
    try {const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'student-logout'}),signal:timeoutSignal(15000)});const data=await r.json() as {error?:string};if(!r.ok)throw Error(data.error||'Chưa thoát được phiên kiểm tra.');try{if(view&&!unsentDraft)localStorage.removeItem('midterm:'+view.attempt.id);}catch{}window.location.replace('/giua-ki-1');}
    catch(error){setNotice(error instanceof Error?error.message:'Chưa thoát được. Em thử lại.');setBusy(false);}
  }
  const deadline=view?.attempt.endsAt??view?.room.endsAt;
  const remaining = deadline ? Math.max(0, Math.ceil((deadline - now - offset) / 1000)) : 0;
  useEffect(()=>{if(view?.room.status==='running'&&view.attempt.submittedAt===null&&deadline&&remaining===0)void refresh();},[remaining,deadline,refresh,view?.room.status,view?.attempt.submittedAt]);
  const paper = view?.attempt.paper, active = !!paper && !sessionLost && view?.room.status === "running" && view.attempt.submittedAt === null && remaining > 0;
  const completed = answers.mc.filter(v => v !== null).length + answers.tf.filter(row => row.every(v => v !== null)).length + answers.essays.filter(v => v.trim().length > 0).length;
  const total = kind === "mc" ? 16 : kind === "tf" ? 3 : 2;
  function tab(next: typeof kind) { setKind(next); setIndex(0); }
  function downloadDraft() {
    const blob = new Blob([JSON.stringify({ format: 'tin10-unsent-draft', exportedAt: new Date().toISOString(), attemptId: local.current.attemptId, roomId: view?.room.id, name: view?.attempt.name, revision: local.current.revision, answers: local.current.answers, warning: 'Bản nháp từ máy học sinh, chưa được máy chủ xác nhận; giáo viên cần đối chiếu.' }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'ban-nhap-' + local.current.attemptId + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const room = rooms.find(r => r.id === roomId);
  return <main className="midterm min-h-screen bg-[#f4f6fa] text-slate-900 pb-16">
    <div className="mx-auto max-w-6xl px-4 py-7 sm:px-7" inert={tabAlert>0 && active && !switching ? true : undefined}>
      <nav className="flex items-center justify-between gap-4 text-sm"><a href="/" className="font-semibold text-slate-600">← Tin học 10 · THPT Na Rì</a><a href="/giua-ki-1/giao-vien" className="font-semibold text-indigo-700">Dành cho giáo viên →</a></nav>
      <header className="mt-7 rounded-3xl bg-[#172b4d] p-7 text-white sm:p-10"><div className="flex flex-wrap items-start justify-between gap-5"><div><p className="text-xs font-bold uppercase tracking-[.22em] text-sky-200">Tin học 10 · Kết nối tri thức</p><h1 className="mt-4 text-3xl font-bold sm:text-4xl">Kiểm tra giữa học kì I</h1><p className="mt-3 max-w-2xl text-slate-200">Bài 1, 2, 7–11 · Làm bài trong phòng kiểm tra do thầy mở.</p></div><div className="rounded-2xl border border-white/20 px-5 py-4"><p className="text-xs text-sky-200">CẤU TRÚC BÀI KIỂM TRA</p><p className="mt-2 text-xl font-bold">16 TNKQ · 3 đúng–sai · 2 tự luận</p><p className="mt-1 text-sm text-slate-200">4 điểm + 3 điểm + 3 điểm</p></div></div></header>
      {notice && (view || booting) && <p role="alert" className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">{notice}</p>}
      {(!view || view.attempt.submittedAt===null) && <p className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm">Trong giờ thi: nếu chuyển sang tab khác hoặc thu nhỏ cửa sổ rồi quay lại, hệ thống đổi sang đề mới và em làm lại từ đầu. Thời gian không được cộng thêm. Bài cũ được lưu cho giáo viên đối chiếu.</p>}
      {view && unsentDraft && (view.attempt.submittedAt !== null || sessionLost) && <section className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-5"><p className="text-sm leading-6">Còn nội dung trên máy chưa được xác nhận trong bài đã lưu. Em giữ bản nháp để thầy đối chiếu; bản nháp không tự thay đổi bài đã chốt.</p><button className="mt-secondary mt-3" onClick={downloadDraft}>Tải bản nháp chưa đồng bộ</button></section>}
      {sessionLost && <button className="mt-secondary mt-4" onClick={() => { if (view) setRoomId(view.room.id); current.current = null; local.current.attemptId = ""; setView(null); setSessionLost(false); }}>Nhập lại mã phòng sau khi thầy mở phiên</button>}
      {booting ? <section className="mt-8 rounded-2xl border bg-white p-6" role="status"><p>Đang kiểm tra và khôi phục phiên làm bài…</p><p className="mt-2 text-sm text-slate-600">Trang sẽ tự kết nối lại. Nếu em đang thi, hãy giữ trang để tiếp tục bài đã lưu.</p><button className="mt-secondary mt-4" onClick={() => void refresh()}>Thử kết nối lại</button></section> : !view ? <div className="mt-7 grid gap-6 lg:grid-cols-[1.15fr_1fr]">
        <section className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8"><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Bước 1 / Vào phòng</p><h2 className="mt-3 text-2xl font-bold">Sẵn sàng cho bài kiểm tra</h2><p className="mt-3 text-sm leading-6 text-slate-600">Chọn đúng lớp, nhập đầy đủ họ và tên của em và mã phòng do thầy cung cấp. Em sẽ chờ đến khi thầy nhấn bắt đầu.</p><form id="midterm-student-entry" autoComplete="off" onSubmit={join} className="mt-6 space-y-4"><label className="block text-sm font-semibold">Lớp<select className="mt-input mt-2" value={roomId} onChange={e => setRoomId(e.target.value)}>{MIDTERM_CLASSES.map(id => <option key={id}>{id}</option>)}</select></label><label className="block text-sm font-semibold">Họ và tên<input className="mt-input mt-2" required minLength={3} maxLength={80} id="midterm-student-full-name" name="student-full-name" autoComplete="name" value={studentName} onChange={e => setStudentName(e.target.value)} placeholder="Ví dụ: Nguyễn Văn An" /></label><label className="block text-sm font-semibold">Mã vào phòng<MidtermPasswordInput purpose="access-code" id="midterm-student-room-code" name="student-room-code" visibilityLabel="mã vào phòng" className="mt-input mt-2" required maxLength={100} autoComplete="off" value={code} onChange={e => setCode(e.target.value)} /></label>{notice && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">{notice}</p>}<button className="mt-primary w-full" disabled={busy}>{busy ? "Đang vào phòng…" : "Vào phòng chờ →"}</button></form></section>
        <aside className="space-y-5"><section className="rounded-3xl border bg-white p-6"><h2 className="text-lg font-bold">Lịch của lớp {roomId}</h2><p className="mt-4 text-sm text-slate-600">Vào phòng từ</p><p className="mt-1 font-semibold">{time(room?.opensAt ?? null)}</p><p className="mt-4 text-sm text-slate-600">Đóng khung giờ</p><p className="mt-1 font-semibold">{time(room?.closesAt ?? null)}</p><p className="mt-4 text-sm">Thời lượng: <strong>{room?.duration ?? 45} phút</strong> · Giờ Việt Nam</p></section><section className="rounded-3xl bg-indigo-50 p-6 text-sm leading-7"><h2 className="font-bold">Trước khi vào phòng</h2><ul className="mt-3 list-disc space-y-2 pl-5"><li>Nhập đúng họ tên và chọn đúng lớp.</li><li>Giữ mạng ổn định để bài được lưu lên máy chủ.</li><li>Mỗi em có thời gian riêng từ lúc được mở đề. Hết giờ, hệ thống tự nộp phần đã lưu trên máy chủ.</li><li>Đáp án và điểm chưa công bố trong các ca thi.</li></ul></section></aside>
      </div> : view.attempt.submittedAt !== null ? <section className="mx-auto mt-8 max-w-2xl rounded-3xl border border-emerald-200 bg-white p-8 text-center"><span className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-3xl text-emerald-700">✓</span><h2 className="mt-5 text-2xl font-bold">Đã nhận bài kiểm tra</h2><p className="mt-4">{view.attempt.name} · {view.room.id}</p><p className="mt-2 text-sm text-slate-600">Nộp lúc {time(view.attempt.submittedAt)}. Phần TNKQ và đúng–sai đã được hệ thống tự chấm. Thầy sẽ chấm 2 câu tự luận và thông báo kết quả sau.</p>{view.attempt.objectiveResult && <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-left" aria-label="Điểm phần trắc nghiệm"><p className="text-center text-xs font-bold uppercase tracking-widest text-emerald-800">Điểm phần tự chấm</p><p className="mt-2 text-center text-4xl font-extrabold text-emerald-800">{view.attempt.objectiveResult.total.toLocaleString("vi-VN")}<span className="text-lg font-semibold"> / 7 điểm</span></p><dl className="mt-4 space-y-2 text-sm"><div className="flex justify-between gap-3"><dt>Phần I · Trắc nghiệm ({view.attempt.objectiveResult.mcCorrect}/{view.attempt.objectiveResult.mcTotal} câu đúng)</dt><dd className="font-bold">{view.attempt.objectiveResult.mc.toLocaleString("vi-VN")} / 4</dd></div><div className="flex justify-between gap-3"><dt>Phần II · Đúng–sai ({view.attempt.objectiveResult.tfItems.map(q => q.correct + "/4").join(" · ")} ý đúng)</dt><dd className="font-bold">{view.attempt.objectiveResult.tf.toLocaleString("vi-VN")} / 3</dd></div></dl><p className="mt-3 text-xs text-slate-600">Chưa gồm 3 điểm tự luận, thầy sẽ chấm sau.</p></div>}<button className="mt-primary mt-6" disabled={busy} onClick={()=>void leaveSubmitted()}>{busy?"Đang thoát…":"Thoát bài kiểm tra"}</button></section> : switching ? <section role="status" className="mx-auto mt-8 max-w-2xl rounded-3xl border bg-white p-8 text-center"><TabAlertIcon/><h2 className="mt-4 text-2xl font-bold">Đang tải đề mới sau khi rời tab</h2><p className="mt-4">Thời gian thi tiếp tục chạy. Bài làm trước đó được lưu cho giáo viên.</p><button className="mt-secondary mt-6" onClick={()=>void switchPaper()}>Thử tải đề mới</button></section> : !active ? <section className="mx-auto mt-8 max-w-2xl rounded-3xl border bg-white p-8 text-center"><div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-100 text-2xl">◷</div><p className="mt-5 text-xs font-bold uppercase tracking-widest text-indigo-600">Phòng {view.room.id}</p><h2 className="mt-3 text-2xl font-bold">{view.room.status === "waiting" ? "Em đã vào phòng chờ" : "Đang xác nhận kết thúc bài"}</h2><p className="mt-4 font-semibold">{view.attempt.name}</p><p className="mt-4 text-slate-600">{view.room.status === "waiting" ? "Đề sẽ tự mở khi thầy nhấn Bắt đầu. Em giữ trang này và chờ hướng dẫn." : "Máy chủ đang xác nhận bài đã lưu. Em giữ trang và chờ thông báo nhận bài."}</p><p className="mt-5 text-sm text-slate-500">{view.room.duration} phút · 21 câu · Thang điểm 10</p><button className="mt-secondary mt-6" onClick={() => void refresh()}>Kiểm tra trạng thái</button></section> : <>
        <section className="sticky top-0 z-10 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white/95 p-4 shadow-sm backdrop-blur"><div><p className="font-bold">{view.attempt.name} <span className="font-normal text-slate-500">· {view.room.id}</span></p><p role="status" className="mt-1 text-xs text-slate-600">{saveNote}</p>{!!view.attempt.tabSwitchCount && <p className="mt-1 text-xs font-semibold text-red-700">🚨 Đã ghi nhận rời tab {view.attempt.tabSwitchCount} lần</p>}</div><div className="flex items-center gap-4"><div className={"text-right font-mono text-2xl font-bold " + (remaining < 300 ? "text-red-700" : "text-indigo-800")} aria-label="Thời gian còn lại">{Math.floor(remaining / 60).toString().padStart(2, "0")}:{(remaining % 60).toString().padStart(2, "0")}</div><button className="mt-primary" disabled={busy} onClick={() => setConfirm(true)}>Nộp bài</button></div></section>
        <div className="mt-6 grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]"><aside className="self-start rounded-2xl border bg-white p-5"><h2 className="font-bold">Tiến độ bài làm</h2><p className="mt-2 text-sm text-slate-600">Đã trả lời {completed}/21 câu</p><div className="mt-4 h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: completed / 21 * 100 + "%" }} /></div><div className="mt-6 space-y-2">{([["mc", "I. Trắc nghiệm", 16], ["tf", "II. Đúng–sai", 3], ["essays", "III. Tự luận", 2]] as const).map(([id, label, n]) => <button key={id} aria-pressed={kind === id} className={"w-full rounded-xl p-3 text-left text-sm font-semibold " + (kind === id ? "bg-indigo-100 text-indigo-900" : "bg-slate-50 text-slate-700")} onClick={() => tab(id)}>{label}<span className="float-right">{n}</span></button>)}</div><p className="mt-6 text-xs leading-6 text-slate-500">Đúng–sai: đúng 1 / 2 / 3 / 4 ý được 0,1 / 0,25 / 0,5 / 1 điểm. Mỗi câu tự luận tối đa 1,5 điểm.</p><button className="mt-secondary mt-4 w-full text-sm" onClick={() => void send()}>Lưu bài ngay</button></aside>
        <section className="min-w-0"><div className="rounded-2xl border bg-white p-6 sm:p-8"><div className="flex justify-between text-xs font-bold uppercase tracking-widest text-indigo-600"><span>{kind === "mc" ? "Phần I · 0,25 điểm / câu" : kind === "tf" ? "Phần II · 1 điểm / câu" : "Phần III · 1,5 điểm / câu"}</span><span>Câu {index + 1}/{total}</span></div>
          {kind === "mc" && <><h2 className="mt-6 whitespace-pre-wrap text-lg font-semibold leading-8">{paper.mc[index].q}</h2>{paper.mc[index].code && <pre className="mt-4 overflow-auto rounded-xl bg-slate-900 p-4 text-white">{paper.mc[index].code}</pre>}<div className="mt-6 space-y-3">{paper.mc[index].options.map((option, i) => <label key={i} className={"flex cursor-pointer gap-3 rounded-xl border p-4 leading-7 " + (answers.mc[index] === i ? "border-indigo-600 bg-indigo-50" : "border-slate-200")}><input type="radio" name={"mc" + index} className="mt-2 shrink-0" checked={answers.mc[index] === i} disabled={busy} onChange={() => { const mc = [...answers.mc]; mc[index] = i; change({ ...answers, mc }); }} /><span><strong>{String.fromCharCode(65 + i)}.</strong> {option}</span></label>)}</div></>}
          {kind === "tf" && <><h2 className="mt-6 whitespace-pre-wrap text-lg font-semibold leading-8">{paper.tf[index].context}</h2>{paper.tf[index].code && <pre className="mt-4 overflow-auto rounded-xl bg-slate-900 p-4 text-white">{paper.tf[index].code}</pre>}<div className="mt-5 space-y-4">{paper.tf[index].statements.map((s, i) => <fieldset key={i} className="rounded-xl border p-4"><legend className="px-2 text-sm font-bold">Ý {String.fromCharCode(97 + i)}</legend><p className="leading-7">{s.text}</p><div className="mt-3 flex gap-7">{[true, false].map(v => <label key={String(v)} className="flex cursor-pointer items-center gap-2"><input type="radio" name={"tf" + index + "-" + i} checked={answers.tf[index][i] === v} disabled={busy} onChange={() => { const tf = answers.tf.map(row => [...row]); tf[index][i] = v; change({ ...answers, tf }); }} />{v ? "Đúng" : "Sai"}</label>)}</div></fieldset>)}</div></>}
          {kind === "essays" && <><h2 className="mt-6 whitespace-pre-wrap text-lg font-semibold leading-8">{paper.essays[index].q}</h2>{paper.essays[index].code && <pre className="mt-4 overflow-auto rounded-xl bg-slate-900 p-4 text-white">{paper.essays[index].code}</pre>}<label className="mt-6 block text-sm font-semibold">Bài làm của em<textarea className="mt-input mt-3 min-h-[320px] font-sans leading-7" maxLength={10000} value={answers.essays[index]} disabled={busy} onChange={e => { const essays = [...answers.essays]; essays[index] = e.target.value; change({ ...answers, essays }); }} /></label><p className="mt-2 text-right text-xs text-slate-500">{answers.essays[index].length}/10.000 ký tự</p></>}
          <nav className="mt-8 flex justify-between gap-3"><button className="mt-secondary" disabled={index === 0} onClick={() => setIndex(i => i - 1)}>← Câu trước</button><button className="mt-primary" onClick={() => { if (index < total - 1) setIndex(i => i + 1); else if (kind !== "essays") tab(kind === "mc" ? "tf" : "essays"); else setConfirm(true); }}>{index === total - 1 ? kind === "essays" ? "Xem và nộp bài" : "Phần tiếp →" : "Câu tiếp →"}</button></nav>
        </div><div aria-label="Danh sách câu" className="mt-4 flex flex-wrap gap-2">{Array.from({ length: total }, (_, i) => { const done = kind === "mc" ? answers.mc[i] !== null : kind === "tf" ? answers.tf[i].every(v => v !== null) : !!answers.essays[i].trim(); return <button key={i} aria-label={"Câu " + (i + 1) + (done ? ", đã trả lời" : ", chưa trả lời")} aria-current={index === i ? "true" : undefined} className={"h-11 min-w-11 rounded-xl border font-semibold " + (i === index ? "bg-indigo-700 text-white" : done ? "border-emerald-400 bg-emerald-50 text-emerald-800" : "bg-white")} onClick={() => setIndex(i)}>{i + 1}{done ? " ✓" : ""}</button>; })}</div></section></div>
      </>}
      {confirm && active && !switching && !tabAlert && <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 p-4"><section role="dialog" aria-modal="true" aria-labelledby="submit-title" className="w-full max-w-md rounded-3xl bg-white p-7"><h2 id="submit-title" className="text-2xl font-bold">Nộp bài kiểm tra?</h2><p className="mt-4 leading-7">Em đã trả lời {completed}/21 câu. {completed < 21 && "Còn câu chưa trả lời hoặc chưa đủ 4 ý."} Sau khi nộp, em không thể sửa bài.</p><div className="mt-6 flex gap-3"><button className="mt-secondary flex-1" disabled={busy} onClick={() => setConfirm(false)}>Làm tiếp</button><button className="mt-primary flex-1" disabled={busy} onClick={async () => { setBusy(true); try { await send(true); } finally { setBusy(false); setConfirm(false); } }}>{busy ? "Đang nộp…" : "Xác nhận nộp"}</button></div></section></div>}
    </div>
    {tabAlert>0 && active && !switching && <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="tab-alert-title" aria-describedby="tab-alert-description" className="max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-red-600 bg-white p-6 text-center shadow-2xl sm:p-8"><TabAlertIcon/><h2 id="tab-alert-title" className="mt-4 text-xl font-extrabold text-red-600">CẢNH BÁO: ĐÃ CHUYỂN TAB!</h2><p id="tab-alert-description" className="mt-4 text-sm leading-6 text-slate-700">Hệ thống ghi nhận trang kiểm tra đã bị ẩn. <strong>Đề mới đã được tải và em làm lại từ đầu.</strong> Bài làm cũ được lưu để giáo viên đối chiếu.</p><p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">Số lần ghi nhận rời tab: {tabAlert} lần.</p><p className="mt-4 text-sm text-slate-600">Thời gian làm bài vẫn tiếp tục chạy. Vui lòng tập trung làm bài và giữ trang kiểm tra đang mở.</p><button autoFocus type="button" className="mt-6 min-h-12 w-full rounded-2xl bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-red-600" onClick={()=>{acknowledged.current={attemptId:view.attempt.id,count:tabAlert};try{localStorage.setItem('midterm:tab-ack:'+view.attempt.id,String(tabAlert));}catch{}setTabAlert(0);}}>Tôi đã hiểu và tiếp tục làm bài mới</button></section></div>}
  </main>;
}



