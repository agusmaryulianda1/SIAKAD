/**
 * Attendance calculation logic based on SIAKAD TAV rules
 * 
 * Rules:
 * - Hadir: Counts as present
 * - Terlambat: Counts as present
 * - Izin: Excluded from calculation (neither numerator nor denominator)
 * - Sakit: Excluded from calculation (neither numerator nor denominator)
 * - Alpa: Counts as absent
 * 
 * Formula: (Hadir + Terlambat) / (Hadir + Terlambat + Alpa) * 100%
 */

export const calculateAttendanceStats = (records) => {
  if (!records || records.length === 0) {
    return {
      hadir: 0,
      terlambat: 0,
      izin: 0,
      sakit: 0,
      alpa: 0,
      totalCount: 0,
      validSessions: 0,
      percentage: null
    };
  }

  const counts = records.reduce((acc, curr) => {
    const status = curr.status;
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, { Hadir: 0, Terlambat: 0, Izin: 0, Sakit: 0, Alpa: 0 });

  const present = counts.Hadir + counts.Terlambat;
  const absent = counts.Alpa;
  const validSessions = present + absent;
  
  const percentage = validSessions > 0 
    ? (present / validSessions) * 100 
    : null;

  return {
    hadir: counts.Hadir,
    terlambat: counts.Terlambat,
    izin: counts.Izin,
    sakit: counts.Sakit,
    alpa: counts.Alpa,
    totalCount: records.length,
    validSessions,
    percentage
  };
};

export const getStatusColor = (status) => {
  switch (status) {
    case 'Hadir': return '#1E3A8A'; // Navy
    case 'Terlambat': return '#F59E0B'; // Amber
    case 'Izin': return '#8B5CF6'; // Violet
    case 'Sakit': return '#0EA5E9'; // Sky
    case 'Alpa': return '#EF4444'; // Rose
    default: return '#64748B';
  }
};
