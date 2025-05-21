import axios from "axios";
import { useEffect, useState } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import * as XLSX from "xlsx";

const ThamGia = () => {
    const [thamGiaList, setThamGiaList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [maSinhVien, setMaSinhVien] = useState("");
    const [maHoatDong, setMaHoatDong] = useState("");
    const [trangThai, setTrangThai] = useState("");
    const [editingId, setEditingId] = useState(null);

    // Lấy vai trò từ localStorage (có thể đổi sang Context sau)
    const role = (localStorage.getItem("vaiTro") || "").toUpperCase();
    const isStudent = role === "SINHVIEN";
    const isAdminOrGV = role === "ADMIN" || role === "GIANGVIEN";

    useEffect(() => {
        if (!["ADMIN", "GIANGVIEN", "SINHVIEN"].includes(role)) {
            toast.error("Bạn không có quyền truy cập trang này!", {
                position: "top-right",
                autoClose: 4000,
                pauseOnHover: true,
            });
            setLoading(false);
            return;
        }

        fetchThamGia();
    }, [role]);

    // Lấy danh sách tham gia
    const fetchThamGia = () => {
        setLoading(true);
        axios
            .get("http://localhost:8082/api/thamgia/danhsach")
            .then((response) => {
                // Nếu là sinh viên, lọc danh sách chỉ show tham gia của sinh viên đó
                let list = response.data;
                if (isStudent) {
                    const maSV = localStorage.getItem("maSinhVien"); // giả sử có lưu mã sinh viên
                    if (maSV) {
                        list = list.filter((item) => item.sinhVien.maSinhVien === maSV);
                    }
                }

                const sortedList = list.sort((a, b) => a.id - b.id);
                setThamGiaList(sortedList);
                setLoading(false);
            })
            .catch((error) => {
                toast.error("Lỗi khi tải danh sách!");
                setLoading(false);
            });
    };

    // Thêm tham gia
    const handleSubmit = (e) => {
        e.preventDefault();

        const newThamGia = {
            sinhVien: { maSinhVien },
            hoatDong: { maHoatDong },
            trangThai,
        };

        axios
            .post("http://localhost:8082/api/thamgia/them", newThamGia)
            .then(() => {
                toast.success("Thêm tham gia thành công!");
                fetchThamGia();
                setMaSinhVien("");
                setMaHoatDong("");
                setTrangThai("");
            })
            .catch(() => toast.error("Thêm thất bại!"));
    };

    // Cập nhật tham gia
    const handleUpdate = (id) => {
        const updatedThamGia = {
            sinhVien: { maSinhVien },
            hoatDong: { maHoatDong },
            trangThai,
        };

        axios
            .put(`http://localhost:8082/api/thamgia/capnhat/${id}`, updatedThamGia)
            .then(() => {
                toast.success("Cập nhật thành công!");
                fetchThamGia();
                setEditingId(null);
                setMaSinhVien("");
                setMaHoatDong("");
                setTrangThai("");
            })
            .catch(() => toast.error("Cập nhật thất bại!"));
    };

    // Xóa tham gia
    const handleDelete = (id) => {
        axios
            .delete(`http://localhost:8082/api/thamgia/xoa/${id}`)
            .then(() => {
                toast.success("Xóa thành công!");
                fetchThamGia();
            })
            .catch(() => toast.error("Xóa thất bại!"));
    };

    // Chuẩn bị sửa bản ghi
    const handleEdit = (thamGia) => {
        setEditingId(thamGia.id);
        setMaSinhVien(thamGia.sinhVien.maSinhVien);
        setMaHoatDong(thamGia.hoatDong.maHoatDong);
        setTrangThai(thamGia.trangThai);
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    // Xuất Excel
    const handleExportToExcel = () => {
        const ws = XLSX.utils.json_to_sheet(thamGiaList);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Danh Sách Tham Gia");
        XLSX.writeFile(wb, "Danh_Sach_Tham_Gia.xlsx");
    };

    if (loading) {
        return <div className="text-center mt-8">Đang tải dữ liệu...</div>;
    }

    if (!["ADMIN", "GIANGVIEN", "SINHVIEN"].includes(role)) {
        return (
            <div className="text-center text-red-600 mt-8">
                Bạn không có quyền truy cập trang này!
            </div>
        );
    }

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <ToastContainer />

            <h1 className="text-3xl font-bold text-blue-600 mb-6">Tham Gia Hoạt Động</h1>

            {/* Chỉ admin và giảng viên mới được thêm/sửa/xóa */}
            {isAdminOrGV && (
                <div className="bg-white p-6 rounded-lg shadow-lg mb-10">
                    <h2 className="text-2xl font-semibold text-blue-600 mb-4">
                        {editingId ? "Cập nhật Tham Gia" : "Thêm Tham Gia"}
                    </h2>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            editingId ? handleUpdate(editingId) : handleSubmit(e);
                        }}
                    >
                        <div className="mb-4">
                            <label className="block font-medium mb-2">Mã Sinh Viên</label>
                            <input
                                type="text"
                                value={maSinhVien}
                                onChange={(e) => setMaSinhVien(e.target.value)}
                                required
                                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block font-medium mb-2">Mã Hoạt Động</label>
                            <input
                                type="text"
                                value={maHoatDong}
                                onChange={(e) => setMaHoatDong(e.target.value)}
                                required
                                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                        </div>
                        <div className="mb-4">
                            <label className="block font-medium mb-2">Trạng Thái</label>
                            <input
                                type="text"
                                value={trangThai}
                                onChange={(e) => setTrangThai(e.target.value)}
                                required
                                className="w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
                            />
                        </div>
                        <button
                            type="submit"
                            className="w-full bg-blue-500 text-white py-2 rounded-md font-semibold hover:bg-blue-600"
                        >
                            {editingId ? "Cập nhật" : "Thêm"}
                        </button>
                    </form>
                </div>
            )}

            {/* Nút xuất Excel */}
            <button
                onClick={handleExportToExcel}
                className="mb-4 py-2 px-6 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600"
            >
                Xuất Excel
            </button>

            {/* Danh sách tham gia */}
            <table className="w-full bg-white rounded-lg shadow-md overflow-hidden">
                <thead className="bg-blue-500 text-white">
                    <tr>
                        <th className="py-3 px-4 text-left">Mã Sinh Viên</th>
                        <th className="py-3 px-4 text-left">Mã Hoạt Động</th>
                        <th className="py-3 px-4 text-left">Trạng Thái</th>
                        {isAdminOrGV && <th className="py-3 px-4 text-center">Thao Tác</th>}
                    </tr>
                </thead>
                <tbody>
                    {thamGiaList.map((thamGia, index) => (
                        <tr
                            key={thamGia.id}
                            className={`${index % 2 === 0 ? "bg-gray-100" : "bg-white"} hover:bg-gray-200`}
                        >
                            <td className="py-3 px-4">{thamGia.sinhVien.maSinhVien}</td>
                            <td className="py-3 px-4">{thamGia.hoatDong.maHoatDong}</td>
                            <td className="py-3 px-4">{thamGia.trangThai}</td>
                            {isAdminOrGV && (
                                <td className="py-3 px-4 text-center">
                                    <button
                                        className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
                                        onClick={() => handleEdit(thamGia)}
                                    >
                                        Sửa
                                    </button>
                                    <button
                                        className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 ml-4"
                                        onClick={() => handleDelete(thamGia.id)}
                                    >
                                        Xóa
                                    </button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default ThamGia;
