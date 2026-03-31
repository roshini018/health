import LabReportCard from "../components/LabReportCard";
import { labReports } from "../services/mockdata";
import { useState } from "react";
import { FlaskConical, Home, Upload, CheckCircle } from "lucide-react";

const tests = ["Complete Blood Count", "Liver Function Test", "Kidney Function Test", "Thyroid Profile", "Lipid Profile", "Vitamin D & B12"];
const inputCls = "w-full rounded-xl border border-white/10 bg-slate-700/50 backdrop-blur-sm px-4 py-3 text-sm text-slate-200 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-all";

export default function LabServicesPage() {
  const [selectedTest, setSelectedTest] = useState(tests[0]);
  const [homeCollection, setHomeCollection] = useState(true);
  const [booked, setBooked] = useState(false);

  const handleBook = () => {
    setBooked(true);
    setTimeout(() => setBooked(false), 3000);
  };

  return (
    <main className="min-h-screen bg-slate-900 pb-16">

      {/* Header */}
      <div className="border-b border-white/[0.06] bg-slate-800/40 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-8 md:px-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400 mb-1">Diagnostics</p>
          <h1 className="text-2xl font-black text-white">Lab Services</h1>
          <p className="text-sm text-slate-400 mt-1">Book tests, home sample collection, upload reports, and view results</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 md:px-6 space-y-8">

        {/* Book Test */}
        <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/30">
          <h2 className="flex items-center gap-2 text-base font-bold text-white mb-5">
            <FlaskConical className="h-4 w-4 text-sky-400" /> Book a Lab Test
          </h2>

          {booked && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-medium text-emerald-400">
              <CheckCircle className="h-4 w-4" /> {selectedTest} booked {homeCollection ? "with home collection" : ""}!
            </div>
          )}

          <div className="grid gap-3 md:grid-cols-3">
            <div className="md:col-span-1">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">Select Test</label>
              <select value={selectedTest} onChange={(e) => setSelectedTest(e.target.value)} className={inputCls}>
                {tests.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-3 rounded-xl border border-white/10 bg-slate-700/50 px-4 py-3 cursor-pointer hover:bg-slate-700/70 transition-all w-full">
                <input type="checkbox" checked={homeCollection} onChange={(e) => setHomeCollection(e.target.checked)} className="accent-sky-500 h-4 w-4" />
                <div className="flex items-center gap-2 text-sm font-medium text-slate-300">
                  <Home className="h-4 w-4 text-sky-400" /> Home Sample Collection
                </div>
              </label>
            </div>

            <div className="flex items-end">
              <button onClick={handleBook} className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-3 text-sm font-bold text-white shadow-lg shadow-sky-500/25 hover:from-sky-400 hover:to-blue-500 hover:-translate-y-0.5 transition-all duration-300">
                Book Lab Test
              </button>
            </div>
          </div>
        </div>

        {/* Upload */}
        <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-6 shadow-xl shadow-black/30">
          <h2 className="flex items-center gap-2 text-base font-bold text-white mb-5">
            <Upload className="h-4 w-4 text-violet-400" /> Upload Digital Reports
          </h2>
          <div className="grid gap-3 md:grid-cols-3">
            <input placeholder="Test Name" className={inputCls} />
            <input type="date" className={inputCls} />
            <div className="flex items-center gap-3 rounded-xl border border-dashed border-white/15 bg-slate-700/40 px-4 py-3 cursor-pointer hover:border-sky-400/30 hover:bg-slate-700/60 transition-all">
              <Upload className="h-4 w-4 text-slate-500" />
              <span className="text-sm text-slate-400">Choose file to upload</span>
              <input type="file" className="absolute opacity-0 w-0 h-0" />
            </div>
          </div>
          <button className="mt-4 rounded-xl border border-violet-500/25 bg-violet-500/10 px-5 py-2.5 text-sm font-semibold text-violet-400 hover:bg-violet-500/20 transition-all">
            Upload Report
          </button>
        </div>

        {/* Results */}
        <div>
          <div className="flex items-center gap-2 mb-5">
            <h2 className="text-sm font-bold uppercase tracking-widest text-sky-400">Your Test Results</h2>
            <div className="h-px flex-1 bg-white/[0.06]" />
          </div>
          {labReports.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {labReports.map((r) => <LabReportCard key={r.id} report={r} />)}
            </div>
          ) : (
            <p className="text-sm text-slate-500">No reports available</p>
          )}
        </div>
      </div>
    </main>
  );
}