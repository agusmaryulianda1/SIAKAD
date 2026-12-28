import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  Plus,
  Pencil,
  Eye,
  KeyRound,
  UserRoundCheck,
  AlertTriangle,
  FileDown,
  X,
  Save,
} from "lucide-react";
import { z } from "zod";
import AdminDialog from "../../components/admin/AdminDialog";
import Notice from "../../components/Notice";
import ActionButton from "../../components/admin/buttons/ActionButton";
import ActionGroup from "../../components/admin/buttons/ActionGroup";

const formSchema = z.object({
  nip: z.string().trim().regex(/^\d{18}$/, "NIP harus berisi 18 angka."),
  name: z.string().trim().min(1, "Nama wajib diisi."),
  gender: z.enum(["Laki-laki", "Perempuan"], { error: "Pilih jenis kelamin." }),
  phone: z.string().trim().regex(/^\+?\d{8,15}$/, "Masukkan 8–15 angka, boleh diawali +."),
  address: z.string().trim().min(1, "Alamat wajib diisi."),
  status: z.enum(["Aktif", "Nonaktif"], { error: "Pilih status akun." }),
});

const emptyForm = {
  nip: "",
  name: "",
  gender: "",
  phone: "",
  address: "",
  password: "",
  status: "Aktif",
};

