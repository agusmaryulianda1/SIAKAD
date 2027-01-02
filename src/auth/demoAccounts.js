export const DEMO_SESSION_KEY = "siakad.auth.session";

export const demoAccounts = [
  {
    userId: "admin-demo-001",
    role: "admin",
    nip: "199001012020011001",
    password: "AdminTAV123",
    profileId: "admin-profile-001",
    profile: {
      id: "admin-profile-001",
      name: "Administrator",
      nip: "199001012020011001",
      position: "Kepala Jurusan TAV",
      status: "Aktif",
    },
  },
  {
    userId: "guru-demo-001",
    role: "guru",
    nip: "198705122010011001",
    password: "GuruTAV123",
    profileId: "teacher-1",
    profile: {
      id: "teacher-1",
      teacherId: 1,
      name: "Ahmad Fauzi, S.Pd.",
      nip: "198705122010011001",
      position: "Guru Pengampu",
      status: "Aktif",
    },
  },
];

export function findDemoAccount(session) {
  if (!session || typeof session !== "object") return null;
  return demoAccounts.find((account) => account.userId === session.userId
    && account.role === session.role
    && account.profileId === session.profileId) || null;
}

export function findDemoAccountByCredentials(nip, password) {
  return demoAccounts.find((account) => account.nip === nip && account.password === password) || null;
}

export function toSession(account) {
  return { userId: account.userId, role: account.role, profileId: account.profileId };
}

export function getDemoProfile(currentUser) {
  return findDemoAccount(currentUser)?.profile || null;
}

export function readDemoSession() {
  try {
    const raw = sessionStorage.getItem(DEMO_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    try { sessionStorage.removeItem(DEMO_SESSION_KEY); } catch { /* Storage unavailable. */ }
    return null;
  }
}

export function writeDemoSession(session) {
  sessionStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(session));
}

export function clearDemoSession() {
  try { sessionStorage.removeItem(DEMO_SESSION_KEY); } catch { /* Storage unavailable. */ }
}

export default demoAccounts;
