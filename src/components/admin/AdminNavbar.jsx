import { useEffect, useRef, useState } from "react";
import { ChevronDown, LogOut, Menu, Settings } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";
import { getDemoProfile } from "../../auth/demoAccounts";
import AdminDialog from "./AdminDialog";

function AdminNavbar({ onMenuClick }) {
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const profileRef = useRef(null);
  const { currentUser, logout } = useAuth();
  const profile = getDemoProfile(currentUser);
  const navigate = useNavigate();

  useEffect(() => {
    if (!profileOpen) return undefined;
    const close = (event) => { if (!profileRef.current?.contains(event.target)) setProfileOpen(false); };
    const escape = (event) => { if (event.key === "Escape") setProfileOpen(false); };
    document.addEventListener("mousedown", close);
    window.addEventListener("keydown", escape);
    return () => { document.removeEventListener("mousedown", close); window.removeEventListener("keydown", escape); };
  }, [profileOpen]);

  function confirmSignOut() {
    setProfileOpen(false);
    setConfirmLogout(false);
    logout();
    navigate("/login", { replace: true });
  }

  return <>
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 md:px-8">
      <div className="flex min-w-0 items-center gap-3"><button type="button" onClick={onMenuClick} aria-label="Buka menu navigasi" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-blue-950 hover:bg-blue-50 md:hidden"><Menu size={20} aria-hidden="true" /></button><div className="min-w-0"><h1 className="truncate text-base font-bold text-blue-950 sm:text-lg">Dashboard Admin</h1><p className="hidden text-sm text-slate-500 sm:block">Selamat datang di panel administrator SIAKAD TAV.</p></div></div>
      <div ref={profileRef} className="relative shrink-0"><button type="button" aria-expanded={profileOpen} onClick={() => setProfileOpen((value) => !value)} className="flex min-h-11 items-center gap-2 rounded-lg px-1 text-left hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:px-2"><span className="hidden sm:block"><span className="block text-sm font-semibold text-slate-800">{profile?.name}</span><span className="block text-xs text-slate-500">{profile?.position}</span></span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-900 sm:h-11 sm:w-11">{profile?.name?.charAt(0)}</span><ChevronDown size={16} className="text-slate-500" aria-hidden="true" /></button>{profileOpen && <div className="absolute right-0 top-[calc(100%+0.5rem)] w-56 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"><Link to="/admin/akun" onClick={() => setProfileOpen(false)} className="flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-950"><Settings size={17} aria-hidden="true" /> Pengaturan Akun</Link><button type="button" onClick={() => { setProfileOpen(false); setConfirmLogout(true); }} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-left text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-950"><LogOut size={17} aria-hidden="true" /> Logout</button></div>}</div>
    </header>
    {confirmLogout && <AdminDialog onClose={() => { setConfirmLogout(false); setProfileOpen(false); }} titleId="logout-title" className="max-w-md p-6"><h2 id="logout-title" className="text-lg font-bold text-blue-950">Keluar dari akun?</h2><p className="mt-2 text-sm text-slate-600">Anda yakin ingin logout dari sesi Admin?</p><div className="mt-6 flex flex-wrap justify-end gap-3"><button type="button" autoFocus onClick={() => { setConfirmLogout(false); setProfileOpen(false); }} className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold">Batal</button><button type="button" onClick={confirmSignOut} className="min-h-11 rounded-lg bg-blue-900 px-4 font-semibold text-white hover:bg-blue-800">Ya, Logout</button></div></AdminDialog>}
  </>;
}

export default AdminNavbar;

