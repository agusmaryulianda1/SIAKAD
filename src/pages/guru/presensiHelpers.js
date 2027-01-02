import { sameAssignment } from "./guruSchedule";

export const ATTENDANCE_STATUSES = ["Hadir", "Terlambat", "Izin", "Sakit", "Alpa"];

export function sameId(left, right) {
  return String(left) === String(right);
}

export function getTeacherAssignments(assignments, teacherId) {
  return assignments.filter((item) => sameId(item.teacherId, teacherId));
}

function isMembershipActiveOnDate(membership, date) {
  return membership.status === "Aktif" &&
    (!membership.startDate || membership.startDate <= date) &&
    (!membership.endDate || membership.endDate >= date);
}

export function getActiveMembers(memberships, session) {
  return memberships.filter((membership) =>
    sameId(membership.classId, session.classId) &&
    membership.academicYear === session.academicYear &&
    isMembershipActiveOnDate(membership, session.date),
  );
}

export function getSessionStudents({ students, memberships }, session) {
  const studentById = new Map(students.map((student) => [String(student.id), student]));
  return getActiveMembers(memberships, session)
    .map((membership) => studentById.get(String(membership.studentId)))
    .filter(Boolean);
}

export function findAssignmentForSession(assignments, session, teacherId = session?.teacherId) {
  return assignments.find((assignment) =>
    sameId(assignment.teacherId, teacherId) && sameAssignment(assignment, session),
  );
}

export function findActiveSession(sessions, assignment, date) {
  return sessions.find((session) =>
    session.date === date &&
    !session.completed && session.status !== "Selesai" &&
    sameAssignment(session, assignment),
  );
}

export function hasActiveDuplicateSession(sessions, assignment, date) {
  return Boolean(findActiveSession(sessions, assignment, date));
}

export function findAttendance(attendance, sessionId, studentId) {
  return attendance.find((record) =>
    sameId(record.sessionId, sessionId) && sameId(record.studentId, studentId),
  );
}

export function timeToMinutes(value) {
  const match = typeof value === "string" && value.match(/^(\d{2}):(\d{2})/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours <= 23 && minutes <= 59 ? hours * 60 + minutes : null;
}

export function getAttendanceStatus(scanTime, startTime, toleranceMinutes) {
  const scanMinutes = timeToMinutes(scanTime);
  const startMinutes = timeToMinutes(startTime);
  if (scanMinutes === null || startMinutes === null || !Number.isInteger(toleranceMinutes) || toleranceMinutes < 0) return null;
  return scanMinutes <= startMinutes + toleranceMinutes ? "Hadir" : "Terlambat";
}

export function getAttendanceSummary(students, attendance, sessionId) {
  const counts = Object.fromEntries([...ATTENDANCE_STATUSES, "Belum Presensi"].map((status) => [status, 0]));
  students.forEach((student) => {
    const record = findAttendance(attendance, sessionId, student.id);
    counts[record?.status || "Belum Presensi"] = (counts[record?.status || "Belum Presensi"] || 0) + 1;
  });
  return counts;
}

export function createId(prefix) {
  const random = typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  return `${prefix}-${random}`;
}

export const createSessionId = () => createId("session");
export const createAttendanceId = () => createId("attendance");
export const createHistoryId = () => createId("history");

export function assertPresensiHelpers() {
  const assignment = { teacherId: 1, classId: "c", subjectId: "s", semester: "Ganjil", academicYear: "2026/2027" };
  if (!sameAssignment(assignment, { ...assignment }) || sameAssignment(assignment, { ...assignment, classId: "other" })) throw new Error("presensiHelpers assignment self-check failed");
  const session = { ...assignment, date: "2026-12-22", status: "Aktif" };
  const members = [{ classId: "c", academicYear: "2026/2027", status: "Aktif", startDate: "2026-01-01", endDate: null }];
  if (getActiveMembers(members, session).length !== 1 || getActiveMembers([{ ...members[0], classId: "other" }], session).length !== 0) throw new Error("presensiHelpers membership self-check failed");
  if (!hasActiveDuplicateSession([session], assignment, session.date) || hasActiveDuplicateSession([{ ...session, status: "Selesai" }], assignment, session.date)) throw new Error("presensiHelpers session self-check failed");
  if (getAttendanceStatus("07:55", "08:00", 15) !== "Hadir" || getAttendanceStatus("08:15", "08:00", 15) !== "Hadir" || getAttendanceStatus("08:16", "08:00", 15) !== "Terlambat") throw new Error("presensiHelpers time self-check failed");
  return true;
}

assertPresensiHelpers();