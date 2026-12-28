import { initialSystemSettings } from "../data/systemSettings.js";

export const reportColumns = {
  siswa: [["nis", "NIS"], ["studentName", "Nama Siswa"], ["className", "Kelas"]],
  kelas: [["name", "Kelas"], ["studentCount", "Jumlah Siswa"]],
  mapel: [["code", "Kode"], ["name", "Mata Pelajaran"], ["className", "Kelas"], ["teacherName", "Guru Pengampu"], ["sessionCount", "Jumlah Sesi"]],
  semester: [["academicYear", "Tahun Ajaran"], ["semester", "Semester"], ["sessionCount", "Jumlah Sesi"], ["studentCount", "Jumlah Siswa"]],
};
export const statusColumns = [["hadir", "Hadir"], ["terlambat", "Terlambat"], ["izin", "Izin"], ["sakit", "Sakit"], ["alpa", "Alpa"], ["percentage", "% Kehadiran"], ["description", "Keterangan"]];
export const columnsFor = (type) => [["number", "No"], ...reportColumns[type], ...statusColumns];
export function reportValue(row, key, index) {
  if (key === "number") return index + 1;
  if (key === "nis") return String(row.student.nis ?? "");
  if (key === "studentName") return row.student.name;
  if (key === "description") return row.percentage === null ? "Belum Ada Data" : (row.meetsMinimum ?? row.percentage >= initialSystemSettings.attendance.minimumPercentage) ? "Memenuhi" : "Di Bawah Ketentuan";
  return row[key] ?? (key === "percentage" ? null : "—");
}
export const displayReportValue = (row, key, index) => {
  const value = reportValue(row, key, index);
  return key === "percentage" ? value === null ? "Belum Ada Data" : `${value.toFixed(1)}%` : value;
};
