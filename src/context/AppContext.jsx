import { createContext, useContext, useMemo, useState, useEffect } from "react";
import { useAuth } from "./AuthContext";
import { jsPDF } from "jspdf";

const AppContext = createContext();

export function AppProvider({ children }) {
  const { user } = useAuth(); // If we need auth info? Wait, auth is separate but we can just use independent state here.

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("hospital_notifications");
    if (saved) return JSON.parse(saved);
    return [
      { id: "n1", message: "Your lab report is ready to download.", read: false, time: "2h ago" },
      { id: "n2", message: "Appointment with Dr. Rao tomorrow at 10:30 AM.", read: false, time: "1d ago" },
    ];
  });

  const [doctors, setDoctors] = useState(() => {
    const saved = localStorage.getItem("hospital_doctors");
    if (saved) return JSON.parse(saved);
    return [
      { id: "d1", name: "Dr. Arun", specialization: "Cardiology", experience: 15, fee: 800 },
      { id: "d2", name: "Dr. Meena", specialization: "Neurology", experience: 10, fee: 1000 },
    ];
  });

  const [appointments, setAppointments] = useState(() => {
    const saved = localStorage.getItem("hospital_appointments");
    if (saved) return JSON.parse(saved);
    return [
      { id: "a1", patientId: "p1", patientName: "Priya Sharma", doctorId: "d1", doctorName: "Dr. Arun", time: "09:00 AM", problem: "Routine Checkup", status: "Waiting", token: 1, date: "2026-03-20" },
      { id: "a2", patientId: "p2", patientName: "Ramesh Kumar", doctorId: "d1", doctorName: "Dr. Arun", time: "09:30 AM", problem: "Chest Pain", status: "In Progress", token: 2, date: "2026-03-20" },
      { id: "a3", patientId: "p3", patientName: "Rahul Singh", doctorId: "d2", doctorName: "Dr. Meena", time: "10:00 AM", problem: "Migraine", status: "Waiting", token: 1, date: "2026-03-20" },
    ];
  });

  useEffect(() => {
    localStorage.setItem("hospital_notifications", JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem("hospital_doctors", JSON.stringify(doctors));
  }, [doctors]);

  useEffect(() => {
    localStorage.setItem("hospital_appointments", JSON.stringify(appointments));
  }, [appointments]);

  const addNotification = (message) => {
    setNotifications(prev => [{ id: `n${Date.now()}`, message, read: false, time: "Just now" }, ...prev]);
  };

  const markAllRead = () => {
    setNotifications(prev => prev.map(item => ({ ...item, read: true })));
  };

  const bookAppointment = (data) => {
    // Calculate token based on doctor's queue for THAT specific day
    const sameDocApts = appointments.filter(a => a.doctorId === data.doctorId && a.date === data.date);
    const newToken = sameDocApts.length + 1;

    const newApt = {
      id: `a${Date.now()}`,
      status: "Waiting",
      token: newToken,
      ...data, // requires patientName, doctorId, doctorName, time, problem, date
    };
    setAppointments(prev => [...prev, newApt]);
    addNotification(`New appointment booked for ${data.patientName} with ${data.doctorName}. Your token is #${newToken}`);
  };

  const updateAppointmentStatus = (id, newStatus) => {
    setAppointments(prev => prev.map(a => {
      if (a.id === id) {
        if (newStatus === "In Progress") {
          addNotification(`Dr. ${a.doctorName} is now serving ${a.patientName} (Token #${a.token})`);
        } else if (newStatus === "Completed") {
          addNotification(`Consultation completed for ${a.patientName}. Prescription generated.`);
        }
        return { ...a, status: newStatus };
      }
      return a;
    }));
  };

  const downloadPrescription = (record) => {
    const doc = new jsPDF();
    
    // Design matching glassmorphism/modern feel in PDF
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 40, "F");
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text("APOLLO CARE", 20, 25);
    doc.setFontSize(10);
    doc.text("DIGITAL PRESCRIPTION", 150, 25);

    doc.setTextColor(30, 41, 59); // slate-800
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("PATIENT INFORMATION", 20, 55);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Name: ${record.patientName || "N/A"}`, 20, 65);
    doc.text(`Date: ${record.date || "N/A"}`, 140, 65);
    doc.text(`Doctor: ${record.doctor || record.doctorName || "N/A"}`, 20, 72);
    
    doc.setDrawColor(226, 232, 240);
    doc.line(20, 80, 190, 80);

    doc.setFont("helvetica", "bold");
    doc.text("DIAGNOSIS & CLINICAL NOTES", 20, 95);
    doc.setFont("helvetica", "normal");
    doc.text(record.diagnosis || record.problem || "General Checkup", 20, 105);

    doc.setFont("helvetica", "bold");
    doc.text("PRESCRIPTION / MEDICINES", 20, 125);
    doc.setFont("helvetica", "normal");
    doc.text(record.prescription || "Monitor symptoms and rest.", 20, 135);

    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text("This is an electronically generated prescription. No signature required.", 20, 280);

    doc.save(`Prescription_${record.id}.pdf`);
  };

  const addDoctor = (doc) => {
    setDoctors(prev => [...prev, { id: `d${Date.now()}`, ...doc }]);
    addNotification(`New doctor added: ${doc.name}`);
  };

  const removeDoctor = (id) => {
    setDoctors(prev => prev.filter(d => d.id !== id));
    addNotification(`Doctor profile removed.`);
  };

  const value = useMemo(() => {
    return {
      notifications,
      unreadCount: notifications.filter((item) => !item.read).length,
      markAllRead,
      addNotification,
      doctors,
      addDoctor,
      removeDoctor,
      appointments,
      bookAppointment,
      updateAppointmentStatus,
      downloadPrescription
    };
  }, [notifications, doctors, appointments]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppContext must be used within AppProvider");
  return context;
};