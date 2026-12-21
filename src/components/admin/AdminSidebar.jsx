import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  GraduationCap,
  UserCheck,
  School,
  BookOpen,
  ClipboardCheck,
  FileBarChart2,
  Settings,
  X,
} from "lucide-react";

const menus = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/admin", end: true },
  { name: "Manajemen Siswa", icon: GraduationCap, path: "/admin/siswa" },
  { name: "Manajemen Guru", icon: UserCheck, path: "/admin/guru" },
  { name: "Manajemen Kelas", icon: School, path: "/admin/kelas" },
  { name: "Mata Pelajaran", icon: BookOpen, path: "/admin/mapel" },
  { name: "Data Absensi", icon: ClipboardCheck, path: "/admin/absensi" },
  { name: "Laporan Absensi", icon: FileBarChart2, path: "/admin/laporan-absensi" },
  { name: "Pengaturan Sistem", icon: Settings, path: "/admin/pengaturan" },
];

function AdminSidebar({ isOpen, onClose }) {
  // Tutup drawer dengan tombol Escape di keyboard/perangkat eksternal
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  // Kunci scroll halaman di belakang saat drawer terbuka di HP
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  return (
    <>
      {/* Background gelap di HP */}
      {isOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/55 backdrop-blur-[1px] md:hidden"
        />
      )}

      <aside
        aria-label="Navigasi Admin"
        className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 max-w-[85vw] shrink-0 flex-col overflow-y-auto bg-blue-950 text-white shadow-xl transition-transform duration-300 ease-out md:sticky md:top-0 md:h-screen md:w-64 md:translate-x-0 md:shadow-none ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex min-h-[88px] items-center justify-between gap-3 border-b border-blue-800 px-5">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/images/logo-tav.png"
              alt="Logo TAV"
              className="h-11 w-11 shrink-0 rounded-full bg-white object-contain p-1"
            />

            <div className="min-w-0">
              <h2 className="truncate font-bold tracking-wide">SIAKAD TAV</h2>
              <p className="truncate text-xs text-blue-200">Admin Panel</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup sidebar"
            className="rounded-lg p-2 text-blue-100 transition hover:bg-blue-900 md:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Menu */}
        <nav className="flex-1 space-y-1.5 px-3.5 py-5">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-blue-300">
            Menu Utama
          </p>

          {menus.map((menu) => {
            const Icon = menu.icon;

            return menu.path ? (
              <NavLink
                key={menu.name}
                to={menu.path}
                end={menu.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3.5 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-700 text-white shadow-sm"
                      : "text-blue-100 hover:bg-blue-900"
                  }`
                }
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{menu.name}</span>
              </NavLink>
            ) : (
              <div
                key={menu.name}
                title="Fitur akan dibuat pada tahap berikutnya"
                className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3.5 py-3 text-sm text-blue-300/60"
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="truncate">{menu.name}</span>
              </div>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-blue-800 px-5 py-4">
          <p className="text-xs text-blue-300">Sistem Informasi Akademik</p>
          <p className="text-xs text-blue-300">Teknik Audio Video</p>
        </div>
      </aside>
    </>
  );
}

export default AdminSidebar;