
function AdminNavbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 md:px-8">

      <div className="flex min-w-0 items-center gap-3">

        {/* Tombol menu mobile */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Buka menu navigasi"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-xl text-blue-950 hover:bg-blue-50 md:hidden"
        >
          ☰
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-blue-950 sm:text-lg">
            Dashboard Admin
          </h1>

          <p className="hidden text-sm text-slate-500 sm:block">
            Selamat datang di panel administrator SIAKAD TAV.
          </p>
        </div>
      </div>

      {/* Profil Admin */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-slate-800">
            Administrator
          </p>
          <p className="text-xs text-slate-500">
            Kepala Jurusan TAV
          </p>
        </div>

        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-900 sm:h-11 sm:w-11">
          A
        </div>
      </div>

    </header>
  );
}

export default AdminNavbar;
