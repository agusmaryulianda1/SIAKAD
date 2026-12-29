import { BookOpen, ClipboardCheck, FileBarChart2, GraduationCap, LayoutDashboard, School, Settings, UserCheck } from "lucide-react";

export const adminMenus = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/admin", end: true },
  { name: "Manajemen Siswa", icon: GraduationCap, path: "/admin/siswa" },
  { name: "Manajemen Guru", icon: UserCheck, path: "/admin/guru" },
  { name: "Manajemen Kelas", icon: School, path: "/admin/kelas" },
  { name: "Mata Pelajaran", icon: BookOpen, path: "/admin/mapel" },
  { name: "Data Absensi", icon: ClipboardCheck, path: "/admin/absensi" },
  { name: "Laporan Absensi", icon: FileBarChart2, path: "/admin/laporan-absensi" },
  { name: "Pengaturan Sistem", icon: Settings, path: "/admin/pengaturan" },
];
