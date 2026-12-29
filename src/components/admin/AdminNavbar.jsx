import { useEffect, useRef, useState } from "react";
import { ChevronDown, ListChecks, LogOut, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { getDemoProfile } from "../../auth/demoAccounts";
import { LogoutDialog } from "../account/AccountLogout";
import NotificationBell from "../shared/notifications/NotificationBell";

function AdminNavbar({ notifications, onRead, onReadAll }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const profileRef = useRef(null);
  const profileButton = useRef(null);
  const { currentUser } = useAuth();
  const profile = getDemoProfile(currentUser);

  useEffect(() => {
    if (!profileOpen) return;
    const close = (event) => { if (!profileRef.current?.contains(event.target)) setProfileOpen(false); };
    const escape = (event) => { if (event.key === "Escape") { setProfileOpen(false); profileButton.current?.focus(); } };
    document.addEventListener("pointerdown", close);
    window.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", close); window.removeEventListener("keydown", escape); };
  }, [profileOpen]);

  return <>
    <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2 sm:px-6 md:min-h-20 md:px-8">
      <div className="flex min-w-0 items-center gap-3 md:hidden">
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-blue-100 font-bold text-blue-900">{profile?.name?.charAt(0)}</span>
        <div className="min-w-0"><p className="wrap-break-word font-bold text-blue-950">{profile?.name || "Akun Admin"}</p>{profile?.position && <p className="text-sm text-slate-600">{profile.position}</p>}</div>
      </div>
      <div className="hidden min-w-0 md:block"><h1 className="text-lg font-bold text-blue-950">Dashboard Admin</h1><p className="text-sm text-slate-500">Selamat datang di panel administrator SIAKAD TAV.</p></div>
      <div className="flex shrink-0 items-center gap-2">
        <NotificationBell notifications={notifications} onRead={onRead} onReadAll={onReadAll} />
        <div ref={profileRef} className="relative hidden md:block">
          <button ref={profileButton} type="button" aria-label="Menu profil" aria-expanded={profileOpen} onClick={() => setProfileOpen((value) => !value)} className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-blue-700">
            <span><span className="block text-sm font-semibold text-slate-800">{profile?.name}</span><span className="block text-xs text-slate-600">{profile?.position}</span></span><span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-blue-100 font-bold text-blue-900">{profile?.name?.charAt(0)}</span><ChevronDown size={16} className="text-slate-500" aria-hidden="true" />
          </button>
          {profileOpen && <div className="absolute right-0 top-[calc(100%+0.5rem)] w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
            {[["Pengaturan Akun", "/admin/akun", Settings], ["Aktivitas", "/admin/aktivitas", ListChecks]].map(([label, to, Icon]) => <Link key={to} to={to} onClick={() => { setProfileOpen(false); profileButton.current?.focus(); }} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700"><Icon size={17} aria-hidden="true" /> {label}</Link>)}
            <button type="button" onClick={() => { setProfileOpen(false); profileButton.current?.focus(); setConfirmLogout(true); }} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700"><LogOut size={17} aria-hidden="true" /> Logout</button>
          </div>}
        </div>
      </div>
    </header>
    {confirmLogout && <LogoutDialog onClose={() => setConfirmLogout(false)} />}
  </>;
}

export default AdminNavbar;
