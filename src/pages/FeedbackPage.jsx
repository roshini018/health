import { useState } from "react";
import FeedbackStars from "../components/FeedbackStars";
import { doctors } from "../services/mockdata";
import { Send, Star } from "lucide-react";

const inputCls = "w-full rounded-xl border border-white/10 bg-slate-700/50 backdrop-blur-sm px-4 py-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-all";

const EXISTING_REVIEWS = [
  { patient: "Ramesh K.", doctor: "Dr. Arjun Rao", rating: 5, review: "Excellent consultation. Very thorough and attentive.", date: "Mar 10, 2026" },
  { patient: "Sneha P.", doctor: "Dr. Priya Menon", rating: 4, review: "Very professional and explained everything clearly.", date: "Feb 28, 2026" },
  { patient: "Vikram S.", doctor: "Dr. Suresh Kumar", rating: 5, review: "Best doctor I've visited. Highly recommend.", date: "Feb 15, 2026" },
];

export default function FeedbackPage() {
  const [rating, setRating] = useState(4);
  const [selectedDoctor, setSelectedDoctor] = useState(doctors[0]?.name || "");
  const [review, setReview] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!review) return;
    setSubmitted(true);
    setTimeout(() => { setSubmitted(false); setReview(""); setRating(4); }, 3000);
  };

  return (
    <main className="min-h-screen bg-slate-900 pb-16">

      {/* Header */}
      <div className="border-b border-white/[0.06] bg-slate-800/40 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400 mb-1">Your Experience</p>
          <h1 className="text-2xl font-black text-white">Feedback & Reviews</h1>
          <p className="text-sm text-slate-400 mt-1">Rate doctors and share your consultation experience</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6 space-y-8">

        {/* Form */}
        <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/30">
          <h2 className="text-base font-bold text-white mb-5">Leave a Review</h2>

          {submitted && (
            <div className="mb-4 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-400">
              ✅ Feedback submitted! Thank you for your review.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Select Doctor</label>
              <select className={inputCls} value={selectedDoctor} onChange={(e) => setSelectedDoctor(e.target.value)}>
                {doctors.map((d) => <option key={d.id}>{d.name}</option>)}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Your Rating</label>
              <div className="flex items-center gap-4 rounded-xl border border-white/10 bg-slate-700/40 px-4 py-3">
                <FeedbackStars value={rating} onChange={setRating} />
                <span className="text-sm font-bold text-white">{rating}/5 — {["", "Poor", "Fair", "Good", "Very Good", "Excellent"][rating]}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-400">Your Review</label>
              <textarea
                rows={4} value={review} onChange={(e) => setReview(e.target.value)}
                placeholder="Share your experience with this doctor..."
                className={`${inputCls} resize-none`}
              />
            </div>

            <button type="submit" className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/20 hover:from-emerald-400 hover:to-emerald-500 hover:-translate-y-0.5 transition-all duration-300">
              <Send className="h-4 w-4" /> Submit Feedback
            </button>
          </form>
        </div>

        {/* Existing Reviews */}
        <div>
          <h2 className="text-base font-bold text-white mb-4">Recent Reviews</h2>
          <div className="space-y-4">
            {EXISTING_REVIEWS.map((r, i) => (
              <div key={i} className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-5 shadow-xl shadow-black/20">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-500/20 to-sky-600/20 border border-sky-500/20 text-sm font-bold text-sky-400">
                      {r.patient.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{r.patient}</p>
                      <p className="text-xs text-sky-400 font-medium">{r.doctor}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className="flex gap-0.5">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className={`h-3.5 w-3.5 ${s <= r.rating ? "fill-amber-400 text-amber-400" : "text-slate-600"}`} />
                      ))}
                    </div>
                    <p className="text-[10px] text-slate-500">{r.date}</p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed pl-13">{r.review}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}