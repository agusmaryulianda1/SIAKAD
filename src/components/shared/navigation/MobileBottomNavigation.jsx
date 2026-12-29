import { NavLink } from "react-router-dom";
function MobileBottomNavigation({ items }) {
  return <nav aria-label="Navigasi utama mobile" className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+0.5rem)] z-40 mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-1.5 shadow-lg md:hidden"><div className="mx-auto grid max-w-md grid-cols-3 gap-2">{items.map(({ label, icon: Icon, to, end }) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-xs font-semibold motion-safe:transition motion-safe:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${isActive ? "bg-blue-900 text-white" : "text-slate-600 hover:bg-blue-50"}`}><Icon size={20} aria-hidden="true" /><span>{label}</span></NavLink>)}</div></nav>;
}

export default MobileBottomNavigation;