function ManajemenGuru() {
  const { teachers, setTeachers, classes } = useOutletContext();
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Semua Status");
  const [pendingAction, setPendingAction] = useState(null);
  const [newPassword, setNewPassword] = useState("");

  const filteredTeachers = useMemo(() => {
    const keyword = search.toLowerCase();

    return teachers.filter(
      (teacher) =>
        (teacher.name.toLowerCase().includes(keyword) ||
          teacher.nip.includes(keyword)) &&
        (selectedStatus === "Semua Status" || teacher.status === selectedStatus)
    );
  }, [teachers, search, selectedStatus]);

  const totalTeachers = teachers.length;
  const activeTeachers = teachers.filter(
    (teacher) => teacher.status === "Aktif"
  ).length;
  const inactiveTeachers = teachers.filter(
    (teacher) => teacher.status === "Nonaktif"
  ).length;

  // Membuka modal tambah
  const handleAdd = () => {
    setModalMode("add");
    setSelectedTeacher(null);
    setForm(emptyForm);
    setErrors({});
    setIsModalOpen(true);
  };

  // Membuka modal edit
  const handleEdit = (teacher) => {
    setModalMode("edit");
    setSelectedTeacher(teacher);

    setForm({
      nip: teacher.nip,
      name: teacher.name,
      gender: teacher.gender,
      phone: teacher.phone,
      address: teacher.address,
      password: "",
      status: teacher.status,
    });

    setErrors({});
    setIsModalOpen(true);
  };

  // Mengatur perubahan input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const assignedClass = (teacherId) => classes.find((item) => item.homeroomTeacherId === teacherId && item.status === "Aktif");

  // Menyimpan data guru
  const handleSubmit = (e) => {
    e.preventDefault();
    const isAdding = modalMode === "add";
    const result = formSchema.safeParse(form);
    const nextErrors = result.success ? {} : Object.fromEntries(
      result.error.issues.map((issue) => [issue.path[0], issue.message])
    );

    if (!nextErrors.nip && teachers.some(
      (item) => item.nip === form.nip.trim() && item.id !== selectedTeacher?.id
    )) {
      nextErrors.nip = "NIP sudah digunakan.";
    }
    if (isAdding && form.password.length < 8) {
      nextErrors.password = "Password awal minimal 8 karakter.";
    }
    if (form.status === "Nonaktif" && selectedTeacher && assignedClass(selectedTeacher.id)) {
      nextErrors.status = `Guru masih menjadi wali kelas ${assignedClass(selectedTeacher.id).name}. Ganti wali kelas terlebih dahulu.`;
    }
    if (!result.success || Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (isAdding) {
      const record = { id: `teacher-${result.data.nip}`, ...result.data };
      setTeachers((previous) => [...previous, record]);
    } else {
      setTeachers((previous) => previous.map((item) =>
        item.id === selectedTeacher.id ? { ...item, ...result.data } : item
      ));
    }
    setNotice(isAdding ? "Data guru ditambahkan pada demo." : "Data guru diperbarui pada demo.");
    closeModal();
  };

  const handleDetail = (teacher) => {
    setSelectedTeacher(teacher);
    setModalMode("detail");
    setIsModalOpen(true);
  };

  const handleResetPassword = (teacher) => {
    setSelectedTeacher(teacher);
    setNewPassword("");
    setErrors({});
    setModalMode("reset");
    setIsModalOpen(true);
  };

  const handleToggleStatus = (teacher) => setPendingAction(teacher);

  const confirmToggleStatus = () => {
    if (!pendingAction) return;
    const nextStatus = pendingAction.status === "Aktif" ? "Nonaktif" : "Aktif";
    setTeachers((previous) => previous.map((teacher) =>
      teacher.id === pendingAction.id ? { ...teacher, status: nextStatus } : teacher
    ));
    setNotice(`Status ${pendingAction.name} menjadi ${nextStatus} pada demo.`);
    setPendingAction(null);
  };

  const submitResetPassword = (event) => {
    event.preventDefault();
    if (newPassword.length < 8) {
      setErrors({ newPassword: "Password baru minimal 8 karakter." });
      return;
    }
    setNotice(`Simulasi reset password ${selectedTeacher.name} selesai. Password tidak disimpan.`);
    closeModal();
  };

  const handleExport = async () => {
    try {
      const { utils, writeFile } = await import("xlsx");
      const rows = filteredTeachers.map(({ nip, name, gender, phone, address, status }) => ({
        NIP: nip,
        "Nama Guru": name,
        "Jenis Kelamin": gender,
        "Nomor Telepon": phone,
        Alamat: address,
        Status: status,
      }));
      const worksheet = utils.json_to_sheet(rows);
      const workbook = utils.book_new();
      utils.book_append_sheet(workbook, worksheet, "Data Guru");
      writeFile(workbook, "data-guru.xlsx");
      setNotice("Unduhan Excel untuk data guru yang ditampilkan dimulai.");
    } catch {
      setNotice("Ekspor Excel gagal. Coba lagi.");
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTeacher(null);
    setForm(emptyForm);
    setErrors({});
    setNewPassword("");
  };

  const renderActions = (teacher, mobile = false) => {
    const statusTitle = teacher.status === "Aktif" ? "Nonaktifkan guru" : "Aktifkan guru";

    return (
      <ActionGroup mobile={mobile} className={mobile ? "mt-3 border-t border-slate-100 pt-2" : ""}>
        <ActionButton icon={Eye} title="Detail guru" label={`Detail ${teacher.name}`} onClick={() => handleDetail(teacher)} />
        <ActionButton icon={Pencil} title="Edit guru" label={`Edit ${teacher.name}`} variant="edit" onClick={() => handleEdit(teacher)} />
        <ActionButton icon={KeyRound} title="Reset password" label={`Reset password ${teacher.name}`} variant="info" onClick={() => handleResetPassword(teacher)} />
        <ActionButton icon={UserRoundCheck} title={statusTitle} label={`${statusTitle} ${teacher.name}`} variant="warning" onClick={() => handleToggleStatus(teacher)} />
      </ActionGroup>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            Manajemen Guru
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola data guru dan akun akses sistem SIAKAD TAV.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={filteredTeachers.length === 0}
            aria-label="Export data guru ke Excel"
            title="Export Excel"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-blue-200 bg-white text-blue-800 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm sm:font-semibold"
          >
            <FileDown size={18} />
            <span className="hidden sm:inline">Export Excel</span>
          </button>
          <button
            onClick={handleAdd}
            type="button"
            aria-label="Tambah guru"
            title="Tambah guru"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-blue-700 text-white transition hover:bg-blue-800 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm sm:font-semibold"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Tambah Guru</span>
          </button>
        </div>
      </div>

      <Notice message={notice} onDismiss={() => setNotice("")} />

      {/* Statistik */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <StatCard
          title="Total Guru"
          value={totalTeachers}
          icon={Users}
          color="blue"
        />

        <StatCard
          title="Guru Aktif"
          value={activeTeachers}
          icon={UserCheck}
          color="sky"
        />

        <StatCard
          title="Guru Nonaktif"
          value={inactiveTeachers}
          icon={UserX}
          color="slate"
        />
      </div>

      {/* Tabel Guru */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h2 className="font-bold text-slate-800">Daftar Guru</h2>
          <p className="mt-1 text-sm text-slate-500">
            Data seluruh guru Jurusan Teknik Audio Video.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="relative w-full">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                aria-label="Cari nama atau NIP guru"
                placeholder="Cari nama atau NIP..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <select
              aria-label="Filter status guru"
              value={selectedStatus}
              onChange={(event) => setSelectedStatus(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 sm:w-52"
            >
              <option>Semua Status</option>
              <option>Aktif</option>
              <option>Nonaktif</option>
            </select>
          </div>
        </div>

        {/* Tabel desktop */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-4">No.</th>
                <th className="px-5 py-4">Nama Guru</th>
                <th className="px-5 py-4">NIP</th>
                <th className="px-5 py-4">Jenis Kelamin</th>
                <th className="px-5 py-4">No. Telepon</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredTeachers.length > 0 ? (
                filteredTeachers.map((teacher, index) => (
                  <tr key={teacher.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-800">
                      {teacher.name}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {teacher.nip}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {teacher.gender}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {teacher.phone}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          teacher.status === "Aktif"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {teacher.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center whitespace-nowrap">{renderActions(teacher)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Data guru tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Kartu guru mobile */}
        <div className="space-y-3 p-3 sm:hidden">
          {filteredTeachers.length > 0 ? (
            filteredTeachers.map((teacher) => (
              <article key={teacher.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="break-words font-semibold text-slate-900">{teacher.name}</h3>
                    <p className="mt-1 break-words text-sm text-slate-500">NIP {teacher.nip}</p>
                  </div>
                  <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${teacher.status === "Aktif" ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>
                    {teacher.status}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Jenis kelamin</p>
                    <p className="mt-0.5 font-medium text-slate-800">{teacher.gender}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Nomor telepon</p>
                    <p className="mt-0.5 break-all font-medium text-slate-800">{teacher.phone}</p>
                  </div>
                  <div className="col-span-2">
                    <p className="text-xs text-slate-500">Alamat</p>
                    <p className="mt-0.5 break-words font-medium text-slate-800">{teacher.address || "-"}</p>
                  </div>
                </div>
                {renderActions(teacher, true)}
              </article>
            ))
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">Data guru tidak ditemukan.</p>
          )}
        </div>

        <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
          Menampilkan {filteredTeachers.length} dari {totalTeachers} guru.
        </div>
      </div>

      {/* Modal Tambah dan Edit */}
      {isModalOpen && (modalMode === "add" || modalMode === "edit") && (
        <AdminDialog onClose={closeModal} titleId="guru-form-title" className="max-w-2xl">
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* Header Modal */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
              <div>
                <h2 id="guru-form-title" className="text-lg font-bold text-slate-800">
                  {modalMode === "add" ? "Tambah Guru" : "Edit Data Guru"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {modalMode === "add"
                    ? "Lengkapi data guru untuk simulasi."
                    : "Perbarui informasi data guru."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form noValidate onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Nama */}
                <div className="sm:col-span-2">
                  <label htmlFor="guru-name" className="mb-2 block text-sm font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    id="guru-name"
                    name="name"
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? "guru-name-error" : undefined}
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Masukkan nama lengkap"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                  {errors.name && <p id="guru-name-error" role="alert" className="mt-1 text-sm text-red-700">{errors.name}</p>}
                </div>

                {/* NIP */}
                <div>
                  <label htmlFor="guru-nip" className="mb-2 block text-sm font-semibold text-slate-700">
                    NIP
                  </label>
                  <input
                    type="text"
                    id="guru-nip"
                    name="nip"
                    aria-invalid={Boolean(errors.nip)}
                    aria-describedby={errors.nip ? "guru-nip-error" : undefined}
                    inputMode="numeric"
                    value={form.nip}
                    onChange={handleChange}
                    placeholder="Masukkan NIP"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                  {errors.nip && <p id="guru-nip-error" role="alert" className="mt-1 text-sm text-red-700">{errors.nip}</p>}
                </div>

                {/* Telepon */}
                <div>
                  <label htmlFor="guru-phone" className="mb-2 block text-sm font-semibold text-slate-700">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    id="guru-phone"
                    name="phone"
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby={errors.phone ? "guru-phone-error" : undefined}
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="08xxxxxxxxxx"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                  {errors.phone && <p id="guru-phone-error" role="alert" className="mt-1 text-sm text-red-700">{errors.phone}</p>}
                </div>

                {/* Jenis Kelamin */}
                <fieldset className="sm:col-span-2">
                  <legend className="mb-3 block text-sm font-semibold text-slate-700">
                    Jenis Kelamin
                  </legend>

                  <div className="flex flex-wrap gap-3">
                    {["Laki-laki", "Perempuan"].map((gender) => (
                      <label
                        key={gender}
                        className={`flex cursor-pointer items-center gap-3 rounded-lg border px-4 py-3 transition ${
                          form.gender === gender
                            ? "border-blue-700 bg-blue-50"
                            : "border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="gender"
                        aria-invalid={Boolean(errors.gender)}
                        aria-describedby={errors.gender ? "guru-gender-error" : undefined}
                          value={gender}
                          checked={form.gender === gender}
                          onChange={handleChange}
                          required
                          className="h-4 w-4 accent-blue-700"
                        />
                        <span className="text-sm font-medium text-slate-700">
                          {gender}
                        </span>
                      </label>
                    ))}
                  </div>
                  {errors.gender && <p id="guru-gender-error" role="alert" className="mt-1 text-sm text-red-700">{errors.gender}</p>}
                </fieldset>

                {/* Alamat */}
                <div className="sm:col-span-2">
                  <label htmlFor="guru-address" className="mb-2 block text-sm font-semibold text-slate-700">
                    Alamat
                  </label>
                  <textarea
                    id="guru-address"
                    name="address"
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby={errors.address ? "guru-address-error" : undefined}
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Masukkan alamat guru"
                    rows="3"
                    required
                    className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                  {errors.address && <p id="guru-address-error" role="alert" className="mt-1 text-sm text-red-700">{errors.address}</p>}
                </div>

                {/* Password hanya saat tambah */}
                {modalMode === "add" && (
                  <div className="sm:col-span-2">
                    <label htmlFor="guru-password" className="mb-2 block text-sm font-semibold text-slate-700">
                      Password Awal
                    </label>
                    <input
                      type="password"
                      id="guru-password"
                      name="password"
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? "guru-password-error" : undefined}
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Minimal 8 karakter"
                      minLength="8"
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                    {errors.password && <p id="guru-password-error" role="alert" className="mt-1 text-sm text-red-700">{errors.password}</p>}
                    <p className="mt-1 text-xs text-slate-500">
                      Gunakan password contoh. Data ini tidak disimpan.
                    </p>
                  </div>
                )}

                {/* Status */}
                <div className="sm:col-span-2">
                  <label htmlFor="guru-status" className="mb-2 block text-sm font-semibold text-slate-700">
                    Status Akun
                  </label>
                  <select
                    id="guru-status"
                    name="status"
                    aria-invalid={Boolean(errors.status)}
                    aria-describedby={errors.status ? "guru-status-error" : undefined}
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                  {errors.status && <p id="guru-status-error" role="alert" className="mt-1 text-sm text-red-700">{errors.status}</p>}
                </div>
              </div>

              {/* Tombol */}
              <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                >
                  <Save size={17} />
                  {modalMode === "add" ? "Simpan Guru" : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </AdminDialog>
      )}
      {isModalOpen && modalMode === "detail" && selectedTeacher && (
        <AdminDialog onClose={closeModal} titleId="guru-detail-title" className="max-w-xl p-6">
          <div className="flex items-center justify-between gap-4">
            <h2 id="guru-detail-title" className="text-lg font-bold text-slate-800">Detail Guru</h2>
            <button type="button" onClick={closeModal} aria-label="Tutup detail" className="rounded-lg p-2 hover:bg-slate-100"><X size={20} /></button>
          </div>
          <dl className="mt-5 grid gap-3 sm:grid-cols-2">
            {[
              ["Nama Guru", selectedTeacher.name],
              ["NIP", selectedTeacher.nip],
              ["Jenis Kelamin", selectedTeacher.gender],
              ["Nomor Telepon", selectedTeacher.phone],
              ["Alamat", selectedTeacher.address],
              ["Status Akun", selectedTeacher.status],
            ].map(([label, value]) => (
              <div key={label} className="rounded-lg border border-slate-200 p-4">
                <dt className="text-xs font-medium text-slate-500">{label}</dt>
                <dd className="mt-1 break-words text-sm font-semibold text-slate-800">{value || "-"}</dd>
              </div>
            ))}
          </dl>
          <button type="button" onClick={closeModal} className="mt-6 rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">Tutup</button>
        </AdminDialog>
      )}

      {isModalOpen && modalMode === "reset" && selectedTeacher && (
        <AdminDialog onClose={closeModal} titleId="guru-reset-title" className="max-w-md p-6">
          <h2 id="guru-reset-title" className="text-lg font-bold text-slate-800">Reset Password Guru</h2>
          <p className="mt-2 text-sm text-slate-600">Simulasi untuk {selectedTeacher.name}. Password tidak disimpan dan tidak mengubah akses login.</p>
          <form onSubmit={submitResetPassword} noValidate className="mt-5">
            <label htmlFor="guru-new-password" className="block text-sm font-semibold text-slate-700">Password Baru</label>
            <input id="guru-new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => { setNewPassword(event.target.value); setErrors({}); }} aria-invalid={Boolean(errors.newPassword)} aria-describedby={errors.newPassword ? "guru-new-password-error" : undefined} minLength={8} required className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600" />
            {errors.newPassword && <p id="guru-new-password-error" role="alert" className="mt-1 text-sm text-red-700">{errors.newPassword}</p>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" onClick={closeModal} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold">Batal</button>
              <button type="submit" className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">Reset Password</button>
            </div>
          </form>
        </AdminDialog>
      )}

      {pendingAction && (
        <AdminDialog onClose={() => setPendingAction(null)} titleId="guru-status-title" className="max-w-md p-6">
          <AlertTriangle size={24} className="text-amber-600" />
          <h2 id="guru-status-title" className="mt-4 text-lg font-bold text-slate-800">{pendingAction.status === "Aktif" ? "Nonaktifkan Guru?" : "Aktifkan Guru?"}</h2>
          <p className="mt-2 text-sm text-slate-600">Status {pendingAction.name} akan menjadi {pendingAction.status === "Aktif" ? "Nonaktif" : "Aktif"} pada demo. Data kembali ke awal setelah halaman dimuat ulang.</p>
          <div className="mt-6 flex justify-end gap-3">
            <button type="button" onClick={() => setPendingAction(null)} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold">Batal</button>
            <button type="button" onClick={confirmToggleStatus} className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800">Ya, Lanjutkan</button>
          </div>
        </AdminDialog>
      )}
    </div>
  );
}

// Komponen statistik
function StatCard({ title, value, icon: Icon, color }) {
  const colorStyles = {
    blue: { card: "border-sky-200 from-blue-50 to-sky-100 text-blue-900", icon: "bg-blue-800 text-white" },
    sky: { card: "border-blue-200 from-blue-50 to-blue-100 text-blue-900", icon: "bg-blue-700 text-white" },
    slate: { card: "border-slate-200 from-slate-50 to-slate-100 text-slate-700", icon: "bg-slate-600 text-white" },
  };
  const tone = colorStyles[color];

  return (
    <div className={`flex min-w-0 flex-col rounded-xl border bg-gradient-to-br p-2.5 shadow-sm sm:p-5 ${tone.card}`}>
      <div className="flex items-start justify-between gap-1 sm:gap-3">
        <div className="min-w-0">
          <p className="break-words text-[11px] leading-tight sm:text-sm">{title}</p>
          <h2 className="mt-1 text-xl font-bold tabular-nums sm:mt-2 sm:text-2xl">
            {value}
          </h2>
        </div>

        <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-12 sm:w-12 ${tone.icon}`}>
          <Icon className="h-4 w-4 sm:h-6 sm:w-6" />
        </div>
      </div>
    </div>
  );
}

export default ManajemenGuru;
