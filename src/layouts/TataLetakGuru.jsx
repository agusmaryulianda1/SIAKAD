import { useState } from "react";
import { ClipboardCheck, House, UserRound } from "lucide-react";
import { Outlet } from "react-router-dom";
import { useAuth } from "../auth/useAuth";
import { getDemoProfile } from "../auth/demoAccounts";
import { useAkademik } from "../data/useAkademik";
import GuruSidebar from "../components/guru/GuruSidebar";
import GuruNavbar from "../components/guru/GuruNavbar";
import MobileBottomNavigation from "../components/shared/navigation/MobileBottomNavigation";
import { initialNotifications, markNotificationsRead, notificationsForUser } from "../components/shared/notifications/notificationData";

const mobileLinks = [
  { label: "Beranda", icon: House, to: "/guru", end: true },
  { label: "Presensi", icon: ClipboardCheck, to: "/guru/presensi" },
  { label: "Akun", icon: UserRound, to: "/guru/akun" },
];

function TataLetakGuru() {
  const { currentUser } = useAuth();
  const academic = useAkademik();
  const [notifications, setNotifications] = useState(initialNotifications);
  const profile = getDemoProfile(currentUser);
  const teacherId = profile?.teacherId ?? profile?.id;
  const userNotifications = notificationsForUser(notifications, currentUser);
  const guruData = { ...academic, currentTeacher: profile, teacherId };

  function markRead(id = null) {
    const readAt = new Date().toISOString();
    setNotifications((items) => markNotificationsRead(items, currentUser, readAt, id));
  }

  return <div className="min-h-screen bg-slate-100 md:flex">
    <GuruSidebar />
    <div className="min-w-0 flex-1">
      <GuruNavbar notifications={userNotifications} onRead={markRead} onReadAll={() => markRead()} />
      <main className="min-w-0 p-4 sm:p-5 max-md:pb-[calc(env(safe-area-inset-bottom,0px)+6rem)] md:p-6 lg:p-8">
        <Outlet context={guruData} />
      </main>
      <MobileBottomNavigation items={mobileLinks} />
    </div>
  </div>;
}

export default TataLetakGuru;