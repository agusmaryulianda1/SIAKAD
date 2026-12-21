
import { useMemo, useState } from "react";
import {
  Plus,
  UserCheck,
  Users,
  UserX,
  UserRoundCheck,
  X,
  Search,
  Eye,
  Pencil,
  KeyRound,
  Save,
  AlertTriangle,
} from "lucide-react";

const initialStudents = [
  {
    id: 1,
    nis: "2024001",
    name: "Ahmad Fauzi",
    gender: "Laki-laki",
    className: "X TAV 1",
    address: "Ujung Gading",
    accountStatus: "Aktif",
  },
  {
    id: 2,
    nis: "2024002",
    name: "Siti Aisyah",
    gender: "Perempuan",
    className: "X TAV 1",
    address: "Lembah Melintang",
    accountStatus: "Aktif",
  },
  {
    id: 3,
    nis: "2023001",
    name: "Budi Santoso",
    gender: "Laki-laki",
    className: "XI TAV 1",
    address: "Air Bangis",
    accountStatus: "Aktif",
  },
  {
    id: 4,
    nis: "2023002",
    name: "Dewi Lestari",
    gender: "Perempuan",
    className: "XI TAV 1",
    address: "Ujung Gading",
    accountStatus: "Aktif",
  },
  {
    id: 5,
    nis: "2022001",
    name: "Andi Saputra",
    gender: "Laki-laki",
    className: "XII TAV 1",
    address: "Koto Sawah",
    accountStatus: "Aktif",
  },
];

const classOptions = ["X TAV 1", "XI TAV 1", "XII TAV 1"];

const emptyForm = {
  nis: "",
  name: "",
  gender: "",
  className: "",
  address: "",
  password: "",
};

