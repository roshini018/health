import AppointmentForm from "../components/AppointmentForm";

export default function AppointmentBookingPage() {
  return (
    <main className="min-h-screen bg-slate-900 pb-16">
      <div className="border-b border-white/[0.06] bg-slate-800/40 backdrop-blur-xl">
        <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
          <p className="text-[11px] font-bold uppercase tracking-widest text-sky-400 mb-1">Schedule a Visit</p>
          <h1 className="text-2xl font-black text-white">Book Appointment</h1>
          <p className="text-sm text-slate-400 mt-1">Select your doctor, preferred date, and time slot</p>
        </div>
      </div>
      <div className="mx-auto max-w-4xl px-4 py-8 md:px-6">
        <AppointmentForm />
      </div>
    </main>
  );
}