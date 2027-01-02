export const initialSystemSettings = {
  identity: {
    schoolName: "SMK Negeri 1 Lembah Melintang",
    departmentName: "Teknik Audio Video",
    schoolLogo: "/images/logo-sekolah.jpg",
    departmentLogo: "/images/logo-tav.png",
    address: "",
    phone: "",
    email: "",
  },
  academic: { activeAcademicYear: "2026/2027", activeSemester: "Ganjil", startDate: "", endDate: "" },
  attendance: { lateAfter: "07:15", lateToleranceMinutes: 15, minimumPercentage: 80, statuses: ["Hadir", "Terlambat", "Izin", "Sakit", "Alpa"] },
  // ponytail: Nilai referensi frontend hingga ada integrasi QR dan autentikasi server.
  qr: { activeDurationSeconds: 30, validitySeconds: 30, refreshIntervalSeconds: 30, requireActiveSession: true, preventDuplicateScan: true },
  security: { minimumPasswordLength: 8, sessionDurationMinutes: 480 },
};

export const settingsCategories = [
  ["identity", "Identitas Sekolah"],
  ["academic", "Tahun Ajaran dan Semester"],
  ["attendance", "Absensi"],
  ["qr", "QR Code"],
  ["security", "Keamanan dan Sistem"],
];

export const settingsLabels = {
  identity: { title: "Identitas Sekolah", description: "Kelola nama, kontak, dan logo. Perubahan belum diterapkan pada dokumen atau halaman lain." },
  academic: { title: "Tahun Ajaran dan Semester", description: "Tentukan periode akademik aktif sebagai referensi konfigurasi." },
  attendance: { title: "Pengaturan Absensi", description: "Atur ambang minimal kehadiran dan simpan referensi waktu keterlambatan." },
  qr: { title: "Pengaturan QR Code", description: "Siapkan durasi, interval, dan ketentuan pemindaian QR." },
  security: { title: "Keamanan dan Sistem", description: "Tinjau konfigurasi kata sandi dan durasi sesi." },
};



export function validateSettings({ identity, academic, attendance, qr, security }) {
  const issues = {};
  for (const [key, label] of [["schoolName", "Nama sekolah"], ["departmentName", "Nama jurusan"]]) {
    if (!identity[key].trim()) issues[key] = `${label} wajib diisi.`;
  }
  if (identity.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity.email)) issues.email = "Masukkan alamat email yang valid.";
  const year = academic.activeAcademicYear;
  if (!/^\d{4}\/\d{4}$/.test(year) || Number(year.slice(5)) !== Number(year.slice(0, 4)) + 1) issues.activeAcademicYear = "Gunakan dua tahun berurutan (contoh: 2026/2027).";
  if (academic.startDate && academic.endDate && academic.startDate > academic.endDate) issues.endDate = "Tanggal selesai tidak boleh sebelum tanggal mulai.";
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(attendance.lateAfter)) issues.lateAfter = "Masukkan waktu yang valid.";
  if (!Number.isSafeInteger(attendance.lateToleranceMinutes) || attendance.lateToleranceMinutes < 0 || attendance.lateToleranceMinutes > 180) issues.lateToleranceMinutes = "Masukkan bilangan bulat dari 0 sampai 180 menit.";
  const minimum = attendance.minimumPercentage;
  if (!Number.isFinite(minimum) || minimum < 0 || minimum > 100) issues.minimumPercentage = "Masukkan angka dari 0 sampai 100.";
  for (const [values, keys] of [[qr, ["activeDurationSeconds", "validitySeconds", "refreshIntervalSeconds"]], [security, ["minimumPasswordLength", "sessionDurationMinutes"]]]) {
    for (const key of keys) if (!Number.isSafeInteger(values[key]) || values[key] < 1) issues[key] = "Masukkan bilangan bulat minimal 1.";
  }
  if (!issues.refreshIntervalSeconds && !issues.validitySeconds && qr.refreshIntervalSeconds > qr.validitySeconds) issues.refreshIntervalSeconds = "Interval tidak boleh melebihi masa berlaku QR.";
  return issues;
}

export async function readLogoFile(file) {
  if (!/\.(jpe?g|png)$/i.test(file.name) || !["image/jpeg", "image/png"].includes(file.type)) throw new Error("Pilih gambar JPG atau PNG.");
  if (file.size > 2 * 1024 * 1024) throw new Error("Ukuran logo maksimal 2 MB.");
  try {
    const url = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
    const image = new Image();
    image.src = url;
    await image.decode();
    return url;
  } catch {
    throw new Error("Gambar tidak bisa dibuka. Pilih file JPG atau PNG lain.");
  }
}
