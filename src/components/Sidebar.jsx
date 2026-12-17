import { LayoutDashboard, BedDouble, Users, Wallet, Wrench, Utensils, ClipboardList, Bot, Settings, ShieldCheck, CalendarDays, ClipboardCheck, FileText, Activity, Droplets, UserCheck, MessageCircle, Siren, Bed, TrendingUp } from "lucide-react";

const links = [
  ["dashboard", "Dashboard", LayoutDashboard],
  ["rooms", "Room allocation", BedDouble],
  ["students", "Students", Users],
  ["fees", "Fees & payments", Wallet],
  ["maintenance", "Maintenance", Wrench],
  ["leave", "Leave applications", FileText],
  ["approvals", "Approvals", ClipboardCheck],
  ["mess", "Mess menu", Utensils],
  ["attendance", "Attendance", ClipboardList],
  ["notices", "Events & notices", CalendarDays],
  ["ai", "Hostel AI", Bot],
  ["smart-maintenance", "Smart Maintenance", Activity],
  ["utilities", "Electricity & Water", Droplets],
  ["visitors", "Visitor Management", UserCheck],
  ["feedback", "Student Feedback", MessageCircle],
  ["dining", "Smart Dining", Utensils],
  ["financial-insights", "Financial Insights", TrendingUp],
  ["emergency", "Emergency Management", ShieldCheck],
  ["roommates", "Roommate Matching", Users],
  ["digital-twin", "Hostel Digital Twin", Bed]
];
const rolePages = {
  warden: links.map(([id]) => id),
  student: ["dashboard", "rooms", "maintenance", "leave", "mess", "attendance", "notices", "ai", "visitors", "feedback", "dining", "roommates", "digital-twin", "emergency"],
  accountant: ["dashboard", "students", "fees", "notices", "financial-insights"],
  maintenance: ["dashboard", "rooms", "maintenance", "mess", "smart-maintenance", "utilities", "emergency", "digital-twin"]
};
export default function Sidebar({ page, setPage, role = "student" }) {
  const allowed = rolePages[role] || rolePages.student;
  const visibleLinks = links.filter(([id]) => allowed.includes(id));
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark">H</div><div><b>HostelEase</b><small>Hostel management</small></div></div>
    <div className="nav-caption">{role.toUpperCase()} WORKSPACE</div>
    <nav>{visibleLinks.map(([id, label, Icon]) => <button key={id} className={`nav-link ${page === id ? "active" : ""}`} onClick={() => setPage(id)}><Icon size={17}/><span>{label}</span>{id === "ai" && <em>AI</em>}</button>)}</nav>
    <div className="sidebar-bottom">
      {role === "warden" && <button className={`nav-link ${page === "settings" ? "active" : ""}`} onClick={() => setPage("settings")}><Settings size={17}/><span>Settings</span></button>}
      <div className="sidebar-help"><ShieldCheck size={17}/><span><b>Hostel operations</b><small>Role-specific demo workspace</small></span></div>
    </div>
  </aside>;
}
