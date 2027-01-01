import { GraduationCap,UserCheck,School,CheckCircle2,Clock,AlertCircle,} from "lucide-react";
import { adminMenus } from "../../components/admin/adminMenus";
import MobileMenuGrid from "../../components/shared/navigation/MobileMenuGrid";
import { useAuth } from "../../auth/useAuth";
import { getDemoProfile } from "../../auth/demoAccounts";
import DashboardWelcome from "../../components/admin/DashboardWelcome";

const statistics = [
  {
    title: "Total Siswa",
    value: "120",
    description: "Siswa terdaftar",
    icon: GraduationCap,
    cardColor: "bg-gradient-to-br from-blue-50 to-sky-100/80 border-blue-200/80",
    iconColor: "bg-blue-600 text-white shadow-sm shadow-blue-600/20",
  },
  {
    title: "Total Guru",
    value: "12",
    description: "Guru terdaftar",
    icon: UserCheck,
    cardColor: "bg-gradient-to-br from-indigo-50 to-blue-100/70 border-indigo-200/80",
    iconColor: "bg-indigo-600 text-white shadow-sm shadow-indigo-600/20",
  },
  {
    title: "Total Kelas",
    value: "6",
    description: "Kelas aktif",
    icon: School,
    cardColor: "bg-gradient-to-br from-cyan-50 to-teal-100/70 border-cyan-200/80",
    iconColor: "bg-cyan-700 text-white shadow-sm shadow-cyan-700/20",
  },
  {
    title: "Hadir Hari Ini",
    value: "105",
    description: "Siswa hadir",
    icon: CheckCircle2,
    cardColor: "bg-gradient-to-br from-emerald-50 to-green-100/70 border-emerald-200/80",
    iconColor: "bg-emerald-600 text-white shadow-sm shadow-emerald-600/20",
  },
  {
    title: "Terlambat",
    value: "8",
    description: "Siswa terlambat",
    icon: Clock,
    cardColor: "bg-gradient-to-br from-amber-50 to-yellow-100/80 border-amber-200/80",
    iconColor: "bg-amber-600 text-white shadow-sm shadow-amber-600/20",
  },
  {
    title: "Tidak Hadir",
    value: "7",
    description: "Izin, sakit, dan alpa",
    icon: AlertCircle,
    cardColor: "bg-gradient-to-br from-rose-50 to-slate-100 border-rose-200/80",
    iconColor: "bg-rose-600 text-white shadow-sm shadow-rose-600/20",
  },
];

const weeklyAttendance = [
  { day: "Senin", total: 98 },
  { day: "Selasa", total: 102 },
  { day: "Rabu", total: 110 },
  { day: "Kamis", total: 95 },
  { day: "Jumat", total: 105 },
];

const attendanceStatus = [
  { name: "Hadir", total: 105, color: "bg-blue-600" },
  { name: "Terlambat", total: 8, color: "bg-yellow-500" },
  { name: "Izin", total: 3, color: "bg-sky-400" },
  { name: "Sakit", total: 2, color: "bg-purple-500" },
  { name: "Alpa", total: 2, color: "bg-red-500" },
];

const activities = [
  {
    id: 1,
    name: "Ahmad",
    activity: "Melakukan absensi",
    subject: "Pemrograman Dasar",
    time: "07.15 WIB",
    status: "Hadir",
  },
  {
    id: 2,
    name: "Budi",
    activity: "Melakukan absensi",
    subject: "Dasar Listrik",
    time: "07.35 WIB",
    status: "Terlambat",
  },
  {
    id: 3,
    name: "Siti",
    activity: "Melakukan absensi",
    subject: "Pemrograman Dasar",
    time: "07.20 WIB",
    status: "Hadir",
  },
  {
    id: 4,
    name: "Andi",
    activity: "Melakukan absensi",
    subject: "Elektronika Dasar",
    time: "07.25 WIB",
    status: "Hadir",
  },
];

