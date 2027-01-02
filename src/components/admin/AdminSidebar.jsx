import { NavLink } from "react-router-dom";
import { adminMenus } from "./adminMenus";

function AdminSidebar() {
  return (
    <aside
      aria-label="Navigasi Admin"
      className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-y-auto bg-blue-950 text-white md:flex"
    >
      <div className="flex min-h-22 items-center gap-3 border-b border-blue-800 px-5">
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
      <nav className="flex-1 space-y-1.5 px-3.5 py-5">
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-blue-300">
          Menu Utama
        </p>
        {adminMenus.map(({ name, icon: Icon, path, end }) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3.5 py-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-white ${isActive ? "bg-blue-700 text-white shadow-sm" : "text-blue-100 hover:bg-blue-900"}`
            }
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            <span className="truncate">{name}</span>
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-blue-800 px-5 py-4">
        <p className="text-xs text-blue-300">Sistem Informasi Akademik</p>
        <p className="text-xs text-blue-300">Teknik Audio Video</p>
      </div>
    </aside>
  );
}

export default AdminSidebar;
