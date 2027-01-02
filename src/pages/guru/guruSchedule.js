export const DAYS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"];

const same = (left, right) => String(left) === String(right);

export function sameAssignment(left, right) {
  return same(left?.teacherId, right?.teacherId) &&
    same(left?.classId, right?.classId) &&
    same(left?.subjectId, right?.subjectId) &&
    left?.semester === right?.semester &&
    left?.academicYear === right?.academicYear;
}

export function teacherAssignments(assignments, teacherId) {
  return assignments.filter((assignment) => same(assignment.teacherId, teacherId));
}

export function scheduleRows({ assignments, classes, subjects, teacherId }) {
  return teacherAssignments(assignments, teacherId).map((assignment) => ({
    ...assignment,
    className: classes.find((item) => same(item.id, assignment.classId))?.name || "Kelas tidak ditemukan",
    subjectName: subjects.find((item) => same(item.id, assignment.subjectId))?.name || "Mata pelajaran tidak ditemukan",
  }));
}

export function teacherSessions({ sessions, assignments, teacherId }) {
  return sessions.filter((session) =>
    same(session.teacherId, teacherId) && assignments.some((assignment) => sameAssignment(assignment, session)),
  );
}

export function scheduleStatus(row, now = new Date()) {
  if (!row.startTime || !row.endTime) return "Waktu belum tersedia";
  const today = now.toLocaleDateString("id-ID", { weekday: "long" });
  if (row.day !== today) return "Terjadwal";
  const current = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  if (current < row.startTime) return "Berikutnya";
  if (current <= row.endTime) return "Sedang berlangsung";
  return "Selesai";
}