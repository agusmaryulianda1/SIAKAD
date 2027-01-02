import { useRef, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { CalendarDays, ChevronRight, ClipboardCheck, Info, QrCode, RotateCcw, Save, School, ShieldCheck, Upload } from "lucide-react";
import AdminDialog from "../../components/admin/AdminDialog";
import Notice from "../../components/Notice";
import { readLogoFile, settingsCategories, settingsLabels, validateSettings } from "../../data/systemSettings";

const icons = { identity: School, academic: CalendarDays, attendance: ClipboardCheck, qr: QrCode, security: ShieldCheck };
const fields = {
  identity: [["schoolName", "Nama Sekolah"], ["departmentName", "Nama Jurusan"], ["address", "Alamat Sekolah"], ["phone", "Nomor Telepon", "tel"], ["email", "Email Sekolah", "email"]],
  academic: [["activeAcademicYear", "Tahun Ajaran Aktif", "text", "Contoh: 2026/2027"], ["activeSemester", "Semester Aktif", "select"], ["startDate", "Tanggal Mulai", "date"], ["endDate", "Tanggal Selesai", "date"]],
  attendance: [["minimumPercentage", "Persentase minimal kehadiran", "number", "0–100%. Dipakai di Laporan Absensi dan ekspor."], ["lateAfter", "Batas waktu keterlambatan", "time", "Referensi waktu jadwal. Scan memakai waktu mulai jadwal dan toleransi di bawah."], ["lateToleranceMinutes", "Toleransi keterlambatan (menit)", "number", "Bilangan bulat 0–180. Batas hadir bersifat inklusif."]],
  qr: [["activeDurationSeconds", "Durasi aktif QR (detik)", "number"], ["validitySeconds", "Masa berlaku QR (detik)", "number"], ["refreshIntervalSeconds", "Interval pergantian QR (detik)", "number"]],
  security: [["minimumPasswordLength", "Minimal panjang kata sandi", "number"], ["sessionDurationMinutes", "Durasi sesi login (menit)", "number"]],
};
const focus = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700";
const input = "block min-h-11 w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 aria-invalid:border-red-600";
const button = `inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${focus}`;
const primary = `${button} bg-blue-900 text-white hover:bg-blue-950`;
const secondary = `${button} border border-slate-300 bg-white text-slate-700 hover:bg-slate-100`;

function Field({ entry: [key, label, type = "text", hint], value, update, error }) {
  const id = `setting-${key}`;
  const props = { id, value, className: `${input} ${focus}`, "aria-invalid": Boolean(error), "aria-describedby": error || hint ? `${id}-help` : undefined,
    onChange: (event) => update(key, type === "number" && event.target.value !== "" ? Number(event.target.value) : event.target.value) };
  return <div className="min-w-0 space-y-1.5">
    <label htmlFor={id} className="block text-sm font-semibold text-slate-700">{label}</label>
    {type === "select" ? <select {...props}><option>Ganjil</option><option>Genap</option></select> : <input {...props} type={type} step={key === "minimumPercentage" ? "any" : undefined} />}
    {(error || hint) && <p id={`${id}-help`} className={`text-xs ${error ? "text-red-700" : "text-slate-600"}`}>{error || hint}</p>}
  </div>;
}

function LogoField({ label, value, onChange, error }) {
  return <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-lg border border-slate-200 p-3">
    <img src={value} alt={`Pratinjau ${label}`} className="size-14 shrink-0 rounded-md bg-slate-50 object-contain p-1" />
    <div className="min-w-0 flex-1 basis-32">
      <p className="text-sm font-semibold text-slate-800">{label}</p>
      <p className="text-xs text-slate-600">JPG atau PNG · Maks. 2 MB</p>
      <label className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded text-sm font-semibold text-blue-900 hover:underline focus-within:outline-2 focus-within:outline-blue-700">
        <Upload size={16} aria-hidden="true" /> Pilih gambar
        <input aria-label={`Ganti ${label}`} type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" className="sr-only" onChange={(event) => { const file = event.target.files[0]; event.target.value = ""; if (file) onChange(file); }} />
      </label>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </div>
  </div>;
}

function Note({ children }) {
  return <div className="flex items-start gap-2.5 rounded-lg bg-blue-50 p-3.5 text-sm text-blue-950"><Info size={17} className="mt-0.5 shrink-0" aria-hidden="true" /><div>{children}</div></div>;
}

function PengaturanSistem() {
  const { systemSettings, setSystemSettings } = useOutletContext();
  const [category, setCategory] = useState("identity");
  const [draft, setDraft] = useState(systemSettings);
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState({});
  const [logoErrors, setLogoErrors] = useState({});
  const [loadingLogos, setLoadingLogos] = useState(0);
  const [confirmPeriod, setConfirmPeriod] = useState(false);
  const saveButton = useRef(null);
  const dirty = Object.keys(draft).some((section) => Object.keys(draft[section]).some((key) => draft[section][key] !== systemSettings[section][key]));
  const periodChanged = Object.keys(draft.academic).some((key) => draft.academic[key] !== systemSettings.academic[key]);
  const current = draft[category];
  const Icon = icons[category];

  function update(section, key, value) {
    setDraft((previous) => ({ ...previous, [section]: { ...previous[section], [key]: value } }));
    setErrors((previous) => ({ ...previous, [key]: undefined }));
    setNotice("");
  }

  async function upload(key, file) {
    setLoadingLogos((count) => count + 1);
    try {
      update("identity", key, await readLogoFile(file));
      setLogoErrors((previous) => ({ ...previous, [key]: undefined }));
    } catch (error) {
      setLogoErrors((previous) => ({ ...previous, [key]: error.message }));
    } finally {
      setLoadingLogos((count) => count - 1);
    }
  }

  function reset() {
    setDraft(systemSettings);
    setErrors({});
    setLogoErrors({});
    setNotice("Draft dikembalikan ke pengaturan terakhir yang disimpan.");
  }

  function commit() {
    setSystemSettings(draft);
    setConfirmPeriod(false);
    setNotice("Pengaturan disimpan sementara. Muat ulang halaman untuk kembali ke nilai awal.");
  }

  function save(event) {
    event.preventDefault();
    if (!dirty || loadingLogos) return;
    const issues = validateSettings(draft);
    const invalid = Object.keys(issues)[0];
    setErrors(issues);
    if (invalid) {
      const section = Object.keys(fields).find((key) => fields[key].some(([field]) => field === invalid));
      setCategory(section);
      requestAnimationFrame(() => document.getElementById(`setting-${invalid}`)?.focus());
      setNotice("Periksa isian yang ditandai sebelum menyimpan.");
      return;
    }
    if (Object.values(logoErrors).some(Boolean)) {
      setCategory("identity");
      setNotice("Perbaiki pilihan logo atau gunakan Reset sebelum menyimpan.");
      return;
    }
    if (periodChanged) setConfirmPeriod(true);
    else commit();
  }

  function closeConfirmation() {
    setConfirmPeriod(false);
    requestAnimationFrame(() => saveButton.current?.focus());
  }

  return <div className="mx-auto min-w-0 max-w-6xl space-y-5">
    <header className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#172554] sm:text-3xl">Pengaturan Sistem</h1>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">Kelola identitas, periode akademik, dan konfigurasi operasional SIAKAD TAV.</p>
      </div>
      <span className="rounded-full border border-slate-300 bg-white px-3 py-1 text-xs font-semibold text-slate-700">Penyimpanan sementara</span>
    </header>
    <Notice message={notice} onDismiss={() => setNotice("")} />
    <div className="grid min-w-0 gap-4 lg:grid-cols-[230px_minmax(0,1fr)]">
      <nav aria-label="Kategori pengaturan" className="hidden self-start rounded-xl border border-slate-200 bg-white p-2 lg:block">
        <p className="px-3 pb-2 pt-1 text-xs font-semibold text-slate-600">Kategori pengaturan</p>
        {settingsCategories.map(([key, label]) => {
          const CategoryIcon = icons[key];
          return <button key={key} type="button" aria-current={category === key ? "true" : undefined} onClick={() => setCategory(key)} className={`flex min-h-11 w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-semibold transition-colors ${focus} ${category === key ? "bg-blue-100 text-blue-950" : "text-slate-700 hover:bg-slate-100"}`}>
            <CategoryIcon size={17} className="shrink-0" aria-hidden="true" /><span className="flex-1">{label}</span>{category === key && <ChevronRight size={14} className="shrink-0" aria-hidden="true" />}
          </button>;
        })}
      </nav>
      <div className="min-w-0 space-y-3">
        <div className="space-y-1.5 lg:hidden">
          <label htmlFor="settings-category" className="block text-sm font-semibold text-slate-700">Kategori pengaturan</label>
          <select id="settings-category" className={`${input} ${focus}`} value={category} onChange={(event) => setCategory(event.target.value)}>
            {settingsCategories.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </div>
        <form noValidate onSubmit={save} aria-labelledby="settings-title" className="rounded-xl border border-slate-200 bg-white">
          <header className="flex items-start gap-3 border-b border-slate-200 px-4 py-4 sm:px-6">
            <div className="rounded-lg bg-blue-50 p-2.5 text-blue-900"><Icon size={20} aria-hidden="true" /></div>
            <div className="min-w-0"><h2 id="settings-title" className="text-lg font-bold leading-tight text-[#172554] sm:text-xl">{settingsLabels[category].title}</h2><p className="mt-1 text-sm leading-relaxed text-slate-600">{settingsLabels[category].description}</p></div>
          </header>
          <div className="space-y-5 px-4 py-5 sm:px-6">
            <div className="grid gap-4 sm:grid-cols-2">
              {fields[category].map((entry) => <Field key={entry[0]} entry={entry} value={current[entry[0]]} error={errors[entry[0]]} update={(key, value) => update(category, key, value)} />)}
            </div>
            {category === "identity" && <div className="grid gap-3 sm:grid-cols-2">
              {[["schoolLogo", "Logo Sekolah"], ["departmentLogo", "Logo Jurusan TAV"]].map(([key, label]) => <LogoField key={key} label={label} value={current[key]} error={logoErrors[key]} onChange={(file) => upload(key, file)} />)}
            </div>}
            {category === "academic" && <Note><strong>Periode tersimpan: {systemSettings.academic.activeAcademicYear} · {systemSettings.academic.activeSemester}.</strong> Perubahan hanya menetapkan referensi aktif. Riwayat absensi dan akademik tetap utuh.</Note>}
            {category === "attendance" && <>
              <div><h3 className="text-sm font-semibold text-slate-800">Status kehadiran</h3><ul className="mt-2 flex flex-wrap gap-2">{current.statuses.map((status) => <li key={status} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">{status}</li>)}</ul></div>
              <Note>Persentase: (Hadir + Terlambat) ÷ (Hadir + Terlambat + Alpa) × 100%. Izin dan Sakit tidak dihitung. Aturan finalisasi tetap sama.</Note>
            </>}
            {category === "qr" && <>
              <div className="divide-y divide-slate-200 border-y border-slate-200">
                {[["requireActiveSession", "Wajib sesi aktif"], ["preventDuplicateScan", "Cegah pemindaian duplikat"]].map(([key, label]) => <label key={key} className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm font-semibold text-slate-700">{label}<input type="checkbox" checked={current[key]} onChange={(event) => update(category, key, event.target.checked)} className={`size-5 shrink-0 accent-blue-900 ${focus}`} /></label>)}
              </div>
              <Note>Pengaturan ini belum terhubung ke generator, pemindai, atau backend QR.</Note>
            </>}
            {category === "security" && <Note>Aturan kata sandi dan durasi sesi ini belum diterapkan pada login atau autentikasi server. Nilai hanya tersimpan di React state sampai halaman dimuat ulang.</Note>}
          </div>
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-4 sm:px-6">
            <p role="status" className={`text-sm ${dirty ? "font-semibold text-blue-900" : "text-slate-600"}`}>{loadingLogos ? "Memeriksa gambar…" : dirty ? "Ada perubahan belum disimpan" : "Tidak ada perubahan"}</p>
            <div className="flex w-full flex-wrap gap-2 sm:w-auto">
              <button type="button" onClick={reset} disabled={Boolean(loadingLogos) || (!dirty && !Object.values(logoErrors).some(Boolean))} className={secondary}><RotateCcw size={16} aria-hidden="true" /> Reset</button>
              <button ref={saveButton} type="submit" disabled={!dirty || Boolean(loadingLogos)} className={`${primary} flex-1 sm:flex-none`}><Save size={16} aria-hidden="true" /> Simpan Perubahan</button>
            </div>
          </footer>
        </form>
      </div>
    </div>
    {confirmPeriod && <AdminDialog titleId="confirm-period-title" onClose={closeConfirmation} className="max-w-md p-5">
      <h2 id="confirm-period-title" className="text-lg font-bold text-blue-950">Simpan perubahan periode?</h2>
      <p className="mt-2 text-sm text-slate-700">Periode referensi menjadi <strong className="break-all">{draft.academic.activeAcademicYear} · {draft.academic.activeSemester}</strong>. Riwayat tetap utuh. Perubahan di kategori lain juga akan disimpan.</p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button type="button" className={secondary} onClick={closeConfirmation}>Batal</button>
        <button type="button" className={primary} onClick={commit}>Konfirmasi &amp; Simpan</button>
      </div>
    </AdminDialog>}
  </div>;
}

export default PengaturanSistem;
