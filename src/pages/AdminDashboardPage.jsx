import { useState } from "react";
import {
  Users, Stethoscope, DollarSign, ShieldCheck,
  TrendingUp, TrendingDown, Activity, AlertCircle,
  Search, Edit3, Trash2, X, Save, UserPlus,
  Star, Clock, CheckCircle2, RefreshCw,
  ChevronUp, ChevronDown, Pencil, Bed,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useAppContext } from "../context/AppContext";
import {
  opdVisits, surgeries, admissions, emergencies, bedStatus
} from "../services/mockdata";

/* ─── Compute today's summary from real data ─────────────── */
const TODAY = new Date().toISOString().split("T")[0];

const todayOPD        = opdVisits.filter(v => v.date === TODAY).length;
const todaySurgeries  = surgeries.filter(s => s.date === TODAY).length;
const todayDischarges = admissions.filter(a => a.date === TODAY && a.status === "Discharged").length;
const todayAdmissions = admissions.filter(a => a.date === TODAY && a.status === "Admitted").length;
const todayEmergencies= emergencies.filter(e => e.date === TODAY).length;

const occupancyPct    = Math.round((bedStatus.occupied / bedStatus.total) * 100);

/* ─── Compute system alerts dynamically ─────────────────── */
const computedAlerts = [];
bedStatus.wards.forEach(w => {
  const pct = Math.round((w.occupied / w.total) * 100);
  if (pct >= 85) computedAlerts.push({ msg: `${w.name} ward at ${pct}% capacity`, type: "warning" });
});
const pendingLabs = 3; // from labReports.filter(l => l.status === "Processing").length
if (pendingLabs > 0) computedAlerts.push({ msg: `${pendingLabs} lab reports pending review`, type: "info" });
const criticalEmerg = emergencies.filter(e => e.date === TODAY && e.status === "Critical").length;
if (criticalEmerg > 0) computedAlerts.push({ msg: `${criticalEmerg} critical emergency case${criticalEmerg > 1 ? "s" : ""} active`, type: "warning" });

/* ─── Stats cards ────────────────────────────────────────── */
// These will be derived inside the component from context state

const COLOR_MAP = {
  sky:     { bg: "bg-sky-500/100/15",     text: "text-sky-400" },
  emerald: { bg: "bg-emerald-500/100/15", text: "text-emerald-400" },
  amber:   { bg: "bg-amber-500/100/15",   text: "text-amber-400" },
  violet:  { bg: "bg-violet-500/100/15",  text: "text-violet-400" },
};

const INIT_PATIENTS = [
  { id: 1, name: "Priya Sharma",  age: 34, blood: "O+",  phone: "9876543210", condition: "Hypertension", visits: 8  },
  { id: 2, name: "Ramesh Kumar",  age: 52, blood: "B+",  phone: "9845612300", condition: "Diabetes",     visits: 12 },
  { id: 3, name: "Anita Joshi",   age: 28, blood: "A+",  phone: "9900112233", condition: "Migraine",     visits: 3  },
  { id: 4, name: "Vikram Singh",  age: 45, blood: "AB+", phone: "9812345678", condition: "Cardiac",      visits: 15 },
];

const INIT_STAFF = [
  { id: 1, name: "Dr. Ananya Rao",  role: "Cardiologist",    start: "09:00", end: "17:00", days: ["Mon","Tue","Wed","Thu","Fri"] },
  { id: 2, name: "Dr. Arjun Mehta", role: "Neurologist",     start: "10:00", end: "18:00", days: ["Mon","Tue","Wed","Thu","Fri"] },
  { id: 3, name: "Dr. Priya Menon", role: "Orthopedist",     start: "09:00", end: "15:00", days: ["Mon","Wed","Fri"] },
  { id: 4, name: "Dr. Meera Patel", role: "Dermatologist",   start: "11:00", end: "17:00", days: ["Tue","Thu","Sat"] },
  { id: 5, name: "Dr. Rahul Verma", role: "General Physician",start: "08:00", end: "16:00", days: ["Mon","Tue","Wed","Thu","Fri","Sat"] },
];

const DOCTOR_REVIEWS = [
  { doctor: "Dr. Ananya Rao",  patient: "Kiran R.",  rating: 5, comment: "Exceptional care, very thorough.", date: "Mar 18" },
  { doctor: "Dr. Rahul Verma", patient: "Sneha G.",  rating: 5, comment: "Best doctor I've ever visited.",   date: "Mar 17" },
  { doctor: "Dr. Arjun Mehta", patient: "Arun S.",   rating: 4, comment: "Very professional and patient.",   date: "Mar 16" },
  { doctor: "Dr. Priya Menon", patient: "Meena P.",  rating: 4, comment: "Great advice, clear explanation.",  date: "Mar 15" },
  { doctor: "Dr. Meera Patel", patient: "Ravi K.",   rating: 3, comment: "Good but waited too long.",        date: "Mar 14" },
];

