import { PencilSquareIcon, TrashIcon } from "@heroicons/react/24/solid";
import axios from "axios";
import { useEffect, useState } from "react";

const HoatDong = () => {
    const [hoatDongList, setHoatDongList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [maHoatDong, setMaHoatDong] = useState("");
    const [tenHoatDong, setTenHoatDong] = useState("");
    const [moTa, setMoTa] = useState("");
    const [ngayBatDau, setNgayBatDau] = useState("");
    const [ngayKetThuc, setNgayKetThuc] = useState("");
    const [editingHoatDong, setEditingHoatDong] = useState(null);

    // Lấy vai trò user từ localStorage (hoặc dùng AuthContext thay thế)
    const role = (localStorage.getItem("vaiTro") || "").toUpperCase();
    const isStudent = role === "SINHVIEN";
    const isAllowed = role === "ADMIN" || role === "GIANGVIEN" || isStudent;

    useEffect(() => {
        if (!isAllowed) {
            alert("Bạn không có quyền truy cập trang này!");
            setLoading(false);
            return;
        }

        axios
            .get("http://localhost:8082/api/hoatdong/danhsach")
            .then((response) => {
                setHoatDongList(response.data);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Lỗi khi tải hoạt động:", error);
                setLoading(false);
            });
    }, [role]);

    const resetForm = () => {
        setEditingHoatDong(null);
        setMaHoatDong("");
        setTenHoatDong("");
        setMoTa("");
        setNgayBatDau("");
        setNgayKetThuc("");
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const newHoatDong = {
            maHoatDong,
            tenHoatDong,
            moTa,
            ngayBatDau,
            ngayKetThuc,
        };

        if (editingHoatDong) {
            axios
                .put(
                    `http://localhost:8082/api/hoatdong/sua/${editingHoatDong.maHoatDong}`,
                    newHoatDong
                )
                .then((response) => {
                    alert("Cập nhật thành công!");
                    setHoatDongList(
                        hoatDongList.map((hd) =>
                            hd.maHoatDong === editingHoatDong.maHoatDong
                                ? response.data
                                : hd
                        )
                    );
                    resetForm();
                })
                .catch((error) => console.error("Lỗi cập nhật:", error));
        } else {
            axios
                .post("http://localhost:8082/api/hoatdong/them", newHoatDong)
                .then((response) => {
                    alert("Thêm thành công!");
                    setHoatDongList([...hoatDongList, response.data]);
                    resetForm();
                })
                .catch((error) => console.error("Lỗi thêm:", error));
        }
    };

    const handleEdit = (hoatDong) => {
        setEditingHoatDong(hoatDong);
        setMaHoatDong(hoatDong.maHoatDong);
        setTenHoatDong(hoatDong.tenHoatDong);
        setMoTa(hoatDong.moTa);
        setNgayBatDau(hoatDong.ngayBatDau);
        setNgayKetThuc(hoatDong.ngayKetThuc);
    };

    const handleDelete = (maHoatDong) => {
        if (window.confirm("Bạn có chắc muốn xóa?")) {
            axios
                .delete(`http://localhost:8082/api/hoatdong/xoa/${maHoatDong}`)
                .then(() => {
                    alert("Đã xóa hoạt động!");
                    setHoatDongList(
                        hoatDongList.filter((hd) => hd.maHoatDong !== maHoatDong)
                    );
                })
                .catch((error) => console.error("Lỗi xóa:", error));
        }
    };

    if (loading)
        return (
            <div className="text-center text-xl text-gray-600">Đang tải dữ liệu...</div>
        );

    if (!isAllowed)
        return (
            <div className="text-center text-red-600 mt-8">
                Bạn không có quyền truy cập trang này!
            </div>
        );

    return (
        <div className="container mx-auto px-4 py-6">
            <h1 className="text-3xl font-bold text-center mb-6 text-blue-600">
                Quản Lý Hoạt Động
            </h1>

            {/* Form chỉ hiển thị nếu không phải sinh viên */}
            {!isStudent && (
                <div className="bg-white shadow-lg rounded-xl p-6 mb-8">
                    <h2 className="text-xl font-semibold mb-4 text-gray-800">
                        {editingHoatDong ? "Chỉnh sửa Hoạt Động" : "Thêm Hoạt Động"}
                    </h2>
                    <form
                        onSubmit={handleSubmit}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                    >
                        <div>
                            <label className="text-sm font-medium">Mã Hoạt Động</label>
                            <input
                                type="text"
                                value={maHoatDong}
                                onChange={(e) => setMaHoatDong(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                required
                                disabled={editingHoatDong}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Tên Hoạt Động</label>
                            <input
                                type="text"
                                value={tenHoatDong}
                                onChange={(e) => setTenHoatDong(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                required
                            />
                        </div>
                        <div className="md:col-span-2">
                            <label className="text-sm font-medium">Mô Tả</label>
                            <textarea
                                value={moTa}
                                onChange={(e) => setMoTa(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                required
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Ngày Bắt Đầu</label>
                            <input
                                type="date"
                                value={ngayBatDau}
                                onChange={(e) => setNgayBatDau(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                required
                            />
                        </div>
                        <div>
                            <label className="text-sm font-medium">Ngày Kết Thúc</label>
                            <input
                                type="date"
                                value={ngayKetThuc}
                                onChange={(e) => setNgayKetThuc(e.target.value)}
                                className="w-full p-2 border border-gray-300 rounded-md"
                                required
                            />
                        </div>
                        <div className="md:col-span-2">
                            <button
                                type="submit"
                                className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition"
                            >
                                {editingHoatDong ? "Cập Nhật" : "Thêm Mới"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
                    <thead className="bg-gray-100 text-gray-700 text-sm uppercase">
                        <tr>
                            <th className="px-4 py-3 text-left">Mã</th>
                            <th className="px-4 py-3 text-left">Tên</th>
                            <th className="px-4 py-3 text-left">Mô Tả</th>
                            <th className="px-4 py-3 text-left">Bắt Đầu</th>
                            <th className="px-4 py-3 text-left">Kết Thúc</th>
                            <th className="px-4 py-3 text-center">Hành Động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {hoatDongList.map((hoatDong, index) => (
                            <tr
                                key={hoatDong.maHoatDong}
                                className={index % 2 === 0 ? "bg-white" : "bg-gray-50"}
                            >
                                <td className="px-4 py-2">{hoatDong.maHoatDong}</td>
                                <td className="px-4 py-2">{hoatDong.tenHoatDong}</td>
                                <td className="px-4 py-2">{hoatDong.moTa}</td>
                                <td className="px-4 py-2">{hoatDong.ngayBatDau}</td>
                                <td className="px-4 py-2">{hoatDong.ngayKetThuc}</td>
                                <td className="px-4 py-2 text-center space-x-2">
                                    {/* Nút Sửa/Xóa chỉ hiển thị nếu không phải sinh viên */}
                                    {!isStudent && (
                                        <>
                                            <button
                                                onClick={() => handleEdit(hoatDong)}
                                                className="inline-flex items-center gap-1 px-2 py-1 bg-yellow-400 text-white rounded hover:bg-yellow-500"
                                            >
                                                <PencilSquareIcon className="w-4 h-4" />
                                                Sửa
                                            </button>
                                            <button
                                                onClick={() => handleDelete(hoatDong.maHoatDong)}
                                                className="inline-flex items-center gap-1 px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                                            >
                                                <TrashIcon className="w-4 h-4" />
                                                Xóa
                                            </button>
                                        </>
                                    )}
                                    {isStudent && <span>Chỉ xem</span>}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default HoatDong;
