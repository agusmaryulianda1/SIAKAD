import assert from "node:assert/strict";
import { CFB, read, utils } from "xlsx/xlsx.mjs";
import { createAttendanceWorkbook } from "../src/utils/attendanceWorkbook.js";
import { getAttendanceReportData } from "../src/utils/attendanceReport.js";

const valueBeside = (sheet, label) => {
  const address = Object.keys(sheet).find((key) => sheet[key]?.v === label);
  return sheet[`B${address.match(/\d+$/)[0]}`];
};
const row = {
  student: { nis: "00123", name: "=1+1" }, className: "X TAV", name: "Rekap", code: "TAV",
  teacherName: "Guru", studentCount: 1, sessionCount: 1, academicYear: "2026/2027",
  semester: "Ganjil", hadir: 4, terlambat: 0, izin: 1, sakit: 0, alpa: 1, percentage: 80,
};
for (const [type, name] of Object.entries({ siswa: "Per Siswa", kelas: "Per Kelas", mapel: "Per Mata Pelajaran", semester: "Per Semester" })) {
  const bytes = createAttendanceWorkbook({
    type, title: `Laporan Absensi ${name}`, rows: [row], summary: { totalStudents: 1, average: 80, meets: 1, low: 0 },
    filters: { semester: "Ganjil" }, period: "Ganjil", generatedAt: new Date(2026, 11, 28),
  });
  const workbook = read(bytes, { cellNF: true });
  assert.deepEqual(workbook.SheetNames, ["Ringkasan", name]);
  assert.equal(valueBeside(workbook.Sheets.Ringkasan, "Rata-rata kehadiran").w, "80.0%");
  const sheet = workbook.Sheets[name];
  const { s, e } = utils.decode_range(sheet["!autofilter"].ref);
  assert.equal(sheet[utils.encode_cell(s)].v, "No");
  assert.equal(e.r, s.r + 1);
  assert.equal(sheet[utils.encode_cell({ r: e.r, c: e.c - 1 })].w, "80.0%");
  if (type === "siswa") {
    assert.equal(sheet.B8.v, "00123");
    assert.equal(sheet.C8.v, "=1+1");
    assert.equal(sheet.C8.f, undefined);
  }
  const archive = CFB.read(bytes, { type: "array" });
  const xml = new TextDecoder().decode(CFB.find(archive, "/xl/worksheets/sheet2.xml").content);
  assert.match(xml, /<pane ySplit="7" topLeftCell="A8"[^>]*state="frozen"/);
  assert.match(xml, /<c r="A7"[^>]*s="\d+"/);
  assert.match(new TextDecoder().decode(CFB.find(archive, "/xl/styles.xml").content), /FF1E3A8A/);
}

const filters = { classId: "", subjectId: "", studentId: "", teacherId: "", semester: "Ganjil", academicYear: "2026/2027", dateFrom: "", dateTo: "" };
const input = {
  students: [{ id: 1, nis: "01", name: "Satu", className: "X" }, { id: 2, nis: "02", name: "Dua", className: "X" }],
  teachers: [{ id: 1, name: "Guru" }], classes: [{ id: 1, name: "X" }], subjects: [{ id: 1, name: "TAV" }], memberships: [], filters, query: "",
  sessions: [1, 2, 3, 4, 5].map((id) => ({ id, classId: 1, subjectId: 1, teacherId: 1, semester: "Ganjil", academicYear: "2026/2027", date: `2026-08-0${id}` })),
  attendance: [
    ...["Hadir", "Hadir", "Hadir", "Alpa"].map((status, index) => ({ sessionId: index + 1, studentId: 1, status })),
    { sessionId: 5, studentId: 2, status: "Hadir" },
  ],
};
const report = getAttendanceReportData(input);
assert.equal(report.studentRows[0].percentage, 75);
assert.equal(report.studentRows[1].percentage, 100);
assert.equal(report.summary.average, 87.5);
assert.deepEqual([report.summary.totalStudents, report.summary.meets, report.summary.low], [2, 1, 1]);
const consistency = read(createAttendanceWorkbook({ type: "siswa", title: "Audit", rows: report.studentRows, summary: report.summary, filters, period: "Ganjil", generatedAt: new Date() }), { cellNF: true });
assert.equal(valueBeside(consistency.Sheets.Ringkasan, "Rata-rata kehadiran").w, "87.5%");
for (const [minimumPercentage, expected] of [[75, [true, true]], [80, [false, true]], [100, [false, true]]]) {
  const { studentRows, summary } = getAttendanceReportData({ ...input, minimumPercentage });
  assert.deepEqual(studentRows.map((entry) => entry.percentage), [75, 100]);
  assert.deepEqual(studentRows.map((entry) => entry.meetsMinimum), expected);
  const meets = expected.filter(Boolean).length;
  assert.deepEqual([summary.meets, summary.low], [meets, expected.length - meets]);
  const { Sheets } = read(createAttendanceWorkbook({ type: "siswa", title: "Ambang", rows: studentRows, summary, filters, period: "Ganjil", generatedAt: new Date() }));
  assert.equal(valueBeside(Sheets.Ringkasan, "Memenuhi ketentuan").v, meets);
  assert.equal(valueBeside(Sheets.Ringkasan, "Di bawah ketentuan").v, expected.length - meets);
  const sheet = Sheets["Per Siswa"];
  const { s, e } = utils.decode_range(sheet["!autofilter"].ref);
  assert.deepEqual(expected.map((_, index) => sheet[utils.encode_cell({ r: s.r + index + 1, c: e.c })].v), expected.map((value) => value ? "Memenuhi" : "Di Bawah Ketentuan"));
}
console.log("Format empat workbook, rata-rata 87,5%, dan status tiga ambang lolos.");
