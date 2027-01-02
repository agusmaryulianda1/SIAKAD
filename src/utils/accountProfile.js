export function accountProfile(currentUser, profile, relations = {}) {
  if (!currentUser || !profile || currentUser.profileId == null || currentUser.profileId !== profile.id) return null;

  const role = currentUser.role;
  if ((role === "guru" && !profile.nip) || (role === "siswa" && !profile.nis)) return null;
  const common = {
    name: profile.name,
    role: role === "admin" ? "Admin" : role === "guru" ? "Guru" : role === "siswa" ? "Siswa" : "Pengguna",
    photoUrl: profile.photoUrl || null,
    accountStatus: currentUser.status || profile.status || profile.accountStatus || null,
  };

  if (role === "admin") return {
    ...common,
    fields: [["Nama", profile.name], ["Role", "Admin"], ["NIP", profile.nip], ["Jabatan", profile.position], ["Nomor telepon", profile.phone], ["Email", profile.email]],
  };

  if (role === "guru") {
    const subjects = (relations.assignments || [])
      .filter((assignment) => String(assignment.teacherId) === String(profile.teacherId ?? profile.id))
      .map((assignment) => relations.subjects?.find((subject) => subject.id === assignment.subjectId)?.name)
      .filter(Boolean);
    return { ...common, fields: [["NIP", profile.nip], ["Mata pelajaran", subjects.join(", ") || "Belum ada penugasan"], ["Nomor telepon", profile.phone], ["Email", profile.email]] };
  }

  if (role === "siswa") return {
    ...common,
    fields: [["NIS", profile.nis], ["Kelas aktif", profile.className], ["Jenis kelamin", profile.gender], ["Nomor telepon", profile.phone]],
  };

  return null;
}
