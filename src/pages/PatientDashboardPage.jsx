import { 
  BellRing, CalendarCheck2, FileClock, History, UserRoundCheck, ArrowRight, Download, 
  CalendarDays, FlaskConical, FileText, Bell, Hospital, User, LayoutDashboard, 
  FolderHeart, Edit3, Activity, Heart, Droplets, ChevronRight, X
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { labReports, records } from "../services/mockdata";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";

const TABS = ["Dashboard", "Appointments", "Records", "Profile"];

const STAT_CARDS = (upcoming, labReports, records, notifCount) => [
  { label: "Upcoming", value: upcoming.length, bg: "bg-sky-600", text: "text-white", icon: <CalendarDays className="h-6 w-6" /> },
  { label: "Lab Reports", value: labReports.length, bg: "bg-emerald-600", text: "text-white", icon: <FlaskConical className="h-6 w-6" /> },
  { label: "Prescriptions", value: records.length, bg: "bg-violet-500/15 border border-violet-500/25", text: "text-violet-400", icon: <FileText className="h-6 w-6" /> },
  { label: "Notifications", value: notifCount, bg: "bg-amber-500/15 border border-amber-500/25", text: "text-amber-400", icon: <Bell className="h-6 w-6" /> },
  { label: "Total Visits", value: 12, bg: "bg-slate-800/60 border border-white/10", text: "text-white", icon: <Hospital className="h-6 w-6" /> },
];

export default function PatientDashboardPage() {
    const { appointments, notifications, downloadPrescription } = useAppContext();
    const { user, updateProfile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState(searchParams.get("tab") || "Dashboard");
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    age: user?.age || "",
  });

  useEffect(() => {
    setActiveTab(searchParams.get("tab") || "Dashboard");
  }, [searchParams]);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  const myAppointments = appointments.filter(a => a.patientName === user?.name || a.patientId === user?.id);
  const upcoming = myAppointments.filter((a) => a.status === "Booked" || a.status === "Upcoming" || a.status === "Waiting");
  const history = myAppointments.filter((a) => a.status !== "Booked" && a.status !== "Upcoming" && a.status !== "Waiting");
  
  const stats = STAT_CARDS(upcoming, labReports, records, notifications.filter(n => !n.read).length);

  const handleUpdateProfile = (e) => {
    e.preventDefault();
    updateProfile(editFormData);
    setIsEditModalOpen(false);
  };

  return (
    <main className="min-h-screen bg-slate-900 pb-16">

      {/* Page header */}
      <div className="border-b border-white/[0.06] bg-slate-800/40 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400 mb-1">Patient Portal</p>
          <h1 className="text-2xl font-black text-white">My Dashboard</h1>
          <p className="text-sm text-slate-400 mt-1">Manage appointments, reports, records, and profile</p>
          
          {/* Tabs */}
          <div className="flex gap-1 overflow-x-auto mt-6">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-bold transition-all ${
                  activeTab === tab 
                    ? "bg-sky-500 text-white shadow-lg shadow-sky-500/30" 
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {tab === "Dashboard" && <LayoutDashboard className="h-4 w-4" />}
                {tab === "Appointments" && <CalendarCheck2 className="h-4 w-4" />}
                {tab === "Records" && <FolderHeart className="h-4 w-4" />}
                {tab === "Profile" && <User className="h-4 w-4" />}
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
        
        {/* ── DASHBOARD TAB ────────────────────────────────────── */}
        {activeTab === "Dashboard" && (
          <div className="space-y-8">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
              {stats.map((s) => (
                <div key={s.label} className={`rounded-2xl p-5 backdrop-blur-xl shadow-xl shadow-black/20 ${s.bg} ${s.text}`}>
                  <span className="text-2xl">{s.icon}</span>
                  <p className="text-3xl font-black mt-2">{s.value}</p>
                  <p className="text-xs font-medium mt-0.5 opacity-80">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { label: "Book Appointment", href: "/appointments", color: "border-sky-500/25 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20" },
                { label: "Ask Expert", href: "/ask-expert", color: "border-violet-500/25 bg-violet-500/10 text-violet-400 hover:bg-violet-500/20" },
                { label: "Health Records", href: "/health-records", color: "border-emerald-500/25 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20" },
                { label: "Lab Reports", href: "/lab-services", color: "border-amber-500/25 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20" },
              ].map((a) => (
                <Link key={a.label} to={a.href} className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-semibold transition-all hover:-translate-y-0.5 ${a.color}`}>
                  {a.label} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ))}
            </div>

            {/* Grid */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Upcoming Highlights */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
                <h2 className="flex items-center gap-2 text-base font-bold text-white mb-5">
                  <CalendarCheck2 className="h-4 w-4 text-sky-400" /> Upcoming Highlights
                </h2>
                <div className="space-y-3">
                  {upcoming.slice(0, 2).map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-xl bg-slate-700/40 border border-white/[0.06] p-4">
                      <div>
                        <p className="text-sm font-bold text-white">{item.doctorName}</p>
                        <p className="text-xs text-slate-500">{item.time}</p>
                      </div>
                      <span className="rounded-full bg-sky-500/15 border border-sky-500/25 px-2.5 py-1 text-[10px] font-bold text-sky-400">{item.status}</span>
                    </div>
                  ))}
                  {upcoming.length === 0 && <p className="text-sm text-slate-500 py-4 text-center">No active appointments</p>}
                </div>
              </div>

              {/* Lab Reports Highlights */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
                <h2 className="flex items-center gap-2 text-base font-bold text-white mb-5">
                  <FlaskConical className="h-4 w-4 text-emerald-400" /> Recent Lab Reports
                </h2>
                <div className="space-y-3">
                  {labReports.slice(0, 2).map((item) => (
                    <div key={item.id} className="flex items-center justify-between rounded-xl bg-slate-700/40 border border-white/[0.06] p-4">
                      <p className="text-sm font-bold text-white">{item.testName}</p>
                      <span className="text-[10px] font-bold text-slate-400">{item.date}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── APPOINTMENTS TAB ────────────────────────────────── */}
        {activeTab === "Appointments" && (
          <div className="space-y-8">
            {/* Live Queue Status for next appointment */}
            {upcoming.length > 0 && (
              <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/5 backdrop-blur-xl p-8 shadow-2xl shadow-emerald-900/10">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
                   <div className="space-y-4">
                      <div className="flex items-center gap-2">
                        <span className="relative flex h-3 w-3">
                          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
                        </span>
                        <p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-400">Live Station Status</p>
                      </div>
                      <h2 className="text-3xl font-black text-white">Your Visit with {upcoming[0].doctorName}</h2>
                      <p className="text-slate-400 max-w-md">Estimated wait time is based on current patient progress. Please be near the consultation room.</p>
                   </div>
                   
                   <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 w-full md:w-auto">
                      <div className="rounded-2xl bg-slate-900/50 border border-white/5 p-6 text-center">
                        <p className="text-3xl font-black text-white">#{upcoming[0].token}</p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mt-1 tracking-widest">Your Token</p>
                      </div>
                      <div className="rounded-2xl bg-slate-900/50 border border-white/5 p-6 text-center">
                        <p className="text-3xl font-black text-sky-400">
                          #{appointments.find(a => a.doctorId === upcoming[0].doctorId && a.status === "In Progress")?.token || "—"}
                        </p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mt-1 tracking-widest">Now Serving</p>
                      </div>
                      <div className="hidden lg:block rounded-2xl bg-emerald-500/10 border border-emerald-500/20 p-6 text-center">
                        <p className="text-3xl font-black text-emerald-400">
                          {(() => {
                             const currentServing = appointments.find(a => a.doctorId === upcoming[0].doctorId && a.status === "In Progress")?.token || 0;
                             const waitingCount = Math.max(0, upcoming[0].token - currentServing - 1);
                             return waitingCount * 15;
                          })()}
                          <span className="text-sm"> min</span>
                        </p>
                        <p className="text-[10px] font-bold text-slate-500 uppercase mt-1 tracking-widest">Est. Wait</p>
                      </div>
                   </div>
                </div>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
              <h2 className="flex items-center gap-2 text-base font-bold text-white mb-5 text-sky-400">Upcoming Appointments</h2>
              <div className="space-y-3">
                {upcoming.length > 0 ? upcoming.map((item) => (
                  <div key={item.id} className="flex items-start justify-between rounded-xl bg-slate-700/40 border border-white/[0.06] p-4 transition-all hover:border-sky-500/30">
                    <div className="flex gap-4">
                      <div className={`flex flex-col items-center justify-center h-12 w-12 rounded-lg border transition-all ${item.status === 'In Progress' ? 'bg-sky-500/20 border-sky-500/40' : 'bg-white/5 border-white/10'}`}>
                        <span className="text-[10px] uppercase text-slate-500 font-bold">Tkn</span>
                        <span className={`text-base font-black ${item.status === 'In Progress' ? 'text-white' : 'text-sky-400'}`}>{item.token}</span>
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{item.doctorName}</p>
                        <p className="text-xs text-slate-400">{item.problem}</p>
                        <p className="text-xs text-slate-500 mt-1">{item.time || item.date}</p>
                      </div>
                    </div>
                    <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${item.status === 'In Progress' ? 'bg-sky-500 text-white animate-pulse' : 'bg-sky-500/15 border border-sky-500/25 text-sky-400'}`}>
                      {item.status === 'In Progress' ? "CONSULTING NOW" : item.status}
                    </span>
                  </div>
                )) : (
                  <p className="text-sm text-slate-500 text-center py-10">No upcoming visits found</p>
                )}
              </div>
            </div>
            
            <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
              <h2 className="flex items-center gap-2 text-base font-bold text-white mb-5 text-emerald-400">Past Consultations</h2>
              <div className="space-y-3">
                {history.map((item) => (
                  <div key={item.id} className="flex items-start justify-between rounded-xl bg-slate-700/40 border border-white/[0.06] p-4 opacity-70">
                    <div>
                      <p className="text-sm font-bold text-white">{item.doctorName}</p>
                      <p className="text-xs text-slate-500">{item.date}</p>
                    </div>
                    <span className="rounded-full bg-slate-500/15 border border-slate-500/25 px-2.5 py-1 text-[10px] font-bold text-slate-400">{item.status}</span>
                  </div>
                ))}
                {history.length === 0 && <p className="text-sm text-slate-500 text-center py-10">No history available</p>}
              </div>
            </div>
            </div>
          </div>
        )}

        {/* ── RECORDS TAB ─────────────────────────────────────── */}
        {activeTab === "Records" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20">
              <h2 className="text-base font-bold text-white mb-5">Medical History</h2>
              <div className="space-y-4">
                {records.map((r) => (
                  <div key={r.id} className="rounded-xl border border-white/10 bg-slate-700/40 p-5 flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-widest text-sky-400">{r.date}</span>
                      <h3 className="text-sm font-bold text-white mt-1">{r.diagnosis}</h3>
                      <p className="text-xs text-slate-400 mt-1">Provider: {r.doctor}</p>
                      <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-violet-500/10 border border-violet-500/20 px-3 py-1.5 text-xs text-violet-400 font-semibold">
                        💊 {r.prescription}
                      </div>
                    </div>
                    <button 
                      onClick={() => downloadPrescription(r)}
                      className="rounded-lg bg-white/5 border border-white/10 p-2 hover:bg-white/10 transition-all"
                    >
                      <Download className="h-4 w-4 text-white" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/20 h-fit">
              <h2 className="text-base font-bold text-white mb-5">Lab Documents</h2>
              <div className="space-y-3">
                {labReports.map((l) => (
                  <div key={l.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-slate-700/40 p-4">
                    <div>
                      <p className="text-[13px] font-bold text-white">{l.testName}</p>
                      <p className="text-[10px] text-slate-500 uppercase font-black mt-0.5">{l.status}</p>
                    </div>
                    {l.status === "Ready" && (
                      <button className="h-8 w-8 flex items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/30 transition-all">
                        <Download className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── PROFILE TAB ─────────────────────────────────────── */}
        {activeTab === "Profile" && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="rounded-3xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-8 shadow-2xl shadow-black/40">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="h-32 w-32 rounded-3xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-4xl font-black text-white shadow-2xl shadow-sky-500/20">
                  {user?.name?.charAt(0) || "P"}
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-3xl font-black text-white uppercase tracking-tight">{user?.name}</h2>
                  <p className="text-sky-400 font-bold mt-1 tracking-widest text-xs uppercase">{user?.role} Portal</p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-4 mt-6">
                    <div className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-sm">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 leading-none">Email Address</p>
                      <p className="text-sm font-bold text-white">{user?.email}</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-sm">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 leading-none">Phone Number</p>
                      <p className="text-sm font-bold text-white">{user?.phone || "+91 9876543210"}</p>
                    </div>
                    <div className="bg-white/5 border border-white/10 rounded-2xl px-6 py-4 backdrop-blur-sm">
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 leading-none">Age / DOB</p>
                      <p className="text-sm font-bold text-white">{user?.age || "32"} Years</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-8 pt-8 border-t border-white/[0.06] flex justify-end">
                <button 
                  onClick={() => setIsEditModalOpen(true)}
                  className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/10 transition-all"
                >
                  <Edit3 className="h-4 w-4 text-sky-400" /> Edit My Profile
                </button>
              </div>
            </div>

            {/* Health Stats Highlights (from profile overview) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: "BP", value: "120/80", icon: <Activity className="h-4 w-4 text-sky-400" /> },
                { label: "Pulse", value: "72 bpm", icon: <Heart className="h-4 w-4 text-red-400" /> },
                { label: "BMI", value: "22.4", icon: <User className="h-4 w-4 text-emerald-400" /> },
                { label: "Sugar", value: "98 mg/dL", icon: <Droplets className="h-4 w-4 text-amber-400" /> },
              ].map((h) => (
                <div key={h.label} className="rounded-2xl border border-white/5 bg-slate-800/40 p-5 text-center">
                  <div className="flex justify-center mb-2">{h.icon}</div>
                  <p className="text-lg font-black text-white leading-none">{h.value}</p>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1.5">{h.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── EDIT PROFILE MODAL ────────────────────────────────── */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-slate-900 p-8 shadow-2xl overflow-hidden relative">
            <button 
              onClick={() => setIsEditModalOpen(false)}
              className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-xl font-black text-white mb-6">Update Profile</h3>
            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Full Name</label>
                <input 
                  type="text" 
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({...editFormData, name: e.target.value})}
                  className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Phone Number</label>
                <input 
                  type="text" 
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({...editFormData, phone: e.target.value})}
                  className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase ml-1">Age</label>
                  <input 
                    type="number" 
                    value={editFormData.age}
                    onChange={(e) => setEditFormData({...editFormData, age: e.target.value})}
                    className="w-full rounded-2xl bg-white/5 border border-white/10 px-4 py-3.5 text-sm text-white outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
                  />
                </div>
                <div className="space-y-1.5 flex items-end">
                  <button 
                    type="submit"
                    className="w-full rounded-2xl bg-sky-500 py-3.5 text-sm font-black text-white hover:bg-sky-400 transition-all shadow-lg shadow-sky-500/20"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}