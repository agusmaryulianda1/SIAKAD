import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminActivities from "./pages/admin/AdminActivities";
import ManajemenSiswa from "./pages/admin/ManajemenSiswa";
import ManajemenGuru from "./pages/admin/ManajemenGuru";
import ManajemenKelas from "./pages/admin/ManajemenKelas";
import MataPelajaran from "./pages/admin/MataPelajaran";
import DataAbsensi from "./pages/admin/DataAbsensi";
import LaporanAbsensi from "./pages/admin/LaporanAbsensi";

import PengaturanSistem from "./pages/admin/PengaturanSistem";
import AccountSettings from "./pages/account/AccountSettings";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import { getDemoProfile } from "./auth/demoAccounts";
import { useAuth } from "./auth/useAuth";


function App() {
  const { currentUser } = useAuth();
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={<ProtectedRoute allowedRoles={["admin"]}><AdminLayout /></ProtectedRoute>}>
          <Route index element={<AdminDashboard />} />
          <Route path="aktivitas" element={<AdminActivities />} />
          <Route path="siswa" element={<ManajemenSiswa />} />
          <Route path="guru" element={<ManajemenGuru />} />
          <Route path="kelas" element={<ManajemenKelas />} />
          <Route path="mapel" element={<MataPelajaran />} />
          <Route path="absensi" element={<DataAbsensi />} />
          <Route path="laporan-absensi" element={<LaporanAbsensi />} />
          <Route path="pengaturan" element={<PengaturanSistem />} />
          <Route path="akun" element={<AccountSettings currentUser={currentUser} profile={getDemoProfile(currentUser)} />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
