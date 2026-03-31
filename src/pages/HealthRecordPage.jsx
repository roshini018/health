import { useState } from "react";
import { Navigate } from "react-router-dom";
import MedicalRecordCard from "../components/MedicalRecordCard";
import LabReportCard from "../components/LabReportCard";
import { records, labReports } from "../services/mockdata";
import { useAuth } from "../context/AuthContext";
import { Search, ShieldOff, Lock, User, ChevronDown, ChevronUp } from "lucide-react";

/* ── Mock: doctor's patient list with their records ───────── */
const DOCTOR_PATIENTS = [
  {
    id: "p1",
    name: "Priya Sharma",
    age: 34,
    blood: "O+",
    records: [
      { id: "r1", date: "2026-02-20", diagnosis: "Mild lumbar strain",  doctor: "Dr. Priya Menon",  prescription: "Physiotherapy + tablets" },
      { id: "r4", date: "2025-11-05", diagnosis: "Vitamin D deficiency",doctor: "Dr. Priya Menon",  prescription: "Vitamin D3 supplements" },
    ],
    labReports: [
      { id: "l1", testName: "Complete Blood Count", date: "2026-03-07", status: "Ready",      fileName: "cbc-report.pdf" },
      { id: "l4", testName: "Vitamin D Test",        date: "2025-11-01", status: "Ready",      fileName: "vitd.pdf" },
    ],
  },
  {
    id: "p2",
    name: "Ramesh Kumar",
    age: 52,
    blood: "B+",
    records: [
      { id: "r2", date: "2026-01-15", diagnosis: "Skin allergy",   doctor: "Dr. Priya Menon", prescription: "Antihistamines" },
    ],
    labReports: [
      { id: "l2", testName: "Lipid Profile", date: "2026-03-01", status: "Processing", fileName: "" },
    ],
  },
  {
    id: "p3",
    name: "Anita Joshi",
    age: 28,
    blood: "A+",
    records: [
      { id: "r3", date: "2025-12-10", diagnosis: "Hypertension", doctor: "Dr. Priya Menon", prescription: "BP medication" },
    ],
    labReports: [
      { id: "l3", testName: "Thyroid Test", date: "2026-02-20", status: "Ready", fileName: "thyroid.pdf" },
    ],
  },
];

