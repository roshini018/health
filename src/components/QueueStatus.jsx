export default function QueueStatus({ queueNumber, estimatedMinutes }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-500/20 bg-emerald-500/10 backdrop-blur-xl p-5">

      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-400" />

      {/* Live indicator */}
      <div className="flex items-center gap-2 mb-4">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
        <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-400">Live Queue Status</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-800/60 border border-white/[0.06] px-4 py-3 shadow-sm backdrop-blur-sm">
          <p className="text-2xl font-black text-emerald-400">#{queueNumber}</p>
          <p className="text-xs font-medium text-slate-400 mt-0.5">Your Token</p>
        </div>
        <div className="rounded-xl bg-slate-800/60 border border-white/[0.06] px-4 py-3 shadow-sm backdrop-blur-sm">
          <p className="text-2xl font-black text-emerald-400">{estimatedMinutes}<span className="text-sm font-semibold"> min</span></p>
          <p className="text-xs font-medium text-slate-400 mt-0.5">Estimated Wait</p>
        </div>
      </div>
    </div>
  );
}