function AdminDashboard() {
  const maxAttendance = Math.max(...weeklyAttendance.map((item) => item.total));
  const { currentUser } = useAuth();
  const profile = getDemoProfile(currentUser);

  const getStatusStyle = (status) => {
    const styles = {
      Hadir: "bg-green-100 text-green-700",
      Terlambat: "bg-yellow-100 text-yellow-700",
      Izin: "bg-sky-100 text-sky-700",
      Sakit: "bg-purple-100 text-purple-700",
      Alpa: "bg-red-100 text-red-700",
    };

    return styles[status] || "bg-slate-100 text-slate-700";
  };

  return (
    <div className="space-y-8">
      <DashboardWelcome name={profile?.name || "Administrator"} />

      <MobileMenuGrid menus={adminMenus.filter((item) => item.path !== "/admin" && item.path !== "/admin/pengaturan")} />

      {/* Judul Dashboard */}
      <div>
        <h2 className="text-2xl font-bold text-blue-950">
          Ringkasan Dashboard
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Berikut informasi aktivitas akademik Jurusan TAV.
        </p>
      </div>

      {/* Kartu Statistik */}
      <div className="grid grid-cols-2 gap-2.5 sm:gap-5 xl:grid-cols-3">
        {statistics.map((item) => {
          const IconComponent = item.icon;

          return (
            <div
              key={item.title}
              className={`flex min-w-0 flex-col rounded-xl border p-3 shadow-sm transition hover:-translate-y-1 hover:shadow-md sm:p-5 ${item.cardColor}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="wrap-break-words text-xs font-medium leading-tight text-slate-600 sm:text-sm">
                  {item.title}
                </p>

                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 ${item.iconColor}`}
                >
                  <IconComponent className="h-4 w-4 sm:h-5 sm:w-5" />
                </span>
              </div>

              <h3 className="mt-2 text-2xl font-bold tabular-nums text-blue-950 sm:mt-4 sm:text-3xl">
                {item.value}
              </h3>

              <p className="mt-0.5 wrap-break-words text-[11px] leading-tight text-slate-500 sm:mt-1 sm:text-xs">{item.description}</p>
            </div>
          );
        })}
      </div>

      {/* Grafik Kehadiran Mingguan */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6">
            <h3 className="font-bold text-blue-950">
              Grafik Kehadiran Mingguan
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Jumlah siswa yang melakukan absensi setiap hari.
            </p>
          </div>

          <div className="flex h-64 items-end justify-around gap-1 border-b border-slate-200 px-1 lg:gap-4 lg:px-2">
            {weeklyAttendance.map((item) => (
              <div
                key={item.day}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                <span className="text-xs font-semibold text-blue-950">
                  {item.total}
                </span>

                <div className="flex h-48 w-full items-end justify-center">
                  <div
                    className="w-full max-w-12 rounded-t-lg bg-blue-600 transition hover:bg-blue-800"
                    style={{
                      height: `${(item.total / maxAttendance) * 100}%`,
                    }}
                    title={`${item.total} siswa`}
                  />
                </div>

                <span className="pb-2 text-xs text-slate-500">{item.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Ringkasan Status */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-blue-950">Ringkasan Absensi</h3>

          <p className="mt-1 text-sm text-slate-500">
            Status kehadiran hari ini.
          </p>

          <div className="mt-6 space-y-5">
            {attendanceStatus.map((item) => (
              <div key={item.name}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-600">
                    {item.name}
                  </span>

                  <span className="font-bold text-slate-800">
                    {item.total} siswa
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${(item.total / 120) * 100}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 border-t border-slate-200 pt-4">
            <div className="flex justify-between">
              <span className="text-sm text-slate-500">Total siswa</span>

              <span className="font-bold text-blue-950">120</span>
            </div>
          </div>
        </div>
      </div>

      {/* Aktivitas Terbaru */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h3 className="font-bold text-blue-950">Aktivitas Terbaru</h3>

          <p className="mt-1 text-sm text-slate-500">
            Riwayat aktivitas absensi siswa.
          </p>
        </div>

        <div tabIndex={0} role="region" aria-label="Tabel aktivitas absensi terbaru" className="overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700">
          <table className="w-full min-w-187.5 text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-4">Nama Siswa</th>
                <th className="px-5 py-4">Aktivitas</th>
                <th className="px-5 py-4">Mata Pelajaran</th>
                <th className="px-5 py-4">Waktu</th>
                <th className="px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {activities.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4 font-medium text-slate-800">
                    {item.name}
                  </td>

                  <td className="px-5 py-4 text-slate-600">{item.activity}</td>

                  <td className="px-5 py-4 text-slate-600">{item.subject}</td>

                  <td className="px-5 py-4 text-slate-600">{item.time}</td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        item.status,
                      )}`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
