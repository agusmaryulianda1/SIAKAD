const adminUserId = "admin-demo-001";

export const initialNotifications = [
  { id: "admin-notif-001", recipient: { role: "admin", userId: adminUserId }, category: "guru", title: "Data guru diperbarui", description: "Perubahan data guru berhasil dicatat pada sistem.", createdAt: "2026-12-28T09:15:00+07:00", readAt: null, target: { label: "Manajemen Guru", to: "/admin/guru" } },
  { id: "admin-notif-002", recipient: { role: "admin", userId: adminUserId }, category: "absensi", title: "Sesi absensi diselesaikan", description: "Sesi absensi kelas telah difinalisasi.", createdAt: "2026-12-27T14:05:00+07:00", readAt: null, target: { label: "Data Absensi", to: "/admin/absensi" } },
  { id: "admin-notif-003", recipient: { role: "admin", userId: adminUserId }, category: "siswa", title: "Siswa baru ditambahkan", description: "Data siswa baru tersedia di Manajemen Siswa.", createdAt: "2026-12-26T10:30:00+07:00", readAt: "2026-12-26T11:00:00+07:00", target: { label: "Manajemen Siswa", to: "/admin/siswa" } },
];

export function notificationsForUser(notifications, currentUser) {
  return notifications.filter((item) => isRecipient(item, currentUser));
}

function isRecipient(item, currentUser) {
  return Boolean(currentUser?.userId && currentUser.role && item.recipient?.userId === currentUser.userId && item.recipient.role === currentUser.role);
}

export function markNotificationsRead(items, currentUser, readAt, id = null) {
  return items.map((item) => isRecipient(item, currentUser) && !item.readAt && (id === null || item.id === id) ? { ...item, readAt } : item);
}
