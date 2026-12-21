
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManajemenSiswa from "./pages/admin/ManajemenSiswa";
import ManajemenGuru from "./pages/admin/ManajemenGuru";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Halaman Homepage */}
        <Route path="/" element={<Home />} />

        {/* Halaman Login */}
        <Route path="/login" element={<Login />} />

         {/* Admin */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
           <Route path="siswa" element={<ManajemenSiswa />} />
           <Route path="guru" element={<ManajemenGuru />} />
        </Route>
        
      </Routes>
    </BrowserRouter>
  );
}

export default App;
