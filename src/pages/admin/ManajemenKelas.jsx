import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { AlertTriangle, BookUser, GraduationCap, Pencil, Plus, Search, SlidersHorizontal, Trash2, UserRound, UserRoundCheck, UserX, Users, X } from "lucide-react";
import { z } from "zod";
import AdminDialog from "../../components/admin/AdminDialog";
import Notice from "../../components/Notice";
import ActionButton from "../../components/admin/buttons/ActionButton";
import ActionGroup from "../../components/admin/buttons/ActionGroup";

const schema = z.object({ name: z.string().trim().min(1, "Nama kelas wajib diisi."), gradeLevel: z.enum(["X", "XI", "XII"], { error: "Pilih tingkat kelas." }), academicYear: z.string().trim().regex(/^\d{4}\/\d{4}$/, "Format tahun ajaran harus YYYY/YYYY."), homeroomTeacherId: z.string().min(1, "Pilih wali kelas."), status: z.enum(["Aktif", "Nonaktif"]) });
const emptyForm = { name: "", gradeLevel: "X", academicYear: "2026/2027", homeroomTeacherId: "", status: "Aktif" };
const today = () => new Date().toISOString().slice(0, 10);
const fieldClass = "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100";
const secondaryButton = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]";

function ManajemenKelas() {
  const { classes, setClasses, students, teachers, memberships, setMemberships } = useOutletContext();
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState({ grade: "Semua Tingkat", academicYear: "Semua Tahun Ajaran", status: "Semua Status" });
  const [filterOpen, setFilterOpen] = useState(false);
  const [mode, setMode] = useState("");
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [studentSearch, setStudentSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const years = useMemo(() => [...new Set(classes.map((item) => item.academicYear))], [classes]);
  const members = (id) => memberships.filter((item) => item.classId === id && item.status === "Aktif").map((item) => ({ ...item, student: students.find((student) => student.id === item.studentId) })).filter((item) => item.student);
  const teacherName = (id) => teachers.find((item) => String(item.id) === String(id))?.name || "Belum ditentukan";
  const activeFilterCount = Object.values(filters).filter((value) => !value.startsWith("Semua")).length;
  const filtered = useMemo(() => classes.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()) && (filters.grade === "Semua Tingkat" || item.gradeLevel === filters.grade) && (filters.academicYear === "Semua Tahun Ajaran" || item.academicYear === filters.academicYear) && (filters.status === "Semua Status" || item.status === filters.status)), [classes, search, filters]);
  const activeClasses = classes.filter((item) => item.status === "Aktif");
  const hasActiveMembership = (studentId, academicYear) => memberships.some((item) => item.studentId === studentId && item.academicYear === academicYear && item.status === "Aktif" && classes.some((classItem) => classItem.id === item.classId && classItem.status === "Aktif"));
  const assigned = new Set(students.filter((student) => classes.some((item) => hasActiveMembership(student.id, item.academicYear))).map((student) => student.id));
  const totalAssigned = activeClasses.reduce((sum, item) => sum + members(item.id).length, 0);
  const close = () => { setMode(""); setSelected(null); setErrors({}); setStudentSearch(""); };
  const openAdd = () => { setSelected(null); setForm(emptyForm); setErrors({}); setMode("form"); };
  const openEdit = (item) => { setSelected(item); setForm({ ...item, homeroomTeacherId: item.homeroomTeacherId ? String(item.homeroomTeacherId) : "" }); setErrors({}); setMode("form"); };
  const save = (event) => {
    event.preventDefault();
    const result = schema.safeParse(form);
    const next = result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message]));
    if (classes.some((item) => item.id !== selected?.id && item.name.toLowerCase() === form.name.trim().toLowerCase() && item.gradeLevel === form.gradeLevel && item.academicYear === form.academicYear)) next.name = "Kelas dengan tingkat dan tahun ajaran ini sudah ada.";
    const teacher = teachers.find((item) => String(item.id) === form.homeroomTeacherId);
    if (!teacher || teacher.status !== "Aktif") next.homeroomTeacherId = "Pilih guru yang berstatus aktif.";
    if (form.status === "Aktif" && classes.some((item) => item.id !== selected?.id && item.status === "Aktif" && item.academicYear === form.academicYear && String(item.homeroomTeacherId) === form.homeroomTeacherId)) next.homeroomTeacherId = "Guru sudah menjadi wali kelas aktif pada tahun ajaran ini.";
    if (selected && members(selected.id).length && (selected.academicYear !== form.academicYear || selected.name !== form.name.trim())) next.name = "Kelas yang memiliki siswa tidak dapat diganti nama atau tahun ajarannya. Keluarkan anggota dahulu.";
    if (Object.keys(next).length) { setErrors(next); return; }
    const record = { id: selected?.id || `class-${crypto.randomUUID()}`, name: form.name.trim(), gradeLevel: form.gradeLevel, academicYear: form.academicYear.trim(), homeroomTeacherId: teacher.id, status: form.status };
    setClasses((items) => selected ? items.map((item) => item.id === selected.id ? record : item) : [...items, record]);
    setNotice(selected ? "Data kelas diperbarui pada demo." : "Kelas ditambahkan pada demo."); close();
  };
  const toggleStatus = (item) => {
    if (item.status === "Nonaktif" && (!item.homeroomTeacherId || teachers.find((teacher) => teacher.id === item.homeroomTeacherId)?.status !== "Aktif" || classes.some((entry) => entry.id !== item.id && entry.status === "Aktif" && entry.academicYear === item.academicYear && entry.homeroomTeacherId === item.homeroomTeacherId))) { setNotice("Tidak dapat mengaktifkan kelas: wali kelas harus aktif dan belum digunakan pada tahun ajaran sama."); return; }
    const value = item.status === "Aktif" ? "Nonaktif" : "Aktif";
    setClasses((items) => items.map((entry) => entry.id === item.id ? { ...entry, status: value } : entry)); setNotice(`${item.name} menjadi ${value}. Riwayat tetap tersimpan.`);
  };
  const confirmDelete = () => {
    if (memberships.some((item) => item.classId === pendingDelete.id)) setNotice("Kelas memiliki riwayat siswa; tidak dapat dihapus. Gunakan status Nonaktif.");
    else { setClasses((items) => items.filter((item) => item.id !== pendingDelete.id)); setNotice(`${pendingDelete.name} dihapus.`); }
    setPendingDelete(null);
  };
  const addStudent = (student) => {
    if (selected.status !== "Aktif" || memberships.some((item) => item.studentId === student.id && item.academicYear === selected.academicYear && item.status === "Aktif")) return;
    setMemberships((items) => [...items, { id: `membership-${crypto.randomUUID()}`, classId: selected.id, studentId: student.id, academicYear: selected.academicYear, status: "Aktif", startDate: today(), endDate: null }]); setNotice(`${student.name} ditambahkan ke kelas.`);
  };
  const removeStudent = (membership) => { setMemberships((items) => items.map((item) => item.id === membership.id ? { ...item, status: "Selesai", endDate: today() } : item)); setNotice(`${membership.student.name} dikeluarkan. Riwayat tetap tersimpan.`); };
  const available = students.filter((student) => !hasActiveMembership(student.id, selected?.academicYear) && (student.name.toLowerCase().includes(studentSearch.toLowerCase()) || student.nis.includes(studentSearch)));
  const reset = () => { setFilters({ grade: "Semua Tingkat", academicYear: "Semua Tahun Ajaran", status: "Semua Status" }); setSearch(""); };
  const filterFields = [
    ["grade", "Tingkat", [["Semua Tingkat", "Semua Tingkat"], ...["X", "XI", "XII"].map((item) => [item, item])]],
    ["academicYear", "Tahun ajaran", [["Semua Tahun Ajaran", "Semua Tahun Ajaran"], ...years.map((item) => [item, item])]],
    ["status", "Status", [["Semua Status", "Semua Status"], ["Aktif", "Aktif"], ["Nonaktif", "Nonaktif"]]],
  ];

  const actions = (item, mobile = false) => {
    const isActive = item.status === "Aktif";
    const statusTitle = `${isActive ? "Nonaktifkan" : "Aktifkan"} kelas`;

    return <ActionGroup mobile={mobile}>
      <ActionButton icon={Users} onClick={() => { setSelected(item); setMode("detail"); }} label={`Detail ${item.name}`} title="Detail kelas" />
      <ActionButton icon={Pencil} onClick={() => openEdit(item)} label={`Edit ${item.name}`} title="Edit kelas" variant="edit" />
      <ActionButton icon={GraduationCap} onClick={() => { setSelected(item); setMode("members"); }} label={`Kelola anggota ${item.name}`} title="Kelola anggota" variant="info" />
      <ActionButton icon={isActive ? UserX : UserRoundCheck} onClick={() => toggleStatus(item)} label={`${statusTitle} ${item.name}`} title={statusTitle} variant={isActive ? "deactivate" : "activate"} />
      <ActionButton icon={Trash2} onClick={() => setPendingDelete(item)} label={`Hapus ${item.name}`} title="Hapus kelas" variant="danger" />
    </ActionGroup>;
  };

  return <div className="space-y-6">
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><div><h1 className="text-2xl font-bold text-blue-950">Manajemen Kelas</h1><p className="mt-1 text-sm text-slate-500">Kelola rombongan belajar, wali kelas, dan anggota siswa.</p></div><button type="button" onClick={openAdd} aria-label="Tambah kelas" className="inline-flex h-11 w-11 self-end items-center justify-center rounded-lg bg-blue-900 text-white sm:h-auto sm:w-auto sm:gap-2 sm:px-5 sm:py-3"><Plus size={18} /><span className="hidden sm:inline">Tambah Kelas</span></button></header>
    <Notice message={notice} onDismiss={() => setNotice("")} />
    <div className="grid grid-cols-2 gap-2.5 sm:gap-4 xl:grid-cols-4">{[["Total Kelas", classes.length, "Seluruh tahun ajaran", BookUser], ["Total Siswa", students.length, `${students.length - assigned.size} belum ditempatkan`, Users], ["Total Wali Kelas", new Set(activeClasses.map((item) => item.homeroomTeacherId).filter(Boolean)).size, "Wali kelas aktif", UserRound], ["Rata-rata Siswa", activeClasses.length ? (totalAssigned / activeClasses.length).toFixed(1) : "0.0", "Per kelas aktif", GraduationCap]].map(([title, value, detail, Icon]) => <article key={title} className="flex min-w-0 flex-col rounded-xl border border-blue-200 bg-gradient-to-br from-blue-50 via-white to-sky-100 p-3 shadow-sm sm:p-5"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-700 text-white sm:h-11 sm:w-11"><Icon size={18} /></span><div className="mt-2 min-w-0 sm:mt-4"><p className="break-words text-xs font-medium leading-tight text-slate-600 sm:text-sm">{title}</p><p className="mt-1 text-2xl font-bold tabular-nums text-blue-950 sm:mt-2 sm:text-3xl">{value}</p><p className="mt-0.5 break-words text-[11px] leading-tight text-slate-500 sm:mt-1 sm:text-xs">{detail}</p></div></article>)}</div>
    <section className="@container rounded-xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-200 p-3 sm:p-5">
        <h2 className="font-bold text-blue-950">Daftar Kelas</h2>
        <p className="mt-1 text-sm text-slate-500">Cari dan filter kelas berdasarkan tingkat, tahun ajaran, dan status.</p>
        <div className="mt-4 flex gap-2">
          <div className="relative min-w-0 flex-1">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="search" aria-label="Cari nama kelas" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama kelas..." className={`${fieldClass} pl-10`} />
          </div>
          <button type="button" aria-expanded={filterOpen} aria-controls="class-filter-panel" onClick={() => setFilterOpen((open) => !open)} className={secondaryButton}>
            <SlidersHorizontal size={17} /> Filter{activeFilterCount > 0 && <span className="ml-1.5 rounded-full bg-[#DBEAFE] px-1.5 py-0.5 text-[10px] font-bold text-[#1E3A8A]">{activeFilterCount}</span>}
          </button>
        </div>
        <div id="class-filter-panel" hidden={!filterOpen} className="mt-2 rounded-lg border border-slate-200 bg-[#F1F5F9] p-3">
          <div className="grid gap-3 min-[400px]:grid-cols-2 @min-[48rem]:grid-cols-3">
            {filterFields.map(([key, label, options]) => (
              <label key={key} className="text-sm font-semibold text-slate-700">
                {label}
                <select value={filters[key]} onChange={(event) => setFilters({ ...filters, [key]: event.target.value })} className={`${fieldClass} mt-1 font-normal`}>
                  {options.map(([value, text]) => (
                    <option key={value} value={value}>{text}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <button type="button" onClick={reset} disabled={!activeFilterCount && !search} className="mt-2 min-h-11 text-sm font-semibold text-[#1E3A8A] disabled:text-slate-500 font-medium">
            Reset Filter
          </button>
        </div>
      </div>

    <div className="hidden overflow-x-auto lg:block">
      <table className="w-full min-w-[1050px] table-fixed text-left text-sm">
        <colgroup><col className="w-[5%]" /><col className="w-[12%]" /><col className="w-[8%]" /><col className="w-[12%]" /><col className="w-[19%]" /><col className="w-[11%]" /><col className="w-[10%]" /><col className="w-[23%]" /></colgroup>
        <thead className="bg-slate-50 text-slate-600"><tr>
          <th scope="col" className="px-5 py-4">No.</th>
          <th scope="col" className="px-5 py-4">Nama Kelas</th>
          <th scope="col" className="px-5 py-4 text-center">Tingkat</th>
          <th scope="col" className="whitespace-nowrap px-5 py-4">Tahun Ajaran</th>
          <th scope="col" className="px-5 py-4">Wali Kelas</th>
          <th scope="col" className="whitespace-nowrap px-5 py-4 text-center">Jumlah Siswa</th>
          <th scope="col" className="px-5 py-4 text-center">Status</th>
          <th scope="col" className="px-5 py-4 text-center">Aksi</th>
        </tr></thead>
        <tbody className="divide-y divide-slate-100">{filtered.map((item, index) => <tr key={item.id} className="hover:bg-slate-50">
          <td className="px-5 py-4 text-slate-500">{index + 1}</td>
          <td className="break-words px-5 py-4 font-semibold text-slate-800">{item.name}</td>
          <td className="px-5 py-4 text-center text-slate-600">{item.gradeLevel}</td>
          <td className="whitespace-nowrap px-5 py-4 text-slate-600">{item.academicYear}</td>
          <td className="break-words px-5 py-4 text-slate-600">{teacherName(item.homeroomTeacherId)}</td>
          <td className="px-5 py-4 text-center text-slate-600">{members(item.id).length}</td>
          <td className="px-5 py-4 text-center"><span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${item.status === "Aktif" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>{item.status}</span></td>
          <td className="px-2 py-4">{actions(item)}</td>
        </tr>)}{!filtered.length && <tr><td colSpan="8" className="px-5 py-10 text-center text-slate-500">Data kelas tidak ditemukan.</td></tr>}</tbody>
      </table>
    </div>
    <div className="grid gap-3 p-3 sm:grid-cols-2 lg:hidden">
      {filtered.map((item) => <article key={item.id} className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0"><h3 className="break-words font-semibold text-slate-900">{item.name}</h3><p className="mt-1 text-sm text-slate-500">Tingkat {item.gradeLevel} · {item.academicYear}</p></div>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${item.status === "Aktif" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>{item.status}</span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 border-t border-slate-100 pt-3 min-[360px]:grid-cols-2">
          <div className="min-w-0"><p className="text-xs text-slate-500">Wali kelas</p><p className="mt-0.5 break-words text-sm font-medium text-slate-800">{teacherName(item.homeroomTeacherId)}</p></div>
          <div className="min-w-0"><p className="text-xs text-slate-500">Jumlah siswa</p><p className="mt-0.5 text-sm font-medium text-slate-800">{members(item.id).length} siswa</p></div>
        </div>
        <div className="mt-3 border-t border-slate-100 pt-2">{actions(item, true)}</div>
      </article>)}
      {!filtered.length && <p className="col-span-full rounded-xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">Data kelas tidak ditemukan.</p>}
    </div>
    <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">Menampilkan {filtered.length} dari {classes.length} kelas.</div></section>

    {mode && <AdminDialog onClose={close} titleId="class-dialog-title" className="max-w-2xl p-5 sm:p-6">
      <div className="mb-5 flex items-start justify-between gap-3">
        <h2 id="class-dialog-title" className="min-w-0 break-words text-lg font-bold text-blue-950">{mode === "form" ? (selected ? "Edit Kelas" : "Tambah Kelas") : `${mode === "detail" ? "Detail" : "Kelola Anggota"} ${selected.name}`}</h2>
        <button type="button" onClick={close} aria-label="Tutup dialog" className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"><X size={20} /></button>
      </div>
      {mode === "form" ? <form noValidate onSubmit={save} className="space-y-4">
        {[
          ["name", "Nama kelas"], ["gradeLevel", "Tingkat", ["X", "XI", "XII"]], ["academicYear", "Tahun ajaran"],
          ["homeroomTeacherId", "Wali kelas", [["", "Belum ditentukan"], ...teachers.filter((teacher) => teacher.status === "Aktif" && (form.status !== "Aktif" || !classes.some((item) => item.id !== selected?.id && item.status === "Aktif" && item.academicYear === form.academicYear.trim() && item.homeroomTeacherId === teacher.id))).map((teacher) => [String(teacher.id), teacher.name])]],
          ["status", "Status", ["Aktif", "Nonaktif"]],
        ].map(([field, label, options]) => {
          const props = { id: `class-${field}`, value: form[field], onChange: (event) => setForm({ ...form, [field]: event.target.value }), "aria-invalid": Boolean(errors[field]), "aria-describedby": errors[field] ? `class-${field}-error` : undefined, className: "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm" };
          return <div key={field}><label htmlFor={props.id} className="text-sm font-semibold text-slate-700">{label}</label>
            {options ? <select {...props}>{options.map((option) => {
              const [value, text] = Array.isArray(option) ? option : [option, option];
              return <option value={value} key={value}>{text}</option>;
            })}</select> : <input {...props} placeholder={field === "name" ? "Contoh: X TAV 1" : "2026/2027"} />}
            {errors[field] && <p id={`class-${field}-error`} role="alert" className="mt-1 text-sm text-red-700">{errors[field]}</p>}
          </div>;
        })}
        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button type="button" onClick={close} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Batal</button>
          <button type="submit" className="rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800">Simpan</button>
        </div>
      </form> : <>
        <p className="text-sm text-slate-600">Tingkat {selected.gradeLevel} · {selected.academicYear} · {selected.status}</p>
        <p className="mt-1 text-sm text-slate-600">Wali kelas: {teacherName(selected.homeroomTeacherId)}</p>
        {mode === "members" && (selected.status === "Aktif" ? <section className="mt-5">
          <h3 className="font-semibold text-slate-800">Tambah anggota</h3>
          <input aria-label="Cari siswa berdasarkan nama atau NIS" value={studentSearch} onChange={(event) => setStudentSearch(event.target.value)} placeholder="Cari nama atau NIS..." className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
          <ul className="mt-2 max-h-48 divide-y divide-slate-100 overflow-y-auto">{available.map((student) => <li key={student.id} className="flex flex-wrap items-center justify-between gap-2 p-2 text-sm"><span>{student.name} · {student.nis}</span><button type="button" onClick={() => addStudent(student)} aria-label={`Tambah ${student.name}`} className="rounded-lg bg-blue-50 px-3 py-2 font-semibold text-blue-800">Tambah</button></li>)}</ul>
          {!available.length && <p className="py-3 text-sm text-slate-500">Tidak ada siswa yang dapat ditambahkan.</p>}
        </section> : <p className="mt-4 rounded-lg bg-slate-100 p-3 text-sm text-slate-700">Kelas nonaktif tidak dapat menerima anggota baru.</p>)}
        <h3 className="mt-5 font-semibold text-slate-800">Anggota kelas ({members(selected.id).length})</h3>
        {members(selected.id).length ? <div className="mt-2 overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50"><tr><th className="p-2">NIS</th><th className="p-2">Nama</th><th className="p-2">Jenis kelamin</th><th className="p-2">Aksi</th></tr></thead>
          <tbody className="divide-y divide-slate-100">{members(selected.id).map((membership) => <tr key={membership.id}>
            <td className="p-2">{membership.student.nis}</td><td className="p-2">{membership.student.name}</td><td className="p-2">{membership.student.gender}</td>
            <td className="p-2">{mode === "detail" ? <button type="button" onClick={() => setMode("members")} className="text-blue-800">Kelola</button> : <button type="button" onClick={() => removeStudent(membership)} aria-label={`Keluarkan ${membership.student.name}`} className="rounded-lg p-2 text-red-700 hover:bg-red-50">Keluarkan</button>}</td>
          </tr>)}</tbody>
        </table></div> : <p className="mt-2 text-sm text-slate-500">Belum ada anggota kelas.</p>}
        {mode === "detail" && <button type="button" onClick={() => setMode("members")} className="mt-4 rounded-lg bg-blue-900 px-4 py-2 text-sm font-semibold text-white">Kelola anggota</button>}
      </>}
    </AdminDialog>}

    {pendingDelete && <AdminDialog onClose={() => setPendingDelete(null)} titleId="delete-class-title" className="max-w-md p-5 sm:p-6">
      <AlertTriangle size={24} className="mb-3 text-amber-700" />
      <h2 id="delete-class-title" className="text-lg font-bold text-blue-950">Hapus {pendingDelete.name}?</h2>
      <p className="mt-2 text-sm text-slate-600">Hanya kelas yang belum pernah memiliki anggota yang dapat dihapus.</p>
      <div className="mt-5 flex justify-end gap-3"><button type="button" onClick={() => setPendingDelete(null)} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold">Batal</button><button type="button" onClick={confirmDelete} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white">Hapus kelas</button></div>
    </AdminDialog>}
  </div>;
}

export default ManajemenKelas;