function ManajemenSiswa() {
  const [students, setStudents] = useState(initialStudents);
  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("Semua Kelas");

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  // Pencarian dan filter siswa
  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.nis.includes(search);

      const matchesClass =
        selectedClass === "Semua Kelas" ||
        student.className === selectedClass;

      return matchesSearch && matchesClass;
    });
  }, [students, search, selectedClass]);

  // Statistik
  const totalStudents = students.length;

  const activeStudents = students.filter(
    (student) => student.accountStatus === "Aktif"
  ).length;

  const inactiveStudents = students.filter(
    (student) => student.accountStatus === "Nonaktif"
  ).length;

  const statCards = [
    {
      title: "Total Siswa",
      value: totalStudents,
      description: "Seluruh siswa terdaftar",
      Icon: Users,
      cardClass: "border-blue-200 bg-gradient-to-br from-blue-50 via-white to-sky-100",
      iconWrapClass: "bg-blue-600 text-white",
      valueClass: "text-blue-950",
    },
    {
      title: "Siswa Aktif",
      value: activeStudents,
      description: "Akun siswa aktif",
      Icon: UserCheck,
      cardClass: "border-sky-200 bg-gradient-to-br from-sky-50 via-white to-blue-100",
      iconWrapClass: "bg-sky-600 text-white",
      valueClass: "text-sky-950",
    },
    {
      title: "Siswa Nonaktif",
      value: inactiveStudents,
      description: "Akun siswa nonaktif",
      Icon: UserX,
      cardClass: "border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-200",
      iconWrapClass: "bg-slate-600 text-white",
      valueClass: "text-slate-900",
    },
  ];

  // Mengatur perubahan input
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // Membuka modal tambah
  const handleAdd = () => {
    setModalMode("add");
    setSelectedStudent(null);
    setForm(emptyForm);
    setError("");
    setShowModal(true);
  };

  // Membuka modal edit
  const handleEdit = (student) => {
    setModalMode("edit");
    setSelectedStudent(student);

    setForm({
      nis: student.nis,
      name: student.name,
      gender: student.gender,
      className: student.className,
      address: student.address,
      password: "",
    });

    setError("");
    setShowModal(true);
  };

  // Membuka modal detail
  const handleDetail = (student) => {
    setSelectedStudent(student);
    setModalMode("detail");
    setShowModal(true);
  };

  // Menutup modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedStudent(null);
    setForm(emptyForm);
    setError("");
  };

  // Simpan tambah atau edit
  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const cleanNis = form.nis.trim();

    const nisExists = students.some(
      (student) =>
        student.nis === cleanNis &&
        student.id !== selectedStudent?.id
    );

    if (nisExists) {
      setError("NIS sudah digunakan. Silakan masukkan NIS lain.");
      return;
    }

    if (modalMode === "add") {
      if (form.password.length < 8) {
        setError("Password awal minimal 8 karakter.");
        return;
      }

      const newStudent = {
        id: Date.now(),
        nis: cleanNis,
        name: form.name.trim(),
        gender: form.gender,
        className: form.className,
        address: form.address.trim(),
        accountStatus: "Aktif",
      };

      setStudents((prev) => [...prev, newStudent]);

      alert(
        `Data siswa ${newStudent.name} berhasil ditambahkan. Akun dengan NIS ${newStudent.nis} disiapkan pada simulasi.`
      );
    } else {
      setStudents((prev) =>
        prev.map((student) =>
          student.id === selectedStudent.id
            ? {
                ...student,
                nis: cleanNis,
                name: form.name.trim(),
                gender: form.gender,
                className: form.className,
                address: form.address.trim(),
              }
            : student
        )
      );
    }

    closeModal();
  };

  // Membuka modal reset password
  const handleResetPassword = (student) => {
    setSelectedStudent(student);
    setNewPassword("");
    setError("");
    setModalMode("reset");
    setShowModal(true);
  };

  // Simulasi reset password
  const submitResetPassword = (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      setError("Password baru minimal 8 karakter.");
      return;
    }

    alert(
      `Simulasi berhasil: Password siswa ${selectedStudent.name} telah diatur ulang.`
    );

    closeModal();
    setNewPassword("");
  };

  // Membuka konfirmasi nonaktifkan / aktifkan
  const handleToggleStatus = (student) => {
    setPendingAction(student);
  };

  // Konfirmasi perubahan status
  const confirmToggleStatus = () => {
    if (!pendingAction) return;

    const newStatus =
      pendingAction.accountStatus === "Aktif"
        ? "Nonaktif"
        : "Aktif";

    setStudents((prev) =>
      prev.map((student) =>
        student.id === pendingAction.id
          ? { ...student, accountStatus: newStatus }
          : student
      )
    );

    setPendingAction(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-blue-950">
            Manajemen Siswa
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Kelola data dan akun siswa Jurusan Teknik Audio Video.
          </p>
        </div>

        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          <Plus size={18} />
          Tambah Siswa
        </button>
      </div>

      {/* Statistik */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {statCards.map(
          ({ title, value, description, Icon, cardClass, iconWrapClass, valueClass }) => (
            <div
              key={title}
              className={`rounded-xl border p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${cardClass}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-slate-600">
                    {title}
                  </p>
                  <h3 className={`mt-2 text-3xl font-bold ${valueClass}`}>
                    {value}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {description}
                  </p>
                </div>

                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconWrapClass}`}
                >
                  <Icon size={21} />
                </span>
              </div>
            </div>
          )
        )}
      </div>

      {/* Tabel Siswa */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 p-5">
          <h3 className="font-bold text-blue-950">Daftar Siswa</h3>
          <p className="mt-1 text-sm text-slate-500">
            Informasi siswa yang terdaftar dalam sistem.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama atau NIS siswa..."
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700"
            >
              <option value="Semua Kelas">Semua Kelas</option>
              {classOptions.map((className) => (
                <option key={className} value={className}>
                  {className}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Isi tabel */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-5 py-4">No.</th>
                <th className="px-5 py-4">NIS</th>
                <th className="px-5 py-4">Nama Siswa</th>
                <th className="px-5 py-4">Jenis Kelamin</th>
                <th className="px-5 py-4">Kelas</th>
                <th className="px-5 py-4">Status Akun</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student, index) => (
                  <tr key={student.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    <td className="px-5 py-4 font-medium text-slate-700">
                      {student.nis}
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {student.name}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {student.gender}
                    </td>

                    <td className="px-5 py-4 text-slate-600">
                      {student.className}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          student.accountStatus === "Aktif"
                            ? "bg-blue-50 text-blue-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {student.accountStatus}
                      </span>
                    </td>

                    {/* Tombol aksi */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleDetail(student)}
                          title="Detail siswa"
                          className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-700"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleEdit(student)}
                          title="Edit siswa"
                          className="rounded-lg p-2 text-blue-700 transition hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleResetPassword(student)}
                          title="Reset password"
                          className="rounded-lg p-2 text-sky-700 transition hover:bg-sky-50"
                        >
                          <KeyRound size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(student)}
                          title={
                            student.accountStatus === "Aktif"
                              ? "Nonaktifkan akun"
                              : "Aktifkan akun"
                          }
                          className={`rounded-lg p-2 transition ${
                            student.accountStatus === "Aktif"
                              ? "text-red-600 hover:bg-red-50"
                              : "text-blue-700 hover:bg-blue-50"
                          }`}
                        >
                          {student.accountStatus === "Aktif" ? (
                            <UserX size={17} />
                          ) : (
                            <UserRoundCheck size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="7"
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Data siswa tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
          Menampilkan {filteredStudents.length} dari {students.length} siswa.
        </div>
      </div>

      {/* Modal Tambah / Edit / Detail */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* Header modal */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5">
              <div>
                <h3 className="text-lg font-bold text-blue-950">
                  {modalMode === "add"
                    ? "Tambah Siswa"
                    : modalMode === "edit"
                    ? "Edit Data Siswa"
                    : modalMode === "detail"
                    ? "Detail Siswa"
                    : "Reset Password"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {modalMode === "add"
                    ? "Isi data siswa dan buat akun login."
                    : modalMode === "edit"
                    ? "Perbarui informasi data siswa."
                    : modalMode === "detail"
                    ? "Informasi lengkap siswa."
                    : "Buat password baru untuk akun siswa."}
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                aria-label="Tutup modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-red-600"
              >
                <X size={20} />
              </button>
            </div>

            {/* Detail siswa */}
            {modalMode === "detail" && selectedStudent && (
              <div className="space-y-5 p-5 sm:p-6">
                <div className="flex items-center gap-4 rounded-xl bg-blue-50 p-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-700 text-white">
                    <Users size={27} />
                  </div>

                  <div>
                    <h4 className="font-bold text-blue-950">
                      {selectedStudent.name}
                    </h4>
                    <p className="text-sm text-slate-500">
                      NIS: {selectedStudent.nis}
                    </p>
                    <span
                      className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                        selectedStudent.accountStatus === "Aktif"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {selectedStudent.accountStatus}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DetailItem label="NIS" value={selectedStudent.nis} />
                  <DetailItem label="Nama Lengkap" value={selectedStudent.name} />
                  <DetailItem label="Jenis Kelamin" value={selectedStudent.gender} />
                  <DetailItem label="Kelas" value={selectedStudent.className} />
                  <DetailItem label="Alamat" value={selectedStudent.address} />
                  <DetailItem label="Status Akun" value={selectedStudent.accountStatus} />
                </div>

                <div className="flex justify-end border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    onClick={closeModal}
                    className="rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}

            {/* Form tambah dan edit */}
            {(modalMode === "add" || modalMode === "edit") && (
              <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      NIS
                    </label>
                    <input
                      name="nis"
                      value={form.nis}
                      onChange={handleChange}
                      required
                      placeholder="Masukkan NIS"
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Nama Lengkap
                    </label>
                    <input
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Masukkan nama siswa"
                      className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-3 block text-sm font-semibold text-slate-700">
                      Jenis Kelamin
                    </label>

                    <div className="flex flex-wrap gap-4">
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
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Kelas
                    </label>
                    <select
                      name="className"
                      value={form.className}
                      onChange={handleChange}
                      required
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-700"
                    >
                      <option value="">Pilih kelas</option>
                      {classOptions.map((className) => (
                        <option key={className} value={className}>
                          {className}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Alamat
                    </label>
                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      required
                      rows="3"
                      placeholder="Masukkan alamat siswa"
                      className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700"
                    />
                  </div>

                  {modalMode === "add" && (
                    <div className="sm:col-span-2">
                      <label className="mb-2 block text-sm font-semibold text-slate-700">
                        Password Awal
                      </label>
                      <input
                        type="password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        minLength="8"
                        autoComplete="new-password"
                        placeholder="Minimal 8 karakter"
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700"
                      />
                      <p className="mt-1 text-xs text-slate-500">
                        Password digunakan siswa untuk login pertama kali.
                      </p>
                    </div>
                  )}
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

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
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    <Save size={17} />
                    {modalMode === "add" ? "Simpan Siswa" : "Simpan Perubahan"}
                  </button>
                </div>
              </form>
            )}

            {/* Form reset password */}
            {modalMode === "reset" && selectedStudent && (
              <form onSubmit={submitResetPassword} className="space-y-5 p-5 sm:p-6">
                <div className="rounded-lg bg-blue-50 p-4">
                  <p className="text-sm text-slate-600">
                    Reset password untuk:
                  </p>
                  <p className="mt-1 font-bold text-blue-950">
                    {selectedStudent.name}
                  </p>
                  <p className="text-sm text-slate-500">
                    NIS: {selectedStudent.nis}
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Password Baru
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength="8"
                    required
                    autoComplete="new-password"
                    placeholder="Masukkan password baru"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Minimal 8 karakter.
                  </p>
                </div>

                {error && (
                  <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                    {error}
                  </p>
                )}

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
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                  >
                    <KeyRound size={17} />
                    Reset Password
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Konfirmasi aktif / nonaktif */}
      {pendingAction && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle size={24} />
            </div>

            <h3 className="text-lg font-bold text-slate-800">
              {pendingAction.accountStatus === "Aktif"
                ? "Nonaktifkan Akun Siswa?"
                : "Aktifkan Kembali Akun?"}
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {pendingAction.accountStatus === "Aktif"
                ? `Akun ${pendingAction.name} akan dinonaktifkan dan tidak dapat digunakan untuk login.`
                : `Akun ${pendingAction.name} akan diaktifkan kembali.`}
            </p>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setPendingAction(null)}
                className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={confirmToggleStatus}
                className="rounded-lg bg-blue-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Komponen statistik
function DetailItem({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "-"}
      </p>
    </div>
  );
}

export default ManajemenSiswa;
