import { useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  Play,
  QrCode,
  Save,
} from "lucide-react";
import { useOutletContext } from "react-router-dom";
import AdminDialog from "../../components/admin/AdminDialog";
import QrPresensiModal from "../../components/guru/QrPresensiModal";
import { sameAssignment } from "./guruSchedule";
import {
  ATTENDANCE_STATUSES,
  createAttendanceId,
  createHistoryId,
  createSessionId,
  findAssignmentForSession,
  findAttendance,
  findActiveSession,
  getAttendanceSummary,
  getSessionStudents,
  getTeacherAssignments,
  sameId,
} from "./presensiHelpers";

const statusButtons = [
  {
    status: "Hadir",
    label: "H",
    active: "border-emerald-600 bg-emerald-100 text-emerald-800",
  },
  {
    status: "Terlambat",
    label: "T",
    active: "border-orange-500 bg-orange-100 text-orange-800",
  },
  {
    status: "Izin",
    label: "I",
    active: "border-blue-600 bg-blue-100 text-blue-800",
  },
  {
    status: "Sakit",
    label: "S",
    active: "border-violet-600 bg-violet-100 text-violet-800",
  },
  {
    status: "Alpa",
    label: "A",
    active: "border-red-600 bg-red-100 text-red-800",
  },
];
const today = () => {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};
const nowTime = () => {
  const date = new Date();
  return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
};

