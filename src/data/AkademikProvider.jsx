import { createContext, useMemo, useState } from "react";
import { initialTeachers } from "./teachers";
import { initialStudents } from "./students";
import { initialClasses, initialClassMemberships } from "./classes";
import { initialSubjects } from "./subjects";
import { initialSubjectAssignments } from "./subjectAssignments";
import { initialAttendance, initialSessions, initialAttendanceHistory } from "./attendance";
import { initialSystemSettings } from "./systemSettings";

// Context export stays here so provider and hook share one state contract.
// eslint-disable-next-line react-refresh/only-export-components
export const AkademikContext = createContext(null);

export function AkademikProvider({ children }) {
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

  const value = useMemo(() => ({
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
  }), [teachers, students, classes, memberships, subjects, assignments, sessions, attendance, attendanceHistory, systemSettings]);

  return <AkademikContext.Provider value={value}>{children}</AkademikContext.Provider>;
}