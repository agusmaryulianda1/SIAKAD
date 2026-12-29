import { Link } from "react-router-dom";
import { ListChecks } from "lucide-react";
import { activityConfig } from "./activityConfig";

function ActivityItem({ activity }) {
  const Icon = activityConfig[activity.category]?.icon || ListChecks;
  const content = <article className="flex gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-900"><Icon size={20} aria-hidden="true" /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-start justify-between gap-2"><h2 className="text-sm font-bold text-blue-950">{activity.title}</h2><time className="shrink-0 text-xs text-slate-500" dateTime={activity.occurredAt}>{new Date(activity.occurredAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })} WIB</time></div><p className="mt-1 text-xs font-semibold text-slate-600">{activity.actor.displayName} · {activity.action}</p><p className="mt-2 text-sm leading-relaxed text-slate-600">{activity.description}</p>{activity.subject?.label && <p className="mt-2 text-xs text-slate-500">Objek: {activity.subject.label}</p>}</div></article>;
  return activity.target?.to ? <Link to={activity.target.to} className="block rounded-xl focus-visible:outline-2 focus-visible:outline-blue-700">{content}</Link> : content;
}

function ActivityList({ activities, search = "", category = "all" }) {
  const filtered = activities.filter((item) => (category === "all" || item.category === category) && `${item.title} ${item.description} ${item.actor.displayName}`.toLowerCase().includes(search.toLowerCase()));
  if (!filtered.length) return <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-12 text-center"><p className="font-semibold text-slate-800">Belum ada aktivitas</p><p className="mt-1 text-sm text-slate-500">Riwayat yang sesuai akan tampil di sini.</p></div>;
  return <div className="space-y-3">{filtered.map((activity) => <ActivityItem key={activity.id} activity={activity} />)}</div>;
}

export default ActivityList;
