import { useCallback, useMemo, useState } from "react";
import { AlertCircle,BookOpen,CheckCircle2,ClipboardCheck,Eye,Filter,History,Search,UsersRound,X,} from "lucide-react";
import { useOutletContext } from "react-router-dom";
import AdminDialog from "../../components/admin/AdminDialog";
import { formatAttendanceDate, formatDateTime } from "../../data/attendance";
import { teacherAssignments, teacherSessions } from "./guruSchedule";
import {ATTENDANCE_STATUSES,createAttendanceId,createHistoryId,findAttendance,findAssignmentForSession,getAttendanceSummary,getSessionStudents,sameId,} from "./presensiHelpers";

const initialFilters = {
  dateFrom: "",
  dateTo: "",
  subjectId: "",
  classId: "",
  semester: "",
  academicYear: "",
};

const statusLabels = {
  Hadir: "H",
  Terlambat: "T",
  Izin: "I",
  Sakit: "S",
  Alpa: "A",
  "Belum Presensi": "–",
};

const statusStyles = {
  Hadir: "bg-blue-50 text-blue-700 ring-blue-200",
  Terlambat: "bg-amber-50 text-amber-700 ring-amber-200",
  Izin: "bg-violet-50 text-violet-700 ring-violet-200",
  Sakit: "bg-sky-50 text-sky-700 ring-sky-200",
  Alpa: "bg-rose-50 text-rose-700 ring-rose-200",
  "Belum Presensi": "bg-slate-100 text-slate-500 ring-slate-200",
};

function completed(session) {
  return session?.completed === true || session?.status === "Selesai";
}

function dateLabel(value) {
  if (!value) return "–";
  try {
    return formatAttendanceDate(value);
  } catch {
    return value;
  }
}

