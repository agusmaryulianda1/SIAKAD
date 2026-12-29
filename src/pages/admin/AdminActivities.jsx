import { useState } from "react";
import { useAuth } from "../../auth/useAuth";
import ActivityList from "../../components/shared/activities/ActivityList";
import { activitiesForUser, initialActivities } from "../../components/shared/activities/activityData";

import { activityConfig } from "../../components/shared/activities/activityConfig";

function AdminActivities() {
  const { currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const activities = activitiesForUser(initialActivities, currentUser);
  return <div className="mx-auto max-w-4xl space-y-5"><header><h1 className="text-2xl font-bold text-blue-950">Aktivitas</h1><p className="mt-1 text-sm text-slate-600">Riwayat contoh tindakan akun Anda. Data belum tersimpan permanen.</p></header><div className="flex flex-col gap-3 sm:flex-row"><label className="flex-1 text-sm font-semibold text-slate-700">Cari aktivitas<input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari judul, pelaku, atau deskripsi" className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-normal focus-visible:outline-2 focus-visible:outline-blue-700" /></label><label className="text-sm font-semibold text-slate-700">Kategori<select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-1.5 min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-normal focus-visible:outline-2 focus-visible:outline-blue-700 sm:w-44"><option value="all">Semua kategori</option>{[...new Set(activities.map((item) => item.category))].map((key) => <option key={key} value={key}>{activityConfig[key]?.label || key}</option>)}</select></label></div><ActivityList activities={activities} search={search} category={category} /></div>;
}

export default AdminActivities;
