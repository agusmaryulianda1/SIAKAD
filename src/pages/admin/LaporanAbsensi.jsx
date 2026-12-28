import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  BarChart3,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  GraduationCap,
  Printer,
  RefreshCw,
  Search,
  SlidersHorizontal,
  AlertTriangle,
} from "lucide-react";
import AdminDialog from "../../components/admin/AdminDialog";
import Notice from "../../components/Notice";
import { initialSystemSettings } from "../../data/systemSettings";

import AttendancePrintDocument from "../../components/admin/reports/AttendancePrintDocument";
import {
  getAttendanceReportData,
  STATUS_KEYS,
} from "../../utils/attendanceReport";
import {
  columnsFor,
  displayReportValue,
} from "../../utils/attendanceReportColumns";

const fieldClass =
  "h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100 outline-none transition-all";
const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors";
const primaryClass =
  "inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-sm font-semibold text-white hover:bg-blue-900 transition-colors";

const initFilters = {
  classId: "",
  subjectId: "",
  studentId: "",
  teacherId: "",
  semester: "Ganjil",
  academicYear: "2026/2027",
  dateFrom: "",
  dateTo: "",
};

function LaporanAbsensi() {
  const {
    students = [],
    teachers = [],
    classes = [],
    subjects = [],
    attendance = [],
    sessions = [],
    memberships = [],
    systemSettings = initialSystemSettings,
  } = useOutletContext() || {};

  const [filters, setFilters] = useState(initFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState("siswa");
  const [notice, setNotice] = useState("");
  const [detail, setDetail] = useState(null);

  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    document.body.classList.add("attendance-report-page");
    return () => document.body.classList.remove("attendance-report-page");
  }, []);
  const { minimumPercentage } = systemSettings.attendance;
  const report = getAttendanceReportData({ attendance, sessions, students, teachers, classes, subjects, memberships, filters, query, minimumPercentage });
  const summaries = report.studentRows;
  const average = report.summary.average;
  const low = summaries.filter((row) => row.meetsMinimum === false);
  const activeRows = { siswa: summaries, kelas: report.classRows, mapel: report.subjectRows, semester: report.semesterRows }[tab];
  const reportTitle = `Laporan Absensi ${{ siswa: "Per Siswa", kelas: "Per Kelas", mapel: "Per Mata Pelajaran", semester: "Per Semester" }[tab]}`;
  const resolvedFilters = { ...filters, query };
  for (const [key, list] of [["classId", classes], ["subjectId", subjects], ["studentId", students], ["teacherId", teachers]]) {
    resolvedFilters[key] = filters[key] ? list.find((item) => String(item.id) === String(filters[key]))?.name || "Tidak ditemukan" : "";
  }
  const period = filters.dateFrom || filters.dateTo
    ? `${filters.dateFrom || "Awal periode"} s.d. ${filters.dateTo || "Akhir periode"}`
    : `Semester ${filters.semester || "Semua"}, ${filters.academicYear || "Semua Tahun Ajaran"}`;
  const invalidDates = Boolean(filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo);
  const handlePrint = async () => {
    if (invalidDates) return setNotice("Tanggal mulai tidak boleh melewati tanggal selesai.");
    try {
      const images = [...document.querySelectorAll(".attendance-print-document img")];
      await Promise.all(images.map((image) => image.decode()));
      window.print();
    } catch {
      setNotice("Logo laporan gagal dimuat. Muat ulang halaman sebelum mencetak.");
    }
  };
  const handleExport = async () => {
    if (invalidDates) return setNotice("Tanggal mulai tidak boleh melewati tanggal selesai.");
    setExporting(true);
    try {
      const { createAttendanceWorkbook, downloadAttendanceWorkbook, attendanceFilename } = await import("../../utils/attendanceWorkbook");
      const workbook = createAttendanceWorkbook({ type: tab, title: reportTitle, rows: activeRows, summary: report.summary, filters: resolvedFilters, period, generatedAt: new Date() });
      downloadAttendanceWorkbook(workbook, attendanceFilename(tab, filters));
      setNotice("Unduhan Excel sesuai tab dan filter aktif dimulai.");
    } catch {
      setNotice("Ekspor Excel gagal. Coba lagi.");
    } finally {
      setExporting(false);
    }
  };

  const reset = () => {
    setFilters(initFilters);
    setQuery("");
    setNotice("Filter berhasil direset.");
  };

  return (
    <>
      <div className="attendance-report-screen min-w-0 space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#172554] sm:text-3xl">
              Laporan Absensi
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Rekapitulasi dan analisis kehadiran siswa Jurusan Teknik Audio
              Video.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className={buttonClass}
              onClick={handlePrint}
              disabled={invalidDates}
              title="Simpan PDF melalui dialog cetak browser: Save as PDF"
            >
              <Printer size={16} /> Cetak / PDF
            </button>
            <button
              type="button"
              className={primaryClass}
              onClick={handleExport}
              disabled={exporting || invalidDates || !activeRows.length}
            >
              <FileSpreadsheet size={16} /> {exporting ? "Mengekspor..." : "Ekspor Excel"}
            </button>
          </div>
        </header>

        <Notice message={notice} onDismiss={() => setNotice("")} />

        <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                className={`${fieldClass} pl-9`}
                aria-label="Cari nama atau NIS siswa"
                placeholder="Cari nama atau NIS siswa..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <button
              type="button"
              className={buttonClass}
              onClick={() => setFilterOpen(!filterOpen)}
              aria-expanded={filterOpen}
            >
              <SlidersHorizontal size={17} /> Filter
            </button>
          </div>
          {filterOpen && (
            <div className="mt-4 grid gap-3 rounded-lg border border-slate-200 bg-[#F8FAFC] p-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["classId", "Kelas", classes],
                ["subjectId", "Mata Pelajaran", subjects],
                ["teacherId", "Guru Pengampu", teachers],
                ["studentId", "Siswa", students],
              ].map(([key, label, list]) => (
                <label key={key} className="text-sm font-semibold">
                  {label}
                  <select
                    className={`${fieldClass} mt-1 font-normal`}
                    value={filters[key]}
                    onChange={(e) =>
                      setFilters({ ...filters, [key]: e.target.value })
                    }
                  >
                    <option value="">Semua</option>
                    {list.map((x) => (
                      <option key={x.id} value={String(x.id)}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label className="text-sm font-semibold">
                Semester
                <select
                  className={`${fieldClass} mt-1 font-normal`}
                  value={filters.semester}
                  onChange={(e) =>
                    setFilters({ ...filters, semester: e.target.value })
                  }
                >
                  <option value="">Semua Semester</option>
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </label>
              <label className="text-sm font-semibold">
                Tahun Ajaran
                <select className={`${fieldClass} mt-1 font-normal`} value={filters.academicYear} onChange={(event) => setFilters({ ...filters, academicYear: event.target.value })}>
                  <option value="">Semua Tahun Ajaran</option>
                  {[...new Set(sessions.map((session) => session.academicYear))].sort().map((year) => <option key={year} value={year}>{year}</option>)}
                </select>
              </label>
              {[["dateFrom", "Dari tanggal"], ["dateTo", "Sampai tanggal"]].map(([key, label]) => (
                <label key={key} className="text-sm font-semibold">
                  {label}
                  <input type="date" className={`${fieldClass} mt-1 font-normal`} value={filters[key]} aria-invalid={invalidDates} onChange={(event) => setFilters({ ...filters, [key]: event.target.value })} />
                </label>
              ))}
              {invalidDates && <p role="alert" className="text-sm text-red-700">Tanggal mulai tidak boleh melewati tanggal selesai.</p>}
              <button
                type="button"
                onClick={reset}
                className="text-left font-semibold text-red-600"
              >
                <RefreshCw size={15} className="inline" /> Reset Filter
              </button>
            </div>
          )}
        </section>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            ["Total Siswa", summaries.length, GraduationCap],
            [
              "Rata-rata Kehadiran",
              average === null ? "Belum Ada Data" : `${average.toFixed(1)}%`,
              BarChart3,
            ],
            [
              "Memenuhi Ketentuan",
              report.summary.meets,
              CheckCircle2,
            ],
            ["Di Bawah Ketentuan", low.length, AlertTriangle],
          ].map(([label, value, Icon]) => (
            <article
              key={label}
              className="rounded-xl border border-blue-200 bg-white p-4 shadow-sm"
            >
              <Icon className="text-[#1E3A8A]" size={21} />
              <b className="mt-3 block text-2xl text-[#172554]">{value}</b>
              <p className="text-sm font-semibold">{label}</p>
            </article>
          ))}
        </div>

        <section className="overflow-hidden rounded-xl border bg-white shadow-sm">
          <div className="flex flex-wrap gap-2 border-b p-4">
            {[
              ["siswa", "Per Siswa"],
              ["kelas", "Per Kelas"],
              ["mapel", "Per Mata Pelajaran"],
              ["semester", "Per Semester"],
            ].map(([id, label]) => (
              <button
                type="button"
                key={id}
                onClick={() => setTab(id)}
                className={`${tab === id ? "bg-[#1E3A8A] text-white" : "bg-slate-100 text-slate-700"} rounded-lg px-3 py-2 text-sm font-semibold`}
              >
                {label}
              </button>
            ))}
          </div>
          <ReportTable type={tab} rows={activeRows} detail={tab === "siswa" ? setDetail : undefined} />
        </section>

        <section className="overflow-hidden rounded-xl border border-rose-200 bg-white shadow-sm">
          <h2 className="border-b bg-rose-50 p-4 font-bold text-rose-950">
            Siswa dengan Kehadiran di Bawah {minimumPercentage}%
          </h2>
          <ReportTable rows={low} detail={setDetail} />
        </section>

        {detail && (
          <AdminDialog
            onClose={() => setDetail(null)}
            titleId="detail"
            className="w-[min(92vw,420px)] sm:h-[420px]"
          >
            <div className="flex h-full min-h-[380px] flex-col justify-between p-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="min-w-0">
                  <h2
                    id="detail"
                    className="truncate text-lg font-bold text-[#172554]"
                  >
                    {detail.student.name}
                  </h2>
                  <p className="text-xs text-slate-500">
                    NIS {detail.student.nis} · Kelas {detail.className}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100"
                >
                  ← Back
                </button>
              </div>

              <div className="my-auto grid grid-cols-3 gap-2.5 py-3">
                {STATUS_KEYS.map((k) => (
                  <div
                    key={k}
                    className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2 py-3 text-center"
                  >
                    <b className="text-xl font-bold text-[#172554] tabular-nums">
                      {detail[k] ?? 0}
                    </b>
                    <span className="mt-0.5 text-[11px] font-medium capitalize text-slate-600">
                      {k}
                    </span>
                  </div>
                ))}
                <div className="flex flex-col items-center justify-center rounded-xl border border-blue-200 bg-blue-50 px-2 py-3 text-center">
                  <b className="text-lg font-bold text-[#1E3A8A] tabular-nums">
                    {displayReportValue(detail, "percentage")}
                  </b>
                  <span className="mt-0.5 text-[11px] font-medium text-[#1E3A8A]">
                    Kehadiran
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-500">
                  {displayReportValue(detail, "description")} · Batas {minimumPercentage}%
                </span>
                <button
                  type="button"
                  onClick={() => setDetail(null)}
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-[#1E3A8A] px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-900"
                >
                  Back
                </button>
              </div>
            </div>
          </AdminDialog>
        )}
      </div>
      <AttendancePrintDocument type={tab} title={reportTitle} rows={activeRows} summary={report.summary} filters={resolvedFilters} period={period} generatedAt={new Date()} />
    </>
  );
}

function ReportTable({ type = "siswa", rows, detail }) {
  const columns = columnsFor(type);
  if (!rows.length) {
    return (
      <p className="p-8 text-center text-sm text-slate-500">
        Tidak ada data laporan yang sesuai dengan filter aktif.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] border-collapse text-sm">
        <thead className="bg-slate-50 text-slate-700">
          <tr>
            {columns.map(([key, label]) => (
              <th key={key} scope="col" className="whitespace-nowrap px-3 py-3 text-left font-semibold">
                {label}
              </th>
            ))}
            {detail && <th scope="col" className="px-3 py-3 text-center font-semibold">Aksi</th>}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.map((row, index) => (
            <tr key={row.id} className="hover:bg-slate-50/70">
              {columns.map(([key]) => (
                <td key={key} className={`px-3 py-3 ${key === "percentage" ? "font-bold text-[#1E3A8A]" : ""}`}>
                  {displayReportValue(row, key, index)}
                </td>
              ))}
              {detail && (
                <td className="px-3 py-3 text-center">
                  <button
                    type="button"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-50"
                    onClick={() => detail(row)}
                    aria-label={`Lihat detail ${row.student.name}`}
                  >
                    <Eye size={16} />
                  </button>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}


export default LaporanAbsensi;
