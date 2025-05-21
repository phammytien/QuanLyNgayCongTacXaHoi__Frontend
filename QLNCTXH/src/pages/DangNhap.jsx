import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const DangNhap = () => {
    const [tenDangNhap, setTenDangNhap] = useState("");
    const [matKhau, setMatKhau] = useState("");
    const navigate = useNavigate();

    const handleLogin = async () => {
        try {
            const response = await axios.post("http://localhost:8082/api/nguoidung/login", {
                tenDangNhap,
                matKhau,
            });

            // ✅ Lưu thông tin người dùng vào localStorage, bao gồm cả vai trò
            localStorage.setItem("user", JSON.stringify(response.data));
            // Thêm vào sau localStorage.setItem(...)
            const vaiTro = response.data.vaiTro;

            if (vaiTro === "ADMIN") navigate("/admin");
            else if (vaiTro === "GIANGVIEN") navigate("/giangvien");
            else if (vaiTro === "SINHVIEN") navigate("/sinhvien");
            else navigate("/");


            // ✅ Chuyển hướng về trang chủ
            navigate("/");
        } catch (error) {
            alert("Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản hoặc mật khẩu.");
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-100">
            <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-center text-blue-600">Đăng Nhập</h2>

                <input
                    type="text"
                    placeholder="Tên đăng nhập"
                    value={tenDangNhap}
                    onChange={(e) => setTenDangNhap(e.target.value)}
                    className="w-full px-4 py-2 mb-4 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                />

                <input
                    type="password"
                    placeholder="Mật khẩu"
                    value={matKhau}
                    onChange={(e) => setMatKhau(e.target.value)}
                    className="w-full px-4 py-2 mb-6 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                />

                <button
                    onClick={handleLogin}
                    className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition duration-300"
                >
                    Đăng Nhập
                </button>
            </div>
        </div>
    );
};

export default DangNhap;
