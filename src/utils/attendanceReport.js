import { initialSystemSettings } from "../data/systemSettings.js";

import { calculateAttendanceStats } from "./attendanceCalculator.js";

export const STATUS_KEYS = ["hadir", "terlambat", "izin", "sakit", "alpa"];

const sameId = (left, right) => String(left) === String(right);

const groupRows = (records, key, makeRow) => {
  const groups = new Map();
  records.forEach((record) => {
    const groupKey = key(record);
    groups.set(groupKey, [...(groups.get(groupKey) || []), record]);
  });
  return [...groups.values()].map(makeRow);
};

export function getAttendanceReportData({
  attendance,
  sessions,
  students,
  teachers,
  classes,
  subjects,
  memberships,
  filters,
  query,
  minimumPercentage = initialSystemSettings.attendance.minimumPercentage,
}) {
  const withStats = (row, records) => {
    const stats = calculateAttendanceStats(records);
    return { ...row, ...stats, meetsMinimum: stats.percentage === null ? null : stats.percentage >= minimumPercentage };
  };
  const find = (list, id) => list.find((item) => sameId(item.id, id));
  const classForStudent = (student, academicYear) => {
    const membership = memberships.find(
      (item) =>
        sameId(item.studentId, student.id) &&
        item.status === "Aktif" &&
        (!academicYear || item.academicYear === academicYear),
    );
    return (membership && find(classes, membership.classId)) ||
      classes.find((item) => item.name === student.className) ||
      null;
  };
  const needle = query.trim().toLowerCase();
  const joined = attendance
    .map((record) => {
      const session = find(sessions, record.sessionId);
      const student = find(students, record.studentId);
      if (!session || !student) return null;
      return {
        ...record,
        session,
        student,
        class: find(classes, session.classId),
        subject: find(subjects, session.subjectId),
        teacher: find(teachers, session.teacherId),
      };
    })
    .filter(Boolean);
  const records = joined.filter((record) =>
    (!filters.classId || sameId(record.session.classId, filters.classId)) &&
    (!filters.subjectId || sameId(record.session.subjectId, filters.subjectId)) &&
    (!filters.studentId || sameId(record.studentId, filters.studentId)) &&
    (!filters.teacherId || sameId(record.session.teacherId, filters.teacherId)) &&
    (!filters.semester || record.session.semester === filters.semester) &&
    (!filters.academicYear || record.session.academicYear === filters.academicYear) &&
    (!filters.dateFrom || record.session.date >= filters.dateFrom) &&
    (!filters.dateTo || record.session.date <= filters.dateTo) &&
    (!needle || record.student.name.toLowerCase().includes(needle) || String(record.student.nis).toLowerCase().includes(needle)),
  );
  const studentRows = students
    .filter((student) => {
      const studentClass = classForStudent(student, filters.academicYear);
      return (!filters.studentId || sameId(student.id, filters.studentId)) &&
        (!filters.classId || sameId(studentClass?.id, filters.classId)) &&
        (!needle || student.name.toLowerCase().includes(needle) || String(student.nis).toLowerCase().includes(needle));
    })
    .map((student) => {
      const studentRecords = records.filter((record) => sameId(record.studentId, student.id));
      const studentClass = studentRecords[0]?.class || classForStudent(student, filters.academicYear);
      return withStats({ id: `student-${student.id}`, student, className: studentClass?.name || "—" }, studentRecords);
    });
  const classRows = groupRows(
    records,
    (record) => record.session.classId,
    (group) => {
      const first = group[0];
      const uniqueStudents = new Set(group.map((record) => record.studentId)).size;
      return withStats({ id: `class-${first.session.classId}`, name: first.class?.name || "—", studentCount: uniqueStudents }, group);
    },
  );
  const subjectRows = groupRows(
    records,
    (record) => [record.session.subjectId, record.session.classId, record.session.teacherId, record.session.semester, record.session.academicYear].join("|"),
    (group) => {
      const first = group[0];
      return withStats({
        id: `subject-${first.session.id}`,
        code: first.subject?.code || "—",
        name: first.subject?.name || "—",
        className: first.class?.name || "—",
        teacherName: first.teacher?.name || "—",
        sessionCount: new Set(group.map((record) => record.sessionId)).size,
      }, group);
    },
  );
  const semesterRows = groupRows(
    records,
    (record) => `${record.session.academicYear}|${record.session.semester}`,
    (group) => {
      const first = group[0];
      return withStats({
        id: `semester-${first.session.academicYear}-${first.session.semester}`,
        academicYear: first.session.academicYear,
        semester: first.session.semester,
        sessionCount: new Set(group.map((record) => record.sessionId)).size,
        studentCount: new Set(group.map((record) => record.studentId)).size,
      }, group);
    },
  );
  const validStudents = studentRows.filter((row) => row.percentage !== null);
  const average = validStudents.length
    ? validStudents.reduce((sum, row) => sum + row.percentage, 0) / validStudents.length
    : null;
  return {
    records,
    studentRows,
    classRows,
    subjectRows,
    semesterRows,
    summary: {
      totalStudents: studentRows.length,
      average,
      meets: validStudents.filter((row) => row.meetsMinimum).length,
      low: validStudents.filter((row) => !row.meetsMinimum).length,
    },
  };
}
