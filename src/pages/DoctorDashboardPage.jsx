import { useState } from "react";
import {
  Users, Calendar, Star, Clock, CheckCircle,
  FileText, MessageSquare, ChevronRight,
  Bell, Edit3, Save, X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { Link, Navigate } from "react-router-dom";

import { useAppContext } from "../context/AppContext";

// -- MOCK DATA --

const MOCK_PATIENTS = [
  { id: 1, name: "Arun S.", age: 45, gender: "Male", condition: "Hypertension", lastVisit: "Mar 18, 2026", status: "Active" },
  { id: 2, name: "Meena R.", age: 32, gender: "Female", condition: "Migraine", lastVisit: "Feb 22, 2026", status: "Completed" },
  { id: 3, name: "Kiran G.", age: 58, gender: "Male", condition: "Type 2 Diabetes", lastVisit: "Mar 10, 2026", status: "Active" },
  { id: 4, name: "Sanjay M.", age: 29, gender: "Male", condition: "Viral Fever", lastVisit: "Mar 19, 2026", status: "Active" },
];

const MOCK_REVIEWS = [
  { id: 1, name: "Kiran R.", rating: 5, date: "Mar 18, 2026", text: "Exceptional care, very thorough. Taking the time to answer all questions." },
  { id: 2, name: "Sneha G.", rating: 4, date: "Mar 15, 2026", text: "Very professional and patient. Wait time was a bit long but worth it." },
  { id: 3, name: "Arun S.", rating: 5, date: "Mar 02, 2026", text: "Best doctor I've visited. The prescribed medication worked perfectly." },
  { id: 4, name: "Meena P.", rating: 5, date: "Feb 20, 2026", text: "Great advice and clear explanations of my condition. Highly recommended." },
];

const TABS = ["Dashboard", "Queue", "Patients", "Reviews", "Profile"];

const inputCls = "w-full rounded-xl border border-white/10 bg-slate-700/50 backdrop-blur-sm px-4 py-3 text-sm text-white outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 transition-all";

export default function DoctorDashboardPage() {
  const { user, updateProfile, logout } = useAuth();
  const { appointments, updateAppointmentStatus } = useAppContext();
  
  // States
  const [tab, setTab] = useState("Dashboard");
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(user?.name || "");
  const [editFee, setEditFee] = useState(user?.doctorProfile?.consultationFee || "");
  const [editSpecialization, setEditSpecialization] = useState(user?.doctorProfile?.specialization || "");
  const [editExperience, setEditExperience] = useState(user?.doctorProfile?.experience || "");

  // Modal States for Patients
  const [activePatientDetails, setActivePatientDetails] = useState(null);
  const [activeNotesPatient, setActiveNotesPatient] = useState(null);
  const [notes, setNotes] = useState({});
  const [tempNote, setTempNote] = useState("");

  if (!user || user.role !== "doctor") {
    // Only Doctors allowed
    return <Navigate to="/dashboard" replace />;
  }

  // Active doctor's queue
  const queue = appointments.filter(a => a.doctorName === user.name) || [];

  const d = user?.doctorProfile || {};

  const saveProfile = () => {
    updateProfile({ 
      name: editName, 
      doctorProfile: { ...d, consultationFee: editFee, specialization: editSpecialization, experience: editExperience } 
    });
    setEditing(false);
  };

  const handleQueueStatus = (id, newStatus) => {
    updateAppointmentStatus(id, newStatus);
  };
  
  const handleSaveNote = () => {
    setNotes(prev => ({ ...prev, [activeNotesPatient.id]: tempNote }));
    setActiveNotesPatient(null);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "Completed": return "bg-emerald-500/15 text-emerald-400 border border-emerald-500/25";
      case "In Progress": return "bg-sky-500/15 text-sky-400 border border-sky-500/25";
      case "Skipped": return "bg-red-500/15 text-red-400 border border-red-500/25";
      case "Upcoming": return "bg-slate-700/50 text-slate-400 border border-white/10";
      default: return "bg-amber-500/15 text-amber-400 border border-amber-500/25"; // Waiting
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 pb-16">
      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-emerald-700/20 to-teal-700/20 border-b border-white/[0.06] backdrop-blur-xl bg-slate-800/60">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 flex flex-col md:flex-row items-center md:items-center gap-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 border border-white/20 text-3xl font-black text-white flex-shrink-0">
            {user?.name?.charAt(0) || "D"}
          </div>
          <div className="flex-1 text-center md:text-left">
            <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 mb-1">Doctor Workspace</p>
            <h1 className="text-2xl font-black text-white">Welcome, {user?.name || "Doctor"}</h1>
            <p className="text-sm text-slate-400 mt-0.5">Manage your patients, queue, and profile</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => { setTab("Profile"); setEditing(true); }}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 transition-all shadow-sm"
            >
              <Edit3 className="h-4 w-4" /> Edit Profile
            </button>
            <button
              onClick={logout}
              className="rounded-xl bg-red-500/15 border border-red-400/25 px-4 py-2 text-sm font-semibold text-red-400 hover:bg-red-500/25 transition-all shadow-sm"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 space-y-6">

        {/* ── Stats row (Top Cards) ───────────────────────────── */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { label: "Today's Patients", value: queue.length.toString(), icon: Users, color: "bg-sky-500/15 text-sky-400 border-sky-500/20" },
            { label: "Pending Patients", value: queue.filter(q => q.status === "Waiting" || q.status === "Upcoming").length.toString(), icon: Clock, color: "bg-amber-500/15 text-amber-400 border-amber-500/20" },
            { label: "Completed", value: queue.filter(q => q.status === "Completed").length.toString(), icon: CheckCircle, color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/20" },
            { label: "Avg. Rating", value: "4.8", icon: Star, color: "bg-violet-500/15 text-violet-400 border-violet-500/20" },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-5 shadow-xl shadow-black/20 hover:-translate-y-0.5 transition-transform">
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 border ${s.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-2xl font-black text-white">{s.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
              </div>
            );
          })}
        </div>

        {/* ── Tabs ────────────────────────────────────────────── */}
        <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-2 shadow-xl shadow-black/20 hide-scrollbar">
          {TABS.map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`whitespace-nowrap rounded-xl px-5 py-2.5 text-sm font-semibold transition-all ${
                tab === t
                  ? "bg-emerald-500 text-white shadow-md shadow-emerald-500/20"
                  : "text-slate-400 hover:bg-slate-700/60 hover:text-white"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* ── DASHBOARD tab ───────────────────────────────────── */}
        {tab === "Dashboard" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
              <div className="flex items-center justify-between mb-5">
                <h2 className="flex items-center gap-2 text-base font-bold text-white">
                  <Clock className="h-4 w-4 text-emerald-400" /> Current Queue Overview
                </h2>
                <button onClick={() => setTab("Queue")} className="text-xs font-semibold text-sky-400 hover:underline">
                  Manage Queue →
                </button>
              </div>
              <div className="space-y-3">
                {queue.slice(0, 3).map((p) => (
                  <div key={p.id} className={`flex items-center justify-between rounded-xl border p-4 ${p.status === "In Progress" ? "border-sky-500/30 bg-sky-500/10" : "border-white/[0.06] bg-slate-700/40"}`}>
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-sm font-bold text-white">{p.patientName}</p>
                        <p className="text-xs text-slate-400">{p.problem} · {p.time}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusColor(p.status)}`}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-5 shadow-xl shadow-black/20">
                <h3 className="text-sm font-bold text-white mb-4">Quick Actions</h3>
                <div className="space-y-1">
                  {[
                    { label: "View Appointments", icon: Calendar, tab: "Queue" },
                    { label: "Patient Roster", icon: Users, tab: "Patients" },
                    { label: "Latest Reviews", icon: Star, tab: "Reviews" },
                    { label: "Edit My Profile", icon: Edit3, tab: "Profile" },
                  ].map((a) => {
                    const Icon = a.icon;
                    return (
                      <button
                        key={a.label}
                        onClick={() => setTab(a.tab)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-emerald-500/10 hover:text-emerald-400 transition-colors"
                      >
                        <span className="flex items-center gap-2"><Icon className="h-3.5 w-3.5" /> {a.label}</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-5 shadow-xl shadow-black/20">
                <h3 className="flex items-center gap-2 text-sm font-bold text-white mb-4">
                  <Bell className="h-3.5 w-3.5 text-amber-500" /> Notifications
                </h3>
                <div className="space-y-2.5">
                  <div className="flex items-start gap-3 rounded-xl bg-slate-700/40 border border-white/[0.06] p-3">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full flex-shrink-0 bg-sky-500" />
                    <p className="text-xs text-slate-300 leading-relaxed">New appointment added for Priya Sharma.</p>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl bg-slate-700/40 border border-white/[0.06] p-3">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full flex-shrink-0 bg-emerald-500" />
                    <p className="text-xs text-slate-300 leading-relaxed">Kiran R. left a 5-star review.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── QUEUE tab ───────────────────────────────────────── */}
        {tab === "Queue" && (
          <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
            <h2 className="text-base font-bold text-white mb-5">Today's Patient Queue</h2>
            <div className="space-y-4">
              {queue.map((item) => (
                <div key={item.id} className={`flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-xl border p-4 transition-all ${item.status === 'In Progress' ? 'bg-sky-500/10 border-sky-500/30' : 'bg-slate-700/40 border-white/[0.06]'}`}>
                  <div className="flex items-center gap-4">
                    <div className="flex flex-col items-center justify-center h-10 w-10 bg-white/5 border border-white/10 rounded-lg">
                      <span className="text-[10px] uppercase text-slate-500 font-bold leading-none mb-0.5">Tkn</span>
                      <span className="text-sm font-black text-emerald-400 leading-none">{item.token}</span>
                    </div>
                    <span className="text-xs font-bold text-slate-500 w-16">{item.time}</span>
                    <div>
                      <p className="text-sm font-bold text-white">{item.patientName}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{item.problem}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto">
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${getStatusColor(item.status)}`}>
                      {item.status}
                    </span>
                    <div className="flex gap-2">
                      {item.status !== "Completed" && item.status !== "Skipped" && (
                        <>
                          {item.status === "Waiting" && (
                            <button onClick={() => handleQueueStatus(item.id, "In Progress")} className="px-3 py-1.5 text-xs font-bold text-white bg-sky-500 hover:bg-sky-400 rounded-lg transition-all shadow-md shadow-sky-500/20">
                              Start
                            </button>
                          )}
                          {(item.status === "In Progress" || item.status === "Waiting") && (
                            <button onClick={() => handleQueueStatus(item.id, "Completed")} className="px-3 py-1.5 text-xs font-bold text-white bg-emerald-500 hover:bg-emerald-400 rounded-lg transition-all shadow-md shadow-emerald-500/20">
                              Complete
                            </button>
                          )}
                          <button onClick={() => handleQueueStatus(item.id, "Skipped")} className="px-3 py-1.5 text-xs font-bold text-slate-300 bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg transition-all">
                            Skip
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PATIENTS tab ────────────────────────────────────── */}
        {tab === "Patients" && (
          <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
            <h2 className="text-base font-bold text-white mb-5">Patient Roster</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {MOCK_PATIENTS.map((p) => (
                <div key={p.id} className="rounded-xl bg-slate-700/40 border border-white/[0.06] p-4 flex flex-col justify-between hover:bg-slate-700/60 transition-colors">
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-sm font-bold text-white">{p.name}</p>
                        <p className="text-xs text-slate-400">{p.age} yrs · {p.gender}</p>
                      </div>
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${p.status === 'Active' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'bg-slate-500/15 text-slate-400 border border-slate-500/25'}`}>
                        {p.status}
                      </span>
                    </div>
                    <div className="space-y-1 mt-4">
                      <p className="text-xs text-slate-300"><span className="text-slate-500 font-semibold">Condition:</span> {p.condition}</p>
                      <p className="text-xs text-slate-300"><span className="text-slate-500 font-semibold">Last Visit:</span> {p.lastVisit}</p>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-5 pt-4 border-t border-white/[0.06]">
                    <button onClick={() => setActivePatientDetails(p)} className="flex-1 py-2 text-xs font-bold text-white bg-white/5 border border-white/10 hover:bg-white/10 rounded-lg transition-colors shadow-sm">
                      View Details
                    </button>
                    <button onClick={() => { setActiveNotesPatient(p); setTempNote(notes[p.id] || ""); }} className="flex-1 py-2 text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 rounded-lg transition-colors shadow-sm">
                      {notes[p.id] ? "Edit Notes" : "Add Notes"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── REVIEWS tab ─────────────────────────────────────── */}
        {tab === "Reviews" && (
          <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
            <div className="flex items-center justify-between mb-6 pb-5 border-b border-white/[0.06]">
              <div>
                <h2 className="text-base font-bold text-white">Patient Reviews</h2>
                <p className="text-xs text-slate-400 mt-1">Based on {MOCK_REVIEWS.length} verified reviews</p>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-6 w-6 text-amber-400 fill-amber-400" />
                <span className="text-3xl font-black text-white">4.8</span>
                <span className="text-sm font-semibold text-slate-500 mb-1">/ 5.0</span>
              </div>
            </div>
            <div className="space-y-4">
              {MOCK_REVIEWS.map((r) => (
                <div key={r.id} className="rounded-xl bg-slate-700/40 border border-white/[0.06] p-5 shadow-sm">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 border border-emerald-500/30 text-sm font-bold text-emerald-400">
                        {r.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{r.name}</p>
                        <p className="text-[10px] uppercase tracking-wider text-slate-500 mt-0.5">{r.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 bg-slate-800/50 px-2 py-1.5 rounded-lg border border-white/[0.06]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star key={star} className={`h-3 w-3 ${star <= r.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-600'}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed italic">"{r.text}"</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── PROFILE tab ─────────────────────────────────────── */}
        {tab === "Profile" && (
          <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-base font-bold text-white">Doctor Profile Information</h2>
              <button onClick={() => setEditing(true)} className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-400 hover:bg-emerald-500/20 transition-all">
                <Edit3 className="h-4 w-4" /> Edit Details
              </button>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="rounded-xl border border-white/[0.06] bg-slate-700/30 p-5">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Full Name</span>
                <p className="text-base font-bold text-white mt-1">{user?.name}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-slate-700/30 p-5">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Email</span>
                <p className="text-base font-bold text-white mt-1">{user?.email}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-slate-700/30 p-5">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Specialization</span>
                <p className="text-base font-bold text-white mt-1">{d?.specialization || "Not Set"}</p>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-slate-700/30 p-5">
                <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Experience</span>
                <p className="text-base font-bold text-white mt-1">{d?.experience ? `${d.experience} Years` : "Not Set"}</p>
              </div>
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5 md:col-span-2">
                <span className="text-[10px] uppercase font-bold text-emerald-500 tracking-wider">Consultation Fee</span>
                <p className="text-lg font-black text-emerald-400 mt-1">${d?.consultationFee || "0"}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── MODALS ───────────────────────────────────────────── */}
      {/* Edit Profile Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-800/95 backdrop-blur-xl p-6 shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-white">Edit Profile</h2>
              <button onClick={() => setEditing(false)} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:bg-slate-700/60 transition-all">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                <input value={editName} onChange={(e) => setEditName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Specialization</label>
                <input value={editSpecialization} onChange={(e) => setEditSpecialization(e.target.value)} placeholder="e.g. Cardiologist" className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Experience (Years)</label>
                <input type="number" value={editExperience} onChange={(e) => setEditExperience(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Consultation Fee ($)</label>
                <input type="number" value={editFee} onChange={(e) => setEditFee(e.target.value)} className={inputCls} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setEditing(false)} className="flex-1 rounded-xl border border-white/10 bg-slate-700/40 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700/60 transition-all">
                Cancel
              </button>
              <button onClick={saveProfile} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-white hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20">
                <Save className="h-4 w-4" /> Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Patient Details Modal */}
      {activePatientDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md px-4 transition-all">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-800/90 backdrop-blur-xl p-6 shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-white">Patient Details</h2>
              <button onClick={() => setActivePatientDetails(null)} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:bg-slate-700/60 transition-all">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-700/30 border border-white/[0.06]">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 font-black text-lg">
                  {activePatientDetails.name.charAt(0)}
                </div>
                <div>
                  <p className="text-lg font-bold text-white">{activePatientDetails.name}</p>
                  <p className="text-sm text-slate-400">{activePatientDetails.age} yrs · {activePatientDetails.gender}</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-700/30 border border-white/[0.06]">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Condition</span>
                  <p className="text-sm font-medium text-white mt-0.5">{activePatientDetails.condition}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-700/30 border border-white/[0.06]">
                  <span className="text-[10px] uppercase font-bold text-emerald-500">Status</span>
                  <p className="text-sm font-medium text-white mt-0.5">{activePatientDetails.status}</p>
                </div>
              </div>
              <div className="p-4 rounded-xl bg-slate-700/30 border border-white/[0.06]">
                <span className="text-[10px] uppercase font-bold text-slate-500 mb-2 block">Doctor's Notes</span>
                <p className="text-sm text-slate-300 italic">
                  {notes[activePatientDetails.id] || "No notes added yet."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Notes Modal */}
      {activeNotesPatient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-md px-4 transition-all">
          <div className="w-full max-w-lg rounded-2xl border border-white/10 bg-slate-800/90 backdrop-blur-xl p-6 shadow-2xl shadow-black/40">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-base font-bold text-white">Consultation Notes</h2>
                <p className="text-xs text-emerald-400 mt-0.5">For {activeNotesPatient.name}</p>
              </div>
              <button onClick={() => setActiveNotesPatient(null)} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:bg-slate-700/60 transition-all">
                <X className="h-4 w-4" />
              </button>
            </div>
            
            <textarea 
              value={tempNote}
              onChange={(e) => setTempNote(e.target.value)}
              className="w-full h-32 rounded-xl border border-white/10 bg-slate-700/50 backdrop-blur-sm p-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 transition-all resize-none"
              placeholder="Enter comprehensive medical notes, symptoms, or prescriptions here..."
            />
            
            <div className="flex gap-3 mt-5">
              <button onClick={() => setActiveNotesPatient(null)} className="flex-[0.3] rounded-xl border border-white/10 bg-slate-700/40 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700/60 transition-all">
                Cancel
              </button>
              <button onClick={handleSaveNote} className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-white hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20">
                <Save className="h-4 w-4" /> Save Notes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
