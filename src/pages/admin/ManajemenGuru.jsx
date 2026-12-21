
import { useMemo, useState } from "react";
import {
  Users,
  UserCheck,
  UserX,
  Search,
  Plus,
  Pencil,
  X,
  Save,
} from "lucide-react";

const initialTeachers = [
  {
    id: 1,
    nip: "198705122010011001",
    name: "Ahmad Fauzi, S.Pd.",
    gender: "Laki-laki",
    phone: "081234567890",
    address: "Pasaman Barat",
    status: "Aktif",
  },
  {
    id: 2,
    nip: "199003152015022002",
    name: "Siti Aisyah, S.Pd.",
    gender: "Perempuan",
    phone: "082345678901",
    address: "Simpang Empat",
    status: "Aktif",
  },
  {
    id: 3,
    nip: "198811202012011003",
    name: "Budi Santoso, S.Kom.",
    gender: "Laki-laki",
    phone: "083456789012",
    address: "Kinali",
    status: "Aktif",
  },
  {
    id: 4,
    nip: "199205102018032004",
    name: "Dewi Lestari, S.Pd.",
    gender: "Perempuan",
    phone: "085678901234",
    address: "Lembah Melintang",
    status: "Nonaktif",
  },
  {
    id: 5,
    nip: "198906182014011005",
    name: "Andi Saputra, S.Pd.",
    gender: "Laki-laki",
    phone: "081987654321",
    address: "Ujung Gading",
    status: "Aktif",
  },
];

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
  const [teachers, setTeachers] = useState(initialTeachers);
  const [search, setSearch] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");

  const filteredTeachers = useMemo(() => {
    const keyword = search.toLowerCase();

    return teachers.filter(
      (teacher) =>
        teacher.name.toLowerCase().includes(keyword) ||
        teacher.nip.includes(keyword)
    );
  }, [teachers, search]);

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
    setError("");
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

    setError("");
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

  // Menyimpan data guru
  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const duplicateNip = teachers.some(
      (teacher) =>
        teacher.nip === form.nip &&
        teacher.id !== selectedTeacher?.id
    );

    if (duplicateNip) {
      setError("NIP sudah digunakan oleh guru lain.");
      return;
    }

    if (modalMode === "add") {
      if (form.password.length < 8) {
        setError("Password awal minimal 8 karakter.");
        return;
      }

      const newTeacher = {
        id: Date.now(),
        nip: form.nip,
        name: form.name,
        gender: form.gender,
        phone: form.phone,
        address: form.address,
        status: form.status,
      };

      setTeachers((prev) => [...prev, newTeacher]);
    } else {
      setTeachers((prev) =>
        prev.map((teacher) =>
          teacher.id === selectedTeacher.id
            ? {
                ...teacher,
                nip: form.nip,
                name: form.name,
                gender: form.gender,
                phone: form.phone,
                address: form.address,
                status: form.status,
              }
            : teacher
        )
      );
    }

    setIsModalOpen(false);
    setForm(emptyForm);
    setSelectedTeacher(null);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTeacher(null);
    setForm(emptyForm);
    setError("");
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

        <button
          onClick={handleAdd}
          type="button"
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
        >
          <Plus size={18} />
          Tambah Guru
        </button>
      </div>

      {/* Statistik */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">Daftar Guru</h2>
            <p className="mt-1 text-sm text-slate-500">
              Data seluruh guru Jurusan Teknik Audio Video.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Cari nama atau NIP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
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

                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        onClick={() => handleEdit(teacher)}
                        title="Edit guru"
                        className="rounded-lg p-2 text-blue-700 transition hover:bg-blue-50"
                      >
                        <Pencil size={17} />
                      </button>
                    </td>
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

        <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
          Menampilkan {filteredTeachers.length} dari {totalTeachers} guru.
        </div>
      </div>

      {/* Modal Tambah dan Edit */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeModal();
          }}
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* Header Modal */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4 sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  {modalMode === "add" ? "Tambah Guru" : "Edit Data Guru"}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {modalMode === "add"
                    ? "Lengkapi informasi untuk membuat akun guru."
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
            <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                {/* Nama */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Masukkan nama lengkap"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* NIP */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    NIP
                  </label>
                  <input
                    type="text"
                    name="nip"
                    value={form.nip}
                    onChange={handleChange}
                    placeholder="Masukkan NIP"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Telepon */}
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Nomor Telepon
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="08xxxxxxxxxx"
                    required
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Jenis Kelamin */}
                <div className="sm:col-span-2">
                  <label className="mb-3 block text-sm font-semibold text-slate-700">
                    Jenis Kelamin
                  </label>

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

                {/* Alamat */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Alamat
                  </label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Masukkan alamat guru"
                    rows="3"
                    required
                    className="w-full resize-none rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Password hanya saat tambah */}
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
                      placeholder="Minimal 8 karakter"
                      minLength="8"
                      required
                      className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                    />
                    <p className="mt-1 text-xs text-slate-500">
                      Password ini akan digunakan guru untuk login pertama kali.
                    </p>
                  </div>
                )}

                {/* Status */}
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Status Akun
                  </label>
                  <select
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}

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
        </div>
      )}
    </div>
  );
}

// Komponen statistik
function StatCard({ title, value, icon: Icon, color }) {
  const colorStyles = {
    blue: "bg-blue-50 text-blue-700",
    sky: "bg-sky-50 text-sky-700",
    slate: "bg-slate-100 text-slate-600",
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{title}</p>
          <h2 className="mt-2 text-2xl font-bold text-slate-800">
            {value}
          </h2>
        </div>

        <div className={`rounded-lg p-3 ${colorStyles[color]}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

export default ManajemenGuru;
