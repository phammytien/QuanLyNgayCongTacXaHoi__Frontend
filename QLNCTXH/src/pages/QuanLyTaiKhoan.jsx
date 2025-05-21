import axios from "axios";
import React, { useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import 'react-toastify/dist/ReactToastify.css';

const QuanLyTaiKhoan = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const role = localStorage.getItem("vaiTro"); // "admin", "sinhvien", "giangvien"

    useEffect(() => {
        const role = localStorage.getItem("vaiTro"); // Lấy vai trò từ localStorage

        if (role === "SINHVIEN" || role === "GIANGVIEN") {  // Kiểm tra vai trò SINHVIEN hoặc GIANGVIEN
            toast.error("Bạn không có quyền truy cập trang này!", {
                position: "top-right",
                autoClose: 4000,
                pauseOnHover: true,
            });
            setLoading(false);
            return; // Dừng việc tải dữ liệu và không tiếp tục
        }

        // Nếu là ADMIN thì tiếp tục tải danh sách người dùng
        axios
            .get("http://localhost:8082/api/nguoidung")
            .then((response) => {
                setUsers(response.data);
                setLoading(false);
            })
            .catch((error) => {
                toast.error("Lỗi khi tải danh sách người dùng!");
                setLoading(false);
            });
    }, []); // Không cần phụ thuộc vào vai trò trong mảng dependency, chỉ chạy khi trang load


    return (
        <div className="container mx-auto p-6 bg-gray-50 min-h-screen">
            <ToastContainer />
            <h2 className="text-3xl font-semibold text-center text-blue-600 mb-8">
                Quản Lý Tài Khoản
            </h2>

            {loading ? (
                <div className="text-center text-xl">Đang tải...</div>
            ) : (role === "sinhvien" || role === "giangvien") ? (
                <div className="text-center text-red-500 text-xl font-semibold">
                    Không đủ quyền truy cập!
                </div>
            ) : (
                <div className="overflow-x-auto rounded-lg shadow-lg">
                    <table className="min-w-full bg-white border border-gray-300 rounded-lg">
                        <thead>
                            <tr className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white">

                                <th className="py-3 px-6 text-left">Tên Đăng Nhập</th>
                                <th className="py-3 px-6 text-left">Vai Trò</th>
                                <th className="py-3 px-6 text-left">Mật Khẩu</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((user) => (
                                <tr key={user.tenDangNhap} className="border-b hover:bg-gray-100 transition-all">

                                    <td className="py-3 px-6">{user.tenDangNhap}</td>
                                    <td className="py-3 px-6">{user.vaiTro}</td>
                                    <td className="py-3 px-6">{user.matKhau}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default QuanLyTaiKhoan;
