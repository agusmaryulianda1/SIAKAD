import { useMemo, useState } from "react";
import { Filter, Search } from "lucide-react";
import { useAuth } from "../../auth/useAuth";
import ActivityList from "../../components/shared/activities/ActivityList";
import {
  activitiesForUser,
  initialActivities,
} from "../../components/shared/activities/activityData";
import { activityConfig } from "../../components/shared/activities/activityConfig";

function AdminActivities() {
  const { currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const activities = useMemo(
    () => activitiesForUser(initialActivities, currentUser),
    [currentUser],
  );

  const categoryOptions = useMemo(
    () => [...new Set(activities.map((item) => item.category))],
    [activities],
  );

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <header>
        <h1 className="text-2xl font-bold text-blue-950">Aktivitas</h1>
        <p className="mt-1 text-sm text-slate-600">
          Riwayat contoh tindakan akun Anda. Data belum tersimpan permanen.
        </p>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_13rem] sm:items-end">
        <label className="block min-w-0 text-sm font-semibold text-slate-700">
          Cari aktivitas
          <div className="relative mt-1.5">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cari judul, pelaku, atau deskripsi"
              className="h-10 w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm font-normal text-slate-800 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </label>

        <label className="block min-w-0 text-sm font-semibold text-slate-700">
          <span className="inline-flex items-center gap-1.5">
            <Filter size={15} aria-hidden="true" className="text-slate-500" />
            Kategori
          </span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-normal text-slate-800 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100"
          >
            <option value="all">Semua kategori</option>
            {categoryOptions.map((key) => (
              <option key={key} value={key}>
                {activityConfig[key]?.label || key}
              </option>
            ))}
          </select>
        </label>
      </div>

      <ActivityList
        activities={activities}
        search={search}
        category={category}
      />
    </div>
  );
}

export default AdminActivities;