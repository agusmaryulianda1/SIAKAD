import { columnsFor, displayReportValue } from "../../../utils/attendanceReportColumns";
import "./attendance-print.css";

const formatDate = (date) => new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(date);

function AttendancePrintDocument({ type, title, rows, summary, filters, period, generatedAt }) {
  const columns = columnsFor(type);
  const labels = { classId: "Kelas", subjectId: "Mata Pelajaran", studentId: "Siswa", teacherId: "Guru", semester: "Semester", academicYear: "Tahun Ajaran", dateFrom: "Dari", dateTo: "Sampai", query: "Pencarian" };
  const applied = Object.entries(filters)
    .filter(([, value]) => value)
    .map(([key, value]) => `${labels[key]}: ${value}`);

  return (
    <article className={`attendance-print-document report-print-${type}`}>
      <header className="report-print-header">
        <img src="/images/logo-sekolah.jpg" alt="Logo SMK Negeri 1 Lembah Melintang" />
        <div>
          <h1>SMK NEGERI 1 LEMBAH MELINTANG</h1>
          <p>JURUSAN TEKNIK AUDIO VIDEO</p>
          <h2>{title}</h2>
          <p>Periode: {period}</p>
          <p>Tahun Ajaran {filters.academicYear || "Semua"} · Semester {filters.semester || "Semua"}</p>
        </div>
        <img src="/images/logo-tav.png" alt="Logo Jurusan Teknik Audio Video" />
      </header>
      <p className="report-print-filters">Filter aktif: {applied.length ? applied.join(" · ") : "Tidak ada"}</p>
      <section className="report-print-summary" aria-label="Ringkasan laporan">
        <p><strong>Total siswa:</strong> {summary.totalStudents}</p>
        <p><strong>Rata-rata kehadiran:</strong> {summary.average === null ? "Belum Ada Data" : `${summary.average.toFixed(1)}%`}</p>
        <p><strong>Memenuhi:</strong> {summary.meets}</p>
        <p><strong>Di bawah ketentuan:</strong> {summary.low}</p>
        <p><strong>Periode:</strong> {period}</p>
      </section>
      <table className="report-print-table">
        <thead><tr>{columns.map(([key, label]) => <th key={key}>{label}</th>)}</tr></thead>
        <tbody>
          {rows.length ? rows.map((row, index) => (
            <tr key={row.id}>
              {columns.map(([key]) => <td key={key}>{displayReportValue(row, key, index)}</td>)}
            </tr>
          )) : <tr><td colSpan={columns.length}>Tidak ada data yang sesuai dengan filter.</td></tr>}
        </tbody>
      </table>
      <footer className="report-print-footer">
        <p>Tanggal pembuatan laporan: {formatDate(generatedAt)}</p>
        <div className="report-print-signatures">
          <div><p>Administrator</p><p className="report-signature-line">(........................................)</p></div>
          <div><p>Lembah Melintang, {formatDate(generatedAt)}</p><p>Kepala Jurusan Teknik Audio Video</p><p className="report-signature-line">(........................................)</p></div>
        </div>
      </footer>
    </article>
  );
}

export default AttendancePrintDocument;


