import { Activity, ArrowRight, BookOpen, CalendarDays, CheckCircle2, ClipboardCheck, School, UsersRound } from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import DashboardWelcome from "../../components/admin/DashboardWelcome";
import { getDemoProfile } from "../../auth/demoAccounts";
import { useAuth } from "../../auth/useAuth";
import { calculateAttendanceStats } from "../../utils/attendanceCalculator";
import { initialNotifications, notificationsForUser } from "../../components/shared/notifications/notificationData";
import { scheduleRows, scheduleStatus, teacherSessions } from "./guruSchedule";

const cardBase = "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

function EmptyState({ children }) {
  return <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-6 text-center text-sm text-slate-500">{children}</div>;
}

function DashboardGuru() {
  const { currentUser } = useAuth();
  const academic = useOutletContext();
  const profile = getDemoProfile(currentUser);
  const rows = scheduleRows({ ...academic, teacherId: academic.teacherId });
  const sessions = teacherSessions({ ...academic, teacherId: academic.teacherId });
  const today = new Date().toLocaleDateString("id-ID", { weekday: "long" });
  const todayRows = rows.filter((row) => row.day === today).sort((left, right) => (left.startTime || "99:99").localeCompare(right.startTime || "99:99"));
  const attendance = calculateAttendanceStats(academic.attendance.filter((record) => sessions.some((session) => String(session.id) === String(record.sessionId))));
  const classCount = new Set(rows.map((row) => row.classId)).size;
  const subjectCount = new Set(rows.map((row) => row.subjectId)).size;
  const userNotifications = notificationsForUser(initialNotifications, currentUser);

  return <div className="space-y-6">
    <DashboardWelcome name={profile?.name} role="Guru" message="Selamat datang di ruang kerja Guru." description="Pantau jadwal mengajar dan ringkasan pembelajaran Anda." illustration="/images/guru.png" />

    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Statistik Guru">
      {[
        [School, "Kelas diampu", classCount, "kelas"],
        [BookOpen, "Mata pelajaran", subjectCount, "mata pelajaran"],
        [CalendarDays, "Jadwal hari ini", todayRows.length, "jadwal"],
        [ClipboardCheck, "Sesi pembelajaran", sessions.length, "sesi tercatat"],
      ].map(([Icon, label, value, suffix]) => <div className={cardBase} key={label}>
        <div className="flex items-center justify-between"><span className="text-sm font-medium text-slate-500">{label}</span><Icon className="text-blue-700" size={20} aria-hidden="true" /></div>
        <p className="mt-3 text-3xl font-bold text-blue-950">{value}</p>
        <p className="mt-1 text-xs text-slate-500">{suffix}</p>
      </div>)}
    </section>

    <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
      <section className={cardBase}>
        <div className="flex items-start justify-between gap-4"><div><h2 className="font-bold text-blue-950">Jadwal Hari Ini</h2><p className="mt-1 text-sm text-slate-500">{today}</p></div><Link className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-700 hover:text-blue-900" to="/guru/jadwal">Lihat semua <ArrowRight size={16} aria-hidden="true" /></Link></div>
        <div className="mt-5 space-y-3">{todayRows.length ? todayRows.map((row) => <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between" key={row.id}><div><p className="font-semibold text-slate-800">{row.subjectName}</p><p className="mt-1 text-sm text-slate-500">{row.className} · {row.startTime || "Jam belum tersedia"}{row.endTime ? `–${row.endTime}` : ""}</p></div><span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">{scheduleStatus(row)}</span></div>) : <EmptyState>Tidak ada jadwal mengajar untuk hari ini.</EmptyState>}</div>
      </section>

      <section className={cardBase}>
        <div className="flex items-center gap-2"><Activity size={19} className="text-blue-700" aria-hidden="true" /><h2 className="font-bold text-blue-950">Ringkasan Kehadiran</h2></div>
        {attendance.totalCount ? <div className="mt-5 grid grid-cols-2 gap-3 text-sm"><div className="rounded-lg bg-blue-50 p-3"><p className="text-slate-500">Hadir/Terlambat</p><p className="mt-1 text-xl font-bold text-blue-900">{attendance.hadir + attendance.terlambat}</p></div><div className="rounded-lg bg-rose-50 p-3"><p className="text-slate-500">Alpa</p><p className="mt-1 text-xl font-bold text-rose-700">{attendance.alpa}</p></div><div className="col-span-2 border-t border-slate-100 pt-3 text-slate-600">Persentase kehadiran: <strong className="text-blue-950">{attendance.percentage === null ? "Belum tersedia" : `${attendance.percentage.toFixed(1)}%`}</strong></div></div> : <div className="mt-5"><EmptyState>Belum ada data absensi pada sesi pembelajaran Anda.</EmptyState></div>}
      </section>
    </div>

    <div className="grid gap-6 lg:grid-cols-2">
      <section className={cardBase}><div className="flex items-center gap-2"><CheckCircle2 size={19} className="text-blue-700" aria-hidden="true" /><h2 className="font-bold text-blue-950">Ringkasan Sesi</h2></div><div className="mt-5 space-y-3 text-sm"><div className="flex justify-between"><span className="text-slate-500">Total sesi tercatat</span><strong className="text-blue-950">{sessions.length}</strong></div><div className="flex justify-between"><span className="text-slate-500">Sesi selesai</span><strong className="text-blue-950">{sessions.filter((session) => session.completed).length}</strong></div><div className="flex justify-between"><span className="text-slate-500">Penugasan aktif</span><strong className="text-blue-950">{rows.length}</strong></div></div></section>
      <section className={cardBase}><div className="flex items-center gap-2"><UsersRound size={19} className="text-blue-700" aria-hidden="true" /><h2 className="font-bold text-blue-950">Aktivitas dan Notifikasi</h2></div><div className="mt-5">{userNotifications.length ? userNotifications.map((item) => <div className="border-b border-slate-100 py-3 last:border-0" key={item.id}><p className="font-medium text-slate-800">{item.title}</p><p className="mt-1 text-sm text-slate-500">{item.description}</p></div>) : <EmptyState>Belum ada aktivitas atau notifikasi untuk akun ini.</EmptyState>}</div></section>
    </div>
  </div>;
}

export default DashboardGuru;