import { useEffect, useState } from "react";
import { Camera, RotateCcw, UserRound } from "lucide-react";

export default function AccountPhoto({ name, photoUrl }) {
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  function selectFile(event) {
    const selected = event.target.files[0];
    event.target.value = "";
    if (!selected) return;
    if (!/\.(jpe?g|png)$/i.test(selected.name) || !["image/jpeg", "image/png"].includes(selected.type)) {
      setError("Pilih file JPG, JPEG, atau PNG.");
      return;
    }
    if (!selected.size || selected.size > 2 * 1024 * 1024) {
      setError("Ukuran foto harus lebih dari 0 byte dan maksimal 2 MB.");
      return;
    }
    setError("");
    setPreview(URL.createObjectURL(selected));
  }

  function reset() {
    setPreview(null);
    setError("");
  }

  const source = preview || photoUrl;
  return <div className="space-y-3">
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-100 text-xl font-bold text-blue-900">
        {source ? <img src={source} alt="Foto profil" className="size-full object-cover" onError={() => setError("Gambar tidak dapat dibaca. Pilih foto JPG atau PNG lain.")} /> : name ? name.slice(0, 1).toUpperCase() : <UserRound size={30} aria-hidden="true" />}
      </div>
      <div className="min-w-0 flex-1 basis-40"><p className="break-words font-bold text-slate-900">{name || "Profil belum tersedia"}</p><p id="photo-help" className="mt-1 text-sm text-slate-600">JPG, JPEG, PNG · Maksimal 2 MB. Preview lokal saja, tidak diunggah.</p></div>
    </div>
    <div className="flex flex-wrap gap-2">
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-blue-700"><Camera size={17} aria-hidden="true" /> Ganti foto<input type="file" accept=".jpg,.jpeg,.png,image/jpeg,image/png" aria-label="Ganti foto profil untuk preview lokal" aria-describedby="photo-help" className="sr-only" onChange={selectFile} /></label>
      {(preview || error) && <button type="button" onClick={reset} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm font-semibold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700"><RotateCcw size={17} aria-hidden="true" /> Batalkan preview</button>}
    </div>
    {preview && <p role="status" className="text-sm text-blue-900">Preview belum tersimpan. Upload dan hapus foto akun menunggu backend.</p>}
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
  </div>;
}
