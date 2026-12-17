import { useState } from "react";
import { ArrowUp, Bot, Sparkles } from "lucide-react";

const prompts = ["Draft a room maintenance request", "Make a hostel packing checklist", "Write a polite leave application"];

export default function HostelAI() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  async function send(text = message) {
    const prompt = text.trim();
    if (!prompt || loading) return;
    setMessages(prev => [...prev, { role: "user", text: prompt }]);
    setMessage("");
    setLoading(true);
    try {
      const lower = prompt.toLowerCase();
      let answer;
      if (lower.includes("maintenance") || lower.includes("repair") || lower.includes("broken")) {
        answer = "Maintenance request draft:\\nSubject: Maintenance assistance required\\nLocation: [Room number / area]\\nIssue: [Describe the problem clearly]\\nPriority: [Low / Medium / High]\\nPlease inspect and resolve this issue. Thank you.";
      } else if (lower.includes("leave")) {
        answer = "Subject: Leave Application\\nRespected Warden,\\nI request permission to leave the hostel from [start date] to [end date] due to [reason]. I will return by [date and time]. Kindly approve my request.\\nThank you,\\n[Your name and room number]";
      } else if (lower.includes("packing") || lower.includes("checklist")) {
        answer = "Hostel packing checklist: ID card and documents; clothes and footwear; toiletries; towel; bedsheets; water bottle; medicines you normally use; chargers; locks; notebooks and stationery. Check your hostel's allowed-items list before packing.";
      } else if (lower.includes("summarize") || lower.includes("summary")) {
        const supplied = prompt.replace(/summari[sz]e(?: this)? notice[:\s-]*/i, "").trim();
        answer = supplied.length > 30
          ? `Notice summary (offline demo):\n• Main point: ${supplied.slice(0, 180)}${supplied.length > 180 ? "…" : ""}\n• Action needed: Check the original notice for dates, deadlines, and required steps.\n• Reminder: Verify this preview against the full notice.`
          : "Paste the notice text after saying “summarize this notice” and I’ll create a short offline-demo summary highlighting the main point and action items.";
      } else if (lower.includes("notice") || lower.includes("announcement")) {
        answer = "Notice draft:\\nSubject: [Announcement title]\\nDate: [Date]\\nDear Residents,\\nPlease be informed that [clear details]. All residents are requested to follow the instructions and contact the hostel office for questions.\\nHostel Administration";
      } else {
        answer = "I am running in offline demo mode, so I cannot contact an online AI service. I can help draft a maintenance request, leave application, hostel notice, or packing checklist. Try asking for one of these.";
      }
      setMessages(prev => [...prev, { role: "assistant", text: answer }]);
    } finally {
      setLoading(false);
    }
  }

  return <section className="card chat-card">
    <div className="chat-heading"><div className="ai-icon"><Sparkles size={19}/></div><div><h2>HostelEase AI</h2><p className="sub">Offline demo helper for hostel life and operations</p></div><span className="online-pill"><i/> AI assistant</span></div>
    <div className="chat-messages">
      {messages.length === 0 && <div className="welcome-ai"><div className="welcome-orb"><Bot size={30}/></div><h3>How can I help with hostel life?</h3><p>Draft maintenance requests, prepare leave applications, or get help with everyday hostel questions. Hostel-specific rules and live records must be verified with your hostel.</p><div className="starter-list">{prompts.map(s => <button key={s} onClick={() => send(s)}>{s}<span>↗</span></button>)}</div></div>}
      {messages.map((m, i) => <div className={`chat-message ${m.role}`} key={i}><span className="message-avatar">{m.role === "assistant" ? <Bot size={16}/> : "You"}</span><div>{m.text}</div></div>)}
      {loading && <div className="chat-message assistant"><span className="message-avatar"><Bot size={16}/></span><div className="typing">Thinking<span>.</span><span>.</span><span>.</span></div></div>}
    </div>
    <form className="chat-composer" onSubmit={e => { e.preventDefault(); send(); }}><input value={message} onChange={e => setMessage(e.target.value)} placeholder="Ask HostelEase AI..." aria-label="Message HostelEase AI"/><button className="send-button" disabled={!message.trim() || loading} aria-label="Send message"><ArrowUp size={18}/></button></form>
    <p className="fine-print">Offline demo helper uses sample templates, not an online AI model. Verify rules and official notices with hostel staff.</p>
  </section>;
}