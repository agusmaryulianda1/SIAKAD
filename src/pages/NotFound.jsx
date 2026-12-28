import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <section className="w-full max-w-lg rounded-2xl bg-white p-8 text-center shadow-xl sm:p-12">
        <p className="text-sm font-bold tracking-[0.2em] text-blue-700">404</p>
        <h1 className="mt-3 text-3xl font-bold text-blue-950">Halaman tidak ditemukan</h1>
        <p className="mt-4 text-slate-600">Alamat yang dibuka tidak tersedia atau sudah dipindahkan.</p>
        <Link to="/" className="mt-7 inline-flex rounded-lg bg-blue-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800">Kembali ke Beranda</Link>
      </section>
    </main>
  );
}

export default NotFound;
