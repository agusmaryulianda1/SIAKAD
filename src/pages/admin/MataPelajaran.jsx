import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AlertTriangle, BookOpen, CalendarDays, Eye, Filter, Pencil, Plus, Search, School, SlidersHorizontal, Trash2, UserCheck, X } from "lucide-react";
import { z } from "zod";
import AdminDialog from "../../components/admin/AdminDialog";
import Notice from "../../components/Notice";
import ActionButton from "../../components/admin/buttons/ActionButton";
import ActionGroup from "../../components/admin/buttons/ActionGroup";

const gradeLevels = ["X", "XI", "XII"];
const subjectLevels = (subject) => Array.isArray(subject?.gradeLevels) && subject.gradeLevels.length ? subject.gradeLevels : gradeLevels;
const subjectSchema = z.object({ code: z.string().trim().min(1, "Kode mata pelajaran wajib diisi."), name: z.string().trim().min(1, "Nama mata pelajaran wajib diisi."), description: z.string().trim().min(1, "Deskripsi wajib diisi."), gradeLevels: z.array(z.enum(gradeLevels)).min(1, "Pilih minimal satu tingkat kelas."), status: z.enum(["Aktif", "Nonaktif"]) });
const assignmentSchema = z.object({ classId: z.string().min(1, "Pilih kelas."), teacherId: z.string().min(1, "Pilih guru pengampu."), day: z.enum(["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]), startTime: z.string().regex(/^\d{2}:\d{2}$/, "Pilih jam mulai."), endTime: z.string().regex(/^\d{2}:\d{2}$/, "Pilih jam selesai."), semester: z.enum(["Ganjil", "Genap"]), academicYear: z.string().trim().regex(/^\d{4}\/\d{4}$/, "Format tahun ajaran harus YYYY/YYYY.") });
const emptySubject = { code: "", name: "", description: "", gradeLevels: [], status: "Aktif" };
const emptyAssignment = { classId: "", teacherId: "", day: "Senin", startTime: "07:00", endTime: "09:00", semester: "Ganjil", academicYear: "2026/2027" };
const days = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const fieldClass = "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100";
const primaryButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-sm font-semibold text-white hover:bg-[#172554] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A] disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]";

function MataPelajaran() {
  const { subjects, setSubjects, assignments, setAssignments, classes, teachers } = useOutletContext();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ status: "Semua Status", classId: "Semua Kelas", semester: "Semua Semester", academicYear: "Semua Tahun Ajaran" });
  const [filterOpen, setFilterOpen] = useState(false);
  const [mode, setMode] = useState(""); const [selected, setSelected] = useState(null);
  const [subjectForm, setSubjectForm] = useState(emptySubject); const [assignmentForm, setAssignmentForm] = useState(emptyAssignment);
  const [editingAssignment, setEditingAssignment] = useState(null); const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(""); const [pendingDelete, setPendingDelete] = useState(null);
  const getEntries = (id) => assignments.filter((item) => item.subjectId === id);
  const className = (id) => classes.find((item) => item.id === id)?.name || "Kelas tidak tersedia";
  const teacherName = (id) => teachers.find((item) => String(item.id) === String(id))?.name || "Guru tidak tersedia";
  const keyword = search.trim().toLowerCase();
  const years = [...new Set(["2026/2027", ...assignments.map((item) => item.academicYear)])];
  const scheduleFiltered = filters.classId !== "Semua Kelas" || filters.semester !== "Semua Semester" || filters.academicYear !== "Semua Tahun Ajaran";
  const activeFilterCount = Object.values(filters).filter((value) => !value.startsWith("Semua")).length;
  const rows = subjects.filter((subject) => {
    const entries = getEntries(subject.id);
    const text = subject.code.toLowerCase().includes(keyword) || subject.name.toLowerCase().includes(keyword);
    const status = filters.status === "Semua Status" || subject.status === filters.status;
    const schedule = entries.some((entry) => (filters.classId === "Semua Kelas" || entry.classId === filters.classId) && (filters.semester === "Semua Semester" || entry.semester === filters.semester) && (filters.academicYear === "Semua Tahun Ajaran" || entry.academicYear === filters.academicYear));
    return text && status && (!scheduleFiltered || schedule);
  });
  const selectedSubject = subjects.find((item) => item.id === selected?.id);
  const selectedEntries = selectedSubject ? getEntries(selectedSubject.id) : [];
  const stats = [["Total Mata Pelajaran", subjects.length, "Data master", BookOpen], ["Total Penugasan Pembelajaran", assignments.length, "Jadwal tersimpan", CalendarDays], ["Total Guru Pengampu", new Set(assignments.map((item) => item.teacherId)).size, "Guru unik", UserCheck], ["Total Kelas Mengikuti", new Set(assignments.map((item) => item.classId)).size, "Kelas unik", School]];
  const statTones = [
    "border-blue-200 bg-gradient-to-br from-blue-50 via-white to-sky-100",
    "border-sky-200 bg-gradient-to-br from-sky-50 via-white to-blue-100",
    "border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-blue-100",
    "border-cyan-200 bg-gradient-to-br from-cyan-50 via-white to-sky-100",
  ];

  const close = () => { setMode(""); setSelected(null); setEditingAssignment(null); setErrors({}); };
  const openSubject = (item = null) => { setSelected(item); setSubjectForm(item ? { code: item.code, name: item.name, description: item.description, gradeLevels: subjectLevels(item), status: item.status } : emptySubject); setErrors({}); setMode("subject"); };
  const openDetail = (item) => { setSelected(item); setMode("detail"); };
  const openAssignment = (entry = null, subject = selectedSubject) => { if (!subject || (subject.status !== "Aktif" && !entry)) return setNotice("Mata pelajaran nonaktif tidak dapat menerima penugasan baru."); setSelected(subject); setEditingAssignment(entry); setAssignmentForm(entry ? { ...entry, teacherId: String(entry.teacherId) } : emptyAssignment); setErrors({}); setMode("assignment"); };
  const saveSubject = (event) => {
    event.preventDefault(); const parsed = subjectSchema.safeParse(subjectForm);
    const next = parsed.success ? {} : Object.fromEntries(parsed.error.issues.map((issue) => [issue.path[0], issue.message]));
    if (subjects.some((item) => item.id !== selected?.id && item.code.toLowerCase() === subjectForm.code.trim().toLowerCase())) next.code = "Kode mata pelajaran sudah digunakan.";
    if (selected) {
      const removedLevels = subjectLevels(selected).filter((level) => !subjectForm.gradeLevels.includes(level));
      const affected = getEntries(selected.id).filter((entry) => removedLevels.includes(classes.find((item) => item.id === entry.classId)?.gradeLevel));
      if (affected.length) next.gradeLevels = `Tingkat masih dipakai penugasan: ${affected.map((entry) => `${className(entry.classId)} (${entry.day}, ${entry.startTime}–${entry.endTime})`).join(", ")}. Sesuaikan penugasan terlebih dahulu.`;
    }
    if (Object.keys(next).length) return setErrors(next);
    const record = { id: selected?.id || `subject-${crypto.randomUUID()}`, ...parsed.data, code: parsed.data.code.toUpperCase() };
    setSubjects((items) => selected ? items.map((item) => item.id === selected.id ? record : item) : [...items, record]);
    setNotice(selected ? "Mata pelajaran diperbarui." : "Mata pelajaran ditambahkan."); close();
  };
  const toggleStatus = (item) => { const status = item.status === "Aktif" ? "Nonaktif" : "Aktif"; setSubjects((items) => items.map((row) => row.id === item.id ? { ...row, status } : row)); setNotice(`${item.name} menjadi ${status}.`); };
  const saveAssignment = (event) => {
    event.preventDefault(); const parsed = assignmentSchema.safeParse(assignmentForm);
    const next = parsed.success ? {} : Object.fromEntries(parsed.error.issues.map((issue) => [issue.path[0], issue.message]));
    const pickedClass = classes.find((item) => item.id === assignmentForm.classId);
    const pickedTeacher = teachers.find((item) => String(item.id) === assignmentForm.teacherId);
    if (!pickedClass || pickedClass.status !== "Aktif") next.classId = "Pilih kelas yang berstatus aktif.";
    else if (!subjectLevels(selectedSubject).includes(pickedClass.gradeLevel)) next.classId = "Tingkat kelas tidak tersedia untuk mata pelajaran ini.";
    if (!pickedTeacher || pickedTeacher.status !== "Aktif") next.teacherId = "Pilih guru yang berstatus aktif.";
    if (assignmentForm.endTime <= assignmentForm.startTime) next.endTime = "Jam selesai harus lebih besar dari jam mulai.";
    const overlaps = (entry) => entry.id !== editingAssignment?.id && entry.day === assignmentForm.day && entry.semester === assignmentForm.semester && entry.academicYear === assignmentForm.academicYear && entry.startTime < assignmentForm.endTime && entry.endTime > assignmentForm.startTime;
    if (!next.classId && assignments.some((entry) => entry.classId === assignmentForm.classId && overlaps(entry))) next.classId = "Jadwal kelas bertabrakan pada waktu yang sama.";
    if (!next.teacherId && assignments.some((entry) => String(entry.teacherId) === assignmentForm.teacherId && overlaps(entry))) next.teacherId = "Jadwal guru bertabrakan pada waktu yang sama.";
    if (Object.keys(next).length) return setErrors(next);
    const record = { id: editingAssignment?.id || `assignment-${crypto.randomUUID()}`, subjectId: selected.id, ...parsed.data, teacherId: pickedTeacher.id };
    setAssignments((items) => editingAssignment ? items.map((item) => item.id === editingAssignment.id ? record : item) : [...items, record]);
    setNotice(editingAssignment ? "Penugasan diperbarui." : "Penugasan ditambahkan."); setMode("detail"); setEditingAssignment(null);
  };


  const confirmDelete = () => {
    if (pendingDelete.type === "subject") {
      if (getEntries(pendingDelete.item.id).length) setNotice("Mata pelajaran memiliki penugasan; gunakan status Nonaktif.");
      else { setSubjects((items) => items.filter((item) => item.id !== pendingDelete.item.id)); setNotice(`${pendingDelete.item.name} dihapus.`); }
    } else { setAssignments((items) => items.filter((item) => item.id !== pendingDelete.item.id)); setNotice("Penugasan dihapus."); }
    setPendingDelete(null);
  };
  const reset = () => { setFilters({ status: "Semua Status", classId: "Semua Kelas", semester: "Semua Semester", academicYear: "Semua Tahun Ajaran" }); setSearch(""); };
  const actions = (item) => <ActionGroup><ActionButton icon={Eye} onClick={() => openDetail(item)} label={`Detail ${item.name}`} /><ActionButton icon={Pencil} onClick={() => openSubject(item)} label={`Edit ${item.name}`} variant="edit" /><ActionButton icon={Trash2} onClick={() => setPendingDelete({ type: "subject", item })} label={`Hapus ${item.name}`} variant="danger" /></ActionGroup>;
  const filterFields = [["status", "Status", [["Semua Status", "Semua Status"], ["Aktif", "Aktif"], ["Nonaktif", "Nonaktif"]]], ["classId", "Kelas", [["Semua Kelas", "Semua Kelas"], ...classes.map(({ id, name }) => [id, name])]], ["semester", "Semester", ["Semua Semester", "Ganjil", "Genap"].map((value) => [value, value])], ["academicYear", "Tahun ajaran", ["Semua Tahun Ajaran", ...years].map((value) => [value, value])]];

  return <div className="space-y-6">
    <header className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="text-2xl font-bold text-[#172554]">Mata Pelajaran</h1><p className="mt-1 text-sm text-slate-600">Kelola data master, guru pengampu, dan jadwal pembelajaran.</p></div><button type="button" onClick={() => openSubject()} className={primaryButton}><Plus size={18} /> Tambah Mata Pelajaran</button></header>
    {!mode && <Notice message={notice} onDismiss={() => setNotice("")} />}
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">{stats.map(([title, value, detail, Icon], index) => <article key={title} className={`min-w-0 rounded-xl border p-3 shadow-sm sm:p-4 ${statTones[index]}`}><div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-lg bg-blue-800 text-white shadow-sm sm:size-9"><Icon size={16} /></span><b className="text-2xl tabular-nums text-[#172554]">{value}</b></div><p className="mt-2 text-xs font-semibold text-[#172554] sm:text-sm">{title}</p><p className="mt-1 text-xs text-blue-900/70">{detail}</p></article>)}</div>
    <section className="@container rounded-xl border border-slate-200 bg-white"><div className="border-b border-slate-200 p-3 sm:p-5"><h2 className="font-bold text-[#172554]">Daftar Mata Pelajaran</h2><p className="mt-1 text-sm text-slate-600">Buka detail untuk melihat guru pengampu dan jadwal.</p><div className="mt-4 flex gap-2"><div className="relative min-w-0 flex-1"><Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" /><input type="search" aria-label="Cari kode atau nama mata pelajaran" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari kode atau nama mata pelajaran..." className={`${fieldClass} pl-9`} /></div><button type="button" aria-expanded={filterOpen} aria-controls="subject-filter-panel" onClick={() => setFilterOpen((open) => !open)} className={secondaryButton}><SlidersHorizontal size={17} /> Filter{activeFilterCount > 0 && <span className="rounded-full bg-[#DBEAFE] px-1.5 text-xs text-[#1E3A8A]">{activeFilterCount}</span>}</button></div>
      <div id="subject-filter-panel" hidden={!filterOpen} className="mt-2 rounded-lg border border-slate-200 bg-[#F1F5F9] p-3"><div className="grid gap-3 min-[400px]:grid-cols-2 @min-[48rem]:grid-cols-4">{filterFields.map(([key, label, options]) => <label key={key} className="text-sm font-semibold text-slate-700">{label}<select value={filters[key]} onChange={(event) => setFilters({ ...filters, [key]: event.target.value })} className={`${fieldClass} mt-1 font-normal`}>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select></label>)}</div><button type="button" onClick={reset} disabled={!activeFilterCount && !search} className="mt-2 min-h-11 text-sm font-semibold text-[#1E3A8A] disabled:text-slate-500">Reset Filter</button></div></div>
      <SubjectList rows={rows} getEntries={getEntries} actions={actions} reset={reset} filtered={Boolean(keyword || activeFilterCount)} />
      <p aria-live="polite" className="border-t border-slate-200 px-4 py-3 text-sm text-slate-600">Menampilkan {rows.length} dari {subjects.length} mata pelajaran.</p>
    </section>
    {mode && !pendingDelete && <AdminDialog onClose={close} titleId="subject-dialog-title" className="max-w-3xl p-4 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="min-w-0"><h2 id="subject-dialog-title" className="font-bold text-blue-950">{mode === "detail" ? "Detail Mata Pelajaran" : mode === "subject" ? `${selected ? "Edit" : "Tambah"} Mata Pelajaran` : `${editingAssignment ? "Edit" : "Tambah"} Penugasan`}</h2>{mode !== "subject" && <p className="mt-1 wrap-anywhere text-sm text-slate-600">{selectedSubject.code} · {selectedSubject.name}</p>}</div>
        <button type="button" onClick={close} aria-label="Tutup dialog" className="grid size-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"><X size={20} /></button>
      </div>
      <Notice message={notice} onDismiss={() => setNotice("")} />
      {mode === "subject" && <RecordForm fields={[["code", "Kode mata pelajaran"], ["name", "Nama mata pelajaran"], ["description", "Deskripsi", "textarea"], ["gradeLevels", "Tingkat kelas", "gradeLevels"], ["status", "Status", [["Aktif", "Aktif"], ["Nonaktif", "Nonaktif"]]]]} form={subjectForm} setForm={setSubjectForm} errors={errors} onSubmit={saveSubject} onCancel={close} />}
      {mode === "assignment" && <RecordForm fields={[
        ["classId", "Kelas", [["", "Pilih kelas"], ...classes.filter((item) => item.status === "Aktif" && subjectLevels(selectedSubject).includes(item.gradeLevel)).map(({ id, name }) => [id, name])]],
        ["teacherId", "Guru pengampu", [["", "Pilih guru"], ...teachers.filter((item) => item.status === "Aktif").map(({ id, name }) => [String(id), name])]],
        ["day", "Hari", days.map((day) => [day, day])], ["semester", "Semester", [["Ganjil", "Ganjil"], ["Genap", "Genap"]]],
        ["startTime", "Jam mulai", "time"], ["endTime", "Jam selesai", "time"], ["academicYear", "Tahun ajaran"],
      ]} form={assignmentForm} setForm={setAssignmentForm} errors={errors} onSubmit={saveAssignment} onCancel={() => { setEditingAssignment(null); setErrors({}); setMode("detail"); }} />}
      {mode === "detail" && <>
        <dl className="grid gap-3 rounded-lg bg-slate-50 p-4 text-sm sm:grid-cols-2"><Info label="Kode" value={selectedSubject.code} /><Info label="Status" value={<StatusBadge status={selectedSubject.status} />} /><Info label="Tingkat kelas" value={subjectLevels(selectedSubject).join(", ")} /><div className="sm:col-span-2"><Info label="Deskripsi" value={selectedSubject.description} /></div></dl>
        <div className="mt-4 flex flex-wrap gap-2"><button type="button" className={secondaryButton} onClick={() => openSubject(selectedSubject)}><Pencil size={16} /> Edit Data</button><button type="button" className={secondaryButton} onClick={() => toggleStatus(selectedSubject)}>{selectedSubject.status === "Aktif" ? "Nonaktifkan" : "Aktifkan"}</button></div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold text-blue-950">Guru Pengampu dan Jadwal</h3><button type="button" className={primaryButton} disabled={selectedSubject.status !== "Aktif"} onClick={() => openAssignment()}><Plus size={16} /> Tambah Penugasan</button></div>
        {selectedSubject.status !== "Aktif" && <p className="mt-2 text-sm text-slate-600">Aktifkan mata pelajaran untuk menambah penugasan.</p>}
        <div className="mt-3 grid gap-3 sm:grid-cols-2">{selectedEntries.map((entry) => <article key={entry.id} className="min-w-0 rounded-lg border border-slate-200 p-3"><h4 className="wrap-anywhere font-semibold text-slate-900">{teacherName(entry.teacherId)}</h4><dl className="mt-2 grid grid-cols-2 gap-3 text-sm"><Info label="Kelas" value={className(entry.classId)} /><Info label="Jadwal" value={`${entry.day}, ${entry.startTime}–${entry.endTime}`} /><Info label="Semester" value={entry.semester} /><Info label="Tahun ajaran" value={entry.academicYear} /></dl><div className="mt-3 flex justify-end"><ActionGroup><ActionButton icon={Pencil} onClick={() => openAssignment(entry)} label={`Edit penugasan ${className(entry.classId)}`} variant="edit" /><ActionButton icon={Trash2} onClick={() => setPendingDelete({ type: "assignment", item: entry })} label={`Hapus penugasan ${className(entry.classId)}`} variant="danger" /></ActionGroup></div></article>)}</div>
        {!selectedEntries.length && <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-600">Belum ada penugasan untuk mata pelajaran ini.</p>}
      </>}
    </AdminDialog>}
    {pendingDelete && <DeleteDialog pending={pendingDelete} blocked={pendingDelete.type === "subject" && getEntries(pendingDelete.item.id).length > 0} onCancel={() => setPendingDelete(null)} onConfirm={confirmDelete} />}
  </div>;
}



function SubjectList({ rows, getEntries, actions, reset, filtered }) {
  if (!rows.length) return <div className="p-8 text-center"><Filter size={24} className="mx-auto text-slate-500" /><p className="mt-2 font-semibold text-slate-800">{filtered ? "Mata pelajaran tidak ditemukan" : "Belum ada mata pelajaran"}</p><p className="mt-1 text-sm text-slate-600">{filtered ? "Ubah kata kunci atau filter untuk mencari lagi." : "Gunakan tombol Tambah Mata Pelajaran untuk mengisi daftar."}</p>{filtered && <button type="button" onClick={reset} className="mt-2 min-h-11 text-sm font-semibold text-blue-900 hover:underline">Reset pencarian dan filter</button>}</div>;
  const summaries = rows.map((subject) => {
    const entries = getEntries(subject.id);
    return { subject, classCount: new Set(entries.map((entry) => entry.classId)).size, teacherCount: new Set(entries.map((entry) => String(entry.teacherId))).size };
  });
  return <>
    <table className="hidden w-full table-fixed text-left text-sm @min-[48rem]:table">
      <thead className="bg-slate-50 text-slate-700"><tr><th scope="col" className="w-[6%] p-3 text-center">No.</th><th scope="col" className="w-[12%] p-3">Kode</th><th scope="col" className="p-3">Mata Pelajaran</th><th scope="col" className="w-[12%] p-3 text-center">Tingkat</th><th scope="col" className="w-[10%] p-3 text-center">Kelas</th><th scope="col" className="w-[10%] p-3 text-center">Guru</th><th scope="col" className="w-[12%] p-3 text-center">Status</th><th scope="col" className="w-40 p-3 text-center">Aksi</th></tr></thead>
      <tbody className="divide-y divide-slate-100">{summaries.map(({ subject, classCount, teacherCount }, index) => <tr key={subject.id} className="text-slate-700 hover:bg-slate-50"><td className="p-3 text-center tabular-nums">{index + 1}</td><td className="wrap-anywhere p-3 font-semibold text-blue-900">{subject.code}</td><th scope="row" className="wrap-anywhere p-3 font-semibold text-slate-900">{subject.name}</th><td className="p-3 text-center">{subjectLevels(subject).join(", ")}</td><td className="p-3 text-center tabular-nums">{classCount}</td><td className="p-3 text-center tabular-nums">{teacherCount}</td><td className="p-3 text-center"><StatusBadge status={subject.status} /></td><td className="p-2">{actions(subject)}</td></tr>)}</tbody>
    </table>
    <ul className="divide-y divide-slate-100 @min-[48rem]:hidden">{summaries.map(({ subject, classCount, teacherCount }) => <li key={subject.id} className="p-4"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="wrap-anywhere text-xs font-semibold text-blue-900">{subject.code}</p><h3 className="mt-1 wrap-anywhere font-semibold text-slate-900">{subject.name}</h3><p className="mt-1 text-xs text-slate-600">Tingkat {subjectLevels(subject).join(", ")}</p></div><StatusBadge status={subject.status} /></div><div className="mt-3 flex flex-wrap items-center justify-between gap-2"><p className="text-sm text-slate-600">{classCount} kelas · {teacherCount} guru</p>{actions(subject)}</div></li>)}</ul>
  </>;
}

function StatusBadge({ status }) {
  return <span className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${status === "Aktif" ? "bg-blue-50 text-blue-800" : "bg-slate-100 text-slate-700"}`}>{status}</span>;
}
function Info({ label, value }) {
  return <div className="min-w-0"><dt className="text-xs text-slate-600">{label}</dt><dd className="mt-1 wrap-anywhere text-slate-800">{value}</dd></div>;
}

function RecordForm({ fields, form, setForm, errors, onSubmit, onCancel }) {
  return <form noValidate onSubmit={onSubmit} className="space-y-4">
    <div className="grid gap-4 sm:grid-cols-2">{fields.map(([key, label, type]) => {
      const props = { id: `subject-form-${key}`, value: form[key], onChange: (event) => setForm({ ...form, [key]: event.target.value }), "aria-invalid": Boolean(errors[key]), "aria-describedby": errors[key] ? `subject-form-${key}-error` : undefined, className: `${fieldClass} mt-1` };
      return <div key={key} className={type === "textarea" || type === "gradeLevels" ? "sm:col-span-2" : "min-w-0"}>{type === "gradeLevels" ? <fieldset aria-describedby={errors[key] ? `subject-form-${key}-error` : undefined}><legend className="text-sm font-semibold text-slate-700">{label}</legend><div className="mt-2 grid grid-cols-3 gap-2">{gradeLevels.map((level) => <label key={level} className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 has-checked:border-blue-800 has-checked:bg-blue-50 has-checked:text-blue-900"><input type="checkbox" checked={form.gradeLevels.includes(level)} onChange={() => setForm({ ...form, gradeLevels: form.gradeLevels.includes(level) ? form.gradeLevels.filter((item) => item !== level) : gradeLevels.filter((item) => [...form.gradeLevels, level].includes(item)) })} className="size-4 accent-blue-900" />{level}</label>)}</div></fieldset> : <><label htmlFor={props.id} className="text-sm font-semibold text-slate-700">{label}</label>{Array.isArray(type) ? <select {...props}>{type.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select> : type === "textarea" ? <textarea {...props} className={`${props.className} h-auto py-2`} rows={3} /> : <input {...props} type={type || "text"} placeholder={key === "academicYear" ? "2026/2027" : undefined} />}</>}{errors[key] && <p id={`subject-form-${key}-error`} role="alert" className="mt-1 text-sm text-red-700">{errors[key]}</p>}</div>;
    })}</div>
    <div className="flex justify-end gap-2 border-t border-slate-200 pt-4"><button type="button" className={secondaryButton} onClick={onCancel}>Batal</button><button type="submit" className={primaryButton}>Simpan</button></div>
  </form>;
}

function DeleteDialog({ pending, blocked, onCancel, onConfirm }) {
  return <AdminDialog onClose={onCancel} titleId="delete-subject-title" className="max-w-md p-5"><AlertTriangle size={24} className="mb-3 text-amber-700" /><h2 id="delete-subject-title" className="wrap-anywhere text-lg font-bold text-blue-950">{pending.type === "subject" ? `Hapus ${pending.item.name}?` : "Hapus penugasan?"}</h2><p className="mt-2 text-sm text-slate-600">{blocked ? "Mata pelajaran masih memiliki penugasan. Gunakan status Nonaktif untuk mempertahankan riwayat." : pending.type === "assignment" ? "Jadwal ini akan dihapus. Data mata pelajaran tetap tersimpan." : "Mata pelajaran ini akan dihapus dari data demo."}</p><div className="mt-5 flex justify-end gap-2"><button type="button" className={secondaryButton} onClick={onCancel}>{blocked ? "Tutup" : "Batal"}</button>{!blocked && <button type="button" className="min-h-11 rounded-lg bg-red-700 px-4 text-sm font-semibold text-white hover:bg-red-800" onClick={onConfirm}>Hapus</button>}</div></AdminDialog>;
}

export default MataPelajaran;

