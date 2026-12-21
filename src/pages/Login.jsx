
import { useState } from "react";
import { Link } from "react-router-dom";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();

    console.log("NIS/NIP:", identifier);
    console.log("Password:", password);

    alert("Fitur login akan dihubungkan dengan backend nantinya.");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">

        {/* Bagian Kiri */}
        <div className="hidden flex-col justify-between bg-blue-950 p-10 text-white md:flex">
          <div>
            <div className="mb-8 flex items-center gap-3">
              <img
                src="/images/logo-sekolah.jpg"
                alt="Logo Sekolah"
                className="h-14 w-14 rounded-full bg-white object-contain p-1"
              />

              <img
                src="/images/logo-tav.png"
                alt="Logo TAV"
                className="h-14 w-14 rounded-full bg-white object-contain p-1"
              />
            </div>

            <h1 className="mb-4 text-3xl font-bold leading-tight">
              Selamat Datang di SIAKAD TAV
            </h1>

            <p className="leading-relaxed text-blue-100">
              Sistem Informasi Akademik Jurusan Teknik Audio
              Video SMK Negeri 1 Lembah Melintang.
              Kelola informasi akademik dengan lebih mudah
              dan terintegrasi.
            </p>
          </div>

          <p className="text-sm text-blue-200">
            Sistem Informasi Akademik Teknik Audio Video
          </p>
        </div>

        {/* Bagian Kanan */}
        <div className="flex items-center justify-center p-8 sm:p-12">
          <div className="w-full max-w-md">

            <div className="mb-8 text-center md:text-left">
              <h2 className="mb-2 text-3xl font-bold text-blue-950">
                Login
              </h2>

              <p className="text-sm text-slate-500">
                Silakan masuk menggunakan NIS atau NIP Anda.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">

              {/* NIS / NIP */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  NIS / NIP
                </label>

                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Masukkan NIS atau NIP"
                  required
                  autoComplete="username"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    required
                    autoComplete="current-password"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 pr-20 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-800 hover:text-blue-950"
                  >
                    {showPassword ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
              </div>

              {/* Tombol Login */}
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-900 py-3 font-semibold text-white transition hover:bg-blue-800"
              >
                Masuk
              </button>

            </form>

            <div className="mt-8 border-t border-slate-200 pt-6 text-center">
              <Link
                to="/"
                className="text-sm font-medium text-blue-800 hover:text-blue-950"
              >
                ← Kembali ke Beranda
              </Link>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
