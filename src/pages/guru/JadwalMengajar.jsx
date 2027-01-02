import { CalendarDays, Clock3, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { DAYS, scheduleRows, scheduleStatus } from "./guruSchedule";

function EmptyState({ children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center text-sm text-slate-500">
      {children}
    </div>
  );
}

function JadwalMengajar() {
  const academic = useOutletContext();
  const [day, setDay] = useState("");
  const [classId, setClassId] = useState("");
  const [query, setQuery] = useState("");
  const rows = useMemo(
    () => scheduleRows({ ...academic, teacherId: academic.teacherId }),
    [academic],
  );
  const classes = [
    ...new Map(
      rows.map((row) => [
        row.classId,
        { id: row.classId, name: row.className },
      ]),
    ).values(),
  ];
  const filtered = rows
    .filter(
      (row) =>
        (!day || row.day === day) &&
        (!classId || String(row.classId) === String(classId)) &&
        (!query ||
          `${row.subjectName} ${row.className}`
            .toLowerCase()
            .includes(query.toLowerCase())),
    )
    .sort(
      (left, right) =>
        DAYS.indexOf(left.day) - DAYS.indexOf(right.day) ||
        (left.startTime || "99:99").localeCompare(right.startTime || "99:99"),
    );
  const today = new Date().toLocaleDateString("id-ID", { weekday: "long" });
  const todayRows = filtered.filter((row) => row.day === today);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-blue-950">Jadwal Mengajar</h1>
        <p className="mt-1 text-sm text-slate-500">
          Jadwal penugasan mengajar Anda. Data bersifat read-only.
        </p>
      </div>
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
          <p className="text-sm text-blue-700">Jadwal hari ini</p>
          <p className="mt-2 text-3xl font-bold text-blue-950">
            {todayRows.length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Total jadwal mingguan</p>
          <p className="mt-2 text-3xl font-bold text-blue-950">{rows.length}</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm text-slate-500">Kelas</p>
          <p className="mt-2 text-3xl font-bold text-blue-950">
            {classes.length}
          </p>
        </div>
      </section>
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="grid gap-3 md:grid-cols-[1fr_180px_180px]">
          <label className="relative block">
            <span className="sr-only">Cari mata pelajaran atau kelas</span>
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              size={17}
              aria-hidden="true"
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              placeholder="Cari mata pelajaran atau kelas"
            />
          </label>
          <label>
            <span className="sr-only">Filter hari</span>
            <select
              value={day}
              onChange={(event) => setDay(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">Semua hari</option>
              {DAYS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label>
            <span className="sr-only">Filter kelas</span>
            <select
              value={classId}
              onChange={(event) => setClassId(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">Semua kelas</option>
              {classes.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-2 border-b border-slate-200 p-5">
          <CalendarDays
            size={19}
            className="text-blue-700"
            aria-hidden="true"
          />
          <h2 className="font-bold text-blue-950">Daftar Jadwal Mingguan</h2>
        </div>
        {filtered.length ? (
          <div className="divide-y divide-slate-100">
            {filtered.map((row) => (
              <article
                className={`p-5 ${row.day === today ? "bg-blue-50/40" : ""}`}
                key={row.id}
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex min-w-0 gap-4">
                    <div className="w-20 shrink-0 text-sm font-bold text-blue-800">
                      {row.day}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">
                        {row.subjectName}
                      </h3>
                      <p className="mt-1 text-sm text-slate-500">
                        {row.className}
                      </p>
                      <p className="mt-2 text-xs text-slate-500">
                        Semester {row.semester} · Tahun ajaran{" "}
                        {row.academicYear}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="inline-flex items-center gap-1.5 text-slate-600">
                      <Clock3 size={16} aria-hidden="true" />
                      {row.startTime && row.endTime
                        ? `${row.startTime}–${row.endTime}`
                        : "Jam belum tersedia"}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${scheduleStatus(row) === "Sedang berlangsung" ? "bg-emerald-50 text-emerald-700" : scheduleStatus(row) === "Berikutnya" ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}
                    >
                      {scheduleStatus(row)}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="p-5">
            <EmptyState>Tidak ada jadwal yang cocok dengan filter.</EmptyState>
          </div>
        )}
      </section>
    </div>
  );
}

export default JadwalMengajar;
