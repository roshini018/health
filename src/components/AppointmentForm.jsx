import { useState, useEffect } from "react";
import { useAppContext } from "../context/AppContext";
import { useAuth } from "../context/AuthContext";
import QueueStatus from "./QueueStatus";
import { Calendar, Clock, User, FileText, CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

const slots = ["09:00 AM", "10:30 AM", "12:00 PM", "02:00 PM", "04:30 PM"];

export default function AppointmentForm() {
  const { doctors, bookAppointment, appointments } = useAppContext();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("2026-03-20");
  const [timeSlot, setTimeSlot] = useState(slots[0]);
  const [symptoms, setSymptoms] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (doctors && doctors.length > 0 && !doctorId) setDoctorId(doctors[0].id);
  }, [doctors, doctorId]);

  // Calculate live queue stats for the selected doctor
  const myDoctorApts = appointments.filter(a => a.doctorId === doctorId && (a.status === "Waiting" || a.status === "In Progress"));
  const queueAmt = myDoctorApts.length;
  // Let's assume each appointment takes 15 mins estimated
  const estimatedMinutes = queueAmt * 15;

  const handleSubmit = () => {
    if (!user) {
      alert("Please login to book an appointment");
      navigate("/login");
      return;
    }
    setIsSubmitting(true);
    const selectedDoc = doctors.find(d => d.id === doctorId);
    bookAppointment({
      patientId: user.id || "pX",
      patientName: user.name || "Guest",
      doctorId: selectedDoc.id,
      doctorName: selectedDoc.name,
      date: date,
      time: timeSlot,
      problem: symptoms || "General Checkup",
    });
    
    setTimeout(() => {
      setIsSubmitting(false);
      navigate("/dashboard"); // Redirect patient to their dashboard to see the booked appointment
    }, 1000);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-slate-800/60 backdrop-blur-xl p-7 shadow-xl shadow-black/30 space-y-6">

      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-white">
          Book an <span className="text-sky-400">Appointment</span>
        </h2>
        <p className="text-sm text-slate-400 mt-1">Select your doctor, date, and a time slot</p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">

        {/* Doctor */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <User className="h-3.5 w-3.5" /> Select Doctor
          </label>
          <select
            value={doctorId}
            onChange={(e) => setDoctorId(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-700/50 backdrop-blur-sm px-3.5 py-2.5 text-sm text-slate-200 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-all"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>{d.name} — {d.specialization}</option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Calendar className="h-3.5 w-3.5" /> Choose Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-white/10 bg-slate-700/50 backdrop-blur-sm px-3.5 py-2.5 text-sm text-slate-200 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-all"
          />
        </div>

        {/* Symptoms */}
        <div className="space-y-1.5 md:col-span-2">
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <FileText className="h-3.5 w-3.5" /> Symptoms / Reason for Visit
          </label>
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Describe your symptoms..."
            rows={3}
            className="w-full rounded-xl border border-white/10 bg-slate-700/50 backdrop-blur-sm px-3.5 py-2.5 text-sm text-slate-200 placeholder:text-slate-500 outline-none focus:border-sky-400 focus:ring-2 focus:ring-sky-500/20 transition-all resize-none"
          />
        </div>

        {/* Time Slots */}
        <div className="space-y-2 md:col-span-2">
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Clock className="h-3.5 w-3.5" /> Choose Time Slot
          </label>
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {slots.map((slot) => (
              <button
                key={slot}
                type="button"
                onClick={() => setTimeSlot(slot)}
                className={`rounded-xl border py-2.5 text-xs font-semibold transition-all duration-200 ${
                  timeSlot === slot
                    ? "border-sky-500/50 bg-sky-500/15 text-sky-400 ring-2 ring-sky-500/20"
                    : "border-white/10 bg-slate-700/40 text-slate-400 hover:border-sky-400/30 hover:text-sky-300 hover:bg-slate-700/60"
                }`}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />

      {/* Submit */}
      <button
        type="button"
        onClick={handleSubmit}
        disabled={isSubmitting}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/25 hover:from-sky-400 hover:to-blue-500 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-400/30 transition-all duration-300 active:translate-y-0 disabled:opacity-70"
      >
        <CheckCircle className={`h-4 w-4 ${isSubmitting ? "animate-spin" : ""}`} />
        {isSubmitting ? "Booking..." : "Confirm Appointment"}
      </button>

      {/* Queue Info */}
      <QueueStatus queueNumber={queueAmt + 1} estimatedMinutes={estimatedMinutes} />
    </div>
  );
}