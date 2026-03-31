// import {
//   createContext,
//   useCallback,
//   useContext,
//   useEffect,
//   useMemo,
//   useState,
// } from "react";

// // ---------- Storage ----------
// const STORAGE_KEY = "apollocare_users";
// const SESSION_KEY = "apollocare_session";

// function getStoredUsers() {
//   try {
//     return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
//   } catch {
//     return [];
//   }
// }

// function saveUsers(users) {
//   localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
// }

// // ---------- Seed Demo ----------
// function seedDemoAccounts() {
//   const existing = getStoredUsers();
//   if (existing.length > 0) return;

//   const demos = [
//     {
//       id: "demo-patient",
//       name: "Priya Sharma",
//       email: "patient@demo.com",
//       role: "patient",
//       phone: "9876543210",
//       patientProfile: {
//         bloodGroup: "O+",
//         dob: "1990-05-14",
//         gender: "Female",
//         allergies: "Penicillin",
//         emergencyContact: "9876500000",
//         address: "Bangalore",
//       },
//     },
//     {
//       id: "demo-doctor",
//       name: "Dr. Arjun Rao",
//       email: "doctor@demo.com",
//       role: "doctor",
//       phone: "9123456789",
//       doctorProfile: {
//         specialization: "Cardiology",
//         experience: "12",
//         qualification: "MBBS, MD",
//         consultationFee: "800",
//       },
//     },
//     {
//       id: "demo-admin",
//       name: "Admin User",
//       email: "admin@demo.com",
//       role: "admin",
//       phone: "9000000000",
//     },
//   ];

//   saveUsers(demos);
// }

// // ---------- Context ----------
// const AuthContext = createContext();

// export function AuthProvider({ children }) {
//   const [user, setUser] = useState(null);
//   const [isLoading, setIsLoading] = useState(true);

//   useEffect(() => {
//     seedDemoAccounts();

//     const raw = localStorage.getItem(SESSION_KEY);
//     if (raw) {
//       const saved = JSON.parse(raw);
//       const users = getStoredUsers();
//       const fresh = users.find((u) => u.id === saved.id);
//       setUser(fresh || saved);
//     }

//     setIsLoading(false);
//   }, []);

//   const login = useCallback(async (email, password, role) => {
//     await new Promise((r) => setTimeout(r, 500));

//     const users = getStoredUsers();
//     const found = users.find(
//       (u) =>
//         u.email.toLowerCase() === email.toLowerCase() &&
//         u.role === role
//     );

//     if (!found) {
//       return { ok: false, error: "Invalid credentials" };
//     }

//     setUser(found);
//     localStorage.setItem(SESSION_KEY, JSON.stringify(found));
//     return { ok: true };
//   }, []);

//   const signup = useCallback(async (data) => {
//     await new Promise((r) => setTimeout(r, 500));

//     const users = getStoredUsers();

//     if (users.some((u) => u.email === data.email)) {
//       return { ok: false, error: "User already exists" };
//     }

//     const newUser = {
//       id: Date.now().toString(),
//       ...data,
//     };

//     saveUsers([...users, newUser]);
//     setUser(newUser);
//     localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));

//     return { ok: true };
//   }, []);

//   const logout = useCallback(() => {
//     setUser(null);
//     localStorage.removeItem(SESSION_KEY);
//   }, []);

//   const updateProfile = useCallback((updates) => {
//     setUser((prev) => {
//       if (!prev) return prev;

//       const updated = { ...prev, ...updates };
//       const users = getStoredUsers();

//       saveUsers(users.map((u) => (u.id === updated.id ? updated : u)));
//       localStorage.setItem(SESSION_KEY, JSON.stringify(updated));

//       return updated;
//     });
//   }, []);

//   const value = useMemo(() => {
//     return {
//       user,
//       isAuthenticated: !!user,
//       isLoading,
//       login,
//       signup,
//       logout,
//       updateProfile,
//     };
//   }, [user, isLoading, login, signup, logout, updateProfile]);

//   return (
//     <AuthContext.Provider value={value}>
//       {children}
//     </AuthContext.Provider>
//   );
// }

// // ---------- Hook ----------
// export function useAuth() {
//   const ctx = useContext(AuthContext);

//   if (!ctx) {
//     throw new Error("useAuth must be used within AuthProvider");
//   }

//   return ctx;
// }

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

// ---------- Storage ----------
const STORAGE_KEY = "apollocare_users";
const SESSION_KEY = "apollocare_session";

function getStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// ---------- Seed Demo ----------
function seedDemoAccounts() {
  const existing = getStoredUsers();
  if (existing.length > 0) return;

  const demos = [
    {
      id: "demo-patient",
      name: "Priya Sharma",
      email: "patient@demo.com",
      role: "patient",
      phone: "9876543210",
      patientProfile: {
        bloodGroup: "O+",
        dob: "1990-05-14",
        gender: "Female",
        allergies: "Penicillin",
        emergencyContact: "9876500000",
        address: "Bangalore",
      },
    },
    {
      id: "demo-doctor",
      name: "Dr. Arjun Rao",
      email: "doctor@demo.com",
      role: "doctor",
      phone: "9123456789",
      doctorProfile: {
        specialization: "Cardiology",
        experience: "12",
        qualification: "MBBS, MD",
        consultationFee: "800",
      },
    },
    {
      id: "demo-admin",
      name: "Admin User",
      email: "admin@demo.com",
      role: "admin",
      phone: "9000000000",
    },
  ];

  saveUsers(demos);
}

// ---------- Context ----------
const AuthContext = createContext();

export function AuthProvider({ children }) {

  // 🔥 FIXED: load session immediately (NO redirect issue)
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    seedDemoAccounts();
    setIsLoading(false);
  }, []);

  const login = useCallback(async (email, password, role) => {
    await new Promise((r) => setTimeout(r, 500));

    const users = getStoredUsers();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.role === role
    );

    if (!found) {
      return { ok: false, error: "Invalid credentials" };
    }

    setUser(found);
    localStorage.setItem(SESSION_KEY, JSON.stringify(found));
    return { ok: true };
  }, []);

  const signup = useCallback(async (data) => {
    await new Promise((r) => setTimeout(r, 500));

    const users = getStoredUsers();

    if (users.some((u) => u.email === data.email)) {
      return { ok: false, error: "User already exists" };
    }

    const newUser = {
      id: Date.now().toString(),
      ...data,
    };

    saveUsers([...users, newUser]);
    setUser(newUser);
    localStorage.setItem(SESSION_KEY, JSON.stringify(newUser));

    return { ok: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  const updateProfile = useCallback((updates) => {
    setUser((prev) => {
      if (!prev) return prev;

      const updated = { ...prev, ...updates };
      const users = getStoredUsers();

      saveUsers(users.map((u) => (u.id === updated.id ? updated : u)));
      localStorage.setItem(SESSION_KEY, JSON.stringify(updated));

      return updated;
    });
  }, []);

  const value = useMemo(() => {
    return {
      user,
      isAuthenticated: !!user,
      isLoading,
      login,
      signup,
      logout,
      updateProfile,
    };
  }, [user, isLoading, login, signup, logout, updateProfile]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ---------- Hook ----------
export function useAuth() {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return ctx;
}