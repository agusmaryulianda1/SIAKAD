import { useId, useLayoutEffect, useRef } from "react";
import { Bell, Check, CheckCheck, X } from "lucide-react";
import { Link } from "react-router-dom";
import { notificationConfig } from "./notificationConfig";

function NotificationItem({ notification, onRead, onClose }) {
  const { id, category, title, description, createdAt, readAt, target } = notification;
  return <li className={`rounded-xl p-3 ${readAt ? "bg-white" : "bg-blue-50"}`}>
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="text-xs font-semibold text-blue-800">{Object.hasOwn(notificationConfig, category) ? notificationConfig[category].label : "Umum"} · {readAt ? "Dibaca" : "Belum dibaca"}</p>
        <h3 className="mt-1 text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-700">{description}</p>
        <time className="mt-2 block text-xs text-slate-600" dateTime={createdAt}>{new Date(createdAt).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" })} WIB</time>
        {target?.to && <Link to={target.to} onClick={() => { if (!readAt) onRead(id); onClose(); }} className="inline-flex min-h-11 items-center text-sm font-semibold text-blue-800 underline underline-offset-4 focus-visible:outline-2">{target.label || "Buka halaman terkait"}</Link>}
      </div>
      {!readAt && <button type="button" onClick={() => onRead(id)} aria-label={`Tandai dibaca: ${title}`} className="grid size-11 shrink-0 place-items-center rounded-lg text-blue-900 hover:bg-blue-100 focus-visible:outline-2 focus-visible:outline-blue-700"><Check size={18} aria-hidden="true" /></button>}
    </div>
  </li>;
}

function NotificationPanel({ notifications, unreadCount, onRead, onReadAll, onClose, anchor }) {
  const panel = useRef(null);
  const closeButton = useRef(null);
  const titleId = useId();
  useLayoutEffect(() => {
    const dialog = panel.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return <dialog ref={panel} aria-labelledby={titleId} onCancel={(event) => { event.preventDefault(); onClose(); }} onClick={(event) => { if (event.target === event.currentTarget) onClose(); }} style={{ "--notification-top": `${(anchor?.bottom || 64) + 8}px`, "--notification-right": `${anchor ? Math.max(16, window.innerWidth - anchor.right) : 16}px` }} className="fixed inset-0 m-0 size-full max-h-none max-w-none bg-transparent p-0 backdrop:bg-slate-950/40 md:backdrop:bg-transparent">
    <section className="absolute inset-x-0 bottom-0 flex max-h-[80dvh] flex-col overflow-hidden rounded-t-2xl bg-white pb-[env(safe-area-inset-bottom)] shadow-xl md:inset-x-auto md:right-(--notification-right) md:top-(--notification-top) md:bottom-auto md:max-h-[min(38rem,calc(100dvh-var(--notification-top)-1rem))] md:w-96 md:rounded-2xl md:border md:border-slate-200 md:pb-0">
      <header className="border-b border-slate-200 px-4 py-2">
        <div className="flex items-center justify-between gap-3"><h2 id={titleId} className="font-bold text-blue-950">Notifikasi</h2><button ref={closeButton} type="button" autoFocus onClick={onClose} aria-label="Tutup notifikasi" className="grid size-11 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-700"><X size={20} aria-hidden="true" /></button></div>
        <div className="flex flex-wrap items-center justify-between gap-x-2"><p className="text-xs text-slate-600" aria-live="polite">{unreadCount} belum dibaca · Data demo</p><button type="button" disabled={!unreadCount} onClick={() => { closeButton.current.focus(); onReadAll(); }} className="flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-blue-900 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-700 disabled:text-slate-500"><CheckCheck size={16} aria-hidden="true" /> Tandai semua dibaca</button></div>
      </header>
      <div className="min-h-0 overflow-y-auto overscroll-contain p-3">{notifications.length ? <ul className="space-y-2">{notifications.map((item) => <NotificationItem key={item.id} notification={item} onRead={(id) => { closeButton.current.focus(); onRead(id); }} onClose={onClose} />)}</ul> : <div className="px-4 py-10 text-center"><Bell className="mx-auto text-slate-500" size={28} aria-hidden="true" /><p className="mt-3 text-sm font-semibold text-slate-800">Belum ada notifikasi</p><p className="mt-1 text-sm text-slate-600">Pembaruan akun akan muncul di sini.</p></div>}</div>
    </section>
  </dialog>;
}

export default NotificationPanel;