/* ── Patient view ───────────────────────────────────────── */
function PatientView() {
  return (
    <main className="min-h-screen bg-slate-900 pb-16">
      <div className="border-b border-white/[0.06] bg-slate-800/40 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400 mb-1">My Medical History</p>
          <h1 className="text-2xl font-black text-white">My Health Records</h1>
          <p className="text-sm text-slate-400 mt-1">Your diagnosis records, prescriptions, and lab reports</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 space-y-10">
        {/* Medical Records */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-sky-400">Medical History & Diagnosis</h2>
            <div className="h-px flex-1 bg-white/[0.06]" />
            <span className="rounded-full bg-sky-500/15 border border-sky-500/25 px-2.5 py-1 text-[10px] font-bold text-sky-400">
              {records.length} records
            </span>
          </div>
          {records.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {records.map((r) => <MedicalRecordCard key={r.id} record={r} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-slate-800/40 p-10 text-center">
              <p className="text-sm text-slate-500">No medical records available</p>
            </div>
          )}
        </section>

        {/* Lab Reports */}
        <section>
          <div className="flex items-center gap-2 mb-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-sky-400">Lab Reports</h2>
            <div className="h-px flex-1 bg-white/[0.06]" />
            <span className="rounded-full bg-sky-500/15 border border-sky-500/25 px-2.5 py-1 text-[10px] font-bold text-sky-400">
              {labReports.length} reports
            </span>
          </div>
          {labReports.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {labReports.map((r) => <LabReportCard key={r.id} report={r} />)}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-white/10 bg-slate-800/40 p-10 text-center">
              <p className="text-sm text-slate-500">No lab reports available</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

/* ── Doctor view ──────────────────────────────────────── */
function DoctorView() {
  const [search, setSearch]       = useState("");
  const [expanded, setExpanded]   = useState(null);

  const filtered = DOCTOR_PATIENTS.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-slate-900 pb-16">
      <div className="border-b border-white/[0.06] bg-slate-800/40 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400 mb-1">Doctor View</p>
          <h1 className="text-2xl font-black text-white">Patient Health Records</h1>
          <p className="text-sm text-slate-400 mt-1">View medical records and lab reports for your patients only</p>
        </div>
      </div>

      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6 space-y-5">

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input
            placeholder="Search patient by name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-800/60 backdrop-blur-xl py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 outline-none focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 transition-all shadow-lg shadow-black/20"
          />
        </div>

        {/* Patient list */}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/10 bg-slate-800/40 p-12 text-center">
            <Search className="h-8 w-8 text-slate-600 mx-auto mb-2" />
            <p className="text-sm text-slate-500">No patients found</p>
          </div>
        )}

        {filtered.map((p) => {
          const isOpen = expanded === p.id;
          return (
            <div key={p.id} className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl shadow-xl shadow-black/20 overflow-hidden">

              {/* Patient header */}
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : p.id)}
                className="flex w-full items-center justify-between px-6 py-4 hover:bg-slate-700/30 transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500/20 to-teal-500/20 border border-emerald-500/20 text-sm font-bold text-emerald-400 flex-shrink-0">
                    {p.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{p.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{p.age} yrs · Blood: {p.blood}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="hidden sm:flex items-center gap-2">
                    <span className="rounded-full bg-sky-500/15 border border-sky-500/25 px-2.5 py-1 text-[10px] font-bold text-sky-400">
                      {p.records.length} records
                    </span>
                    <span className="rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-1 text-[10px] font-bold text-emerald-400">
                      {p.labReports.length} reports
                    </span>
                  </div>
                  {isOpen
                    ? <ChevronUp className="h-4 w-4 text-slate-400" />
                    : <ChevronDown className="h-4 w-4 text-slate-400" />
                  }
                </div>
              </button>

              {/* Expanded records */}
              {isOpen && (
                <div className="border-t border-white/[0.06] px-6 py-5 space-y-6 bg-slate-700/20">

                  {/* Medical records */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400">Medical Records</h3>
                      <div className="h-px flex-1 bg-white/[0.06]" />
                    </div>
                    {p.records.length > 0 ? (
                      <div className="grid gap-3 md:grid-cols-2">
                        {p.records.map((r) => <MedicalRecordCard key={r.id} record={r} />)}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">No records</p>
                    )}
                  </div>

                  {/* Lab reports */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-sky-400">Lab Reports</h3>
                      <div className="h-px flex-1 bg-white/[0.06]" />
                    </div>
                    {p.labReports.length > 0 ? (
                      <div className="grid gap-3 md:grid-cols-2">
                        {p.labReports.map((r) => <LabReportCard key={r.id} report={r} />)}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">No lab reports</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </main>
  );
}

/* ── Admin blocked view ─────────────────────────────────── */
function AdminBlocked() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-md text-center space-y-5">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-500/15 border border-red-500/25">
          <ShieldOff className="h-9 w-9 text-red-400" />
        </div>
        <div>
          <h1 className="text-xl font-black text-white">Access Restricted</h1>
          <p className="text-sm text-slate-400 mt-2 leading-relaxed">
            Health records are private medical data. Admins do not have access to patient records — only patients and their treating doctors can view this information.
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-5 py-4 text-left">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-2">Why this restriction?</p>
          <p className="text-xs text-amber-400/80 leading-relaxed">
            Patient health data is protected under medical privacy laws (HIPAA). Access is limited to the patient themselves and authorised medical staff directly involved in their care.
          </p>
        </div>
      </div>
    </main>
  );
}

/* ── Not logged in ─────────────────────────────────────── */
function NotLoggedIn() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-900 px-4">
      <div className="w-full max-w-sm text-center space-y-5">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-500/15 border border-sky-500/25">
          <Lock className="h-7 w-7 text-sky-400" />
        </div>
        <div>
          <h1 className="text-lg font-black text-white">Sign in to view records</h1>
          <p className="text-sm text-slate-400 mt-1">Health records are only accessible to logged-in users.</p>
        </div>
      </div>
    </main>
  );
}

/* ── Main export — role router ──────────────────────────── */
export default function HealthRecordPage() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) return <NotLoggedIn />;
  if (user.role === "admin")      return <Navigate to="/dashboard" replace />;
  if (user.role === "doctor")     return <DoctorView />;
  return <PatientView />;
}