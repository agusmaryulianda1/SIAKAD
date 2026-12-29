import { useState } from "react";
import { House, ListChecks, UserRound } from "lucide-react";
import { Outlet } from "react-router-dom";
import { initialTeachers } from "../data/teachers";
import { initialStudents } from "../data/students";
import { initialClasses, initialClassMemberships } from "../data/classes";
import { initialSubjects } from "../data/subjects";
import { initialSubjectAssignments } from "../data/subjectAssignments";
import { initialAttendance, initialSessions, initialAttendanceHistory } from "../data/attendance";
import { initialSystemSettings } from "../data/systemSettings";
import { useAuth } from "../auth/useAuth";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminNavbar from "../components/admin/AdminNavbar";
import MobileBottomNavigation from "../components/shared/navigation/MobileBottomNavigation";
import { initialNotifications, markNotificationsRead, notificationsForUser } from "../components/shared/notifications/notificationData";

const mobileLinks = [
  { label: "Beranda", icon: House, to: "/admin", end: true },
  { label: "Aktivitas", icon: ListChecks, to: "/admin/aktivitas" },
  { label: "Akun", icon: UserRound, to: "/admin/akun" },
];

function AdminLayout() {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState(initialNotifications);
  const [teachers, setTeachers] = useState(initialTeachers);
  const [students, setStudents] = useState(initialStudents);
  const [classes, setClasses] = useState(initialClasses);
  const [memberships, setMemberships] = useState(initialClassMemberships);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [assignments, setAssignments] = useState(initialSubjectAssignments);
  const [sessions, setSessions] = useState(initialSessions);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [attendanceHistory, setAttendanceHistory] = useState(initialAttendanceHistory);
  const [systemSettings, setSystemSettings] = useState(initialSystemSettings);
  const userNotifications = notificationsForUser(notifications, currentUser);
  const adminData = { teachers, setTeachers, students, setStudents, classes, setClasses, memberships, setMemberships, subjects, setSubjects, assignments, setAssignments, sessions, setSessions, attendance, setAttendance, attendanceHistory, setAttendanceHistory, systemSettings, setSystemSettings };
  function markRead(id = null) {
    const readAt = new Date().toISOString();
    setNotifications((items) => markNotificationsRead(items, currentUser, readAt, id));
  }

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <AdminSidebar />
      <div className="min-w-0 flex-1">
        <AdminNavbar notifications={userNotifications} onRead={markRead} onReadAll={() => markRead()} />
        <main className="min-w-0 p-4 sm:p-5 max-md:pb-[calc(env(safe-area-inset-bottom,0px)+6rem)] md:p-6 lg:p-8">
          <Outlet context={adminData} />
        </main>
        <MobileBottomNavigation items={mobileLinks} />
      </div>
    </div>
  );
}
export default AdminLayout;
