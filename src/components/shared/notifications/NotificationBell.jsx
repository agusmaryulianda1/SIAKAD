import { Bell } from "lucide-react";
import { useState } from "react";
import NotificationPanel from "./NotificationPanel";

function NotificationBell({ notifications, onRead, onReadAll }) {
  const [anchor, setAnchor] = useState(null);
  const unreadCount = notifications.filter((item) => !item.readAt).length;

  return <div className="relative shrink-0">
    <button type="button" aria-label={`Notifikasi${unreadCount ? `, ${unreadCount} belum dibaca` : ""}`} aria-haspopup="dialog" aria-expanded={Boolean(anchor)} onClick={(event) => setAnchor(event.currentTarget.getBoundingClientRect())} className="relative grid size-11 place-items-center rounded-xl border border-slate-200 bg-white text-blue-950 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
      <Bell size={20} aria-hidden="true" />
      {unreadCount > 0 && <span aria-hidden="true" className="absolute -right-1 -top-1 min-w-5 rounded-full bg-blue-700 px-1 text-center text-xs font-bold leading-5 text-white">{unreadCount > 99 ? "99+" : unreadCount}</span>}
    </button>
    {anchor && <NotificationPanel anchor={anchor} notifications={notifications} unreadCount={unreadCount} onRead={onRead} onReadAll={onReadAll} onClose={() => setAnchor(null)} />}
  </div>;
}

export default NotificationBell;
