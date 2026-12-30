import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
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
  FileDown,
} from "lucide-react";

import { z } from "zod";
import Notice from "../../components/Notice";
import AdminDialog from "../../components/admin/AdminDialog";
import ActionButton from "../../components/admin/buttons/ActionButton";
import ActionGroup from "../../components/admin/buttons/ActionGroup";

const formSchema = z.object({
  nis: z.string().trim().regex(/^\d+$/, "NIS harus berisi angka."),
  name: z.string().trim().min(1, "Nama wajib diisi."),
  gender: z.enum(["Laki-laki", "Perempuan"], { error: "Pilih jenis kelamin." }),
  birthPlace: z.string().trim().min(1, "Tempat lahir wajib diisi."),
  birthDate: z
    .string()
    .min(1, "Tanggal lahir wajib diisi.")
    .refine(
      (value) => value <= new Date().toISOString().slice(0, 10),
      "Tanggal lahir tidak boleh di masa depan."
    ),
  phone: z.string().trim(),
  address: z.string().trim().min(1, "Alamat wajib diisi."),
});

const emptyForm = {
  nis: "",
  name: "",
  gender: "",
  birthPlace: "",
  birthDate: "",
  address: "",
  phone: "",
  password: "",
};

function ManajemenSiswa() {
  const { students, setStudents, classes, memberships, systemSettings } =
    useOutletContext();
  const activeAcademicYear =
    systemSettings?.academic?.activeAcademicYear || "2026/2027";

  const activeClassMap = useMemo(() => {
    const activeClassesById = new Map(
      classes
        .filter((item) => item.status === "Aktif")
        .map((item) => [item.id, item])
    );

    const map = new Map();
    for (const membership of memberships) {
      if (
        membership.academicYear === activeAcademicYear &&
        membership.status === "Aktif"
      ) {
        const cls = activeClassesById.get(membership.classId);
        if (cls) {
          map.set(membership.studentId, cls.name);
        }
      }
    }
    return map;
  }, [classes, memberships, activeAcademicYear]);

  const getClassLabel = (studentId) =>
    activeClassMap.get(studentId) || "Belum ditempatkan";

  const [search, setSearch] = useState("");
  const [selectedClass, setSelectedClass] = useState("Semua Kelas");

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedStudent, setSelectedStudent] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [pendingAction, setPendingAction] = useState(null);

  // Pencarian dan filter siswa
  const filteredStudents = useMemo(() => {
    const query = search.trim().toLowerCase();

    return students.filter((student) => {
      const matchesSearch =
        !query ||
        student.name.toLowerCase().includes(query) ||
        student.nis.includes(search.trim());

      const className = activeClassMap.get(student.id) || null;
      const matchesClass =
        selectedClass === "Semua Kelas" ||
        (selectedClass === "Belum ditempatkan"
          ? !className
          : className === selectedClass);

      return matchesSearch && matchesClass;
    });
  }, [students, search, selectedClass, activeClassMap]);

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
      cardClass:
        "border-blue-200 bg-gradient-to-br from-blue-50 via-white to-sky-100",
      iconWrapClass: "bg-blue-600 text-white",
      valueClass: "text-blue-950",
    },
    {
      title: "Siswa Aktif",
      value: activeStudents,
      description: "Akun siswa aktif",
      Icon: UserCheck,
      cardClass:
        "border-sky-200 bg-gradient-to-br from-sky-50 via-white to-blue-100",
      iconWrapClass: "bg-sky-600 text-white",
      valueClass: "text-sky-950",
    },
    {
      title: "Siswa Nonaktif",
      value: inactiveStudents,
      description: "Akun siswa nonaktif",
      Icon: UserX,
      cardClass:
        "border-slate-200 bg-gradient-to-br from-slate-50 via-white to-slate-200",
      iconWrapClass: "bg-slate-600 text-white",
      valueClass: "text-slate-900",
    },
  ];

  const classOptions = useMemo(() => {
    return [
      ...new Set(
        classes
          .filter(
            (item) =>
              item.status === "Aktif" && item.academicYear === activeAcademicYear
          )
          .map((item) => item.name)
      ),
    ];
  }, [classes, activeAcademicYear]);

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
    setErrors({});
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
      birthPlace: student.birthPlace || "",
      birthDate: student.birthDate || "",
      address: student.address || "",
      phone: student.phone || "",
      password: "",
    });

    setErrors({});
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
    setErrors({});
    setNewPassword("");
  };

  // Simpan tambah atau edit
  const handleSubmit = (e) => {
    e.preventDefault();
    const isAdding = modalMode === "add";
    const result = formSchema.safeParse(form);
    const nextErrors = result.success
      ? {}
      : Object.fromEntries(
          result.error.issues.map((issue) => [issue.path[0], issue.message])
        );

    if (
      !nextErrors.nis &&
      students.some(
        (item) => item.nis === form.nis.trim() && item.id !== selectedStudent?.id
      )
    ) {
      nextErrors.nis = "NIS sudah digunakan.";
    }
    if (isAdding && form.password.length < 8) {
      nextErrors.password = "Password awal minimal 8 karakter.";
    }
    if (!result.success || Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    if (isAdding) {
      const record = {
        id: `student-${result.data.nis}`,
        ...result.data,
        accountStatus: "Aktif",
      };
      setStudents((previous) => [...previous, record]);
    } else {
      setStudents((previous) =>
        previous.map((item) =>
          item.id === selectedStudent.id ? { ...item, ...result.data } : item
        )
      );
    }
    setNotice(
      isAdding
        ? "Data siswa ditambahkan pada demo."
        : "Data siswa diperbarui pada demo."
    );
    closeModal();
  };

  // Membuka modal reset password
  const handleResetPassword = (student) => {
    setSelectedStudent(student);
    setNewPassword("");
    setErrors({});
    setModalMode("reset");
    setShowModal(true);
  };

  // Simulasi reset password
  const submitResetPassword = (e) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      setErrors({ newPassword: "Password baru minimal 8 karakter." });
      return;
    }

    setNotice("Simulasi reset selesai. Password tidak disimpan atau diubah.");
    closeModal();
  };

  const handleExport = async () => {
    try {
      const { utils, writeFile } = await import("xlsx");
      const rows = filteredStudents.map((student) => ({
        NIS: student.nis,
        "Nama Siswa": student.name,
        "Jenis Kelamin": student.gender,
        "Tempat Lahir": student.birthPlace || "",
        "Tanggal Lahir": student.birthDate || "",
        Kelas: getClassLabel(student.id),
        Alamat: student.address,
        "Nomor HP": student.phone || "",
        Status: student.accountStatus,
      }));
      const worksheet = utils.json_to_sheet(rows);
      const workbook = utils.book_new();
      utils.book_append_sheet(workbook, worksheet, "Data Siswa");
      writeFile(workbook, "data-siswa.xlsx");
      setNotice("Unduhan Excel untuk data siswa yang ditampilkan dimulai.");
    } catch {
      setNotice("Ekspor Excel gagal. Coba lagi.");
    }
  };

  // Membuka konfirmasi nonaktifkan / aktifkan
  const handleToggleStatus = (student) => {
    setPendingAction(student);
  };

  // Konfirmasi perubahan status
  const confirmToggleStatus = () => {
    if (!pendingAction) return;

    const newStatus =
      pendingAction.accountStatus === "Aktif" ? "Nonaktif" : "Aktif";

    setStudents((prev) =>
      prev.map((student) =>
        student.id === pendingAction.id
          ? { ...student, accountStatus: newStatus }
          : student
      )
    );

    setNotice(`Status siswa di demo menjadi ${newStatus}.`);
    setPendingAction(null);
  };

  const renderActions = (student, mobile = false) => {
    const isActive = student.accountStatus === "Aktif";
    const statusTitle = isActive ? "Nonaktifkan akun" : "Aktifkan akun";

    return (
      <ActionGroup
        mobile={mobile}
        className={mobile ? "mt-3 border-t border-slate-100 pt-2" : ""}
      >
        <ActionButton
          icon={Eye}
          title="Detail siswa"
          label={`Detail ${student.name}`}
          onClick={() => handleDetail(student)}
        />
        <ActionButton
          icon={Pencil}
          title="Edit siswa"
          label={`Edit ${student.name}`}
          variant="edit"
          onClick={() => handleEdit(student)}
        />
        <ActionButton
          icon={KeyRound}
          title="Reset password"
          label={`Reset password ${student.name}`}
          variant="info"
          onClick={() => handleResetPassword(student)}
        />
        <ActionButton
          icon={isActive ? UserX : UserRoundCheck}
          title={statusTitle}
          label={`${statusTitle} ${student.name}`}
          variant={isActive ? "deactivate" : "activate"}
          onClick={() => handleToggleStatus(student)}
        />
      </ActionGroup>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-blue-950">Manajemen Siswa</h2>
          <p className="mt-1 text-sm text-slate-500">
            Kelola data dan akun siswa Jurusan Teknik Audio Video.
          </p>
        </div>

        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={filteredStudents.length === 0}
            aria-label="Export data siswa ke Excel"
            title="Export Excel"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-blue-200 bg-white text-blue-800 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 sm:h-auto sm:w-auto sm:gap-2 sm:px-4 sm:py-3 sm:text-sm sm:font-semibold"
          >
            <FileDown size={18} />
            <span className="hidden sm:inline">Export Excel</span>
          </button>
          <button
            type="button"
            onClick={handleAdd}
            aria-label="Tambah siswa"
            title="Tambah siswa"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-blue-900 text-sm font-semibold text-white transition hover:bg-blue-800 sm:h-auto sm:w-auto sm:gap-2 sm:px-5 sm:py-3"
          >
            <Plus size={18} />
            <span className="hidden sm:inline">Tambah Siswa</span>
          </button>
        </div>
      </div>

      <Notice message={notice} onDismiss={() => setNotice("")} />

      {/* Statistik */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {statCards.map(
          ({
            title,
            value,
            description,
            Icon,
            cardClass,
            iconWrapClass,
            valueClass,
          }) => (
            <div
              key={title}
              className={`flex min-w-0 flex-col rounded-xl border p-2.5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5 ${cardClass}`}
            >
              <div className="flex items-start justify-between gap-1 sm:gap-3">
                <div className="min-w-0">
                  <p className="wrap-break-word text-[11px] font-medium leading-tight text-slate-600 sm:text-sm">
                    {title}
                  </p>
                  <h3
                    className={`mt-1 text-xl font-bold tabular-nums sm:mt-2 sm:text-3xl ${valueClass}`}
                  >
                    {value}
                  </h3>
                  <p className="mt-0.5 wrap-break-word text-[10px] leading-tight text-slate-500 sm:mt-1 sm:text-xs">
                    {description}
                  </p>
                </div>

                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 ${iconWrapClass}`}
                >
                  <Icon size={16} className="sm:w-5.25 sm:h-5.25" />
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

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="relative w-full">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Cari nama atau NIS siswa"
                placeholder="Cari nama atau NIS siswa..."
                className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              aria-label="Filter kelas siswa"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none focus:border-blue-700 sm:w-52"
            >
              <option value="Semua Kelas">Semua Kelas</option>
              <option value="Belum ditempatkan">Belum ditempatkan</option>
              {classOptions.map((className) => (
                <option key={className} value={className}>
                  {className}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tabel desktop */}
        <div className="hidden overflow-x-auto sm:block">
          <table className="w-full min-w-225 text-left text-sm">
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
                    <td className="px-5 py-4 text-slate-500">{index + 1}</td>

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
                      {getClassLabel(student.id)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          student.accountStatus === "Aktif"
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {student.accountStatus}
                      </span>
                    </td>

                    {/* Tombol aksi */}
                    <td className="px-5 py-4">{renderActions(student)}</td>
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

        {/* Kartu siswa mobile */}
        <div className="space-y-3 p-3 sm:hidden">
          {filteredStudents.length > 0 ? (
            filteredStudents.map((student) => (
              <article
                key={student.id}
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="wrap-break-word font-semibold text-slate-900">
                      {student.name}
                    </h4>
                    <p className="mt-1 text-sm text-slate-500">
                      NIS {student.nis}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      student.accountStatus === "Aktif"
                        ? "bg-green-50 text-green-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {student.accountStatus}
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
                  <div>
                    <p className="text-xs text-slate-500">Kelas</p>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {getClassLabel(student.id)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500">Jenis kelamin</p>
                    <p className="mt-0.5 font-medium text-slate-800">
                      {student.gender}
                    </p>
                  </div>
                </div>
                {renderActions(student, true)}
              </article>
            ))
          ) : (
            <p className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
              Data siswa tidak ditemukan.
            </p>
          )}
        </div>

        <div className="border-t border-slate-200 px-5 py-4 text-sm text-slate-500">
          Menampilkan {filteredStudents.length} dari {students.length} siswa.
        </div>
      </div>

      {/* Modal Tambah / Edit / Detail */}
      {showModal && (
        <AdminDialog
          onClose={closeModal}
          titleId="student-modal-title"
          className="max-w-2xl"
        >
          <div className="max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
            {/* Header modal */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5">
              <div>
                <h3
                  id="student-modal-title"
                  className="text-lg font-bold text-blue-950"
                >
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
                    ? "Isi data siswa untuk simulasi."
                    : modalMode === "edit"
                    ? "Perbarui informasi data siswa."
                    : modalMode === "detail"
                    ? "Informasi lengkap siswa."
                    : "Coba alur reset password tanpa mengubah akun."}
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
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {selectedStudent.accountStatus}
                    </span>
                  </div>
                </div>

                <section
                  aria-labelledby="student-identity-heading"
                  className="space-y-4"
                >
                  <h4
                    id="student-identity-heading"
                    className="text-base font-bold text-blue-950"
                  >
                    Identitas Siswa
                  </h4>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <DetailItem label="NIS" value={selectedStudent.nis} />
                    <DetailItem
                      label="Nama Lengkap"
                      value={selectedStudent.name}
                    />
                    <DetailItem
                      label="Jenis Kelamin"
                      value={selectedStudent.gender}
                    />
                    <DetailItem
                      label="Tempat Lahir"
                      value={selectedStudent.birthPlace}
                    />
                    <DetailItem
                      label="Tanggal Lahir"
                      value={selectedStudent.birthDate}
                    />
                    <DetailItem
                      label="Kelas"
                      value={getClassLabel(selectedStudent.id)}
                    />
                    <DetailItem label="Alamat" value={selectedStudent.address} />
                    <DetailItem
                      label="Nomor HP"
                      value={selectedStudent.phone}
                    />
                  </div>
                </section>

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
              <form
                noValidate
                onSubmit={handleSubmit}
                className="space-y-5 p-5 sm:p-6"
              >
                <section
                  aria-labelledby="student-identity-heading"
                  className="space-y-4"
                >
                  <h4
                    id="student-identity-heading"
                    className="text-base font-bold text-blue-950"
                  >
                    Identitas Siswa
                  </h4>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="siswa-nis"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        NIS <span className="text-red-700">*</span>
                      </label>
                      <input
                        id="siswa-nis"
                        name="nis"
                        inputMode="numeric"
                        value={form.nis}
                        onChange={handleChange}
                        required
                        aria-invalid={Boolean(errors.nis)}
                        aria-describedby={
                          errors.nis ? "siswa-nis-error" : undefined
                        }
                        placeholder="Masukkan NIS"
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                      />
                      {errors.nis && (
                        <p
                          id="siswa-nis-error"
                          role="alert"
                          className="mt-1 text-sm text-red-700"
                        >
                          {errors.nis}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="siswa-name"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        Nama Lengkap <span className="text-red-700">*</span>
                      </label>
                      <input
                        id="siswa-name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={
                          errors.name ? "siswa-name-error" : undefined
                        }
                        placeholder="Masukkan nama siswa"
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                      />
                      {errors.name && (
                        <p
                          id="siswa-name-error"
                          role="alert"
                          className="mt-1 text-sm text-red-700"
                        >
                          {errors.name}
                        </p>
                      )}
                    </div>
                    <fieldset className="sm:col-span-2">
                      <legend className="mb-3 block text-sm font-semibold text-slate-700">
                        Jenis Kelamin <span className="text-red-700">*</span>
                      </legend>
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
                      {errors.gender && (
                        <p
                          id="siswa-gender-error"
                          role="alert"
                          className="mt-1 text-sm text-red-700"
                        >
                          {errors.gender}
                        </p>
                      )}
                    </fieldset>
                    <div>
                      <label
                        htmlFor="siswa-birthPlace"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        Tempat Lahir <span className="text-red-700">*</span>
                      </label>
                      <input
                        id="siswa-birthPlace"
                        name="birthPlace"
                        value={form.birthPlace}
                        onChange={handleChange}
                        required
                        aria-invalid={Boolean(errors.birthPlace)}
                        aria-describedby={
                          errors.birthPlace
                            ? "siswa-birthPlace-error"
                            : undefined
                        }
                        placeholder="Kota atau kabupaten"
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                      />
                      {errors.birthPlace && (
                        <p
                          id="siswa-birthPlace-error"
                          role="alert"
                          className="mt-1 text-sm text-red-700"
                        >
                          {errors.birthPlace}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="siswa-birthDate"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        Tanggal Lahir <span className="text-red-700">*</span>
                      </label>
                      <input
                        id="siswa-birthDate"
                        name="birthDate"
                        type="date"
                        value={form.birthDate}
                        onChange={handleChange}
                        required
                        aria-invalid={Boolean(errors.birthDate)}
                        aria-describedby={
                          errors.birthDate
                            ? "siswa-birthDate-error"
                            : undefined
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                      />
                      {errors.birthDate && (
                        <p
                          id="siswa-birthDate-error"
                          role="alert"
                          className="mt-1 text-sm text-red-700"
                        >
                          {errors.birthDate}
                        </p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="siswa-phone"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        Nomor HP{" "}
                        <span className="font-normal text-slate-500">
                          (opsional)
                        </span>
                      </label>
                      <input
                        id="siswa-phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Contoh: 08123456789"
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700 focus:ring-2 focus:ring-blue-100"
                      />
                    </div>
                    <div className="hidden sm:block" />
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="siswa-address"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        Alamat <span className="text-red-700">*</span>
                      </label>
                      <textarea
                        id="siswa-address"
                        name="address"
                        value={form.address}
                        onChange={handleChange}
                        required
                        aria-invalid={Boolean(errors.address)}
                        aria-describedby={
                          errors.address ? "siswa-address-error" : undefined
                        }
                        rows="3"
                        placeholder="Masukkan alamat siswa"
                        className="w-full resize-none rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700"
                      />
                      {errors.address && (
                        <p
                          id="siswa-address-error"
                          role="alert"
                          className="mt-1 text-sm text-red-700"
                        >
                          {errors.address}
                        </p>
                      )}
                    </div>
                  </div>
                </section>
                {modalMode === "add" && (
                  <section
                    aria-labelledby="student-account-heading"
                    className="space-y-4 border-t border-slate-200 pt-5"
                  >
                    <h4
                      id="student-account-heading"
                      className="text-base font-bold text-blue-950"
                    >
                      Informasi Akun
                    </h4>
                    <div>
                      <label
                        htmlFor="siswa-password"
                        className="mb-2 block text-sm font-semibold text-slate-700"
                      >
                        Password Awal <span className="text-red-700">*</span>
                      </label>
                      <input
                        type="password"
                        id="siswa-password"
                        name="password"
                        value={form.password}
                        onChange={handleChange}
                        required
                        minLength="8"
                        autoComplete="new-password"
                        placeholder="Minimal 8 karakter"
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={
                          errors.password ? "siswa-password-error" : undefined
                        }
                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700"
                      />
                      {errors.password && (
                        <p
                          id="siswa-password-error"
                          role="alert"
                          className="mt-1 text-sm text-red-700"
                        >
                          {errors.password}
                        </p>
                      )}
                      <p className="mt-1 text-xs text-slate-500">
                        Password hanya digunakan sebagai data awal simulasi dan
                        tidak disimpan ke profil siswa.
                      </p>
                    </div>
                  </section>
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
              <form
                noValidate
                onSubmit={submitResetPassword}
                className="space-y-5 p-5 sm:p-6"
              >
                <div className="rounded-lg bg-blue-50 p-4">
                  <p className="text-sm text-slate-600">Reset password untuk:</p>
                  <p className="mt-1 font-bold text-blue-950">
                    {selectedStudent.name}
                  </p>
                  <p className="text-sm text-slate-500">
                    NIS: {selectedStudent.nis}
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="siswa-newPassword"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Password Baru
                  </label>
                  <input
                    type="password"
                    id="siswa-newPassword"
                    value={newPassword}
                    aria-invalid={Boolean(errors.newPassword)}
                    aria-describedby={
                      errors.newPassword ? "siswa-newPassword-error" : undefined
                    }
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength="8"
                    required
                    autoComplete="new-password"
                    placeholder="Masukkan password baru"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-700"
                  />
                  {errors.newPassword && (
                    <p
                      id="siswa-newPassword-error"
                      role="alert"
                      className="mt-1 text-sm text-red-700"
                    >
                      {errors.newPassword}
                    </p>
                  )}
                  <p className="mt-1 text-xs text-slate-500">
                    Minimal 8 karakter.
                  </p>
                </div>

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
        </AdminDialog>
      )}

      {/* Konfirmasi aktif / nonaktif */}
      {pendingAction && (
        <AdminDialog
          onClose={() => setPendingAction(null)}
          titleId="student-status-title"
          className="max-w-md p-5 sm:p-6"
        >
          <div>
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
              <AlertTriangle size={24} />
            </div>

            <h3
              id="student-status-title"
              className="text-lg font-bold text-slate-800"
            >
              {pendingAction.accountStatus === "Aktif"
                ? "Nonaktifkan Akun Siswa?"
                : "Aktifkan Kembali Akun?"}
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-500">
              {pendingAction.accountStatus === "Aktif"
                ? `Akun ${pendingAction.name} akan ditandai nonaktif pada demo.`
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
        </AdminDialog>
      )}
    </div>
  );
}

// Komponen detail item
function DetailItem({ label, value }) {
  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 wrap-break-word text-sm font-semibold text-slate-800">
        {value || "-"}
      </p>
    </div>
  );
}

export default ManajemenSiswa;