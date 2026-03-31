import { MapPin, Star, Stethoscope } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

export default function DoctorCard({ doctor, showButton = true }) {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleBook = () => {
    if (!isAuthenticated) return navigate("/login");
    navigate(`/appointments?doctorId=${doctor.id}`);
  };

  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl shadow-xl shadow-black/30 hover:shadow-2xl hover:shadow-sky-500/10 hover:border-white/20 hover:-translate-y-1 transition-all duration-300">

      {/* Image */}
      <div className="relative overflow-hidden h-48">
        <img
          src={doctor.image}
          alt={doctor.name}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />

        {/* Specialty tag */}
        <span className="absolute top-3 right-3 rounded-full bg-white/10 backdrop-blur-md px-3 py-1 text-[11px] font-semibold text-white border border-white/20 shadow-sm">
          {doctor.specialization}
        </span>

        {/* Available badge */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-emerald-500/80 backdrop-blur-sm px-2.5 py-1">
          <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
          <span className="text-[10px] font-semibold text-white">Available Today</span>
        </div>
      </div>

      <div className="p-5 space-y-4">

        {/* Name */}
        <div>
          <h3 className="text-base font-bold text-white leading-tight">{doctor.name}</h3>
          <p className="text-xs font-semibold text-sky-400 uppercase tracking-wide mt-0.5">{doctor.specialization}</p>
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-3 rounded-xl bg-slate-700/50 backdrop-blur-sm px-3 py-2.5 border border-white/[0.06]">
          <div className="flex items-center gap-1.5 text-sm text-slate-300">
            <Stethoscope className="h-3.5 w-3.5 text-sky-400" />
            <span className="font-semibold text-white">{doctor.experience}y</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-1 text-sm">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="font-semibold text-white">{doctor.rating}</span>
          </div>
          <div className="h-4 w-px bg-white/10" />
          <div className="flex items-center gap-1.5 text-sm text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" />
            <span className="truncate max-w-[80px] text-xs font-medium">{doctor.location?.split(",")[0]}</span>
          </div>
        </div>

        {/* Fee */}
        <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-3 py-2.5">
          <span className="text-xs text-slate-400 font-medium">Consultation Fee</span>
          <span className="text-lg font-bold text-emerald-400">${doctor.fee}</span>
        </div>

        {/* Button */}
        {showButton && (!user || user.role === "patient") && (
          <button 
            onClick={handleBook}
            className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:from-sky-400 hover:to-blue-500 transition-all duration-300 shadow-lg shadow-sky-500/25 hover:shadow-sky-400/40 hover:-translate-y-0.5 active:translate-y-0">
            Book Appointment →
          </button>
        )}
      </div>
    </article>
  );
}