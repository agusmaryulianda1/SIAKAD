import { Search, SlidersHorizontal, RotateCcw } from " lucide-react\;

const fieldClass = \h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100\;
const buttonClass = \inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50\;
const primaryClass = \inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-sm font-semibold text-white\;

export default function ReportFilters({ filters, setFilters, query, setQuery, classes, students, subjects, teachers, onReset, activeCount }) {
 const years = [\2026/2027\];
 return (
 <div className=\rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4\>
 <div className=\flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between\>
 <div className=\relative flex-1\>
 <Search className=\absolute left-3 top-3.5 h-4 w-4 text-slate-400\ />
 <input
 type=\text\
 value={query}
 onChange={(e) => setQuery(e.target.value)}
 placeholder=\Cari nama siswa atau NIS...\
 className=\h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100\
 />
 </div>
 <div className=\flex flex-wrap items-center gap-2\>
 <span className=\text-xs font-semibold text-slate-500\>Filter Aktif: {activeCount}</span>
 {activeCount > 0 && (
 <button onClick={onReset} className={buttonClass} type=\button\>
 <RotateCcw size={15} /> Reset Filter
 </button>
 )}
 </div>
 </div>
 <div className=\grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4\>
 <div>
 <label className=\mb-1.5 block text-xs font-semibold text-slate-600\>Periode Laporan</label>
 <select
 value={filters.period}
 onChange={(e) => setFilters({ ...filters, period: e.target.value })}
 className={fieldClass}
 >
 <option value=\\>Semua Periode</option>
 <option value=\harian\>Harian</option>
 <option value=\mingguan\>Mingguan</option>
 <option value=\bulanan\>Bulanan</option>
 <option value=\semester\>Semester</option>
 <option value=\rentang\>Rentang Tanggal</option>
 </select>
 </div>
 <div>
 <label className=\mb-1.5 block text-xs font-semibold text-slate-600\>Kelas</label>
 <select
 value={filters.classId}
 onChange={(e) => setFilters({ ...filters, classId: e.target.value })}
 className={fieldClass}
 >
 <option value=\\>Semua Kelas TAV</option>
 {classes.map((c) => (
 <option key={c.id} value={c.id}>{c.name}</option>
 ))}
 </select>
 </div>
 <div>
 <label className=\mb-1.5 block text-xs font-semibold text-slate-600\>Siswa</label>
 <select
 value={filters.studentId}
 onChange={(e) => setFilters({ ...filters, studentId: e.target.value })}
 className={fieldClass}
 >
 <option value=\\>Semua Siswa</option>
 {students.map((s) => (
 <option key={s.id} value={s.id}>{s.name} ({s.nis})</option>
 ))}
 </select>
 </div>
 <div>
 <label className=\mb-1.5 block text-xs font-semibold text-slate-600\>Mata Pelajaran</label>
 <select
 value={filters.subjectId}
 onChange={(e) => setFilters({ ...filters, subjectId: e.target.value })}
 className={fieldClass}
 >
 <option value=\\>Semua Mata Pelajaran</option>
 {subjects.map((sub) => (
 <option key={sub.id} value={sub.id}>{sub.name}</option>
 ))}
 </select>
 </div>
 <div>
 <label className=\mb-1.5 block text-xs font-semibold text-slate-600\>Guru Pengampu</label>
 <select
 value={filters.teacherId}
 onChange={(e) => setFilters({ ...filters, teacherId: e.target.value })}
 className={fieldClass}
 >
 <option value=\\>Semua Guru</option>
 {teachers.map((t) => (
 <option key={t.id} value={t.id}>{t.name}</option>
 ))}
 </select>
 </div>
 <div>
 <label className=\mb-1.5 block text-xs font-semibold text-slate-600\>Semester</label>
 <select
 value={filters.semester}
 onChange={(e) => setFilters({ ...filters, semester: e.target.value })}
 className={fieldClass}
 >
 <option value=\\>Semua Semester</option>
 <option value=\Ganjil\>Ganjil</option>
 <option value=\Genap\>Genap</option>
 </select>
 </div>
 <div>
 <label className=\mb-1.5 block text-xs font-semibold text-slate-600\>Tahun Ajaran</label>
 <select
 value={filters.academicYear}
 onChange={(e) => setFilters({ ...filters, academicYear: e.target.value })}
 className={fieldClass}
 >
 <option value=\\>Semua Tahun Ajaran</option>
 {years.map((y) => (
 <option key={y} value={y}>{y}</option>
 ))}
 </select>
 </div>
 </div>
 </div>
 );
}

