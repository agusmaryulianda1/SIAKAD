import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { RefreshCw, X } from "lucide-react";
import AdminDialog from "../admin/AdminDialog";

const QR_REFRESH_INTERVAL_SECONDS = 5;

function createPayload(sessionId, tokenVersion) {
  const generatedAt = Date.now();
  return { sessionId, tokenVersion, generatedAt, expiresAt: generatedAt + QR_REFRESH_INTERVAL_SECONDS * 1000 };
}

function QrPresensiModal({ session, open, onClose, onEnd }) {
  const [qrSource, setQrSource] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open || !session || session.status === "Selesai") return undefined;
    let version = 0;
    let disposed = false;
    const issueToken = () => {
      version += 1;
      const next = createPayload(session.id, version);
      QRCode.toDataURL(JSON.stringify(next), { width: 320, margin: 1, color: { dark: "#172554", light: "#ffffff" } })
        .then((source) => { if (!disposed) setQrSource(source); })
        .catch(() => { if (!disposed) setError("QR tidak dapat dibuat. Gunakan presensi manual."); });
    };
    issueToken();
    const timer = window.setInterval(issueToken, QR_REFRESH_INTERVAL_SECONDS * 1000);
    return () => { disposed = true; window.clearInterval(timer); };
  }, [open, session]);

  return open ? <AdminDialog titleId="qr-presensi-title" onClose={onClose} className="max-w-lg p-5 sm:p-6">
    <div className="flex items-start justify-between gap-4">
      <div><p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">Presensi Pembelajaran</p><h2 id="qr-presensi-title" className="mt-1 text-xl font-bold text-blue-950">Presensi dengan QR Code</h2></div>
      <button type="button" onClick={onClose} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100" aria-label="Tutup modal QR"><X size={20} /></button>
    </div>
    <p className="mt-3 text-sm leading-6 text-slate-600">Siswa dapat memindai QR Code ini untuk mengikuti presensi pembelajaran.</p>
    <div className="mt-5 flex justify-center rounded-xl bg-slate-50 p-4 sm:p-6">{qrSource ? <img src={qrSource} alt="QR Code presensi aktif" className="size-72 max-w-full rounded-lg bg-white" /> : <RefreshCw className="m-28 animate-spin text-blue-800" aria-label="Membuat QR Code" />}</div>
    <p className="mt-4 text-center text-sm text-slate-600">QR Code diperbarui otomatis setiap 5 detik.</p>
    {error && <p role="alert" className="mt-3 rounded-lg bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
    <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm leading-6 text-amber-950">Pemindaian siswa belum terhubung ke halaman akun siswa, backend, atau validasi keamanan produksi.</p>
    <button type="button" onClick={onEnd} className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-blue-900 px-4 text-sm font-semibold text-white hover:bg-blue-950">Akhiri Presensi QR</button>
  </AdminDialog> : null;
}

export { QR_REFRESH_INTERVAL_SECONDS };
export default QrPresensiModal;