function PresensiPembelajaran() {
  const data = useOutletContext();
  const {
    assignments,
    classes,
    subjects,
    sessions,
    setSessions,
    students,
    memberships,
    attendance,
    setAttendance,
    setAttendanceHistory,
    teacherId,
    currentTeacher,
  } = data;
  const [selectedAssignmentId, setSelectedAssignmentId] = useState("");
  const [selectedSessionId, setSelectedSessionId] = useState("");
  const [date, setDate] = useState(today);
  const [qrOpen, setQrOpen] = useState(false);
  const [qrEndedSessionId, setQrEndedSessionId] = useState(null);
  const [notice, setNotice] = useState("");
  const [confirmSave, setConfirmSave] = useState(false);

  const teacherAssignments = useMemo(
    () => getTeacherAssignments(assignments, teacherId),
    [assignments, teacherId],
  );
  const selectedAssignment = teacherAssignments.find((item) =>
    sameId(item.id, selectedAssignmentId),
  );
  const selectedSession = sessions.find((item) =>
    sameId(item.id, selectedSessionId),
  );
  const sessionAssignment =
    selectedSession &&
    findAssignmentForSession(assignments, selectedSession, teacherId);
  const sessionStudents = selectedSession
    ? getSessionStudents({ students, memberships }, selectedSession)
    : [];
  const summary = selectedSession
    ? getAttendanceSummary(sessionStudents, attendance, selectedSession.id)
    : Object.fromEntries(
        [...ATTENDANCE_STATUSES, "Belum Presensi"].map((status) => [status, 0]),
      );
  const isActive =
    selectedSession?.status !== "Selesai" && Boolean(selectedSession);

  function className(id) {
    return (
      classes.find((item) => sameId(item.id, id))?.name ||
      "Kelas tidak ditemukan"
    );
  }
  function subjectName(id) {
    return (
      subjects.find((item) => sameId(item.id, id))?.name ||
      "Mata pelajaran tidak ditemukan"
    );
  }
  function chooseAssignment(id) {
    const assignment = teacherAssignments.find((item) => sameId(item.id, id));
    setSelectedAssignmentId(id);
    setNotice("");
    const existing =
      assignment && findActiveSession(sessions, assignment, date);
    setSelectedSessionId(existing?.id || "");
  }
  function startSession() {
    if (!selectedAssignment)
      return setNotice("Pilih jadwal Guru yang valid terlebih dahulu.");
    const existing = findActiveSession(sessions, selectedAssignment, date);
    if (existing) {
      setSelectedSessionId(existing.id);
      return setNotice(
        "Sesi aktif untuk jadwal dan tanggal ini sudah tersedia.",
      );
    }
    const session = {
      ...selectedAssignment,
      id: createSessionId(),
      date,
      completed: false,
      status: "Aktif",
      startedAt: new Date().toISOString(),
      endedAt: null,
    };
    setSessions((items) => [...items, session]);
    setSelectedSessionId(session.id);
    setNotice("Sesi presensi dimulai.");
  }
  function setAttendanceStatus(student, status) {
    if (!isActive || !selectedSession) return;
    const existing = findAttendance(attendance, selectedSession.id, student.id);
    const reason = "Perubahan status melalui tombol status presensi.";
    const record = existing
      ? {
          ...existing,
          attendanceTime: nowTime(),
          status,
          notes: reason,
          method: "Manual",
        }
      : {
          id: createAttendanceId(),
          studentId: student.id,
          sessionId: selectedSession.id,
          attendanceTime: nowTime(),
          status,
          notes: reason,
          method: "Manual",
        };
    const history = {
      id: createHistoryId(),
      attendanceId: record.id,
      oldStatus: existing?.status || null,
      newStatus: record.status,
      reason: record.notes,
      changedBy: currentTeacher?.name || "Guru Pengampu",
      changedAt: new Date().toISOString(),
    };
    setAttendance((items) =>
      existing
        ? items.map((item) => (sameId(item.id, existing.id) ? record : item))
        : [...items, record],
    );
    setAttendanceHistory((items) => [...items, history]);
  }
  function finishSession() {
    if (
      !selectedSession ||
      !sessionAssignment ||
      !sameAssignment(sessionAssignment, selectedSession)
    )
      return setNotice("Sesi tidak cocok dengan assignment Guru.");
    if (
      !sessionStudents.every((student) => {
        const record = findAttendance(
          attendance,
          selectedSession.id,
          student.id,
        );
        return (
          !record ||
          (ATTENDANCE_STATUSES.includes(record.status) &&
            (!record.method ||
              record.method === "QR" ||
              record.method === "Manual"))
        );
      })
    )
      return setNotice("Data attendance tidak valid.");
    setSessions((items) =>
      items.map((item) =>
        sameId(item.id, selectedSession.id)
          ? {
              ...item,
              completed: true,
              status: "Selesai",
              endedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
    setQrOpen(false);
    setConfirmSave(false);
    setNotice("Sesi selesai. Siswa tanpa catatan tetap Belum Presensi.");
  }
  function endQr() {
    setQrOpen(false);
    setQrEndedSessionId(selectedSession.id);
    setNotice(
      "Presensi QR diakhiri. Guru tetap dapat melengkapi presensi secara manual.",
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header>
        <p className="text-sm font-semibold text-blue-700">Ruang kerja Guru</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-blue-950">
          Presensi Pembelajaran
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Kelola presensi kelas dari jadwal mengajar. Fitur ini masih simulasi
          frontend dan belum menyimpan data ke backend.
        </p>
      </header>
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-blue-950">
              Pilih jadwal mengajar
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Hanya assignment Guru login yang tersedia.
            </p>
          </div>
          <label className="text-sm font-semibold text-slate-700">
            Tanggal sesi
            <input
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value);
                setSelectedSessionId("");
              }}
              className="mt-1 block min-h-11 rounded-lg border border-slate-300 px-3 font-normal"
            />
          </label>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {teacherAssignments.map((assignment) => {
            const active = findActiveSession(sessions, assignment, date);
            const selected = sameId(assignment.id, selectedAssignmentId);
            return (
              <button
                type="button"
                key={assignment.id}
                onClick={() => chooseAssignment(assignment.id)}
                className={`rounded-xl border p-4 text-left transition ${selected ? "border-blue-700 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 hover:border-blue-300"}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-bold text-blue-950">
                      {subjectName(assignment.subjectId)}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {className(assignment.classId)} · {assignment.day}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-bold ${active?.status === "Aktif" ? "bg-emerald-100 text-emerald-800" : active ? "bg-slate-100 text-slate-700" : "bg-blue-100 text-blue-800"}`}
                  >
                    {active?.status || "Belum dimulai"}
                  </span>
                </div>
                <p className="mt-3 text-sm font-medium text-slate-700">
                  {assignment.startTime}–{assignment.endTime} ·{" "}
                  {assignment.semester} · {assignment.academicYear}
                </p>
              </button>
            );
          })}
        </div>
        {!teacherAssignments.length && (
          <p className="mt-4 rounded-lg bg-slate-100 p-4 text-sm text-slate-600">
            Belum ada assignment mengajar untuk akun ini.
          </p>
        )}
        {selectedAssignment && !selectedSession && (
          <button
            type="button"
            onClick={startSession}
            className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-900 px-4 text-sm font-semibold text-white hover:bg-blue-950"
          >
            <Play size={17} />
            Mulai Sesi Presensi
          </button>
        )}
      </section>
      {selectedSession && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-blue-200 bg-blue-50 p-4 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700"}`}
                  >
                    {isActive ? (
                      <Clock3 size={14} />
                    ) : (
                      <CheckCircle2 size={14} />
                    )}
                    {selectedSession.status ||
                      (selectedSession.completed ? "Selesai" : "Aktif")}
                  </span>
                </div>
                <h2 className="mt-3 text-xl font-bold text-blue-950">
                  {subjectName(selectedSession.subjectId)} ·{" "}
                  {className(selectedSession.classId)}
                </h2>
                <p className="mt-1 text-sm text-slate-700">
                  {selectedSession.date} · {selectedSession.startTime}–
                  {selectedSession.endTime} · dimulai{" "}
                  {new Date(
                    selectedSession.startedAt || selectedSession.date,
                  ).toLocaleString("id-ID")}
                </p>
              </div>
              {isActive && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={qrEndedSessionId === selectedSession.id}
                    onClick={() => setQrOpen(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-blue-800 bg-white px-4 text-sm font-semibold text-blue-900 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-500"
                  >
                    <QrCode size={17} />
                    {qrEndedSessionId === selectedSession.id
                      ? "Presensi QR telah diakhiri"
                      : "Lakukan Presensi dengan QR"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmSave(true)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-blue-900 px-4 text-sm font-semibold text-white"
                  >
                    <Save size={17} />
                    Simpan Presensi
                  </button>
                </div>
              )}
            </div>
          </div>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full min-w-195 table-fixed border-collapse text-left text-sm">
                  <colgroup>
                    <col className="w-16" /> {/* No */}
                    <col className="w-[26%]" /> {/* Nama */}
                    <col className="w-32" /> {/* NIS */}
                    <col className="w-40" /> {/* Waktu Presensi */}
                    <col className="w-65" />{" "}
                    {/* Aksi (5 x 44px + gap + padding) */}
                  </colgroup>

                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600">
                    <tr>
                      <th className="px-4 py-3 text-center">No</th>
                      <th className="px-4 py-3">Nama</th>
                      <th className="px-4 py-3">NIS</th>
                      <th className="px-4 py-3 text-center whitespace-nowrap">
                        Waktu Presensi
                      </th>
                      <th className="px-4 py-3 text-center">Aksi</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {sessionStudents.map((student, index) => {
                      const record = findAttendance(
                        attendance,
                        selectedSession.id,
                        student.id,
                      );

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/70">
                          <td className="px-4 py-3.5 text-center font-medium text-slate-500 tabular-nums">
                            {index + 1}
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-slate-900">
                            <span
                              className="block truncate"
                              title={student.name}
                            >
                              {student.name}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 tabular-nums whitespace-nowrap">
                            {student.nis}
                          </td>
                          <td className="px-4 py-3.5 text-center text-slate-600 tabular-nums whitespace-nowrap">
                            {record?.attendanceTime || "–"}
                          </td>
                          <td className="px-4 py-3">
                            <div
                              className="flex items-center justify-center gap-1.5"
                              role="group"
                              aria-label={`Status presensi ${student.name}`}
                            >
                              {statusButtons.map(
                                ({ status, label, active }) => (
                                  <button
                                    key={status}
                                    type="button"
                                    disabled={!isActive}
                                    onClick={() =>
                                      setAttendanceStatus(student, status)
                                    }
                                    aria-label={`${status} untuk ${student.name}`}
                                    title={status}
                                    className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border text-sm font-bold leading-none transition ${
                                      record?.status === status
                                        ? active
                                        : "border-slate-300 bg-slate-50 text-slate-600 hover:border-slate-500 hover:bg-slate-100"
                                    } disabled:cursor-not-allowed disabled:opacity-40`}
                                  >
                                    {label}
                                  </button>
                                ),
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {!sessionStudents.length && (
                <div className="p-8 text-center text-sm text-slate-600">
                  Tidak ada siswa aktif pada membership kelas dan tahun ajaran
                  sesi ini.
                </div>
              )}
            </div>
            <aside
              className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              aria-label="Ringkasan presensi"
            >
              <h3 className="text-sm font-bold text-blue-950">
                Ringkasan presensi
              </h3>
              <dl className="mt-3 divide-y divide-slate-100">
                {Object.entries(summary).map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between gap-3 py-2 text-sm"
                  >
                    <dt className="text-slate-600">{status}</dt>
                    <dd className="font-bold tabular-nums text-blue-950">
                      {count}
                    </dd>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </section>
      )}
      {notice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl bg-blue-50 p-4 text-sm text-blue-950"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          {notice}
        </div>
      )}
      <QrPresensiModal
        session={selectedSession}
        open={qrOpen && isActive && qrEndedSessionId !== selectedSession?.id}
        onClose={() => setQrOpen(false)}
        onEnd={endQr}
      />
      {confirmSave && (
        <AdminDialog
          titleId="confirm-save-title"
          onClose={() => setConfirmSave(false)}
          className="max-w-md p-5"
        >
          <h2
            id="confirm-save-title"
            className="text-xl font-bold text-blue-950"
          >
            Simpan presensi dan akhiri sesi?
          </h2>
          {summary["Belum Presensi"] > 0 && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-950">
              Masih ada {summary["Belum Presensi"]} siswa yang belum presensi.
              Siswa tersebut tidak akan otomatis diberi status Alpa.
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setConfirmSave(false)}
              className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700"
            >
              Kembali Lengkapi
            </button>
            <button
              type="button"
              onClick={finishSession}
              className="inline-flex min-h-11 items-center rounded-lg bg-blue-900 px-4 text-sm font-semibold text-white"
            >
              Tetap Simpan
            </button>
          </div>
        </AdminDialog>
      )}
    </div>
  );
}

export default PresensiPembelajaran;
