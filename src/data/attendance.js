export const initialSessions = [
  { id: "session-001", subjectId: "subject-001", classId: "class-001", teacherId: 1, date: "2026-12-22", startTime: "08:00", endTime: "10:00", semester: "Ganjil", academicYear: "2026/2027", completed: true },
  { id: "session-002", subjectId: "subject-002", classId: "class-003", teacherId: 3, date: "2026-12-23", startTime: "10:15", endTime: "12:15", semester: "Ganjil", academicYear: "2026/2027", completed: true },
  { id: "session-003", subjectId: "subject-003", classId: "class-003", teacherId: 1, date: "2026-12-24", startTime: "08:00", endTime: "10:00", semester: "Ganjil", academicYear: "2026/2027", completed: true },
];

export const initialAttendance = [
  { id: "attendance-001", studentId: 1, sessionId: "session-001", attendanceTime: "08:04", status: "Hadir", notes: "" },
  { id: "attendance-002", studentId: 2, sessionId: "session-001", attendanceTime: "08:13", status: "Terlambat", notes: "Scan melewati batas hadir." },
  { id: "attendance-003", studentId: 3, sessionId: "session-002", attendanceTime: "10:12", status: "Hadir", notes: "" },
  { id: "attendance-004", studentId: 4, sessionId: "session-002", attendanceTime: "", status: "Izin", notes: "Izin keluarga." },
  { id: "attendance-005", studentId: 3, sessionId: "session-003", attendanceTime: "", status: "Alpa", notes: "" },
  { id: "attendance-006", studentId: 4, sessionId: "session-003", attendanceTime: "08:08", status: "Hadir", notes: "" },
];

export const initialAttendanceHistory = [
  { id: "history-001", attendanceId: "attendance-005", oldStatus: "Sakit", newStatus: "Alpa", reason: "Status sesi diselesaikan guru.", changedBy: "Guru Pengampu", changedAt: "2026-12-24 10:05" },
];

export const attendanceStatuses = ["Hadir", "Terlambat", "Izin", "Sakit", "Alpa"];
export const attendanceStatusStyles = {
  Hadir: "bg-blue-50 text-blue-700 ring-blue-200",
  Terlambat: "bg-amber-50 text-amber-700 ring-amber-200",
  Izin: "bg-violet-50 text-violet-700 ring-violet-200",
  Sakit: "bg-sky-50 text-sky-700 ring-sky-200",
  Alpa: "bg-rose-50 text-rose-700 ring-rose-200",
};

export const formatAttendanceDate = (value) => new Intl.DateTimeFormat("id-ID", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${value}T00:00:00`));

export const formatDateTime = () => {
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  return `${date} ${now.toTimeString().slice(0, 5)}`;
};