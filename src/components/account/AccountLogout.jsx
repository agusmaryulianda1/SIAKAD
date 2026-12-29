import { useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import AdminDialog from "../admin/AdminDialog";

export function LogoutDialog({ onClose }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const titleId = useId();
  return <AdminDialog onClose={onClose} titleId={titleId} className="max-w-md p-6">
    <h2 id={titleId} className="text-lg font-bold text-blue-950">Keluar dari akun?</h2>
    <p className="mt-2 text-sm text-slate-600">Anda yakin ingin logout dari sesi ini?</p>
    <div className="mt-6 flex flex-wrap justify-end gap-3">
      <button type="button" autoFocus onClick={onClose} className="min-h-11 rounded-lg border border-slate-300 px-4 font-semibold focus-visible:outline-2 focus-visible:outline-blue-700">Batal</button>
      <button type="button" onClick={() => { logout(); navigate("/login", { replace: true }); }} className="min-h-11 rounded-lg bg-blue-900 px-4 font-semibold text-white hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">Ya, Logout</button>
    </div>
  </AdminDialog>;
}

export default function AccountLogout() {
  const [confirm, setConfirm] = useState(false);
  return <>
    <button type="button" onClick={() => setConfirm(true)} className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-blue-950 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"><LogOut size={18} aria-hidden="true" /> Logout</button>
    {confirm && <LogoutDialog onClose={() => setConfirm(false)} />}
  </>;
}
