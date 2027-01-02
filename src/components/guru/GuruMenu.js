import { BookOpen, CalendarDays, ClipboardCheck, FileBarChart2, LayoutDashboard } from "lucide-react";

export const guruMenus = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/guru", end: true },
  { name: "Jadwal Mengajar", icon: CalendarDays, path: "/guru/jadwal" },
  { name: "Presensi Pembelajaran", icon: ClipboardCheck, path: "/guru/presensi" },
  { name: "Riwayat Absensi", icon: BookOpen, path: "/guru/riwayat-absensi" },
  { name: "Laporan Absensi", icon: FileBarChart2, path: "/guru/laporan-absensi" },
];