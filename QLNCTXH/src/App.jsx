import { Navigate, Route, Routes } from "react-router-dom";
import HoatDong from "./components/HoatDong";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import ThamGia from "./components/ThamGia";
import Register from "./pages/DangKy";
import Login from "./pages/DangNhap";
import QuanLyNgayCTXH from "./pages/QuanLyNgayCTXH";
import QuanLySinhVien from "./pages/QuanLySinhVien.jsx";
import QuanLyTaiKhoan from "./pages/QuanLyTaiKhoan";
import ThongKe from "./pages/ThongKe";
import TrangChu from "./pages/TrangChu";

function App() {
  const userJson = localStorage.getItem("user");
  const user = userJson ? JSON.parse(userJson) : null;

  return (
    <div className="container mx-auto p-4">
      <Navbar />
      <Routes>
        {/* Nếu chưa đăng nhập thì chuyển hướng đến trang đăng nhập */}
        <Route
          path="/"
          element={user ? <TrangChu /> : <Navigate to="/dang-nhap" />}
        />
        <Route path="/dang-nhap" element={<Login />} />
        <Route path="/dang-ky" element={<Register />} />

        {/* Các route được bảo vệ, yêu cầu người dùng phải đăng nhập */}
        <Route
          path="/quan-ly-tai-khoan"
          element={
            user ? (
              <ProtectedRoute>
                <QuanLyTaiKhoan />
              </ProtectedRoute>
            ) : (
              <Navigate to="/dang-nhap" />
            )
          }
        />
        <Route
          path="/quan-ly-sinh-vien"
          element={
            user ? (
              <ProtectedRoute>
                <QuanLySinhVien role={user?.vaiTro || "guest"} />
              </ProtectedRoute>
            ) : (
              <Navigate to="/dang-nhap" />
            )
          }
        />
        <Route
          path="/quan-ly-ngay-ctxh"
          element={
            user ? (
              <ProtectedRoute>
                <QuanLyNgayCTXH />
              </ProtectedRoute>
            ) : (
              <Navigate to="/dang-nhap" />
            )
          }
        />
        <Route
          path="/hoat-dong"
          element={
            user ? (
              <ProtectedRoute>
                <HoatDong />
              </ProtectedRoute>
            ) : (
              <Navigate to="/dang-nhap" />
            )
          }
        />
        <Route
          path="/tham-gia"
          element={
            user ? (
              <ProtectedRoute>
                <ThamGia />
              </ProtectedRoute>
            ) : (
              <Navigate to="/dang-nhap" />
            )
          }
        />
        <Route
          path="/thong-ke"
          element={
            user ? (
              <ProtectedRoute>
                <ThongKe />
              </ProtectedRoute>
            ) : (
              <Navigate to="/dang-nhap" />
            )
          }
        />
      </Routes>
    </div>
  );
}

export default App;
