import { utils } from "xlsx/xlsx.mjs";
import { columnsFor, reportValue } from "./attendanceReportColumns.js";

import { writeStyledWorkbook } from "./attendanceWorkbookStyles.js";

const dateText = (date) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(date);
const filterLabels = { classId: "Kelas", subjectId: "Mata Pelajaran", studentId: "Siswa", teacherId: "Guru Pengampu", semester: "Semester", academicYear: "Tahun Ajaran", dateFrom: "Dari tanggal", dateTo: "Sampai tanggal", query: "Pencarian" };
const sheetNames = { siswa: "Per Siswa", kelas: "Per Kelas", mapel: "Per Mata Pelajaran", semester: "Per Semester" };

function makeSheet(widths) {
  const data = [], cells = {}, merges = [], heights = [], percentages = [];
  function row(values, height = 21) {
    const index = data.length;
    let col = 0;
    data.push([]);
    heights.push({ hpt: height });
    for (const [value, style, span = 1, percent = false] of values) {
      if (span > 1) merges.push({ s: { r: index, c: col }, e: { r: index, c: col + span - 1 } });
      for (let offset = 0; offset < span; offset++) {
        const address = utils.encode_cell({ r: index, c: col + offset });
        data[index].push(offset ? "" : value);
        cells[address] = style;
        if (!offset && percent && typeof value === "number") percentages.push(address);
      }
      col += span;
    }
    return index;
  }
  function finish() {
    const sheet = utils.aoa_to_sheet(data);
    sheet["!cols"] = widths.map((wch) => ({ wch }));
    sheet["!merges"] = merges;
    sheet["!rows"] = heights;
    percentages.forEach((address) => { sheet[address].z = "0.0%"; });
    return sheet;
  }
  return { row, finish, cells };
}

const widthsByKey = {
  number: 6, nis: 15, studentName: 28, name: 29, className: 14, teacherName: 25,
  code: 13, academicYear: 15, semester: 12, studentCount: 14, sessionCount: 13,
  hadir: 9, terlambat: 12, izin: 8, sakit: 8, alpa: 8, percentage: 17, description: 24,
};
const percent = (value) => value === null ? "Belum Ada Data" : value / 100;

export function createAttendanceWorkbook({ type, title, rows, summary, filters, period, generatedAt }) {
  const workbook = utils.book_new();
  const filterRows = Object.entries(filters).filter(([, value]) => value);
  function heading(row, span) {
    row([["SMK NEGERI 1 LEMBAH MELINTANG", "school", span]], 27);
    row([["JURUSAN TEKNIK AUDIO VIDEO", "department", span]], 20);
    row([[title, "title", span]], 30);
    row([], 8);
  }

  const overview = makeSheet([28, 16, 24, 24]);
  const row = overview.row;
  const section = (label) => row([[label, "section", 4]], 22);
  const item = (label, value, style = "value", isPercent = false) =>
    row([[label, "label"], [value, style, 3, isPercent]], Math.max(23, Math.ceil(String(value).length / 52) * 15 + 7));
  heading(row, 4);
  section("Informasi Laporan");
  item("Periode", period);
  item("Dibuat", dateText(generatedAt));
  row([], 8);
  section("Filter Aktif");
  if (!filterRows.length) item("Filter", "Tidak ada");
  for (const [key, value] of filterRows) item(filterLabels[key], value);
  row([], 8);
  section("Ringkasan Statistik");
  item("Total siswa", summary.totalStudents, "statistic");
  item("Rata-rata kehadiran", percent(summary.average), "statistic", true);
  item("Memenuhi ketentuan", summary.meets, "statistic");
  item("Di bawah ketentuan", summary.low, "statistic");
  row([["Rata-rata persentase per siswa; siswa tanpa data valid tidak dihitung.", "value", 4]], 25);
  utils.book_append_sheet(workbook, overview.finish(), "Ringkasan");

  const columns = columnsFor(type);
  const widths = columns.map(([key]) => widthsByKey[key]);
  const recap = makeSheet(widths);
  heading(recap.row, columns.length);
  recap.row([[`Periode: ${period}`, "value", columns.length]], 21);
  recap.row([["Tabel Rekapitulasi", "section", columns.length]], 22);
  const headerIndex = recap.row(columns.map(([, label]) => [label, "header"]), 30);
  rows.forEach((entry, index) => {
    const values = columns.map(([key]) => {
      const value = reportValue(entry, key, index);
      const isPercent = key === "percentage";
      return [isPercent ? percent(value) : value, typeof value === "number" ? "number" : "text", 1, isPercent];
    });
    const lines = Math.max(...values.map(([value], col) =>
      String(value).split(/\r?\n/).reduce((sum, text) => sum + Math.max(1, Math.ceil(text.length / (widths[col] - 2))), 0),
    ));
    recap.row(values, Math.min(409, Math.max(22, lines * 15 + 6)));
  });
  if (!rows.length) recap.row([["Tidak ada data laporan yang sesuai dengan filter aktif.", "value", columns.length]]);
  const sheet = recap.finish();
  if (rows.length) sheet["!autofilter"] = { ref: utils.encode_range({ s: { r: headerIndex, c: 0 }, e: { r: headerIndex + rows.length, c: columns.length - 1 } }) };
  utils.book_append_sheet(workbook, sheet, sheetNames[type]);
  return writeStyledWorkbook(workbook, [overview, { cells: recap.cells, freeze: headerIndex + 1 }]);
}

export function downloadAttendanceWorkbook(bytes, filename) {
  const url = URL.createObjectURL(new Blob([Uint8Array.from(bytes)], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function attendanceFilename(type, filters) {
  const date = filters.dateFrom || filters.dateTo;
  const period = date ? date.slice(0, 7) : filters.academicYear ? filters.academicYear.replace("/", "-") + `_${filters.semester || "Semua"}` : new Date().toISOString().slice(0, 10);
  return `Laporan_Absensi_TAV_${sheetNames[type].replaceAll(" ", "_")}_${period.replace(/[^\w-]/g, "_")}.xlsx`;
}
