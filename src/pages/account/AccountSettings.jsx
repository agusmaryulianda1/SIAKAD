import AccountPhoto from "../../components/account/AccountPhoto";

import { Link } from "react-router-dom";

import { useState } from "react";
import { ChevronRight, Eye, EyeOff, Info, LockKeyhole, Settings, ShieldCheck, UserRound } from "lucide-react";
import { accountProfile } from "../../utils/accountProfile";
import AccountLogout from "../../components/account/AccountLogout";

const sections = [["profile", "Profil Saya", UserRound], ["password", "Ubah Password", LockKeyhole], ["security", "Keamanan Akun", ShieldCheck]];
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const input = "min-h-11 w-full rounded-lg border border-slate-300 bg-slate-100 px-3 py-2 text-sm text-slate-500 disabled:cursor-not-allowed";
const SystemSettingsLink = ({ isAdmin }) => isAdmin && <section aria-labelledby="other-settings-title" className="space-y-2 md:hidden"><h2 id="other-settings-title" className="text-base font-bold text-blue-950">Pengaturan Lainnya</h2><Link to="/admin/pengaturan" className={`flex min-h-16 items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:bg-blue-50 ${focus}`}><span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-900"><Settings size={20} aria-hidden="true" /></span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-blue-950">Pengaturan Sistem</span><span className="mt-0.5 block text-sm leading-snug text-slate-600">Kelola konfigurasi sistem akademik.</span></span><ChevronRight size={18} className="shrink-0 text-slate-500" aria-hidden="true" /></Link></section>;

function IntegrationNotice() {
  return <div className="flex items-start gap-3 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm leading-relaxed text-blue-950"><Info size={18} className="mt-0.5 shrink-0" aria-hidden="true" /><p>Autentikasi backend belum terhubung. Perubahan profil, penyimpanan foto permanen, password, dan informasi keamanan memerlukan layanan backend.</p></div>;
}

function PasswordField({ label, name, visible, onToggle }) {
  return <div className="space-y-1.5"><label htmlFor={name} className="block text-sm font-semibold text-slate-700">{label}</label><div className="relative"><input id={name} name={name} type={visible ? "text" : "password"} autoComplete={name === "current-password" ? "current-password" : "new-password"} disabled className={`${input} pr-12`} /><button type="button" disabled aria-label={visible ? "Sembunyikan password" : "Tampilkan password"} onClick={onToggle} className={`absolute right-1 top-1/2 flex size-10 -translate-y-1/2 items-center justify-center rounded-md text-slate-500 disabled:cursor-not-allowed ${focus}`}>{visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button></div></div>;
}

function AccountSettings({ currentUser = null, profile = null, relations = {} }) {
  const [section, setSection] = useState("profile");
  const [visible, setVisible] = useState({});
  const account = accountProfile(currentUser, profile, relations);
  const SectionIcon = sections.find(([key]) => key === section)[2];
  return <div className="mx-auto min-w-0 max-w-6xl space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">Pengaturan Akun</h1><p className="mt-1 text-sm leading-relaxed text-slate-600">Kelola profil pribadi, kata sandi, dan informasi keamanan akun.</p></div><div className="flex flex-wrap items-center gap-2"><span className="rounded-full border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">{account ? "Sesi simulasi" : "Menunggu autentikasi"}</span><AccountLogout /></div></header>
    <IntegrationNotice />
    <div className="grid min-w-0 gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
      <nav aria-label="Kategori pengaturan akun" className="hidden self-start rounded-xl border border-slate-200 bg-white p-2 lg:block">{sections.map(([key, label, Icon]) => <button key={key} type="button" aria-current={section === key ? "page" : undefined} onClick={() => setSection(key)} className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold ${focus} ${section === key ? "bg-blue-100 text-blue-950" : "text-slate-700 hover:bg-slate-100"}`}><Icon size={17} aria-hidden="true" /><span className="flex-1">{label}</span>{section === key && <ChevronRight size={14} aria-hidden="true" />}</button>)}</nav>
      <div className="min-w-0 space-y-3"><div className="space-y-1.5 lg:hidden"><label htmlFor="account-section" className="block text-sm font-semibold text-slate-700">Kategori pengaturan akun</label><select id="account-section" value={section} onChange={(event) => setSection(event.target.value)} className={`min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 ${focus}`}>{sections.map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></div>
        <section className="rounded-xl border border-slate-200 bg-white"><header className="flex items-start gap-3 border-b border-slate-200 px-4 py-4 sm:px-6"><div className="rounded-lg bg-blue-50 p-2.5 text-blue-900"><SectionIcon size={20} aria-hidden="true" /></div><div><h2 className="text-lg font-bold text-[#172554] sm:text-xl">{sections.find(([key]) => key === section)[1]}</h2><p className="mt-1 text-sm text-slate-600">{section === "profile" ? "Identitas akun dan kontak yang tersedia." : section === "password" ? "Perubahan password memerlukan layanan autentikasi." : "Status keamanan berdasarkan informasi yang tersedia."}</p></div></header>
          <div className="space-y-5 px-4 py-5 sm:px-6">
            {section === "profile" && <><AccountPhoto name={account?.name} photoUrl={account?.photoUrl} />{account ? <dl className="grid gap-4 sm:grid-cols-2">{account.fields.filter(([, value]) => value).map(([label, value]) => <div key={label}><dt className="text-xs font-semibold text-slate-500">{label}</dt><dd className="mt-1 wrap-break-words text-sm font-medium text-slate-900">{value}</dd></div>)}</dl> : <p className="text-sm text-slate-600">Tidak ada profil yang dapat ditampilkan sebelum pengguna aktif tersedia dari sesi.</p>}</>}
            {section === "password" && <form className="space-y-4" aria-describedby="password-unavailable"><PasswordField label="Password saat ini" name="current-password" visible={visible.current} onToggle={() => setVisible((state) => ({ ...state, current: !state.current }))} /><PasswordField label="Password baru" name="new-password" visible={visible.next} onToggle={() => setVisible((state) => ({ ...state, next: !state.next }))} /><PasswordField label="Konfirmasi password baru" name="confirm-password" visible={visible.confirm} onToggle={() => setVisible((state) => ({ ...state, confirm: !state.confirm }))} /><p id="password-unavailable" className="text-sm text-slate-600">Minimal 8 karakter akan diterapkan saat endpoint perubahan password tersedia.</p><button type="submit" disabled className={`min-h-11 rounded-lg bg-blue-900 px-4 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50 ${focus}`}>Simpan password</button></form>}
            {section === "security" && <div className="space-y-4"><dl className="grid gap-4 sm:grid-cols-2"><div><dt className="text-xs font-semibold text-slate-500">Role</dt><dd className="mt-1 text-sm font-medium text-slate-900">{account?.role || "Belum tersedia"}</dd></div><div><dt className="text-xs font-semibold text-slate-500">Status akun</dt><dd className="mt-1 text-sm font-medium text-slate-900">{account?.accountStatus || "Belum tersedia"}</dd></div></dl><IntegrationNotice /></div>}
          </div></section></div>
    </div>
    <SystemSettingsLink isAdmin={currentUser?.role === "admin"} />
  </div>;
}

export default AccountSettings;
