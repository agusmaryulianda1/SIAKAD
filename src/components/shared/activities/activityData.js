const admin = { role: "admin", userId: "admin-demo-001", displayName: "Administrator" };
const scope = { role: "admin", userId: "admin-demo-001" };

export const initialActivities = [
  { id: "admin-activity-001", actor: admin, scope, category: "guru", action: "Menambahkan", title: "Data guru ditambahkan", description: "Data guru baru ditambahkan ke daftar guru.", subject: { type: "guru", id: "contoh-guru", label: "Data guru" }, occurredAt: "2026-12-28T09:00:00+07:00", target: { to: "/admin/guru" } },
  { id: "admin-activity-002", actor: admin, scope, category: "siswa", action: "Mengubah", title: "Data siswa diperbarui", description: "Informasi siswa diperbarui pada data master.", subject: { type: "siswa", id: "contoh-siswa", label: "Data siswa" }, occurredAt: "2026-12-27T11:20:00+07:00", target: { to: "/admin/siswa" } },
  { id: "admin-activity-003", actor: admin, scope, category: "kelas", action: "Membuat", title: "Kelas baru dibuat", description: "Kelas baru ditambahkan ke daftar kelas.", subject: { type: "kelas", id: "contoh-kelas", label: "Data kelas" }, occurredAt: "2026-12-26T08:30:00+07:00", target: { to: "/admin/kelas" } },
  { id: "admin-activity-004", actor: admin, scope, category: "sistem", action: "Mengubah", title: "Pengaturan sistem diperbarui", description: "Pengaturan sistem akademik diperbarui.", occurredAt: "2026-12-25T13:00:00+07:00", target: { to: "/admin/pengaturan" } },
];

export function activitiesForUser(activities, currentUser) {
  if (!currentUser?.role || !currentUser?.userId) return [];
  return activities.filter((item) => item.scope?.role === currentUser.role && item.scope?.userId === currentUser.userId);
}
