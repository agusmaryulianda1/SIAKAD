import { Link } from "react-router-dom";

function MobileMenuGrid({ menus }) {
  return <section className="md:hidden" aria-labelledby="mobile-menu-title"><div className="mb-3 flex items-center justify-between"><h2 id="mobile-menu-title" className="text-base font-bold text-blue-950">Menu utama</h2><span className="text-xs text-slate-500">Akses cepat</span></div><nav aria-label="Menu akademik mobile" className="grid grid-cols-2 gap-3 min-[480px]:grid-cols-3">{menus.map(({ name, icon: Icon, path }) => <Link key={path} to={path} className="flex min-h-28 min-w-0 flex-col items-start gap-3 rounded-2xl border border-blue-100 bg-white p-4 shadow-sm motion-safe:transition hover:border-blue-300 hover:bg-blue-50 motion-safe:active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"><span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-900"><Icon size={22} aria-hidden="true" /></span><span className="wrap-break-words text-sm font-semibold leading-snug text-blue-950">{name}</span></Link>)}</nav></section>;
}

export default MobileMenuGrid;