const ACTIVITY = [
  { action: "New patient registered — Kiran Reddy",    time: "2 min ago",  color: "bg-sky-500/100" },
  { action: "Lab report uploaded — CBC",               time: "34 min ago", color: "bg-violet-500/100" },
  { action: "Feedback received — 5 stars",             time: "1 hr ago",   color: "bg-amber-500/100" },
  { action: "Dr. Sneha Reddy marked on leave",         time: "2 hrs ago",  color: "bg-red-500/100" },
  { action: "New doctor onboarded — Dr. Rajesh K.",    time: "3 hrs ago",  color: "bg-emerald-500/100" },
];

const QUEUE_STATUS_STYLE = {
  "In Progress": "bg-sky-500/100/15 text-sky-400 border-sky-500/25",
  "Waiting":     "bg-amber-500/100/15 text-amber-400 border-amber-500/25",
  "Upcoming":    "bg-slate-700/40 text-slate-400 border-white/10",
  "Done":        "bg-emerald-500/100/15 text-emerald-400 border-emerald-500/25",
};

const STATUS_DOC = {
  "Active":   "bg-emerald-500/100/15 text-emerald-400",
  "On Leave": "bg-amber-500/100/15 text-amber-400",
};

const SPECIALTIES = ["Cardiology","Neurology","Orthopedics","Dermatology","General Medicine","Gynecology","Pediatrics","ENT","Oncology","Psychiatry"];
const BLOOD_GROUPS = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];
const ALL_DAYS = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];

const inputCls = "w-full rounded-xl border border-white/10 bg-slate-700/50 px-4 py-2.5 text-sm text-slate-200 placeholder:text-slate-300 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition-all";

const TABS = ["Overview", "Doctors", "Patients", "Queue", "Ratings", "Staff Hours"];

