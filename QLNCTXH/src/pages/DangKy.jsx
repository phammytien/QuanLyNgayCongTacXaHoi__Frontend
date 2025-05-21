import axios from "axios";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const DangKy = () => {
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        confirmPassword: "",
        role: "sinhvien",
    });

    const navigate = useNavigate();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.username || !formData.password || !formData.confirmPassword) {
            alert("❌ Vui lòng nhập đầy đủ thông tin!");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            alert("❌ Mật khẩu xác nhận không khớp!");
            return;
        }

        try {
            // Gọi API backend để lưu người dùng
            await axios.post("http://localhost:8082/api/nguoidung/them", {
                tenDangNhap: formData.username,
                matKhau: formData.password,
                vaiTro: formData.role,
            });

            alert("✅ Đăng ký thành công!");
            navigate("/dang-nhap");
        } catch (error) {
            alert("❌ Đăng ký thất bại! Tên đăng nhập có thể đã tồn tại.");
            console.error(error);
        }
    };

    return (
        <div className="flex justify-center items-center h-screen bg-gray-100">
            <div className="bg-white p-6 rounded-lg shadow-md w-96">
                <h2 className="text-2xl font-bold text-center mb-4">Đăng Ký</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700">Tên người dùng:</label>
                        <input
                            type="text"
                            name="username"
                            className="w-full p-2 border rounded"
                            value={formData.username}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Mật khẩu:</label>
                        <input
                            type="password"
                            name="password"
                            className="w-full p-2 border rounded"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Xác nhận mật khẩu:</label>
                        <input
                            type="password"
                            name="confirmPassword"
                            className="w-full p-2 border rounded"
                            value={formData.confirmPassword}
                            onChange={handleChange}
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700">Vai trò:</label>
                        <select
                            name="role"
                            value={formData.role}
                            onChange={handleChange}
                            className="w-full p-2 border rounded"
                        >
                            <option value="sinhvien">Sinh viên</option>
                            <option value="giangvien">Giảng viên</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-green-500 text-white p-2 rounded hover:bg-green-700">
                        Đăng Ký
                    </button>
                </form>
            </div>
        </div>
    );
};

export default DangKy;
