
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { currentUser, login } = useAuth();
  const navigate = useNavigate();

  if (currentUser?.role === "admin") return <Navigate to="/admin" replace />;
  if (currentUser?.role === "guru") return <Navigate to="/guru" replace />;

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!identifier.trim() || !password) {
      setMessage("NIP dan password wajib diisi.");
      return;
    }
    setLoading(true);
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    const result = login(identifier, password);
    setLoading(false);
    if (!result.ok) {
      setMessage(result.message);
      return;
    }
    navigate(result.role === "guru" ? "/guru" : "/admin", { replace: true });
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
                Silakan masuk menggunakan NIP Admin Anda.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">

              {/* NIS / NIP */}
              <div>
                <label htmlFor="identifier" className="mb-2 block text-sm font-semibold text-slate-700">
                  NIP
                </label>

                <input
                  id="identifier"
                  name="identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Masukkan NIP"
                  required
                  autoComplete="username"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* Password */}
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
                </label>

                <div className="relative">
                  <input
                    id="password"
                    name="password"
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
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((previous) => !previous)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-800 hover:text-blue-950"
                  >
                    {showPassword ? "Sembunyikan" : "Lihat"}
                  </button>
                </div>
              </div>

              {message && (
                <p role="alert" aria-live="assertive" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
                  {message}
                </p>
              )}

              {/* Tombol Login */}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-blue-900 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Memeriksa..." : "Masuk"}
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
