import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext.jsx";
import { api } from "./services/api.js";
import { useDispatch, useSelector } from "react-redux";
import { showToast, clearToast } from "./store/uiSlice.js";
import { Bell, BedDouble, Users, Wallet, Wrench, Utensils, ClipboardCheck, ArrowUpRight, Plus, Clock3, CheckCircle2, CircleAlert, X, Search, ChevronDown, Menu, CalendarDays, Sparkles, GraduationCap, ShieldCheck, FileText } from "lucide-react";
import Sidebar from "./components/Sidebar.jsx";
import Login from "./components/Login.jsx";
const HostelAI = lazy(() => import("./components/HostelAI.jsx"));
const FeatureHub = lazy(() => import("./components/FeatureHub.jsx"));
// more of the functions added;
const initialStudents = [
  { id: "ST-1001", name: "Aarav Sharma", room: "A-204", course: "B.Tech CSE", status: "Active", due: "₹0" },
  { id: "ST-1002", name: "Meera Kapoor", room: "B-108", course: "B.Tech ECE", status: "Active", due: "₹2,500" },
  { id: "ST-1003", name: "Rohan Verma", room: "A-312", course: "B.Tech IT", status: "Pending", due: "₹1,200" }
];
const initialRooms = [
  { room: "A-201", type: "Double sharing", capacity: 2, occupied: 2 },
  { room: "A-204", type: "Double sharing", capacity: 2, occupied: 1 },
  { room: "B-108", type: "Triple sharing", capacity: 3, occupied: 2 },
  { room: "B-110", type: "Single sharing", capacity: 1, occupied: 0 },
  { room: "A-312", type: "Double sharing", capacity: 2, occupied: 2 },
  { room: "C-105", type: "Triple sharing", capacity: 3, occupied: 1 }
];
const initialIssues = [
  { id: "MT-2041", title: "Bathroom tap leakage", room: "A-204", priority: "Medium", status: "In progress", date: "Today, 9:15 AM" },
  { id: "MT-2039", title: "Study room light not working", room: "B-108", priority: "Low", status: "Pending", date: "Yesterday, 6:30 PM" },
  { id: "MT-2032", title: "Wi-Fi connectivity issue", room: "A-312", priority: "High", status: "Resolved", date: "Yesterday, 11:20 AM" }
];
const initialNotices = [
  { title: "Monthly room inspection", date: "28 Oct, 10:00 AM", type: "Maintenance" },
  { title: "Mess feedback form", date: "30 Oct, 5:00 PM", type: "Community" },
  { title: "Hostel cultural evening", date: "02 Nov, 6:30 PM", type: "Event" }
];
const messMenu = [
  { day: "MON", breakfast: "Poha, tea & fruit", lunch: "Dal, rice, roti & salad", dinner: "Paneer curry & roti" },
  { day: "TUE", breakfast: "Idli, sambhar & tea", lunch: "Rajma, rice & salad", dinner: "Mix veg, dal & roti" },
  { day: "WED", breakfast: "Paratha & curd", lunch: "Chole, rice & roti", dinner: "Veg pulao & raita" },
  { day: "THU", breakfast: "Upma & fruit", lunch: "Kadhi, rice & roti", dinner: "Dal makhani & roti" },
  { day: "FRI", breakfast: "Sandwich & milk", lunch: "Kadhi pakora & rice", dinner: "Pasta & garlic bread" }
];

