import { useState } from "react";
import { MessageCircle, Send, ChevronDown, ChevronUp } from "lucide-react";

const inputCls = "w-full rounded-xl border border-white/10 bg-slate-700/50 backdrop-blur-sm px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-all";

const ANSWERS = [
  { q: "Is recurring headache a concern?", a: "If headaches persist for over two weeks, are severe, or include visual symptoms, schedule a neurology consult.", doctor: "Dr. Arjun Rao", spec: "Neurology" },
  { q: "How often should I do preventive blood tests?", a: "Annual screening is recommended for healthy adults; frequency may increase based on age or chronic conditions.", doctor: "Dr. Priya Menon", spec: "General Medicine" },
  { q: "What are early signs of diabetes?", a: "Frequent urination, excessive thirst, unexplained weight loss, and fatigue are common early warning signs.", doctor: "Dr. Suresh Kumar", spec: "Endocrinology" },
];

export default function AskExpertPage() {
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("General Medicine");
  const [question, setQuestion] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject || !question) return;
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setSubject(""); setQuestion(""); }, 3000);
  };

  return (
    <main className="min-h-screen bg-slate-900 pb-16">

      {/* Header */}
      <div className="border-b border-white/[0.06] bg-slate-800/40 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400 mb-1">Medical Advice</p>
          <h1 className="text-2xl font-black text-white">Ask an Expert</h1>
          <p className="text-sm text-slate-400 mt-1">Submit medical questions and get answers from verified doctors</p>
        </div>
      </div>

      <div className="mx-auto max-w-5xl px-4 py-8 md:px-6 space-y-8">

        {/* Submit Form */}
        <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/30">
          <h2 className="flex items-center gap-2 text-base font-bold text-white mb-5">
            <MessageCircle className="h-4 w-4 text-sky-400" /> Submit Your Question
          </h2>

          {submitted && (
            <div className="mb-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-400">
              ✅ Question submitted! A doctor will respond shortly.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <input placeholder="Question subject" value={subject} onChange={(e) => setSubject(e.target.value)} className={inputCls} />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
              {["General Medicine", "Cardiology", "Neurology", "Orthopedics", "Pediatrics", "Dermatology"].map(c => <option key={c}>{c}</option>)}
            </select>
            <textarea
              rows={4} placeholder="Describe your question in detail..."
              value={question} onChange={(e) => setQuestion(e.target.value)}
              className={`${inputCls} resize-none`}
            />
            <button type="submit" className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/25 hover:from-sky-400 hover:to-blue-500 hover:-translate-y-0.5 transition-all duration-300">
              <Send className="h-4 w-4" /> Submit Question
            </button>
          </form>
        </div>

        {/* Doctor Answers */}
        <div>
          <h2 className="text-base font-bold text-white mb-4">Doctor Answers</h2>
          <div className="space-y-3">
            {ANSWERS.map((item, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl shadow-lg shadow-black/20 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === i ? null : i)}
                  className="flex w-full items-center justify-between p-5 text-left hover:bg-slate-700/30 transition-colors"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-sky-500/15 border border-sky-500/20 text-xs font-bold text-sky-400">Q</span>
                    <p className="text-sm font-semibold text-white">{item.q}</p>
                  </div>
                  {expanded === i ? <ChevronUp className="h-4 w-4 text-slate-400 flex-shrink-0" /> : <ChevronDown className="h-4 w-4 text-slate-400 flex-shrink-0" />}
                </button>
                {expanded === i && (
                  <div className="border-t border-white/[0.06] bg-slate-700/30 p-5">
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-emerald-500/15 border border-emerald-500/20 text-xs font-bold text-emerald-400">A</span>
                      <div>
                        <p className="text-sm text-slate-300 leading-relaxed">{item.a}</p>
                        <p className="mt-3 text-xs font-semibold text-sky-400">{item.doctor} · {item.spec}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}