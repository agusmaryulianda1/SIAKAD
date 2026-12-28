
import { useState } from "react";
import { initialTeachers } from "../data/teachers";
import { initialStudents } from "../data/students";
import { initialClasses, initialClassMemberships } from "../data/classes";
import { initialSubjects } from "../data/subjects";
import { initialSubjectAssignments } from "../data/subjectAssignments";
import { initialAttendance, initialSessions, initialAttendanceHistory } from "../data/attendance";
import { initialSystemSettings } from "../data/systemSettings";
import { Outlet } from "react-router-dom";

import AdminSidebar from "../components/admin/AdminSidebar";
import AdminNavbar from "../components/admin/AdminNavbar";

function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [teachers, setTeachers] = useState(initialTeachers);
  const [students, setStudents] = useState(initialStudents);
  const [classes, setClasses] = useState(initialClasses);
  const [memberships, setMemberships] = useState(initialClassMemberships);
  const [subjects, setSubjects] = useState(initialSubjects);
  const [assignments, setAssignments] = useState(initialSubjectAssignments);
  
  // Attendance and Sessions state
  const [sessions, setSessions] = useState(initialSessions);
  const [attendance, setAttendance] = useState(initialAttendance);
  const [attendanceHistory, setAttendanceHistory] = useState(initialAttendanceHistory);
  const [systemSettings, setSystemSettings] = useState(initialSystemSettings);

  const adminData = { 
    teachers, setTeachers, 
    students, setStudents, 
    classes, setClasses, 
    memberships, setMemberships, 
    subjects, setSubjects, 
    assignments, setAssignments,
    sessions, setSessions,
    attendance, setAttendance,
    attendanceHistory, setAttendanceHistory,
    systemSettings, setSystemSettings,
  };

  return (
    <div className="min-h-screen bg-slate-100 md:flex">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="min-w-0 flex-1">
        <AdminNavbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="min-w-0 p-4 sm:p-5 md:p-6 lg:p-8">
          <Outlet context={adminData} />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
