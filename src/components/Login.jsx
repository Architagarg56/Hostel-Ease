import { useState } from "react";
import { api } from "../services/api.js";
import { ShieldCheck, LockKeyhole, Mail, ArrowRight, Sparkles, UserRound, UserPlus } from "lucide-react";

const demoAccounts = [
  { name: "Demo Warden", email: "warden@hostelease.local", password: "Warden123!", role: "warden" },
  { name: "Demo Student", email: "student@hostelease.local", password: "Student123!", role: "student" },
  { name: "Demo Accountant", email: "accountant@hostelease.local", password: "Accountant123!", role: "accountant" },
  { name: "Demo Maintenance Staff", email: "maintenance@hostelease.local", password: "Maintain123!", role: "maintenance" }
];
const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export default function Login({ onLogin }) {
  const [mode, setMode] = useState("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("student");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function changeMode(next) {
    setMode(next); setError(""); setSuccess("");
    setName(""); setEmail(""); setPassword(""); setConfirmPassword("");
  }
  async function submit(e) {
    e.preventDefault(); setError(""); setSuccess("");
    const cleanEmail = email.trim().toLowerCase();
    if (!validEmail.test(cleanEmail)) { setError("Enter a valid email address."); return; }
    if (password.length < 8 || password.length > 100) { setError("Password must be between 8 and 100 characters."); return; }
    if (mode === "signup") {
      const cleanName = name.trim();
      if (cleanName.length < 2 || cleanName.length > 80) { setError("Full name must be between 2 and 80 characters."); return; }
      if (!/^[\p{L} .'-]+$/u.test(cleanName)) { setError("Name can contain letters, spaces, apostrophes, periods, and hyphens only."); return; }
      if (password !== confirmPassword) { setError("Passwords do not match."); return; }
      if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) { setError("Password must include at least one letter and one number."); return; }
      try {
        const session = await api.register({ name: cleanName, email: cleanEmail, password });
        setSuccess("Account created. Opening your workspace…");
        onLogin(session);
      } catch (err) { setError(err.message || "Could not create your account. Check that the server is running."); }
      return;
    }
    try {
      const session = await api.login({ email: cleanEmail, password });
      onLogin(session);
    } catch (err) { setError(err.message || "Sign in failed. Check your details and server connection."); }
  }
  function useDemo(account) {
    setMode("signin"); setEmail(account.email); setPassword(account.password); setRole(account.role); setError(""); setSuccess("");
  }

  return <main className="auth-screen">
    <section className="auth-art">
      <div className="auth-brand"><span className="auth-brand-icon">H</span><span><b>HostelEase</b><small>HOSTEL MANAGEMENT PLATFORM</small></span></div>
      <div className="auth-art-copy"><span className="ai-badge"><Sparkles size={13}/> SMART HOSTEL OPERATIONS</span><h1>A better hostel<br/>experience starts here.</h1><p>One workspace for residents, wardens, finance teams, and facility staff.</p><div className="auth-feature-list"><span><ShieldCheck size={17}/> Role-based workspaces</span><span><LockKeyhole size={17}/> Database-backed accounts</span><span><UserPlus size={17}/> Sign up with validation</span></div></div>
      <div className="auth-art-foot">HOSTELEase · COLLEGE PROJECT EDITION</div>
    </section>
    <section className="auth-panel"><form className="auth-form" onSubmit={submit} noValidate>
      <div className="auth-mobile-brand"><span className="auth-brand-icon">H</span><b>HostelEase</b></div>
      <div className="eyebrow">WELCOME TO HOSTELEase</div><h2>{mode === "signin" ? "Sign in to your workspace" : "Create your account"}</h2><p className="sub">{mode === "signin" ? "Sign in with your registered email and password." : "Create your student account. Staff accounts are created by an administrator."}</p>
      <div className="auth-mode-tabs"><button type="button" className={mode === "signin" ? "active" : ""} onClick={() => changeMode("signin")}>Sign in</button><button type="button" className={mode === "signup" ? "active" : ""} onClick={() => changeMode("signup")}>Sign up</button></div>
      {mode === "signup" && <label>Full name<div className="auth-input"><UserRound size={17}/><input value={name} onChange={e=>setName(e.target.value)} autoComplete="name" minLength={2} maxLength={80} placeholder="Enter your full name" required/></div></label>}
      <label>Email address<div className="auth-input"><Mail size={17}/><input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" maxLength={254} placeholder="you@example.com" required/></div></label>
      {mode === "signup" && <label>Choose role<div className="auth-input"><UserRound size={17}/><select value={role} onChange={e=>setRole(e.target.value)} aria-label="Choose account role"><option value="student">Student</option></select></div></label>}
      <label>Password<div className="auth-input"><LockKeyhole size={17}/><input type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} minLength={8} maxLength={100} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters" required/></div></label>
      {mode === "signup" && <label>Confirm password<div className="auth-input"><LockKeyhole size={17}/><input type="password" autoComplete="new-password" minLength={8} maxLength={100} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Re-enter your password" required/></div></label>}
      {error&&<div className="auth-error" role="alert">{error}</div>}{success&&<div className="auth-success" role="status">{success}</div>}
      <button type="submit" className="btn btn-primary auth-submit">{mode === "signin" ? "Sign in" : "Create account"} <ArrowRight size={17}/></button>
      {mode === "signin" && <div className="demo-login-box"><b>Quick demo accounts</b><small>Demo accounts are available after running the server seed script.</small><div className="demo-role-buttons">{demoAccounts.map(a=><button type="button" key={a.role} onClick={()=>useDemo(a)}>{a.role === "maintenance" ? "Maintenance" : a.role[0].toUpperCase()+a.role.slice(1)}</button>)}</div><small>Warden: Warden123! · Student: Student123! (and similar passwords for other roles)</small></div>}
      <div className="auth-security"><ShieldCheck size={16}/></div>
    </form><div className="auth-copyright">© 2026 HostelEase · Built for better campus living</div></section>
  </main>;
}