/* ─── Stars display ────────────────────────────────────────── */
function Stars({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(s => (
        <Star key={s} className={`h-3.5 w-3.5 ${s <= Math.round(rating) ? "fill-amber-400 text-amber-400" : "text-slate-200"}`} />
      ))}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();
  const { doctors, addDoctor: contextAddDoctor, removeDoctor: contextRemoveDoctor, appointments, updateAppointmentStatus } = useAppContext();
  
  const STATS = [
    { label: "Total Patients",   value: "12,450",         change: "+5.2%", up: true, icon: Users,       color: "sky" },
    { label: "Doctors On Staff", value: doctors.length, change: "+2", up: true,  icon: Stethoscope, color: "emerald" },
    { label: "Revenue (Mar)",    value: "₹18.4L",          change: "+12.1%",up: true, icon: DollarSign,  color: "amber" },
    { label: "Avg. Rating",      value: `4.7 ★`,  change: "+0.1", up: true,  icon: Star,        color: "violet" },
  ];

  const [tab, setTab]   = useState("Overview");
  const [search, setSearch] = useState("");

  /* ── operations state (Overview) ──────────────────────────── */
  const [ops, setOps] = useState({
    opd:        todayOPD,
    surgeries:  todaySurgeries,
    admissions: todayAdmissions,
    discharges: todayDischarges,
    emergencies:todayEmergencies,
  });
  const [wards, setWards] = useState(bedStatus.wards.map(w => ({ ...w })));
  const [editingOps,   setEditingOps]   = useState(false);
  const [editingWards, setEditingWards] = useState(false);
  const [opsDraft,     setOpsDraft]     = useState({ ...ops });
  const [wardsDraft,   setWardsDraft]   = useState([]);

  /* derived from state */
  const totalOccupied   = wards.reduce((s, w) => s + w.occupied, 0);
  const totalBeds       = wards.reduce((s, w) => s + w.total, 0);
  const liveOccupancyPct= Math.round((totalOccupied / totalBeds) * 100);

  const liveAlerts = [];
  wards.forEach(w => {
    const pct = Math.round((w.occupied / w.total) * 100);
    if (pct >= 85) liveAlerts.push({ msg: `${w.name} ward at ${pct}% capacity`, type: "warning" });
  });
  if (pendingLabs > 0) liveAlerts.push({ msg: `${pendingLabs} lab reports pending review`, type: "info" });
  if (ops.emergencies > 0) liveAlerts.push({ msg: `${ops.emergencies} emergency case${ops.emergencies > 1 ? "s" : ""} today`, type: "warning" });

  const saveOps = () => {
    setOps({ ...opsDraft });
    setEditingOps(false);
  };

  const saveWards = () => {
    setWards([...wardsDraft]);
    setEditingWards(false);
  };

  /* doctors state */
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [newDoc, setNewDoc] = useState({ name:"", specialization:"Cardiology", experience:"", phone:"", email:"" });

  /* patients state */
  const [patients, setPatients] = useState(INIT_PATIENTS);
  const [showAddPat, setShowAddPat] = useState(false);
  const [newPat, setNewPat] = useState({ name:"", age:"", blood:"O+", phone:"", condition:"" });

  /* queue state */
  const queue = appointments;

  /* staff state */
  const [staff, setStaff]         = useState(INIT_STAFF);
  const [editingStaff, setEditingStaff] = useState(null);
  const [staffEdits, setStaffEdits]     = useState({});

  /* ── helpers ─────────────────────────────────────────────── */
  const addDoctor = () => {
    if (!newDoc.name || !newDoc.experience) return;
    contextAddDoctor({ ...newDoc, experience: Number(newDoc.experience), fee: 500, patients: 0, status: "Active", rating: 5, reviews: 0 });
    setNewDoc({ name:"", specialization:"Cardiology", experience:"", phone:"", email:"" });
    setShowAddDoc(false);
  };

  const removeDoctor = (id) => contextRemoveDoctor(id);

  const addPatient = () => {
    if (!newPat.name || !newPat.age) return;
    setPatients(prev => [...prev, { id: Date.now(), ...newPat, age: Number(newPat.age), visits: 0 }]);
    setNewPat({ name:"", age:"", blood:"O+", phone:"", condition:"" });
    setShowAddPat(false);
  };

  const removePatient = (id) => setPatients(prev => prev.filter(p => p.id !== id));

  const markDone = (id) => {
    updateAppointmentStatus(id, "Done");
  };

  const cycleStatus = (id, currentStatus) => {
    const order = ["Waiting", "In Progress", "Done", "Upcoming"];
    const next = order[(order.indexOf(currentStatus) + 1) % order.length];
    updateAppointmentStatus(id, next);
  };

  const startEditStaff = (s) => {
    setEditingStaff(s.id);
    setStaffEdits({ start: s.start, end: s.end, days: [...s.days] });
  };

  const saveStaff = (id) => {
    setStaff(prev => prev.map(s => s.id === id ? { ...s, ...staffEdits } : s));
    setEditingStaff(null);
  };

  const toggleDay = (day) => {
    setStaffEdits(prev => ({
      ...prev,
      days: prev.days.includes(day) ? prev.days.filter(d => d !== day) : [...prev.days, day],
    }));
  };

  const filteredDocs = doctors.filter(d =>
    d.name.toLowerCase().includes(search.toLowerCase()) ||
    (d.specialization && d.specialization.toLowerCase().includes(search.toLowerCase()))
  );

  const filteredPats = patients.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.condition.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-900 pb-16">

      {/* ── Hero ─────────────────────────────────────────────── */}
      <div className="bg-gradient-to-r from-violet-700 to-violet-800">
        <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 flex flex-col md:flex-row items-center md:items-end gap-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-800/60/20 border border-white/20 flex-shrink-0">
            <ShieldCheck className="h-10 w-10 text-white" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <p className="text-[11px] font-bold uppercase tracking-widest text-violet-400 mb-1">Admin Portal</p>
            <h1 className="text-2xl font-black text-white">{user?.name || "Administrator"}</h1>
            <p className="text-sm text-violet-300 mt-0.5">{user?.email} · System Administrator</p>
          </div>
          <button onClick={logout} className="rounded-xl bg-red-500/100/20 border border-red-400/30 px-5 py-2.5 text-sm font-semibold text-red-300 hover:bg-red-500/100/30 transition-all">
            Sign Out
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 space-y-6">

        {/* ── Stats ───────────────────────────────────────────── */}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {STATS.map((s) => {
            const Icon = s.icon;
            const c = COLOR_MAP[s.color];
            return (
              <div key={s.label} className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-5 shadow-xl shadow-black/20 hover:shadow-md hover:-translate-y-0.5 transition-all">
                <div className={`inline-flex h-10 w-10 items-center justify-center rounded-xl mb-3 ${c.bg} ${c.text}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <p className="text-2xl font-black text-white">{s.value}</p>
                <p className="text-xs text-slate-400 mt-0.5">{s.label}</p>
                <div className={`mt-2 flex items-center gap-1 text-xs font-semibold ${s.up ? "text-emerald-400" : "text-red-500"}`}>
                  {s.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  {s.change} this month
                </div>
              </div>
            );
          })}
        </div>

        {/* ── Tabs ────────────────────────────────────────────── */}
        <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-2 shadow-xl shadow-black/20">
          {TABS.map((t) => (
            <button key={t} onClick={() => { setTab(t); setSearch(""); }}
              className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                tab === t ? "bg-violet-600 text-white shadow-md shadow-violet-500/20" : "text-slate-500 hover:bg-slate-700/40"
              }`}
            >{t}</button>
          ))}
        </div>

        {/* ════════════════════════════════════════════════════════
            OVERVIEW
        ════════════════════════════════════════════════════════ */}
        {tab === "Overview" && (
          <div className="grid gap-6 lg:grid-cols-3">

            {/* ── Left col ──────────────────────────────────────── */}
            <div className="lg:col-span-2 space-y-6">

              {/* Recent Activity */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
                <h2 className="text-base font-bold text-white mb-5">Recent Activity</h2>
                <div className="space-y-4">
                  {ACTIVITY.map((a, i) => (
                    <div key={i} className="flex items-center gap-4">
                      <div className={`h-2 w-2 rounded-full flex-shrink-0 ${a.color}`} />
                      <p className="flex-1 text-sm text-slate-200">{a.action}</p>
                      <p className="text-xs text-slate-400 flex-shrink-0">{a.time}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Today's Emergencies */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-white">Today's Emergencies</h2>
                  <span className="rounded-full bg-red-500/100/15 border border-red-500/25 px-2.5 py-1 text-[10px] font-bold text-red-600">
                    {ops.emergencies} cases
                  </span>
                </div>
                {emergencies.filter(e => e.date === TODAY).length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-4">No emergencies today</p>
                ) : (
                  <div className="space-y-2">
                    {emergencies.filter(e => e.date === TODAY).map((e) => (
                      <div key={e.id} className="flex items-center justify-between rounded-xl bg-slate-700/40 border border-slate-100 px-4 py-3">
                        <div>
                          <p className="text-sm font-semibold text-white">{e.patientName}</p>
                          <p className="text-xs text-slate-400">{e.type} · {e.time}</p>
                        </div>
                        <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                          e.status === "Critical" ? "bg-red-500/100/15 text-red-700" :
                          e.status === "Stable"   ? "bg-emerald-500/100/15 text-emerald-400" :
                          "bg-slate-700/40 text-slate-400"
                        }`}>{e.status}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* ── Ward-wise Bed Occupancy — EDITABLE ─────────── */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-base font-bold text-white">Ward-wise Bed Occupancy</h2>
                  {!editingWards ? (
                    <button
                      onClick={() => { setWardsDraft(wards.map(w => ({ ...w }))); setEditingWards(true); }}
                      className="flex items-center gap-1.5 rounded-xl border border-violet-500/25 bg-violet-500/10 px-3 py-1.5 text-xs font-bold text-violet-400 hover:bg-violet-500/100/15 transition-all"
                    >
                      <Pencil className="h-3 w-3" /> Update Beds
                    </button>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => setEditingWards(false)}
                        className="flex items-center gap-1 rounded-xl border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-700/40 transition-all">
                        <X className="h-3 w-3" /> Cancel
                      </button>
                      <button onClick={saveWards}
                        className="flex items-center gap-1 rounded-xl bg-violet-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-500 transition-all">
                        <Save className="h-3 w-3" /> Save
                      </button>
                    </div>
                  )}
                </div>

                {!editingWards ? (
                  /* VIEW mode */
                  <div className="space-y-3">
                    {wards.map((w) => {
                      const pct = Math.round((w.occupied / w.total) * 100);
                      const barColor = pct >= 90 ? "bg-red-400" : pct >= 75 ? "bg-amber-400" : "bg-emerald-400";
                      return (
                        <div key={w.name}>
                          <div className="flex items-center justify-between mb-1">
                            <p className="text-sm font-medium text-slate-200">{w.name}</p>
                            <p className="text-xs text-slate-500">
                              {w.occupied} / {w.total}
                              <span className={`ml-1.5 font-bold ${pct >= 90 ? "text-red-600" : pct >= 75 ? "text-amber-400" : "text-emerald-400"}`}>
                                ({pct}%)
                              </span>
                            </p>
                          </div>
                          <div className="h-2 w-full rounded-full bg-slate-100">
                            <div className={`h-2 rounded-full transition-all duration-500 ${barColor}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  /* EDIT mode */
                  <div className="space-y-3">
                    <p className="text-xs text-slate-400 mb-3">Update occupied beds per ward. Total capacity is fixed.</p>
                    {wardsDraft.map((w, i) => {
                      const pct = Math.round((w.occupied / w.total) * 100);
                      return (
                        <div key={w.name} className="rounded-xl border border-white/10 bg-slate-700/50 p-3">
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-semibold text-slate-800">{w.name}</p>
                            <span className={`text-xs font-bold ${pct >= 90 ? "text-red-600" : pct >= 75 ? "text-amber-400" : "text-emerald-400"}`}>
                              {pct}%
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Occupied</label>
                              <input
                                type="number" min="0" max={w.total}
                                value={w.occupied}
                                onChange={(e) => {
                                  const val = Math.min(Number(e.target.value), w.total);
                                  setWardsDraft(prev => prev.map((ward, idx) => idx === i ? { ...ward, occupied: val } : ward));
                                }}
                                className="w-full rounded-lg border border-white/10 bg-slate-800/60 px-3 py-2 text-sm font-bold text-slate-800 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition-all"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Total Capacity</label>
                              <input
                                type="number" min="1"
                                value={w.total}
                                onChange={(e) => {
                                  const val = Math.max(Number(e.target.value), 1);
                                  setWardsDraft(prev => prev.map((ward, idx) => idx === i ? { ...ward, total: val } : ward));
                                }}
                                className="w-full rounded-lg border border-white/10 bg-slate-800/60 px-3 py-2 text-sm font-bold text-slate-800 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition-all"
                              />
                            </div>
                          </div>
                          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200">
                            <div className={`h-1.5 rounded-full transition-all ${pct >= 90 ? "bg-red-400" : pct >= 75 ? "bg-amber-400" : "bg-emerald-400"}`}
                              style={{ width: `${Math.min(pct, 100)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* ── Right col ─────────────────────────────────────── */}
            <div className="space-y-4">

              {/* ── Today's Summary — EDITABLE ──────────────────── */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-5 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-bold text-white">Today's Summary</h3>
                  {!editingOps ? (
                    <button
                      onClick={() => { setOpsDraft({ ...ops }); setEditingOps(true); }}
                      className="flex items-center gap-1 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2.5 py-1.5 text-[10px] font-bold text-violet-400 hover:bg-violet-500/100/15 transition-all"
                    >
                      <Pencil className="h-3 w-3" /> Update
                    </button>
                  ) : (
                    <div className="flex gap-1.5">
                      <button onClick={() => setEditingOps(false)}
                        className="rounded-lg border border-white/10 px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 hover:bg-slate-700/40 transition-all">
                        Cancel
                      </button>
                      <button onClick={saveOps}
                        className="rounded-lg bg-violet-700 px-2.5 py-1.5 text-[10px] font-bold text-white hover:bg-violet-500 transition-all">
                        Save
                      </button>
                    </div>
                  )}
                </div>

                {[
                  { key: "opd",         label: "OPD Patients", color: "bg-sky-500/100" },
                  { key: "surgeries",   label: "Surgeries",    color: "bg-violet-500/100" },
                  { key: "discharges",  label: "Discharges",   color: "bg-emerald-500/100" },
                  { key: "admissions",  label: "Admissions",   color: "bg-amber-500/100" },
                  { key: "emergencies", label: "Emergencies",  color: "bg-red-500/100" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-2.5 border-b border-white/[0.06] last:border-0">
                    <div className="flex items-center gap-2">
                      <div className={`h-2 w-2 rounded-full flex-shrink-0 ${item.color}`} />
                      <p className="text-sm text-slate-300">{item.label}</p>
                    </div>
                    {editingOps ? (
                      <input
                        type="number" min="0"
                        value={opsDraft[item.key]}
                        onChange={(e) => setOpsDraft(prev => ({ ...prev, [item.key]: Number(e.target.value) }))}
                        className="w-20 rounded-lg border border-violet-500/25 bg-violet-500/10 px-2 py-1 text-sm font-black text-white text-right outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition-all"
                      />
                    ) : (
                      <p className="text-sm font-black text-white">{ops[item.key]}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Bed Occupancy summary — live from state */}
              <div className="rounded-2xl bg-gradient-to-br from-violet-700 to-violet-800 p-5">
                <p className="text-xs font-bold uppercase tracking-widest text-violet-400 mb-2">Total Bed Occupancy</p>
                <p className="text-3xl font-black text-white">
                  {liveOccupancyPct}<span className="text-lg text-violet-400">%</span>
                </p>
                <div className="mt-3 h-2 rounded-full bg-violet-900/50">
                  <div className="h-2 rounded-full bg-slate-800/60/60 transition-all duration-500" style={{ width: `${liveOccupancyPct}%` }} />
                </div>
                <p className="text-xs text-violet-400 mt-2">{totalOccupied} / {totalBeds} beds occupied</p>
              </div>

              {/* System Alerts — computed live from state */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-5 shadow-xl shadow-black/20">
                <h3 className="text-sm font-bold text-white mb-3">
                  System Alerts
                  {liveAlerts.length > 0 && (
                    <span className="ml-2 rounded-full bg-red-500/100/15 text-red-600 px-2 py-0.5 text-[10px] font-bold">
                      {liveAlerts.length}
                    </span>
                  )}
                </h3>
                {liveAlerts.length === 0 ? (
                  <div className="flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 flex-shrink-0" />
                    <p className="text-xs text-emerald-400">All systems normal</p>
                  </div>
                ) : (
                  liveAlerts.map((a, i) => (
                    <div key={i} className={`flex items-start gap-2 rounded-lg p-2.5 mb-2 last:mb-0 ${
                      a.type === "warning" ? "bg-amber-500/10 border border-amber-500/20" : "bg-sky-500/10 border border-sky-500/20"
                    }`}>
                      {a.type === "warning"
                        ? <AlertCircle className="h-3.5 w-3.5 text-amber-500 mt-0.5 flex-shrink-0" />
                        : <Activity className="h-3.5 w-3.5 text-sky-500 mt-0.5 flex-shrink-0" />}
                      <p className="text-xs text-slate-300">{a.msg}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            DOCTORS
        ════════════════════════════════════════════════════════ */}
        {tab === "Doctors" && (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <h2 className="text-base font-bold text-white">Manage Doctors</h2>
                <button onClick={() => setShowAddDoc(true)}
                  className="flex items-center gap-1.5 rounded-xl border border-violet-500/25 bg-violet-500/10 px-4 py-2 text-xs font-bold text-violet-400 hover:bg-violet-500/100/15 transition-all">
                  <UserPlus className="h-3.5 w-3.5" /> Add Doctor
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-4">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input placeholder="Search doctors..." value={search} onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-700/50 py-2.5 pl-10 pr-4 text-sm text-slate-200 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-500/20 transition-all" />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06]">
                      {["Doctor","Specialization","Exp.","Rating","Patients","Status","Actions"].map(h => (
                        <th key={h} className="pb-3 text-left text-xs font-bold uppercase tracking-wider text-slate-400 pr-4">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredDocs.map((d) => (
                      <tr key={d.id} className="hover:bg-slate-700/40 transition-colors">
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-violet-200 text-xs font-bold text-violet-400 flex-shrink-0">
                              {d.name.split(" ")[1]?.charAt(0)}
                            </div>
                            <span className="font-semibold text-white whitespace-nowrap">{d.name}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-slate-300 whitespace-nowrap">{d.specialization}</td>
                        <td className="py-3 pr-4 text-slate-300">{d.experience}y</td>
                        <td className="py-3 pr-4">
                          <div className="flex items-center gap-1.5">
                            <Stars rating={d.rating || 5} />
                            <span className="text-xs font-bold text-amber-400">{d.rating || "5.0"}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-4 text-slate-300">{(d.patients || 0).toLocaleString()}</td>
                        <td className="py-3 pr-4">
                          <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_DOC[d.status]}`}>{d.status}</span>
                        </td>
                        <td className="py-3">
                          <button onClick={() => removeDoctor(d.id)}
                            className="rounded-lg border border-white/10 bg-slate-800/60 p-1.5 text-slate-400 hover:text-red-400 hover:border-red-500/25 transition-all">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredDocs.length === 0 && (
                  <p className="text-center text-sm text-slate-400 py-8">No doctors found</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            PATIENTS
        ════════════════════════════════════════════════════════ */}
        {tab === "Patients" && (
          <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-base font-bold text-white">Manage Patients</h2>
              <button onClick={() => setShowAddPat(true)}
                className="flex items-center gap-1.5 rounded-xl border border-sky-500/25 bg-sky-500/10 px-4 py-2 text-xs font-bold text-sky-400 hover:bg-sky-500/100/15 transition-all">
                <UserPlus className="h-3.5 w-3.5" /> Add Patient
              </button>
            </div>

            <div className="relative mb-4">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input placeholder="Search patients..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-700/50 py-2.5 pl-10 pr-4 text-sm text-slate-200 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-all" />
            </div>

            <div className="space-y-3">
              {filteredPats.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-slate-700/40 p-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-500/100/15 text-sm font-bold text-sky-400 flex-shrink-0">
                      {p.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{p.name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{p.age} yrs · {p.blood} · {p.condition}</p>
                      <p className="text-xs text-slate-400">{p.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-slate-400 hidden sm:block">{p.visits} visits</span>
                    <button onClick={() => removePatient(p.id)}
                      className="rounded-lg border border-white/10 bg-slate-800/60 p-1.5 text-slate-400 hover:text-red-400 hover:border-red-500/25 transition-all">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
              {filteredPats.length === 0 && (
                <p className="text-center text-sm text-slate-400 py-8">No patients found</p>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            QUEUE
        ════════════════════════════════════════════════════════ */}
        {tab === "Queue" && (
          <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h2 className="text-base font-bold text-white">Live Queue Management</h2>
              <div className="flex gap-2">
                <span className="rounded-full bg-sky-500/100/15 border border-sky-500/25 px-3 py-1 text-xs font-bold text-sky-400">
                  {queue.filter(q => q.status === "In Progress").length} Active
                </span>
                <span className="rounded-full bg-amber-500/100/15 border border-amber-500/25 px-3 py-1 text-xs font-bold text-amber-400">
                  {queue.filter(q => q.status === "Waiting").length} Waiting
                </span>
                <span className="rounded-full bg-emerald-500/100/15 border border-emerald-500/25 px-3 py-1 text-xs font-bold text-emerald-400">
                  {queue.filter(q => q.status === "Done").length} Done
                </span>
              </div>
            </div>

            <div className="space-y-3">
               {queue.map((q, idx) => (
                <div key={q.id}
                  className={`flex items-center justify-between rounded-xl border p-4 transition-all ${
                    q.status === "In Progress" ? "border-sky-500/25 bg-sky-500/10"
                    : q.status === "Done"       ? "border-emerald-500/20 bg-emerald-500/10/50 opacity-60"
                    : "border-white/10 bg-slate-800/60 hover:bg-slate-700/40"
                  }`}
                >
                  {/* Token + info */}
                  <div className="flex items-center gap-4">
                    <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black flex-shrink-0 ${
                      q.status === "In Progress" ? "bg-sky-600 text-white"
                      : q.status === "Done"       ? "bg-emerald-500/100 text-white"
                      : "bg-slate-700/40 text-slate-400"
                    }`}>
                      {q.token}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">{q.patientName}</p>
                      <p className="text-xs text-slate-400">{q.doctorName} · {q.time}</p>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-bold cursor-pointer select-none ${QUEUE_STATUS_STYLE[q.status] || "bg-slate-700/40 text-slate-400 border-white/10"}`}
                      onClick={() => cycleStatus(q.id, q.status)} title="Click to change status">
                      {q.status}
                    </span>

                    {/* Mark done */}
                    {q.status !== "Done" && (
                      <button onClick={() => markDone(q.id)}
                        className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 p-1.5 text-emerald-400 hover:bg-emerald-500/100/15 transition-all" title="Mark done">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs text-slate-400">
              💡 Click the status badge to cycle it · Use arrows to reorder · ✓ to mark done
            </p>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            RATINGS
        ════════════════════════════════════════════════════════ */}
        {tab === "Ratings" && (
          <div className="space-y-6">

            {/* Doctor rating summary */}
            <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
              <h2 className="text-base font-bold text-white mb-5">Doctor Rating Summary</h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {doctors.map((d) => (
                  <div key={d.id} className="rounded-xl border border-white/[0.06] bg-slate-700/40 p-4">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/100/15 text-sm font-bold text-violet-400 flex-shrink-0">
                        {d.name.split(" ")[1]?.charAt(0)}
                      </div>
                      <div>
                        <p className="text-xl font-bold text-white mb-2">{d.name}</p>
                        <p className="text-sm font-semibold text-violet-400">{d.specialization}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <Stars rating={d.rating || 5} />
                      <span className="text-lg font-black text-amber-500">{d.rating || "5.0"}</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-200">
                      <div className="h-1.5 rounded-full bg-amber-400 transition-all" style={{ width: `${((d.rating || 5) / 5) * 100}%` }} />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1.5">{d.reviews || 0} reviews · {(d.patients || 0).toLocaleString()} patients</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent reviews */}
            <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
              <h2 className="text-base font-bold text-white mb-5">Recent Patient Reviews</h2>
              <div className="space-y-3">
                {DOCTOR_REVIEWS.map((r, i) => (
                  <div key={i} className="flex items-start justify-between gap-4 rounded-xl border border-white/[0.06] bg-slate-700/40 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-500/100/15 text-sm font-bold text-sky-400 flex-shrink-0">
                        {r.patient.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{r.patient}</p>
                        <p className="text-xs text-sky-400 font-medium">{r.doctor}</p>
                        <p className="text-xs text-slate-500 mt-1 italic">"{r.comment}"</p>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <Stars rating={r.rating} />
                      <p className="text-[10px] text-slate-400">{r.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════
            STAFF HOURS
        ════════════════════════════════════════════════════════ */}
        {tab === "Staff Hours" && (
          <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
            <h2 className="text-base font-bold text-white mb-5">Staff Working Hours</h2>

            <div className="space-y-3">
              {staff.map((s) => (
                <div key={s.id} className="rounded-xl border border-white/[0.06] bg-slate-700/40 p-4">
                  {editingStaff === s.id ? (
                    /* ── Edit mode ── */
                    <div className="space-y-3">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/100/15 text-sm font-bold text-emerald-400 flex-shrink-0">
                          {s.name.split(" ")[1]?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{s.name}</p>
                          <p className="text-xs text-slate-400">{s.role}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Start Time</label>
                          <input type="time" value={staffEdits.start}
                            onChange={(e) => setStaffEdits(prev => ({ ...prev, start: e.target.value }))}
                            className={inputCls} />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">End Time</label>
                          <input type="time" value={staffEdits.end}
                            onChange={(e) => setStaffEdits(prev => ({ ...prev, end: e.target.value }))}
                            className={inputCls} />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Working Days</label>
                        <div className="flex flex-wrap gap-2">
                          {ALL_DAYS.map(day => (
                            <button key={day} type="button" onClick={() => toggleDay(day)}
                              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all ${
                                staffEdits.days.includes(day)
                                  ? "border-violet-400 bg-violet-500/100/15 text-violet-400"
                                  : "border-white/10 bg-slate-700/40 text-slate-400 hover:border-white/20"
                              }`}>
                              {day}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2 pt-1">
                        <button onClick={() => setEditingStaff(null)}
                          className="flex items-center gap-1.5 rounded-xl border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700/60 transition-all">
                          <X className="h-3.5 w-3.5" /> Cancel
                        </button>
                        <button onClick={() => saveStaff(s.id)}
                          className="flex items-center gap-1.5 rounded-xl bg-violet-700 px-4 py-2 text-xs font-bold text-white hover:bg-violet-500 transition-all">
                          <Save className="h-3.5 w-3.5" /> Save
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* ── View mode ── */
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/100/15 text-sm font-bold text-emerald-400 flex-shrink-0">
                          {s.name.split(" ")[1]?.charAt(0)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-white">{s.name}</p>
                          <p className="text-xs text-slate-400">{s.role}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4">
                        {/* Time */}
                        <div className="hidden sm:flex items-center gap-1.5 rounded-xl bg-slate-800/60 border border-white/10 px-3 py-2">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          <span className="text-xs font-semibold text-slate-200">{s.start} – {s.end}</span>
                        </div>

                        {/* Days */}
                        <div className="hidden md:flex gap-1">
                          {ALL_DAYS.map(day => (
                            <span key={day}
                              className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${
                                s.days.includes(day) ? "bg-violet-500/100/15 text-violet-400" : "bg-slate-700/30 text-slate-500"
                              }`}>
                              {day}
                            </span>
                          ))}
                        </div>

                        <button onClick={() => startEditStaff(s)}
                          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-slate-800/60 px-3 py-2 text-xs font-semibold text-slate-300 hover:border-violet-500/25 hover:text-violet-400 hover:bg-violet-500/10 transition-all">
                          <Pencil className="h-3.5 w-3.5" /> Edit
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ════════════════════════════════════════════════════════
          ADD DOCTOR MODAL
      ════════════════════════════════════════════════════════ */}
      {showAddDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-white">Add New Doctor</h2>
              <button onClick={() => setShowAddDoc(false)} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:bg-slate-700/40">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Name *</label>
                <input value={newDoc.name} onChange={(e) => setNewDoc(p => ({ ...p, name: e.target.value }))} placeholder="Dr. Full Name" className={inputCls} />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Specialization *</label>
                <select value={newDoc.specialization} onChange={(e) => setNewDoc(p => ({ ...p, specialization: e.target.value }))} className={inputCls}>
                  {SPECIALTIES.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Experience (yrs) *</label>
                  <input type="number" value={newDoc.experience} onChange={(e) => setNewDoc(p => ({ ...p, experience: e.target.value }))} placeholder="0" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Phone</label>
                  <input value={newDoc.phone} onChange={(e) => setNewDoc(p => ({ ...p, phone: e.target.value }))} placeholder="9876543210" className={inputCls} />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Email</label>
                <input type="email" value={newDoc.email} onChange={(e) => setNewDoc(p => ({ ...p, email: e.target.value }))} placeholder="doctor@hospital.com" className={inputCls} />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowAddDoc(false)} className="flex-1 rounded-xl border border-white/10 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700/40 transition-all">
                Cancel
              </button>
              <button onClick={addDoctor} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-700 py-2.5 text-sm font-bold text-white hover:bg-violet-500 transition-all">
                <UserPlus className="h-4 w-4" /> Add Doctor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════
          ADD PATIENT MODAL
      ════════════════════════════════════════════════════════ */}
      {showAddPat && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-base font-bold text-white">Add New Patient</h2>
              <button onClick={() => setShowAddPat(false)} className="rounded-lg border border-white/10 p-1.5 text-slate-400 hover:bg-slate-700/40">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Full Name *</label>
                <input value={newPat.name} onChange={(e) => setNewPat(p => ({ ...p, name: e.target.value }))} placeholder="Patient Full Name" className={inputCls} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Age *</label>
                  <input type="number" value={newPat.age} onChange={(e) => setNewPat(p => ({ ...p, age: e.target.value }))} placeholder="25" className={inputCls} />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Blood Group</label>
                  <select value={newPat.blood} onChange={(e) => setNewPat(p => ({ ...p, blood: e.target.value }))} className={inputCls}>
                    {BLOOD_GROUPS.map(b => <option key={b}>{b}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Phone</label>
                <input value={newPat.phone} onChange={(e) => setNewPat(p => ({ ...p, phone: e.target.value }))} placeholder="9876543210" className={inputCls} />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">Condition / Reason</label>
                <input value={newPat.condition} onChange={(e) => setNewPat(p => ({ ...p, condition: e.target.value }))} placeholder="e.g. Hypertension" className={inputCls} />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={() => setShowAddPat(false)} className="flex-1 rounded-xl border border-white/10 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-700/40 transition-all">
                Cancel
              </button>
              <button onClick={addPatient} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-sky-700 py-2.5 text-sm font-bold text-white hover:bg-sky-600 transition-all">
                <UserPlus className="h-4 w-4" /> Add Patient
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

