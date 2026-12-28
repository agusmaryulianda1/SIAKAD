import { useCallback, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CalendarDays,
  Check,
  ClipboardCheck,
  Clock3,
  Eye,
  FileClock,
  Search,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import AdminDialog from "../../components/admin/AdminDialog";
import Notice from "../../components/Notice";
import {
  attendanceStatuses,
  attendanceStatusStyles,
  formatAttendanceDate,
  formatDateTime,
} from "../../data/attendance";

const fieldClass =
  "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-blue-100";
const buttonClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50";
const primaryClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#1E3A8A] px-4 text-sm font-semibold text-white disabled:opacity-50";
const blankFilters = {
  classId: "",
  subjectId: "",
  teacherId: "",
  status: "",
  dateFrom: "",
  dateTo: "",
  semester: "",
  academicYear: "",
};

function DataAbsensi() {
  const { 
    students, 
    teachers, 
    classes, 
    subjects, 
    sessions, 
    memberships,
    attendance, 
    setAttendance,
    setAttendanceHistory 
  } = useOutletContext();
  
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(blankFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [correction, setCorrection] = useState({ status: "", reason: "" });
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState("");

  const find = (list, id) =>
    list.find((item) => String(item.id) === String(id));

  const resolveStudentClass = useCallback((student, session) => {
    const sessionClass = find(classes, session?.classId);
    if (sessionClass) return sessionClass;

    const activeMembership = memberships.find(
      (item) =>
        String(item.studentId) === String(student.id) &&
        item.status === "Aktif",
    );
    const membershipClass = activeMembership
      ? find(classes, activeMembership.classId)
      : undefined;

    return membershipClass || classes.find((item) => item.name === student.className);
  }, [classes, memberships]);

  const joined = useMemo(
    () =>
      attendance
        .map((record) => {
          const session = find(sessions, record.sessionId);
          const student = find(students, record.studentId);
          return {
            ...record,
            session,
            student,
            class: resolveStudentClass(student, session),
            subject: session && find(subjects, session.subjectId),
            teacher: session && find(teachers, session.teacherId),
          };
        })
        .filter((item) => item.session && item.student),
    [attendance, sessions, students, teachers, classes, subjects, memberships, resolveStudentClass],
  );

  const saveCorrection = () => {
    const { record, status, reason } = pending;
    
    // Update shared attendance state
    setAttendance((items) =>
      items.map((item) =>
        item.id === record.id ? { ...item, status, notes: reason } : item,
      ),
    );

    // Update shared history state
    setAttendanceHistory((items) => [
      ...items,
      {
        id: `history-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`}`,
        attendanceId: record.id,
        oldStatus: record.status,
        newStatus: status,
        reason,
        changedBy: "Admin",
        changedAt: formatDateTime(),
      },
    ]);
    
    setPending(null);
    setDialog(null);
    setNotice(`Status ${record.student.name} diperbarui menjadi ${status}.`);
  };

  const sessionRows = (id) => joined.filter((item) => item.session.id === id);
  const years = [...new Set(sessions.map((item) => item.academicYear))];
  const filtered = useMemo(
    () =>
      joined.filter((item) => {
        const needle = query.toLowerCase().trim();
        return (
          (!needle ||
            item.student.name.toLowerCase().includes(needle) ||
            item.student.nis.includes(needle)) &&
          (!filters.classId || item.session.classId === filters.classId) &&
          (!filters.subjectId ||
            item.session.subjectId === filters.subjectId) &&
          (!filters.teacherId ||
            String(item.session.teacherId) === filters.teacherId) &&
          (!filters.status || item.status === filters.status) &&
          (!filters.dateFrom || item.session.date >= filters.dateFrom) &&
          (!filters.dateTo || item.session.date <= filters.dateTo) &&
          (!filters.semester || item.session.semester === filters.semester) &&
          (!filters.academicYear ||
            item.session.academicYear === filters.academicYear)
        );
      }),
    [joined, query, filters],
  );
  const pageSize = 8,
    pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const rows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const setFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };
  const reset = () => {
    setFilters(blankFilters);
    setQuery("");
    setPage(1);
  };
  const activeCount = Object.values(filters).filter(Boolean).length;
  const stats = [
    ["Total Kehadiran", filtered.length, ClipboardCheck],
    ["Hadir", filtered.filter((item) => item.status === "Hadir").length, Check],
    [
      "Terlambat",
      filtered.filter((item) => item.status === "Terlambat").length,
      Clock3,
    ],
    [
      "Tidak Hadir",
      filtered.filter((item) => ["Izin", "Sakit", "Alpa"].includes(item.status))
        .length,
      Users,
    ],
  ];
  const openCorrection = (record) => {
    setCorrection({ status: record.status, reason: "" });
    setDialog({ type: "correction", record });
  };
  const submitCorrection = (event) => {
    event.preventDefault();
    if (!correction.status || !correction.reason.trim()) return;
    setPending({
      ...correction,
      reason: correction.reason.trim(),
      record: dialog.record,
    });
    setDialog({ type: "confirm" });
  };


  const selectedSession = dialog?.session,
    selectedRecord = dialog?.record;
  const summary = selectedSession
    ? Object.fromEntries(
        attendanceStatuses.map((status) => [
          status,
          sessionRows(selectedSession.id).filter(
            (item) => item.status === status,
          ).length,
        ]),
      )
    : {};

  return (
    <div className="min-w-0 space-y-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-blue-950 sm:text-3xl">
            Data Absensi
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Kelola dan pantau data kehadiran siswa berdasarkan sesi
            pembelajaran.
          </p>
        </div>
        <span className="flex w-fit items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-900">
          <CalendarDays size={15} /> Tahun ajaran {years[0] || "Belum tersedia"}
        </span>
      </header>
      <Notice message={notice} onDismiss={() => setNotice("")} />
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map(([label, value, Icon]) => (
          <article
            key={label}
            className="rounded-xl border border-blue-200 bg-blue-50 p-3 sm:p-4"
          >
            <div className="flex justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-700 sm:text-sm">
                  {label}
                </p>
                <p className="mt-2 text-2xl font-bold tabular-nums text-blue-950 sm:text-3xl">
                  {value}
                </p>
              </div>
              <Icon size={19} className="text-blue-800" />
            </div>
            <p className="mt-1 text-[11px] text-slate-600">
              Sesuai filter aktif
            </p>
          </article>
        ))}
      </section>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-3 sm:p-5">
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-bold text-blue-950">Catatan Kehadiran</h2>
                <p className="mt-1 text-sm text-slate-600">
                  {filtered.length} catatan ditemukan
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="relative min-w-0 flex-1 sm:w-64">
                  <span className="sr-only">Cari nama siswa atau NIS</span>
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Cari nama siswa / NIS..."
                    className={`${fieldClass} pl-10`}
                  />
                </label>
                <select
                  value={filters.classId}
                  onChange={(event) => setFilter("classId", event.target.value)}
                  className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#1E3A8A]"
                >
                  <option value="">Semua Kelas</option>
                  {classes.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
                <select
                  value={filters.status}
                  onChange={(event) => setFilter("status", event.target.value)}
                  className="h-11 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#1E3A8A]"
                >
                  <option value="">Semua Status</option>
                  {attendanceStatuses.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setFilterOpen((open) => !open)}
                  aria-expanded={filterOpen}
                  className={buttonClass}
                >
                  <SlidersHorizontal size={17} /> Filter Lanjutan
                  {activeCount > 0 && (
                    <span className="rounded-full bg-blue-100 px-1.5 text-xs text-blue-900">
                      {activeCount}
                    </span>
                  )}
                </button>
              </div>
            </div>
            <div
              hidden={!filterOpen}
              className="mt-2 grid grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 min-[420px]:grid-cols-2 xl:grid-cols-5"
            >
              {[
                [
                  "subjectId",
                  "Mata Pelajaran",
                  subjects.map((item) => [item.id, item.name]),
                ],
                [
                  "teacherId",
                  "Guru Pengampu",
                  teachers.map((item) => [item.id, item.name]),
                ],
                [
                  "semester",
                  "Semester",
                  [
                    ["Ganjil", "Ganjil"],
                    ["Genap", "Genap"],
                  ],
                ],
                [
                  "academicYear",
                  "Tahun Ajaran",
                  years.map((item) => [item, item]),
                ],
              ].map(([key, label, options]) => (
                <label key={key} className="text-xs font-semibold text-slate-700">
                  {label}
                  <select
                    value={filters[key]}
                    onChange={(event) => setFilter(key, event.target.value)}
                    className={`${fieldClass} mt-1 font-normal`}
                  >
                    <option value="">Semua {label}</option>
                    {options.map(([value, text]) => (
                      <option key={value} value={value}>
                        {text}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label className="text-xs font-semibold text-slate-700">
                Dari tanggal
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(event) => setFilter("dateFrom", event.target.value)}
                  className={`${fieldClass} mt-1`}
                />
              </label>
              <label className="text-xs font-semibold text-slate-700">
                Sampai tanggal
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(event) => setFilter("dateTo", event.target.value)}
                  className={`${fieldClass} mt-1`}
                />
              </label>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={reset}
                  className="min-h-11 text-sm font-semibold text-blue-900 underline underline-offset-4 hover:text-blue-950"
                >
                  Reset Semua Filter
                </button>
              </div>
            </div>
          </div>
        </div>
        {rows.length === 0 ? (
          <div className="px-5 py-14 text-center">
            <ClipboardCheck className="mx-auto text-slate-400" size={34} />
            <h3 className="mt-3 font-semibold text-slate-800">
              Data absensi tidak ditemukan
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Coba ubah kata pencarian atau reset filter.
            </p>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-295 table-fixed text-left text-sm">
                <colgroup>
                  <col className="w-14" />
                  <col className="w-33" />
                  <col className="w-55" />
                  <col className="w-35" />
                  <col className="w-52.5" />
                  <col className="w-47.5" />
                  <col className="w-27.5" />
                  <col className="w-32.5" />
                  <col className="w-37.5" />
                </colgroup>
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                  <tr className="h-12">
                    <th className="px-4 py-3 text-center font-semibold">No.</th>
                    <th className="px-4 py-3 font-semibold">Tanggal</th>
                    <th className="px-4 py-3 font-semibold">Siswa</th>
                    <th className="px-4 py-3 font-semibold">Kelas</th>
                    <th className="px-4 py-3 font-semibold">Mata Pelajaran</th>
                    <th className="px-4 py-3 font-semibold">Guru</th>
                    <th className="px-4 py-3 text-center font-semibold">Jam Scan</th>
                    <th className="px-4 py-3 text-center font-semibold">Status</th>
                    <th className="px-4 py-3 text-center font-semibold">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((item, index) => (
                    <tr key={item.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-center align-middle tabular-nums text-slate-500">
                        {(page - 1) * pageSize + index + 1}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 align-middle">
                        {formatAttendanceDate(item.session.date)}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <div className="min-w-0">
                          <b className="block truncate font-semibold text-slate-900">{item.student.name}</b>
                          <small className="block truncate text-slate-500">NIS {item.student.nis}</small>
                        </div>
                      </td>
                      <td className="px-4 py-3 align-middle">{item.class?.name || "—"}</td>
                      <td className="px-4 py-3 align-middle">
                        <div className="truncate" title={item.subject?.name}>{item.subject?.name || "—"}</div>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <div className="truncate" title={item.teacher?.name}>{item.teacher?.name || "—"}</div>
                      </td>
                      <td className="px-4 py-3 text-center align-middle tabular-nums">
                        {item.attendanceTime || "—"}
                      </td>
                      <td className="px-4 py-3 text-center align-middle">
                        <span
                          className={`inline-flex min-w-22 justify-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${attendanceStatusStyles[item.status]}`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 p-1">
                          <button
                            type="button"
                            onClick={() =>
                              setDialog({ type: "detail", record: item })
                            }
                            className="grid size-9 place-items-center rounded-md border border-blue-200 bg-white text-blue-700 transition-colors hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-200"
                             aria-label="Lihat detail absensi"
                            title="Detail"
                          >
                            <Eye size={17} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setDialog({
                                type: "session",
                                session: item.session,
                              })
                            }
                            className="grid size-9 place-items-center rounded-md border border-slate-200 bg-white text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-200"
                             aria-label="Lihat detail sesi"
                            title="Sesi"
                          >
                            <Users size={17} />
                          </button>
                          <button
                            type="button"
                            onClick={() => openCorrection(item)}
                            className="grid size-9 place-items-center rounded-md border border-amber-200 bg-white text-amber-700 transition-colors hover:bg-amber-50 focus:outline-none focus:ring-2 focus:ring-amber-200"
                             aria-label="Koreksi status absensi"
                            title="Koreksi"
                          >
                            <FileClock size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="divide-y divide-slate-100 md:hidden">
              {rows.map((item) => (
                <article key={item.id} className="p-4">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <b>{item.student.name}</b>
                      <p className="text-xs text-slate-500">
                        {item.student.nis} · {item.class?.name}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${attendanceStatusStyles[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-slate-800">
                    {item.subject?.name}
                  </p>
                  <div className="mt-1 text-xs text-slate-500">
                    {formatAttendanceDate(item.session.date)} · Scan{" "}
                    {item.attendanceTime || "—"}
                  </div>
                  <div className="mt-3 flex gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        setDialog({ type: "detail", record: item })
                      }
                      className={`${buttonClass} flex-1`}
                    >
                      <Eye size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDialog({ type: "session", session: item.session })
                      }
                      className={`${buttonClass} flex-1`}
                    >
                      <Users size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => openCorrection(item)}
                      className={`${buttonClass} flex-1`}
                    >
                      <FileClock size={16} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <footer className="flex flex-col gap-3 border-t border-slate-200 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
              <span className="text-xs text-slate-600">
                Halaman {page} dari {pageCount}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((p) => p - 1)}
                  className={buttonClass}
                >
                  Sebelumnya
                </button>
                <button
                  disabled={page >= pageCount}
                  onClick={() => setPage((p) => p + 1)}
                  className={buttonClass}
                >
                  Berikutnya
                </button>
              </div>
            </footer>
          </>
        )}
      </section>

      {dialog?.type === "detail" && selectedRecord && (
        <AdminDialog onClose={() => setDialog(null)} titleId="detail-title" className="max-w-2xl">
          <div className="p-5">
            <h3 id="detail-title" className="text-lg font-bold text-blue-950">
              Detail Absensi Siswa
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-500 uppercase text-[10px] tracking-wider">
                    Siswa
                  </p>
                  <p className="mt-1 font-bold text-slate-900 text-base">
                    {selectedRecord.student.name}
                  </p>
                  <p className="text-slate-600">
                    NIS {selectedRecord.student.nis} ·{" "}
                    {selectedRecord.class?.name}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-500 uppercase text-[10px] tracking-wider">
                    Mata Pelajaran
                  </p>
                  <p className="mt-1 font-medium text-slate-900">
                    {selectedRecord.subject?.name}
                  </p>
                  <p className="text-slate-600">
                    Guru: {selectedRecord.teacher?.name}
                  </p>
                </div>
              </div>
              <div className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold text-slate-500 uppercase text-[10px] tracking-wider">
                    Sesi Pembelajaran
                  </p>
                  <p className="mt-1 text-slate-900">
                    {formatAttendanceDate(selectedRecord.session.date)}
                  </p>
                  <p className="text-slate-600">
                    {selectedRecord.session.startTime} —{" "}
                    {selectedRecord.session.endTime}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-slate-500 uppercase text-[10px] tracking-wider">
                    Status Kehadiran
                  </p>
                  <div className="mt-1.5 flex items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ring-inset ${attendanceStatusStyles[selectedRecord.status]}`}
                    >
                      {selectedRecord.status}
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {selectedRecord.attendanceTime
                        ? `Scan pukul ${selectedRecord.attendanceTime}`
                        : "Tidak ada catatan scan"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            {selectedRecord.notes && (
              <div className="mt-6 rounded-lg bg-slate-50 p-3 text-sm border border-slate-200">
                <p className="font-semibold text-slate-700">Keterangan:</p>
                <p className="mt-1 text-slate-600 italic">
                  "{selectedRecord.notes}"
                </p>
              </div>
            )}
            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={() => setDialog(null)}
                className={buttonClass}
              >
                Tutup
              </button>
            </div>
          </div>
        </AdminDialog>
      )}
      {dialog?.type === "session" && (
        <AdminDialog
          onClose={() => setDialog(null)}
          titleId="session-title"
          className="max-w-2xl"
        >
          <div className="p-5">
            <h3 id="session-title" className="text-lg font-bold text-blue-950">
              Detail Sesi Pembelajaran
            </h3>
            <div className="mt-4 rounded-xl border border-slate-200 p-4 bg-slate-50/50">
              <p className="text-sm font-bold text-blue-900">
                {selectedSession.academicYear} · Semester{" "}
                {selectedSession.semester}
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {find(subjects, selectedSession.subjectId)?.name}
              </p>
              <p className="text-sm text-slate-600">
                {find(classes, selectedSession.classId)?.name} ·{" "}
                {find(teachers, selectedSession.teacherId)?.name}
              </p>
              <div className="mt-4 grid grid-cols-5 gap-2">
                {attendanceStatuses.map((s) => (
                  <div
                    key={s}
                    className="text-center p-2 rounded-lg bg-white border border-slate-200"
                  >
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                      {s}
                    </p>
                    <p className="mt-1 text-lg font-bold text-slate-900">
                      {summary[s]}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6">
              <h4 className="text-sm font-bold text-slate-800 mb-3">
                Daftar Siswa ({sessionRows(selectedSession.id).length})
              </h4>
              <div className="max-h-60 overflow-y-auto rounded-lg border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2">Nama Siswa</th>
                      <th className="px-3 py-2 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sessionRows(selectedSession.id).map((r) => (
                      <tr key={r.id}>
                        <td className="px-3 py-2">
                          <b>{r.student.name}</b>
                          <br />
                          <span className="text-slate-500">
                            {r.attendanceTime || "—"}
                          </span>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span
                            className={`inline-block w-20 rounded-full py-0.5 font-semibold ring-1 ring-inset ${attendanceStatusStyles[r.status]}`}
                          >
                            {r.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setDialog(null)}
                className={buttonClass}
              >
                Tutup
              </button>
            </div>
          </div>
        </AdminDialog>
      )}

      {dialog?.type === "correction" && selectedRecord && (
        <AdminDialog
          onClose={() => setDialog(null)}
          titleId="correction-title"
          className="max-w-md"
        >
          <form onSubmit={submitCorrection} className="p-5">
            <h3
              id="correction-title"
              className="text-lg font-bold text-blue-950"
            >
              Koreksi Status Absensi
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Mengoreksi status kehadiran <b>{selectedRecord.student.name}</b>{" "}
              pada mata pelajaran <b>{selectedRecord.subject?.name}</b>.
            </p>
            <div className="mt-5 space-y-4">
              <label className="block text-sm font-bold text-slate-700">
                Status Baru
                <select
                  value={correction.status}
                  onChange={(e) =>
                    setCorrection({ ...correction, status: e.target.value })
                  }
                  className={`${fieldClass} mt-1`}
                  required
                >
                  {attendanceStatuses.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-bold text-slate-700">
                Alasan Koreksi
                <textarea
                  value={correction.reason}
                  onChange={(e) =>
                    setCorrection({ ...correction, reason: e.target.value })
                  }
                  placeholder="Contoh: Kesalahan sistem scan QR"
                  className={`${fieldClass} mt-1 h-24 py-2 resize-none`}
                  required
                />
              </label>
            </div>
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => setDialog(null)}
                className={`${buttonClass} flex-1`}
              >
                Batal
              </button>
              <button type="submit" className={`${primaryClass} flex-1`}>
                Lanjut
              </button>
            </div>
          </form>
        </AdminDialog>
      )}

      {dialog?.type === "confirm" && pending && (
        <AdminDialog
          onClose={() =>
            setDialog({ type: "correction", record: pending.record })
          }
          titleId="confirm-title"
          className="max-w-sm"
        >
          <div className="p-5 text-center">
            <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <FileClock size={24} />
            </div>
            <h3
              id="confirm-title"
              className="mt-4 text-lg font-bold text-blue-950"
            >
              Konfirmasi Koreksi
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Yakin ingin mengubah status <b>{pending.record.student.name}</b>{" "}
              menjadi <b>{pending.status}</b>? Tindakan ini akan dicatat dalam
              riwayat.
            </p>
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() =>
                  setDialog({ type: "correction", record: pending.record })
                }
                className={`${buttonClass} flex-1`}
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={saveCorrection}
                className={`${primaryClass} flex-1`}
              >
                Ya, Simpan
              </button>
            </div>
          </div>
        </AdminDialog>
      )}
    </div>
  );
}

export default DataAbsensi;