function displayDateTime(value) {
  if (!value) return "–";
  const parsed = new Date(
    value.includes("T") ? value : value.replace(" ", "T"),
  );
  return Number.isNaN(parsed.getTime())
    ? value
    : parsed.toLocaleString("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      });
}

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap ring-1 ${
        statusStyles[status] || statusStyles["Belum Presensi"]
      }`}
    >
      <span aria-hidden="true">{statusLabels[status] || "–"}</span>
      {status}
    </span>
  );
}

function EmptyState({ children }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

function RiwayatAbsensi() {
  const data = useOutletContext();
  const {
    assignments,
    classes,
    subjects,
    sessions,
    students,
    memberships,
    attendance,
    attendanceHistory,
    setAttendance,
    setAttendanceHistory,
    currentTeacher,
    teacherId,
  } = data;

  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState(initialFilters);
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedSession, setSelectedSession] = useState(null);
  const [correction, setCorrection] = useState(null);
  const [historyTarget, setHistoryTarget] = useState(null);
  const [correctionStatus, setCorrectionStatus] = useState("Hadir");
  const [reason, setReason] = useState("");
  const [notice, setNotice] = useState("");

  const ownedAssignments = useMemo(
    () => teacherAssignments(assignments, teacherId),
    [assignments, teacherId],
  );
  const ownedSessions = useMemo(
    () =>
      teacherSessions({ sessions, assignments, teacherId }).filter(completed),
    [sessions, assignments, teacherId],
  );

  const subjectMap = useMemo(
    () => new Map((subjects || []).map((item) => [String(item.id), item.name])),
    [subjects],
  );
  const classMap = useMemo(
    () => new Map((classes || []).map((item) => [String(item.id), item.name])),
    [classes],
  );

  const subjectName = useCallback(
    (id) => subjectMap.get(String(id)) || "Mata pelajaran tidak ditemukan",
    [subjectMap],
  );
  const className = useCallback(
    (id) => classMap.get(String(id)) || "Kelas tidak ditemukan",
    [classMap],
  );

  const sessionRoster = (session) =>
    getSessionStudents({ students, memberships }, session);
  const validSession = (session) =>
    session &&
    completed(session) &&
    sameId(session.teacherId, teacherId) &&
    Boolean(findAssignmentForSession(assignments, session, teacherId));
  const sessionInfo = (session) => {
    const roster = sessionRoster(session);
    return {
      roster,
      summary: getAttendanceSummary(roster, attendance, session.id),
    };
  };

  const invalidDateRange =
    filters.dateFrom && filters.dateTo && filters.dateFrom > filters.dateTo;

  const rows = useMemo(() => {
    if (invalidDateRange) return [];
    return ownedSessions
      .map((session) => {
        const roster = getSessionStudents({ students, memberships }, session);
        const summary = getAttendanceSummary(roster, attendance, session.id);
        return {
          session,
          roster,
          summary,
          subjectName: subjectName(session.subjectId),
          className: className(session.classId),
        };
      })
      .filter(({ session, subjectName: name, className: group }) => {
        const textMatch =
          !query ||
          `${name} ${group}`.toLowerCase().includes(query.toLowerCase());
        return (
          textMatch &&
          (!filters.subjectId ||
            sameId(session.subjectId, filters.subjectId)) &&
          (!filters.classId || sameId(session.classId, filters.classId)) &&
          (!filters.semester || session.semester === filters.semester) &&
          (!filters.academicYear ||
            session.academicYear === filters.academicYear) &&
          (!filters.dateFrom || session.date >= filters.dateFrom) &&
          (!filters.dateTo || session.date <= filters.dateTo)
        );
      })
      .sort((left, right) =>
        right.session.date.localeCompare(left.session.date),
      );
  }, [
    invalidDateRange,
    ownedSessions,
    students,
    memberships,
    attendance,
    query,
    filters,
    subjectName,
    className,
  ]);

  const activeFilterCount = [
    query.trim(),
    filters.subjectId,
    filters.classId,
    filters.semester,
    filters.academicYear,
    filters.dateFrom,
    filters.dateTo,
  ].filter(Boolean).length;

  const filterOptions = (key) => [
    ...new Set(ownedAssignments.map((item) => item[key]).filter(Boolean)),
  ];

  const selected =
    selectedSession && validSession(selectedSession) ? selectedSession : null;
  const detail = selected ? sessionInfo(selected) : null;
  const attendanceRecord =
    correction && selected
      ? findAttendance(attendance, selected.id, correction.id)
      : null;
  const history = historyTarget?.attendanceId
    ? attendanceHistory
        .filter((item) => item.attendanceId === historyTarget.attendanceId)
        .sort((left, right) =>
          String(right.changedAt).localeCompare(String(left.changedAt)),
        )
    : [];

  function setFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function resetAllFilters() {
    setQuery("");
    setFilters(initialFilters);
  }

  function openDetail(session) {
    if (validSession(session)) {
      setSelectedSession(session);
      setNotice("");
    } else {
      setNotice("Sesi tidak ditemukan atau bukan tanggung jawab Guru ini.");
    }
  }

  function openCorrection(student) {
    if (
      !selected ||
      !detail.roster.some((item) => sameId(item.id, student.id))
    ) {
      return setNotice("Siswa tidak termasuk roster sesi ini.");
    }
    const existing = findAttendance(attendance, selected.id, student.id);
    setCorrection(student);
    setCorrectionStatus(existing?.status || "Hadir");
    setReason("");
    setNotice("");
  }

  function saveCorrection(event) {
    event.preventDefault();
    const trimmedReason = reason.trim();
    if (!selected || !validSession(selected)) {
      return setNotice("Sesi tidak valid atau bukan tanggung jawab Guru ini.");
    }
    if (!ATTENDANCE_STATUSES.includes(correctionStatus)) {
      return setNotice("Status absensi tidak valid.");
    }
    if (!trimmedReason) {
      return setNotice("Alasan koreksi wajib diisi.");
    }
    if (
      !correction ||
      !detail.roster.some((item) => sameId(item.id, correction.id))
    ) {
      return setNotice("Siswa tidak termasuk roster sesi ini.");
    }

    const existing = findAttendance(attendance, selected.id, correction.id);
    const record = existing
      ? {
          ...existing,
          status: correctionStatus,
          notes: trimmedReason,
          method: "Manual",
        }
      : {
          id: createAttendanceId(),
          studentId: correction.id,
          sessionId: selected.id,
          attendanceTime: "",
          status: correctionStatus,
          notes: trimmedReason,
          method: "Manual",
        };

    setAttendance((items) =>
      existing
        ? items.map((item) => (sameId(item.id, existing.id) ? record : item))
        : [...items, record],
    );
    setAttendanceHistory((items) => [
      ...items,
      {
        id: createHistoryId(),
        attendanceId: record.id,
        oldStatus: existing?.status || null,
        newStatus: correctionStatus,
        reason: trimmedReason,
        changedBy: currentTeacher?.name || "Guru Pengampu",
        changedAt: formatDateTime(),
      },
    ]);
    setCorrection(null);
    setNotice("Koreksi absensi berhasil disimpan.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-blue-950">Riwayat Absensi</h1>
          <p className="mt-1 max-w-2xl text-sm text-slate-500">
            Tinjau sesi pembelajaran yang telah selesai dan koreksi data absensi
            dengan alasan yang tercatat.
          </p>
        </div>
        {notice && (
          <div
            role="status"
            className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-sm text-blue-900"
          >
            <AlertCircle size={17} className="mt-0.5 shrink-0" />
            {notice}
          </div>
        )}
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          [ClipboardCheck, "Sesi selesai", ownedSessions.length],
          [
            UsersRound,
            "Siswa di roster",
            rows.reduce((sum, row) => sum + row.roster.length, 0),
          ],
          [
            CheckCircle2,
            "Hadir/Terlambat",
            rows.reduce(
              (sum, row) => sum + row.summary.Hadir + row.summary.Terlambat,
              0,
            ),
          ],
          [
            BookOpen,
            "Mata pelajaran",
            new Set(ownedSessions.map((item) => item.subjectId)).size,
          ],
        ].map(([Icon, label, value]) => (
          <div
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            key={label}
          >
            <Icon size={19} className="text-blue-700" aria-hidden="true" />
            <p className="mt-3 text-2xl font-bold text-blue-950 tabular-nums">
              {value}
            </p>
            <p className="text-xs text-slate-500">{label}</p>
          </div>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex h-11 w-full items-center sm:w-80 lg:w-96">
            <label htmlFor="riwayat-search" className="sr-only">
              Cari mata pelajaran atau kelas
            </label>
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="riwayat-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari mapel atau kelas..."
              className="h-full w-full rounded-xl border border-slate-300 bg-white pl-10 pr-3.5 text-sm leading-none text-slate-800 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              aria-expanded={filterOpen}
              aria-label="Toggle filter riwayat absensi"
              className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border px-4 text-sm font-medium transition ${
                filterOpen || activeFilterCount > 0
                  ? "border-blue-600 bg-blue-50 text-blue-700"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              <Filter size={16} aria-hidden="true" />
              <span>Filter</span>
              {activeFilterCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1.5 text-xs font-semibold text-white tabular-nums">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
              >
                <X size={15} aria-hidden="true" />
                Reset
              </button>
            )}
          </div>
        </div>

        {filterOpen && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-semibold text-slate-700">
                Mata Pelajaran
                <select
                  value={filters.subjectId}
                  onChange={(event) =>
                    setFilter("subjectId", event.target.value)
                  }
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Semua Mapel</option>
                  {filterOptions("subjectId").map((id) => (
                    <option value={id} key={id}>
                      {subjectName(id)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-slate-700">
                Kelas
                <select
                  value={filters.classId}
                  onChange={(event) => setFilter("classId", event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Semua Kelas</option>
                  {filterOptions("classId").map((id) => (
                    <option value={id} key={id}>
                      {className(id)}
                    </option>
                  ))}
                </select>
              </label>

              {["semester", "academicYear"].map((key) => (
                <label
                  className="text-xs font-semibold text-slate-700"
                  key={key}
                >
                  {key === "semester" ? "Semester" : "Tahun Ajaran"}
                  <select
                    value={filters[key]}
                    onChange={(event) => setFilter(key, event.target.value)}
                    className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Semua</option>
                    {filterOptions(key).map((value) => (
                      <option value={value} key={value}>
                        {value}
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
                  onChange={(event) =>
                    setFilter("dateFrom", event.target.value)
                  }
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                />
              </label>

              <label className="text-xs font-semibold text-slate-700">
                Sampai tanggal
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(event) => setFilter("dateTo", event.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                />
              </label>
            </div>

            {invalidDateRange && (
              <p className="mt-3 text-sm font-medium text-rose-700">
                Tanggal awal tidak boleh lebih besar daripada tanggal akhir.
              </p>
            )}
          </div>
        )}
      </section>

      {rows.length === 0 ? (
        <EmptyState>
          {ownedSessions.length
            ? "Riwayat presensi tidak ditemukan. Coba ubah pencarian atau reset filter."
            : "Belum ada sesi presensi yang selesai."}
        </EmptyState>
      ) : (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-270 table-fixed border-collapse text-left text-sm">
              <colgroup>
                <col className="w-32" />
                <col className="w-[22%]" />
                <col className="w-36" />
                <col className="w-32" />
                <col className="w-24" />
                <col className="w-28" />
                <col className="w-57.5" />
                <col className="w-36" />
              </colgroup>

              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                <tr>
                  <th className="px-4 py-3 whitespace-nowrap">Tanggal</th>
                  <th className="px-4 py-3">Mata Pelajaran</th>
                  <th className="px-4 py-3">Kelas</th>
                  <th className="px-4 py-3 text-center whitespace-nowrap">
                    Waktu
                  </th>
                  <th className="px-4 py-3 text-center whitespace-nowrap">
                    Semester
                  </th>
                  <th className="px-4 py-3 text-center whitespace-nowrap">
                    Roster
                  </th>
                  <th className="px-4 py-3 whitespace-nowrap">Ringkasan</th>
                  <th className="px-4 py-3 text-center whitespace-nowrap">
                    Aksi
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {rows.map(
                  ({
                    session,
                    roster,
                    summary,
                    subjectName: name,
                    className: group,
                  }) => (
                    <tr key={session.id} className="hover:bg-slate-50">
                      <td className="px-4 py-4 whitespace-nowrap tabular-nums">
                        {dateLabel(session.date)}
                      </td>
                      <td className="px-4 py-4 font-semibold text-slate-800">
                        <span className="block truncate" title={name}>
                          {name}
                        </span>
                      </td>
                      <td className="px-4 py-4">
                        <span className="block truncate" title={group}>
                          {group}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center whitespace-nowrap text-slate-600 tabular-nums">
                        {session.startTime || "–"}–{session.endTime || "–"}
                      </td>
                      <td className="px-4 py-4 text-center whitespace-nowrap">
                        {session.semester || "–"}
                      </td>
                      <td className="px-4 py-4 text-center whitespace-nowrap tabular-nums">
                        {roster.length} siswa
                      </td>
                      <td className="px-4 py-4 text-xs text-slate-600 whitespace-nowrap tabular-nums">
                        H {summary.Hadir} · T {summary.Terlambat} · I{" "}
                        {summary.Izin} · S {summary.Sakit} · A {summary.Alpa} ·
                        – {summary["Belum Presensi"]}
                      </td>
                      <td className="px-4 py-4 text-center whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openDetail(session)}
                          className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-800 px-3 text-xs font-semibold text-white hover:bg-blue-900"
                        >
                          <Eye size={15} />
                          Lihat Detail
                        </button>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {selected && detail && (
        <AdminDialog
          onClose={() => setSelectedSession(null)}
          titleId="detail-absensi-title"
          className="max-w-6xl"
        >
          <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-200 bg-white px-5 py-4">
            <div>
              <h2
                id="detail-absensi-title"
                className="text-lg font-bold text-blue-950"
              >
                Detail Absensi
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {subjectName(selected.subjectId)} ·{" "}
                {className(selected.classId)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedSession(null)}
              aria-label="Tutup detail"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-5 p-5">
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <Info label="Tanggal" value={dateLabel(selected.date)} />
              <Info
                label="Waktu"
                value={`${selected.startTime || "–"}–${selected.endTime || "–"}`}
              />
              <Info label="Semester" value={selected.semester || "–"} />
              <Info label="Tahun Ajaran" value={selected.academicYear || "–"} />
              <Info label="Guru Pengampu" value={currentTeacher?.name || "–"} />
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[...ATTENDANCE_STATUSES, "Belum Presensi"].map((status) => (
                <div
                  className="rounded-lg border border-slate-200 p-3"
                  key={status}
                >
                  <p className="text-xs text-slate-500">{status}</p>
                  <p className="mt-1 text-xl font-bold text-blue-950 tabular-nums">
                    {detail.summary[status]}
                  </p>
                </div>
              ))}
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-200">
              <table className="w-full min-w-230 table-fixed border-collapse text-left text-sm">
                <colgroup>
                  <col className="w-16" />
                  <col className="w-[26%]" />
                  <col className="w-32" />
                  <col className="w-36" />
                  <col className="w-36" />
                  <col className="w-28" />
                  <col className="w-52" />
                </colgroup>

                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-3 py-3 text-center">No.</th>
                    <th className="px-3 py-3">Nama Siswa</th>
                    <th className="px-3 py-3 whitespace-nowrap">NIS</th>
                    <th className="px-3 py-3 text-center whitespace-nowrap">
                      Waktu Presensi
                    </th>
                    <th className="px-3 py-3 text-center whitespace-nowrap">
                      Status
                    </th>
                    <th className="px-3 py-3 text-center whitespace-nowrap">
                      Metode
                    </th>
                    <th className="px-3 py-3 text-center whitespace-nowrap">
                      Aksi
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {detail.roster.map((student, index) => {
                    const record = findAttendance(
                      attendance,
                      selected.id,
                      student.id,
                    );
                    const status = record?.status || "Belum Presensi";
                    return (
                      <tr key={student.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-3 text-center tabular-nums">
                          {index + 1}
                        </td>
                        <td className="px-3 py-3 font-medium text-slate-800">
                          <span className="block truncate" title={student.name}>
                            {student.name}
                          </span>
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap tabular-nums">
                          {student.nis || student.nisn || "–"}
                        </td>
                        <td className="px-3 py-3 text-center whitespace-nowrap tabular-nums">
                          {record?.attendanceTime || "–"}
                        </td>
                        <td className="px-3 py-3 text-center whitespace-nowrap">
                          <StatusBadge status={status} />
                        </td>
                        <td className="px-3 py-3 text-center whitespace-nowrap">
                          {record?.method || "–"}
                        </td>
                        <td className="px-3 py-3 whitespace-nowrap">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={() => openCorrection(student)}
                              className="inline-flex h-9 items-center rounded-lg border border-blue-200 px-3 text-xs font-semibold text-blue-800 hover:bg-blue-50"
                            >
                              Koreksi
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                record
                                  ? setHistoryTarget({
                                      attendanceId: record.id,
                                      student,
                                    })
                                  : setHistoryTarget({
                                      attendanceId: null,
                                      student,
                                    })
                              }
                              className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              <History size={14} />
                              Riwayat
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </AdminDialog>
      )}

      {correction && selected && (
        <AdminDialog
          onClose={() => setCorrection(null)}
          titleId="correction-title"
          className="max-w-lg"
        >
          <form onSubmit={saveCorrection}>
            <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2
                  id="correction-title"
                  className="text-lg font-bold text-blue-950"
                >
                  Koreksi Absensi
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {correction.name} · {subjectName(selected.subjectId)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCorrection(null)}
                aria-label="Tutup koreksi"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-lg bg-slate-50 p-3 text-sm">
                <p className="text-slate-500">Status sebelumnya</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {attendanceRecord?.status || "Belum Presensi"}
                </p>
                <p className="mt-2 text-slate-500">
                  Sesi: {dateLabel(selected.date)} ·{" "}
                  {className(selected.classId)}
                </p>
              </div>

              <label className="block text-sm font-semibold text-slate-700">
                Status baru
                <select
                  value={correctionStatus}
                  onChange={(event) => setCorrectionStatus(event.target.value)}
                  className="mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal outline-none focus:border-blue-700"
                >
                  {ATTENDANCE_STATUSES.map((status) => (
                    <option value={status} key={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-semibold text-slate-700">
                Alasan koreksi
                <textarea
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  rows="4"
                  required
                  className="mt-1 w-full rounded-lg border border-slate-300 p-3 text-sm font-normal outline-none focus:border-blue-700"
                  placeholder="Jelaskan alasan perubahan status..."
                />
              </label>

              <p className="text-xs text-slate-500">
                Perubahan dicatat dalam riwayat audit. Waktu presensi yang sudah
                ada tidak berubah.
              </p>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCorrection(null)}
                  className="min-h-11 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="min-h-11 rounded-lg bg-blue-800 px-4 text-sm font-semibold text-white hover:bg-blue-900"
                >
                  Simpan Koreksi
                </button>
              </div>
            </div>
          </form>
        </AdminDialog>
      )}

      {historyTarget && (
        <AdminDialog
          onClose={() => setHistoryTarget(null)}
          titleId="history-title"
          className="max-w-2xl"
        >
          <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2
                id="history-title"
                className="text-lg font-bold text-blue-950"
              >
                Riwayat Perubahan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {historyTarget.student?.name}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setHistoryTarget(null)}
              aria-label="Tutup riwayat"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            >
              <X size={20} />
            </button>
          </div>

          <div className="p-5">
            {history.length ? (
              <div className="space-y-3">
                {history.map((item) => (
                  <div
                    className="rounded-lg border border-slate-200 p-4"
                    key={item.id}
                  >
                    <div className="flex flex-wrap items-center gap-2 text-sm">
                      <StatusBadge
                        status={item.oldStatus || "Belum Presensi"}
                      />
                      <span className="text-slate-400">→</span>
                      <StatusBadge status={item.newStatus} />
                    </div>
                    <p className="mt-3 text-sm text-slate-700">{item.reason}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {item.changedBy || "Guru Pengampu"} ·{" "}
                      {displayDateTime(item.changedAt)}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState>
                Tidak ada riwayat perubahan untuk siswa ini.
              </EmptyState>
            )}
          </div>
        </AdminDialog>
      )}
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 font-semibold text-slate-800">{value}</p>
    </div>
  );
}

export default RiwayatAbsensi;