function readSaved(key, fallback) {
  try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : fallback; } catch { return fallback; }
}
function Stat({ label, value, detail, icon: Icon, tone }) {
  return <article className="card stat-card"><div><span className="stat-label">{label}</span><strong>{value}</strong><small className="stat-detail">{detail}</small></div><div className={`stat-icon ${tone}`}><Icon size={20}/></div></article>;
}
function Dashboard({ students, rooms, issues, setPage, notices, user }) {
  const occupied = rooms.reduce((n,r)=>n+r.occupied,0), capacity = rooms.reduce((n,r)=>n+r.capacity,0);
  return <>
    <div className="page-head"><div><div className="eyebrow">HOSTEL OPERATIONS · OVERVIEW</div><h1>Welcome, {user?.name || user?.role || "Resident"} <span className="wave">✳</span></h1><p className="sub">{user?.role === "student" ? "Check hostel information and submit your requests." : user?.role === "maintenance" ? "Review and update hostel facility requests." : user?.role === "accountant" ? "Review resident records and fee information." : "Here’s what’s happening across your hostel today."}</p></div><button className="btn btn-primary" onClick={()=>setPage(user?.role === "accountant" ? "fees" : user?.role === "student" ? "maintenance" : user?.role === "maintenance" ? "maintenance" : "approvals")}><Plus size={16}/>{user?.role === "accountant" ? "Review fees" : user?.role === "student" ? "Report an issue" : user?.role === "maintenance" ? "View requests" : "Review approvals"}</button></div>
    <section className="stats-grid">
      <Stat label="Registered students" value={students.length.toString().padStart(2,"0")} detail="Demo student records" icon={Users} tone="blue"/>
      <Stat label="Room occupancy" value={`${Math.round(occupied/capacity*100)}%`} detail={`${occupied} of ${capacity} beds occupied`} icon={BedDouble} tone="green"/>
      <Stat label="Fee dues" value={`₹${students.reduce((n,s)=>n+Number((s.due||"₹0").replace(/[₹,]/g,"")),0).toLocaleString("en-IN")}`} detail="Across sample records" icon={Wallet} tone="amber"/>
      <Stat label="Open maintenance" value={issues.filter(i=>i.status!=="Resolved").length.toString().padStart(2,"0")} detail="Needs follow-up" icon={Wrench} tone="rose"/>
    </section>
    <section className="dashboard-grid">
      <article className="card occupancy-card"><div className="section-heading"><div><h2>Room occupancy</h2><p className="sub">Bed usage across sample hostel rooms</p></div><button className="text-button" onClick={()=>setPage("rooms")}>Manage rooms <ArrowUpRight size={15}/></button></div>
        <div className="occupancy-summary"><div className="donut"><div><b>{Math.round(occupied/capacity*100)}%</b><small>occupied</small></div></div><div className="occupancy-key"><div><i className="dot-green"/><span>Occupied beds</span><b>{occupied}</b></div><div><i className="dot-pale"/><span>Available beds</span><b>{capacity-occupied}</b></div><div><i className="dot-blue"/><span>Total capacity</span><b>{capacity}</b></div></div></div>
        <div className="room-bars">{rooms.slice(0,4).map(r=><div className="room-bar-row" key={r.room}><span>{r.room}</span><div className="bar-track"><i style={{width:`${r.occupied/r.capacity*100}%`}}/></div><small>{r.occupied}/{r.capacity}</small></div>)}</div>
      </article>
      <article className="card ai-promo"><div className="promo-top"><span className="ai-badge"><Sparkles size={13}/> HOSTELEase AI</span><span className="promo-spark">✳</span></div><h2>Less admin.<br/>Better hostel life.</h2><p>Draft notices, maintenance requests, leave applications, and helpful student communications in seconds.</p><button className="btn btn-dark" onClick={()=>setPage("ai")}>Ask Hostel AI <ArrowUpRight size={16}/></button><div className="promo-orbit orbit-one"/><div className="promo-orbit orbit-two"/></article>
    </section>
    <section className="lower-grid">
      <article className="card table-card"><div className="section-heading"><div><h2>Recent maintenance</h2><p className="sub">Issues reported by hostel residents</p></div><button className="text-button" onClick={()=>setPage("maintenance")}>View all <ArrowUpRight size={15}/></button></div><IssueTable issues={issues.slice(0,3)}/></article>
      <article className="card notices-card"><div className="section-heading"><div><h2>Upcoming notices</h2><p className="sub">Keep students informed</p></div><button className="text-button" onClick={()=>setPage("notices")}>All notices</button></div>{notices.slice(0,3).map((n,i)=><div className="notice-row" key={n.title}><span className={`notice-icon ni-${i}`}><CalendarDays size={16}/></span><span><b>{n.title}</b><small>{n.date}</small></span><em>{n.type}</em></div>)}</article>
    </section>
    <div className="data-note"><ShieldCheck size={15}/> Sample hostel data for demonstration. Connect a database before using this for real student records or payments.</div>
  </>;
}
function IssueTable({issues}) {
  if(!issues.length)return <div className="empty-state"><CheckCircle2 size={25}/><b>No maintenance issues</b><span>New requests will appear here.</span></div>;
  return <div className="table-wrap"><table><thead><tr><th>ISSUE</th><th>ROOM</th><th>PRIORITY</th><th>STATUS</th></tr></thead><tbody>{issues.map(i=><tr key={i.id}><td><div className="report-cell"><span className="report-symbol"><Wrench size={15}/></span><span><b>{i.title}</b><small>{i.id} · {i.date}</small></span></div></td><td>{i.room}</td><td><span className={`priority priority-${i.priority.toLowerCase()}`}>{i.priority}</span></td><td><span className={`status status-${i.status.toLowerCase().replace(" ","-")}`}>{i.status}</span></td></tr>)}</tbody></table></div>;
}
function Students({students,addStudent}) {
  const [open,setOpen]=useState(false),[name,setName]=useState(""),[course,setCourse]=useState("B.Tech CSE"),[room,setRoom]=useState(""),[formError,setFormError]=useState("");
  function submit(e){e.preventDefault();setFormError("");const cleanName=name.trim(),cleanRoom=room.trim();if(cleanName.length<2||cleanName.length>80){setFormError("Name must be between 2 and 80 characters.");return;}if(!/^[\p{L} .'-]+$/u.test(cleanName)){setFormError("Use letters, spaces, apostrophes, periods, or hyphens in the name.");return;}if(cleanRoom && !/^[A-Za-z0-9-]{1,12}$/.test(cleanRoom)){setFormError("Room can contain letters, numbers, and hyphens only.");return;}addStudent({id:`ST-${Math.floor(1000+Math.random()*8999)}`,name:cleanName,course,room:cleanRoom||"Unassigned",status:"Active",due:"₹0"});setName("");setRoom("");setOpen(false);}
  return <><PageHead eyebrow="RESIDENT DIRECTORY" title="Students" subtitle="View and manage hostel resident records." action={<button className="btn btn-primary" onClick={()=>setOpen(true)}><Plus size={16}/> Add student</button>}/><section className="card table-card"><div className="section-heading"><div><h2>Student directory</h2><p className="sub">Sample resident data for prototype testing</p></div><span className="count-pill">{students.length} students</span></div><div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>COURSE</th><th>ROOM</th><th>FEE DUE</th><th>STATUS</th></tr></thead><tbody>{students.map(s=><tr key={s.id}><td><div className="report-cell"><span className="student-avatar">{s.name.split(" ").map(n=>n[0]).slice(0,2).join("")}</span><span><b>{s.name}</b><small>{s.id}</small></span></div></td><td>{s.course}</td><td>{s.room}</td><td><b>{s.due||"₹0"}</b></td><td><span className={`status ${s.status==="Active"?"status-resolved":"status-pending"}`}>{s.status}</span></td></tr>)}</tbody></table></div></section>
  {open&&<Modal title="Add student" subtitle="Add a sample resident record." close={()=>setOpen(false)}><form onSubmit={submit}><label>Student name<input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Full name" autoComplete="name"/></label><label>Course<select value={course} onChange={e=>setCourse(e.target.value)}><option>B.Tech CSE</option><option>B.Tech ECE</option><option>B.Tech IT</option><option>BBA</option><option>MBA</option><option>Other</option></select></label><label>Room number<input maxLength={12} value={room} onChange={e=>setRoom(e.target.value)} placeholder="e.g. A-204"/></label>{formError&&<div className="auth-error" role="alert">{formError}</div>}<div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary">Add student</button></div><small className="form-note">Prototype only: saved in this browser, not a central student database.</small></form></Modal>}</>;
}
function Rooms({rooms,setRooms,user}) {
  const [filter,setFilter]=useState("All");
  const filtered=rooms.filter(r=>filter==="All"||(filter==="Available"&&r.occupied<r.capacity)||(filter==="Full"&&r.occupied>=r.capacity));
  return <><PageHead eyebrow="ACCOMMODATION" title="Room allocation" subtitle="View room capacity and current bed availability."/><div className="filter-row">{["All","Available","Full"].map(f=><button className={`filter-chip ${filter===f?"selected":""}`} key={f} onClick={()=>setFilter(f)}>{f}</button>)}</div><div className="room-grid">{filtered.map(r=><article className="card room-card" key={r.room}><div className="room-card-top"><div className="room-icon"><BedDouble size={19}/></div><span className={`status ${r.occupied>=r.capacity?"status-pending":"status-resolved"}`}>{r.occupied>=r.capacity?"Full":`${r.capacity-r.occupied} available`}</span></div><h2>{r.room}</h2><p>{r.type}</p><div className="bar-track"><i style={{width:`${r.occupied/r.capacity*100}%`}}/></div><div className="room-card-foot"><span>{r.occupied} occupied</span><span>{r.capacity} beds</span></div>{user?.role === "warden" ? <button className="btn btn-light full-width" disabled={r.occupied>=r.capacity} onClick={()=>setRooms(prev=>prev.map(x=>x.room===r.room?{...x,occupied:x.occupied+1}:x))}>Allocate bed</button> : <div className="room-request-note">Room allocation is managed by the Warden.</div>}</article>)}</div><p className="form-note">Room changes are prototype data stored in this browser. Real allocation needs student checks and database validation.</p></>;
}
function Maintenance({issues,addIssue,updateIssue,user}) {
  const [open,setOpen]=useState(false),[title,setTitle]=useState(""),[room,setRoom]=useState(""),[priority,setPriority]=useState("Medium"),[formError,setFormError]=useState("");
  const visibleIssues = user?.role === "student" ? issues.filter(i => i.email === user.email) : user?.role === "maintenance" ? issues.filter(i => ["Approved","In progress","Resolved"].includes(i.status)) : issues;
  function submit(e){e.preventDefault();setFormError("");const cleanTitle=title.trim(),cleanRoom=room.trim();if(cleanTitle.length<5||cleanTitle.length>160){setFormError("Describe the issue in 5 to 160 characters.");return;}if(cleanRoom.length>40){setFormError("Location must be 40 characters or fewer.");return;}addIssue({id:`MT-${Math.floor(2000+Math.random()*7999)}`,title:cleanTitle,room:cleanRoom||"Common area",priority,status:"Pending",date:new Date().toLocaleString(),reportedBy:user?.name||"Demo user",email:user?.email||""});setTitle("");setRoom("");setOpen(false);}
  return <><PageHead eyebrow={user?.role === "student" ? "STUDENT SERVICES" : "FACILITY OPERATIONS"} title={user?.role === "student" ? "My maintenance requests" : "Maintenance requests"} subtitle={user?.role === "student" ? "Report a repair and track its status." : "Track repairs, facility issues, and resident requests."} action={<button className="btn btn-primary" onClick={()=>setOpen(true)}><Plus size={16}/> Log request</button>}/><div className="stats-grid compact"><Stat label="Total requests" value={visibleIssues.length} detail="Saved demo requests" icon={Wrench} tone="blue"/><Stat label="Open requests" value={visibleIssues.filter(i=>i.status!=="Resolved").length} detail="Need follow-up" icon={Clock3} tone="amber"/><Stat label="Resolved" value={visibleIssues.filter(i=>i.status==="Resolved").length} detail="Completed in sample" icon={CheckCircle2} tone="green"/></div><section className="card table-card"><div className="section-heading"><div><h2>All requests</h2><p className="sub">{user?.role === "student" ? "Requests you submitted from this account." : "Use the action menu to update request status."}</p></div></div><div className="table-wrap"><table><thead><tr><th>ISSUE</th><th>ROOM / LOCATION</th><th>PRIORITY</th><th>STATUS</th><th>ACTION</th></tr></thead><tbody>{issues.map(i=><tr key={i.id}><td><div className="report-cell"><span className="report-symbol"><Wrench size={15}/></span><span><b>{i.title}</b><small>{i.id} · {i.date}</small></span></div></td><td>{i.room}</td><td><span className={`priority priority-${i.priority.toLowerCase()}`}>{i.priority}</span></td><td><span className={`status status-${i.status.toLowerCase().replace(" ","-")}`}>{i.status}</span></td><td>{["warden","maintenance"].includes(user?.role) ? <select className="inline-select" aria-label={`Change status for ${i.id}`} value={i.status} onChange={e=>updateIssue(i.id,e.target.value)}>{(user?.role==="warden"?["Pending","Approved","Rejected","In progress","Resolved"]:["Approved","In progress","Resolved"]).map(status=><option key={status}>{status}</option>)}</select> : <span className="sub">Staff updates status</span>}</td></tr>)}</tbody></table></div></section>{open&&<Modal title="Log maintenance request" subtitle="Create a demo repair or facility request." close={()=>setOpen(false)}><form onSubmit={submit}><label>Issue title<input required minLength={5} maxLength={160} value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Fan not working"/></label><label>Room / location<input maxLength={40} value={room} onChange={e=>setRoom(e.target.value)} placeholder="e.g. B-108 or common area"/></label><label>Priority<select value={priority} onChange={e=>setPriority(e.target.value)}><option>Low</option><option>Medium</option><option>High</option></select></label>{formError&&<div className="auth-error" role="alert">{formError}</div>}<div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary">Create request</button></div></form></Modal>}</>;
}
function Fees({students}) {
  const total=students.reduce((n,s)=>n+Number((s.due||"₹0").replace(/[₹,]/g,"")),0);
  return <><PageHead eyebrow="FEE MANAGEMENT" title="Fees & payments" subtitle="Review demo student dues and payment tracking."/><div className="stats-grid compact"><Stat label="Outstanding balance" value={`₹${total.toLocaleString("en-IN")}`} detail="Sample records only" icon={Wallet} tone="amber"/><Stat label="Students with dues" value={students.filter(s=>Number((s.due||"₹0").replace(/[₹,]/g,""))>0).length} detail="Require review" icon={Users} tone="blue"/><Stat label="Payment gateway" value="Not linked" detail="No real transactions" icon={ShieldCheck} tone="green"/></div><section className="card table-card"><div className="section-heading"><div><h2>Fee ledger</h2><p className="sub">Demo balances are not actual student accounts.</p></div></div><div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>ROOM</th><th>OUTSTANDING</th><th>STATUS</th></tr></thead><tbody>{students.map(s=><tr key={s.id}><td><div className="report-cell"><span className="student-avatar">{s.name.split(" ").map(n=>n[0]).slice(0,2).join("")}</span><span><b>{s.name}</b><small>{s.id}</small></span></div></td><td>{s.room}</td><td><b>{s.due||"₹0"}</b></td><td><span className={`status ${Number((s.due||"₹0").replace(/[₹,]/g,""))>0?"status-pending":"status-resolved"}`}>{Number((s.due||"₹0").replace(/[₹,]/g,""))>0?"Due":"No dues"}</span></td></tr>)}</tbody></table></div></section><div className="data-note"><ShieldCheck size={15}/> Never store card numbers or payment secrets in this frontend. Use a verified payment provider and server-side records for real payments.</div></>;
}
function Mess() { const [day,setDay]=useState("MON");const menu=messMenu.find(m=>m.day===day)||messMenu[0];return <><PageHead eyebrow="DINING SERVICES" title="Mess menu" subtitle="Sample weekly menu for resident meal planning."/><div className="filter-row">{messMenu.map(m=><button key={m.day} className={`filter-chip ${day===m.day?"selected":""}`} onClick={()=>setDay(m.day)}>{m.day}</button>)}</div><section className="meal-grid">{[["Breakfast",menu.breakfast,"7:30 – 9:00 AM","breakfast"],["Lunch",menu.lunch,"12:30 – 2:00 PM","lunch"],["Dinner",menu.dinner,"7:30 – 9:00 PM","dinner"]].map(([name,food,time,kind])=><article className="card meal-card" key={name}><div className={`meal-illustration ${kind}`}><Utensils size={27}/></div><div className="meal-content"><span className="eyebrow">{time}</span><h2>{name}</h2><p>{food}</p><span className="status status-in-progress">Sample menu</span></div></article>)}</section><p className="form-note">This is sample menu content. Replace it with your hostel's verified menu and dietary/allergen information.</p></>;}
function Attendance() {const [records,setRecords]=useState(()=>readSaved("hostelEaseAttendance",[{id:"ST-1001",name:"Aarav Sharma",room:"A-204",present:true},{id:"ST-1002",name:"Meera Kapoor",room:"B-108",present:true},{id:"ST-1003",name:"Rohan Verma",room:"A-312",present:false}]));function toggleAttendance(id){setRecords(prev=>{const next=prev.map(x=>x.id===id?{...x,present:!x.present}:x);localStorage.setItem("hostelEaseAttendance",JSON.stringify(next));return next;});}return <><PageHead eyebrow="RESIDENT SAFETY" title="Attendance & check-ins" subtitle="Prototype evening hostel roll call. Not a verified attendance record."/><section className="card table-card"><div className="section-heading"><div><h2>Resident roll call</h2><p className="sub">{new Date().toLocaleDateString()} · Demo data</p></div><span className="count-pill">{records.filter(r=>r.present).length}/{records.length} present</span></div><div className="table-wrap"><table><thead><tr><th>STUDENT</th><th>ROOM</th><th>CHECK-IN</th></tr></thead><tbody>{records.map(r=><tr key={r.id}><td><div className="report-cell"><span className="student-avatar">{r.name.split(" ").map(n=>n[0]).join("")}</span><span><b>{r.name}</b><small>{r.id}</small></span></div></td><td>{r.room}</td><td><button className={`attendance-toggle ${r.present?"present":""}`} onClick={()=>toggleAttendance(r.id)}>{r.present?<CheckCircle2 size={14}/>:<CircleAlert size={14}/>} {r.present?"Present":"Not checked in"}</button></td></tr>)}</tbody></table></div></section></>;}
function Notices({notices,setNotices}) {const [open,setOpen]=useState(false),[title,setTitle]=useState(""),[date,setDate]=useState(""),[type,setType]=useState("Notice"),[summary,setSummary]=useState(""),[summarizing,setSummarizing]=useState(false),[summaryError,setSummaryError]=useState("");function submit(e){e.preventDefault();if(!title.trim())return;setNotices(prev=>[{title:title.trim(),date:date||"Date to be confirmed",type},...prev]);setTitle("");setDate("");setOpen(false);}async function summarize(){setSummarizing(true);setSummaryError("");setSummary("");try{const text=notices.slice(0,5).map(n=>`${n.title} (${n.date})`).join("; ");setSummary(notices.length?`You have ${notices.length} saved notice(s). Upcoming items include: ${text}. Please confirm dates and details with hostel staff.`:"There are no notices to summarize.");}catch{setSummaryError("Could not summarize notices.");}finally{setSummarizing(false);}}return <><PageHead eyebrow="HOSTEL COMMUNICATIONS" title="Events & notices" subtitle="Organise student events and share important announcements." action={<div className="notice-actions"><button className="btn btn-light" onClick={summarize} disabled={summarizing||!notices.length}><Sparkles size={16}/>{summarizing?"Summarizing…":"AI summary"}</button><button className="btn btn-primary" onClick={()=>setOpen(true)}><Plus size={16}/> Add notice</button></div>}/>{(summary||summaryError)&&<section className={`card ai-summary ${summaryError?"error":""}`}><div className="ai-summary-heading"><Sparkles size={17}/><b>AI notice summary</b><button className="icon-close" onClick={()=>{setSummary("");setSummaryError("");}}><X size={16}/></button></div><p>{summary||summaryError}</p><small>AI-generated summary. Confirm dates and instructions against the original notices.</small></section>}<div className="notice-grid">{notices.map((n,i)=><article className="card notice-card" key={`${n.title}-${i}`}><span className={`notice-icon ni-${i%3}`}><CalendarDays size={19}/></span><span className="eyebrow">{n.type}</span><h2>{n.title}</h2><p>{n.date}</p><div className="notice-card-foot"><span>Hostel administration</span><ArrowUpRight size={15}/></div></article>)}</div>{open&&<Modal title="Create notice" subtitle="Add an event or announcement." close={()=>setOpen(false)}><form onSubmit={submit}><label>Title<input required maxLength={180} value={title} onChange={e=>setTitle(e.target.value)} placeholder="Notice or event title"/></label><label>Date and time<input maxLength={100} value={date} onChange={e=>setDate(e.target.value)} placeholder="e.g. 28 Oct, 10:00 AM"/></label><label>Type<select value={type} onChange={e=>setType(e.target.value)}><option>Notice</option><option>Event</option><option>Maintenance</option><option>Community</option></select></label><div className="modal-actions"><button type="button" className="btn btn-light" onClick={()=>setOpen(false)}>Cancel</button><button className="btn btn-primary">Publish notice</button></div></form></Modal>}</>;}
function LeaveRequests({ user, requests, setRequests, notify }) {
  const [reason, setReason] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState("");
  const isWarden = user.role === "warden";
  const mine = requests.filter(r => r.email === user.email);
  function submit(e) {
    e.preventDefault(); setError("");
    const cleanReason = reason.trim(), cleanDestination = destination.trim();
    if (cleanReason.length < 10 || cleanReason.length > 500) { setError("Explain your reason in 10 to 500 characters."); return; }
    if (!cleanDestination || cleanDestination.length > 100) { setError("Enter a destination (up to 100 characters)."); return; }
    if (!from || !to || to < from) { setError("Choose valid dates. Return date must be on or after the leave date."); return; }
    const item = { id: `LV-${Date.now().toString().slice(-7)}`, name: user.name, email: user.email, from, to, destination: cleanDestination, reason: cleanReason, status: "Pending", submittedAt: new Date().toLocaleString() };
    const next = [item, ...requests]; setRequests(next); localStorage.setItem("hostelEaseLeaveRequests", JSON.stringify(next));
    setReason(""); setDestination(""); setFrom(""); setTo(""); notify("Leave application submitted for Warden approval.");
  }
  function decide(id, status) {
    const next = requests.map(r => r.id === id ? { ...r, status, reviewedBy: user.name, reviewedAt: new Date().toLocaleString() } : r);
    setRequests(next); localStorage.setItem("hostelEaseLeaveRequests", JSON.stringify(next)); notify(`Application ${status.toLowerCase()}.`);
  }
  const shown = isWarden ? requests : mine;
  return <><PageHead eyebrow={isWarden ? "WARDEN WORKFLOW" : "STUDENT SERVICES"} title={isWarden ? "Leave approvals" : "Leave applications"} subtitle={isWarden ? "Review student requests and approve or reject each application." : "Submit a leave application and track the Warden's decision."} action={!isWarden ? <span className="count-pill">{mine.length} applications</span> : <span className="count-pill">{requests.filter(r=>r.status==="Pending").length} pending</span>}/>
    {!isWarden && <section className="card leave-form-card"><div className="section-heading"><div><h2>New leave application</h2><p className="sub">Required fields are checked before saving.</p></div></div><form className="leave-form" onSubmit={submit}><label>Destination<input required maxLength={100} value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Where are you going?"/></label><div className="leave-date-row"><label>Leave date<input required type="date" min={new Date().toISOString().slice(0,10)} value={from} onChange={e=>setFrom(e.target.value)}/></label><label>Return date<input required type="date" min={from || new Date().toISOString().slice(0,10)} value={to} onChange={e=>setTo(e.target.value)}/></label></div><label>Reason<textarea required minLength={10} maxLength={500} rows={3} value={reason} onChange={e=>setReason(e.target.value)} placeholder="Write the reason for your leave (10–500 characters)."/></label>{error&&<div className="auth-error" role="alert">{error}</div>}<button className="btn btn-primary" type="submit"><Plus size={16}/> Submit application</button></form></section>}
    <section className="card table-card leave-list-card"><div className="section-heading"><div><h2>{isWarden ? "All student applications" : "My applications"}</h2><p className="sub">Saved in this browser's LocalStorage.</p></div></div>{shown.length===0 ? <div className="empty-state"><FileText size={25}/><b>No leave applications yet</b><span>{isWarden ? "Student applications will appear here." : "Use the form above to submit your first application."}</span></div> : <div className="table-wrap"><table><thead><tr>{isWarden&&<th>STUDENT</th>}<th>DATES</th><th>DESTINATION & REASON</th><th>STATUS</th>{isWarden&&<th>DECISION</th>}</tr></thead><tbody>{shown.map(r=><tr key={r.id}>{isWarden&&<td><b>{r.name}</b><small className="table-subline">{r.email}</small></td>}<td>{r.from}<small className="table-subline">Return: {r.to}</small></td><td><b>{r.destination}</b><small className="table-subline">{r.reason}</small></td><td><span className={`status status-${r.status.toLowerCase()}`}>{r.status}</span></td>{isWarden&&<td>{r.status==="Pending"?<div className="approval-actions"><button type="button" className="btn btn-approve" onClick={()=>decide(r.id,"Approved")}>Approve</button><button type="button" className="btn btn-reject" onClick={()=>decide(r.id,"Rejected")}>Reject</button></div>:<small>{r.reviewedBy ? `By ${r.reviewedBy}` : "Reviewed"}</small>}</td>}</tr>)}</tbody></table></div>}</section><p className="form-note">Demo workflow only: LocalStorage is browser-specific and does not provide secure multi-user access control.</p></>;
}

function PageHead({eyebrow,title,subtitle,action}){return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p className="sub">{subtitle}</p></div>{action}</div>;}
function Modal({title,subtitle,close,children}){return <div className="modal-shade" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}><div className="report-modal"><div className="modal-head"><div><h2>{title}</h2><p className="sub">{subtitle}</p></div><button className="icon-close" onClick={close} type="button"><X size={19}/></button></div>{children}</div></div>;}
function Placeholder({page,setPage}){const map={settings:["Settings","Configure hostel preferences, account access, and notifications."],community:["Student community","Student clubs, feedback, and peer support can be added here."]};const [title,desc]=map[page]||map.community;return <div className="placeholder-page"><div className="placeholder-icon"><GraduationCap size={25}/></div><div className="eyebrow">HOSTELEase WORKSPACE</div><h1>{title}</h1><p>{desc}</p><div className="placeholder-card"><h3>Next development phase</h3><p>This section needs a secure backend workflow before it can manage real hostel records.</p><button className="btn btn-primary" onClick={()=>setPage("ai")}>Explore Hostel AI <ArrowUpRight size={15}/></button></div></div>;}
function AppWorkspace({ user, token, onLogout }){
  const routerNavigate = useNavigate();
  const location = useLocation();
  const rawPage = location.pathname.replace(/^\/+|\/+$/g, "");
  const page = rawPage || "dashboard";
  const [mobileNav,setMobileNav]=useState(false),[search,setSearch]=useState(""),[debouncedSearch,setDebouncedSearch]=useState("");
  const dispatch=useDispatch();
  const toast=useSelector(state=>state.ui.toast);
  useEffect(()=>{const timer=window.setTimeout(()=>setDebouncedSearch(search),300);return ()=>window.clearTimeout(timer);},[search]);
  const [students,setStudents]=useState(()=>readSaved("hostelEaseStudents",initialStudents));
  const [rooms,setRooms]=useState(()=>readSaved("hostelEaseRooms",initialRooms));
  const [issues,setIssues]=useState(()=>readSaved("hostelEaseIssues",initialIssues));
  const [notices,setNotices]=useState(()=>readSaved("hostelEaseNotices",initialNotices));
  const [leaveRequests,setLeaveRequests]=useState(()=>readSaved("hostelEaseLeaveRequests",[]));
  const [apiState,setApiState]=useState({loading:true,error:""});
  useEffect(()=>{
    let active=true;
    async function loadRemoteData(){
      setApiState({loading:true,error:""});
      const jobs=[];
      if(["warden","accountant"].includes(user.role)) jobs.push(api.list(token,"students",{page:1,limit:100}).then(r=>active&&setStudents((r.data||[]).map(x=>({...x,id:x.studentCode||x.id,due:x.due||`₹${Number(x.dueAmount||0).toLocaleString("en-IN")}`})))));
      if(["warden","student","maintenance"].includes(user.role)) jobs.push(api.list(token,"rooms",{page:1,limit:100}).then(r=>active&&setRooms((r.data||[]).map(x=>({...x,room:x.room||x.roomNumber,type:x.type||x.roomType})))));
      if(["warden","student","maintenance"].includes(user.role)) jobs.push(api.list(token,"maintenance",{page:1,limit:100}).then(r=>active&&setIssues((r.data||[]).map(x=>({...x,id:x.id||x._id,date:x.date||new Date(x.createdAt).toLocaleString()})))));
      jobs.push(api.list(token,"notices",{page:1,limit:100}).then(r=>active&&setNotices(r.data||[])));
      const results=await Promise.allSettled(jobs);
      const failed=results.find(x=>x.status==="rejected");
      if(active)setApiState({loading:false,error:failed?failed.reason.message:""});
    }
    if(token)loadRemoteData();
    return ()=>{active=false;};
  },[token,user.role]);
  useEffect(()=>{
    if(!token || !["warden","accountant"].includes(user.role)) return;
    let active=true;
    api.list(token,"students",{page:1,limit:100,q:debouncedSearch,sort:"createdAt",order:"desc"})
      .then(result=>{if(active)setStudents((result.data||[]).map(x=>({...x,id:x.studentCode||x.id,due:x.due||`₹${Number(x.dueAmount||0).toLocaleString("en-IN")}`})));})
      .catch(error=>{if(active)setApiState(state=>({...state,error:error.message}));});
    return ()=>{active=false;};
  },[token,user.role,debouncedSearch]);
  const titles=useMemo(()=>({dashboard:"Dashboard",rooms:"Room allocation",students:"Students",fees:"Fees & payments",maintenance:"Maintenance",mess:"Mess menu",attendance:"Attendance",notices:"Events & notices",ai:"Hostel AI","smart-maintenance":"Smart Maintenance",utilities:"Electricity & Water",visitors:"Visitor Management",feedback:"Student Feedback",dining:"Smart Dining","financial-insights":"Financial Insights",emergency:"Emergency Management",roommates:"Roommate Matching","digital-twin":"Hostel Digital Twin",settings:"Settings",community:"Student community",leave:user.role==="warden"?"Leave approvals":"Leave applications",approvals:"Approvals"}),[user.role]);
  function notify(msg){dispatch(showToast(msg));window.setTimeout(()=>dispatch(clearToast()),2800);}
  function navigate(p){routerNavigate(`/${p}`);setMobileNav(false);}
  function save(key,data,setter,msg){
    setter(data);localStorage.setItem(key,JSON.stringify(data));
    if(msg)notify(msg);
  }
  async function addStudent(s){
    try{const created=await api.create(token,"students",{studentCode:s.id,name:s.name,room:s.room,course:s.course,status:s.status,dueAmount:0});setStudents(prev=>[{...created,id:created.studentCode||created.id,due:`₹${Number(created.dueAmount||0).toLocaleString("en-IN")}`},...prev]);notify("Student saved to MongoDB.");}
    catch(error){notify(`Could not save student: ${error.message}`);}
  }
  async function addIssue(i){
    try{const created=await api.create(token,"maintenance",{title:i.title,room:i.room,priority:i.priority,status:"Pending"});setIssues(prev=>[{...created,date:new Date(created.createdAt||Date.now()).toLocaleString()},...prev]);notify("Maintenance request saved to MongoDB.");}
    catch(error){notify(`Could not save request: ${error.message}`);}
  }
  async function updateIssue(id,status){
    try{const updated=await api.update(token,"maintenance",id,{status});setIssues(prev=>prev.map(i=>i.id===id?{...i,...updated,status}:i));notify("Maintenance status saved to MongoDB.");}
    catch(error){notify(`Could not update request: ${error.message}`);}
  }
  function changeRooms(data){
    const next = typeof data === "function" ? data(rooms) : data;
    setRooms(next); notify("Room view updated. Persisted room editing is available through the API; connect the room form to save changes.");
  }
  async function changeNotices(fn){
    const data=typeof fn==="function"?fn(notices):fn;
    const added=data.find(item=>!notices.some(old=>old.title===item.title));
    if(added){try{const created=await api.create(token,"notices",added);setNotices(prev=>[created,...prev]);notify("Notice saved to MongoDB.");}catch(error){notify(`Could not save notice: ${error.message}`);}}
    else setNotices(data);
  }
  const visibleStudents=students.filter(s=>`${s.name} ${s.id||s.studentCode||""} ${s.room} ${s.course}`.toLowerCase().includes(debouncedSearch.toLowerCase()));
  return <div className="app-shell"><div className={mobileNav?"sidebar-wrap open":"sidebar-wrap"}><Sidebar page={page} setPage={navigate} role={user.role}/></div>{mobileNav&&<button className="mobile-scrim" onClick={()=>setMobileNav(false)} aria-label="Close navigation"/>}
    <main className="main"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileNav(v=>!v)} aria-label="Toggle navigation"><Menu size={21}/></button><div className="topbar-title"><span className="breadcrumb">Hostel</span><span className="crumb-sep">/</span><b>{titles[page]||"Dashboard"}</b></div><div className="top-actions"><label className="global-search"><Search size={16}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search students..."/><kbd>⌘ K</kbd></label><button className="icon-button" title="Notifications" onClick={()=>notify("You're all caught up.")}><Bell size={19}/><i/></button><button className="profile" onClick={onLogout} title="Sign out"><span className="avatar">{(user.name||user.role).slice(0,1).toUpperCase()}</span><span className="profile-name">{user.name||user.role}</span><ChevronDown size={14}/></button></div></header>
      <div className="content">
        {apiState.error&&<div className="auth-error" role="alert">Database/API issue: {apiState.error}. Check the backend and MongoDB Atlas connection.</div>}
        {apiState.loading&&<div className="form-note" role="status">Loading saved hostel records…</div>}
        {page==="dashboard"&&<Dashboard students={students} rooms={rooms} issues={issues} setPage={navigate} notices={notices} user={user}/>}
        {page==="students"&&<Students students={visibleStudents} addStudent={addStudent}/>}
        {page==="rooms"&&<Rooms rooms={rooms} setRooms={changeRooms} user={user}/>}
        {page==="fees"&&<Fees students={students}/>}
        {page==="maintenance"&&<Maintenance issues={issues} addIssue={addIssue} updateIssue={updateIssue} user={user}/>}
        {page==="leave"&&<LeaveRequests user={user} requests={leaveRequests} setRequests={setLeaveRequests} notify={notify}/>}
        {page==="approvals"&&user.role==="warden"&&<LeaveRequests user={user} requests={leaveRequests} setRequests={setLeaveRequests} notify={notify}/>}
        {page==="mess"&&<Mess/>}
        {page==="attendance"&&<Attendance/>}
        {page==="notices"&&<Notices notices={notices} setNotices={changeNotices}/>}
        {page==="ai"&&<><PageHead eyebrow="AI ASSISTANT" title="HostelEase AI" subtitle="A practical assistant for hostel life, maintenance, and communication."/><Suspense fallback={<div className="card" role="status">Loading Hostel AI…</div>}><HostelAI/></Suspense></>}
        {["smart-maintenance","utilities","visitors","feedback","dining","financial-insights","emergency","roommates","digital-twin"].includes(page)&&<Suspense fallback={<div className="card" role="status">Loading feature…</div>}><FeatureHub page={page} user={user} students={students} rooms={rooms} issues={issues}/></Suspense>}
        {["settings","community"].includes(page)&&<Placeholder page={page} setPage={navigate}/>}
      </div><footer className="app-footer"><span>© 2026 HostelEase</span><span><i/> {"MongoDB API for connected modules · some prototype modules remain local"}</span></footer></main>
    {toast&&<div className="toast"><CheckCircle2 size={16}/>{toast}<button onClick={()=>dispatch(clearToast())}><X size={14}/></button></div>}
  </div>;
}

export default function App(){
  const { user, token, login, logout } = useAuth();
  const location = useLocation();

  if (!user) {
    if (location.pathname !== "/") return <Navigate to="/" replace />;
    return <Login onLogin={login} />;
  }

  if (location.pathname === "/") return <Navigate to="/dashboard" replace />;

  const knownPages = ["dashboard","rooms","students","fees","maintenance","mess","attendance","notices","ai","settings","community","leave","approvals","smart-maintenance","utilities","visitors","feedback","dining","financial-insights","emergency","roommates","digital-twin"];
  const currentPage = location.pathname.replace(/^\/+|\/+$/g, "");
  const roleAllowed = { warden: knownPages, student: ["dashboard","rooms","maintenance","mess","attendance","notices","ai","leave","visitors","feedback","dining","roommates","digital-twin","emergency"], accountant: ["dashboard","students","fees","notices","financial-insights"], maintenance: ["dashboard","rooms","maintenance","mess","smart-maintenance","utilities","emergency","digital-twin"] };
  if (!knownPages.includes(currentPage) || !(roleAllowed[user.role] || roleAllowed.student).includes(currentPage)) return <Navigate to="/dashboard" replace />;

  return <AppWorkspace user={user} token={token} onLogout={logout}/>;

}
