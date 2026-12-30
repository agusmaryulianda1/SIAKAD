export const initialClasses = [
  { id: "class-001", name: "X TAV 1", gradeLevel: "X", academicYear: "2026/2027", homeroomTeacherId: 1, status: "Aktif" },
  { id: "class-002", name: "X TAV 2", gradeLevel: "X", academicYear: "2026/2027", homeroomTeacherId: 2, status: "Aktif" },
  { id: "class-003", name: "XI TAV 1", gradeLevel: "XI", academicYear: "2026/2027", homeroomTeacherId: 3, status: "Aktif" },
  { id: "class-004", name: "XI TAV 2", gradeLevel: "XI", academicYear: "2026/2027", homeroomTeacherId: 5, status: "Aktif" },
  { id: "class-005", name: "XII TAV 1", gradeLevel: "XII", academicYear: "2026/2027", homeroomTeacherId: null, status: "Nonaktif" },
];

export const availableHomeroomTeachers = (teachers, classes, currentClassId = null) => teachers.filter((teacher) => teacher.status === "Aktif" && !classes.some((item) => item.id !== currentClassId && String(item.homeroomTeacherId) === String(teacher.id)));

export const initialClassMemberships = [
  { id: "membership-001", classId: "class-001", studentId: 1, academicYear: "2026/2027", status: "Aktif", startDate: "2026-07-01", endDate: null },
  { id: "membership-002", classId: "class-001", studentId: 2, academicYear: "2026/2027", status: "Aktif", startDate: "2026-07-01", endDate: null },
  { id: "membership-003", classId: "class-003", studentId: 3, academicYear: "2026/2027", status: "Aktif", startDate: "2026-07-01", endDate: null },
  { id: "membership-004", classId: "class-003", studentId: 4, academicYear: "2026/2027", status: "Aktif", startDate: "2026-07-01", endDate: null },
  { id: "membership-005", classId: "class-005", studentId: 5, academicYear: "2026/2027", status: "Aktif", startDate: "2026-07-01", endDate: null },
];
