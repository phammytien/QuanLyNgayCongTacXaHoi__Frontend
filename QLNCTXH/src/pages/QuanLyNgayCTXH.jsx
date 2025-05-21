// ... Các import giữ nguyên
import axios from "axios";
import { useEffect, useState } from "react";
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import * as XLSX from "xlsx";

const QuanLyNgayCTXH = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newRecord, setNewRecord] = useState({
        maSinhVien: "",
        ngay: "",
        noiDung: "",
        ghiChu: ""
    });
    const [editRecord, setEditRecord] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [nextId, setNextId] = useState("");
    const recordsPerPage = 5;

    const role = (localStorage.getItem("vaiTro") || "").toUpperCase();
    const isStudent = role === "SINHVIEN";

    useEffect(() => {
        if (role !== "ADMIN" && role !== "GIANGVIEN" && role !== "SINHVIEN") {
            toast.error("Bạn không có quyền truy cập trang này!", {
                position: "top-right",
                autoClose: 4000,
                pauseOnHover: true,
            });
            setLoading(false);
            return;
        }
        if (isStudent) {
            setLoading(false);
        }
    }, [role]);

    const sortRecords = (records) => {
        return [...records].sort((a, b) =>
            parseInt(b.maNgayCongTac.replace("NCT", "")) - parseInt(a.maNgayCongTac.replace("NCT", ""))
        );
    };

    useEffect(() => {
        if (role === "ADMIN" || role === "GIANGVIEN" || role === "SINHVIEN") {
            fetchData();
        }
    }, [role]);

    const fetchData = () => {
        setLoading(true);
        axios
            .get("http://localhost:8082/api/ngaycongtac/danhsach")
            .then((response) => {
                const sorted = sortRecords(response.data);
                const maxId = sorted[0]?.maNgayCongTac || "NCT000";
                const nextNumber = String(parseInt(maxId.replace("NCT", "")) + 1).padStart(3, "0");
                setNextId(`NCT${nextNumber}`);
                setRecords(sorted);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Có lỗi khi lấy dữ liệu!", error);
                toast.error("❌ Lỗi khi tải dữ liệu!");
                setLoading(false);
            });
    };

    const handleAddRecord = () => {
        const payload = {
            maNgayCongTac: nextId,
            ngay: newRecord.ngay,
            noiDung: newRecord.noiDung,
            ghiChu: newRecord.ghiChu,
            sinhVien: {
                maSinhVien: newRecord.maSinhVien
            }
        };

        axios
            .post("http://localhost:8082/api/ngaycongtac/them", payload)
            .then((response) => {
                const newRecords = [...records, response.data];
                const sorted = sortRecords(newRecords);
                const maxId = sorted[0]?.maNgayCongTac || "NCT000";
                const nextNumber = String(parseInt(maxId.replace("NCT", "")) + 1).padStart(3, "0");
                setNextId(`NCT${nextNumber}`);
                setRecords(sorted);
                setNewRecord({
                    maSinhVien: "",
                    ngay: "",
                    noiDung: "",
                    ghiChu: ""
                });
                toast.success("✅ Thêm bản ghi thành công!");
            })
            .catch((error) => {
                console.error("Lỗi khi thêm bản ghi:", error);
                toast.error("❌ Lỗi khi thêm bản ghi!");
            });
    };

    const handleEditRecord = () => {
        const payload = {
            maNgayCongTac: editRecord.maNgayCongTac,
            ngay: editRecord.ngay,
            noiDung: editRecord.noiDung,
            ghiChu: editRecord.ghiChu,
            sinhVien: {
                maSinhVien: editRecord.sinhVien?.maSinhVien || ""
            }
        };

        axios
            .put(`http://localhost:8082/api/ngaycongtac/sua/${editRecord.maNgayCongTac}`, payload)
            .then((response) => {
                const updated = records.map((record) =>
                    record.maNgayCongTac === response.data.maNgayCongTac ? response.data : record
                );
                setRecords(sortRecords(updated));
                setEditRecord(null);
                toast.success("✅ Cập nhật bản ghi thành công!");
            })
            .catch((error) => {
                console.error("Lỗi khi sửa bản ghi:", error);
                toast.error("❌ Lỗi khi sửa bản ghi!");
            });
    };

    const handleDeleteRecord = (maNgayCongTac) => {
        toast.warn(
            <>
                <div className="mb-2">❗Bạn có chắc chắn muốn xóa bản ghi này?</div>
                <div className="flex justify-end gap-2">
                    <button
                        onClick={() => {
                            axios
                                .delete(`http://localhost:8082/api/ngaycongtac/xoa/${maNgayCongTac}`)
                                .then(() => {
                                    setRecords(sortRecords(records.filter((record) => record.maNgayCongTac !== maNgayCongTac)));
                                    toast.success("🗑️ Xóa bản ghi thành công!");
                                })
                                .catch((error) => {
                                    console.error("Lỗi khi xóa bản ghi:", error);
                                    toast.error("❌ Lỗi khi xóa bản ghi!");
                                });
                        }}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                    >
                        Có
                    </button>
                </div>
            </>,
            { autoClose: false, closeOnClick: false }
        );
    };

    const handleSearch = (event) => {
        setSearchTerm(event.target.value.toLowerCase());
        setCurrentPage(0);
    };

    const exportToExcel = () => {
        const data = records.map(record => ({
            "Mã Ngày Công Tác": record.maNgayCongTac,
            "Mã Sinh Viên": record.sinhVien?.maSinhVien || "",
            "Ngày": record.ngay,
            "Nội Dung": record.noiDung,
            "Ghi Chú": record.ghiChu
        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "DanhSachNgayCTXH");
        XLSX.writeFile(workbook, "DanhSachNgayCTXH.xlsx");
    };

    if (loading) {
        return <div className="text-center mt-8">Đang tải dữ liệu...</div>;
    }

    if (role !== "ADMIN" && role !== "GIANGVIEN" && role !== "SINHVIEN") {
        return (
            <div className="text-center text-red-600 mt-8">
                Bạn không có quyền truy cập trang này!
            </div>
        );
    }

    const filteredRecords = records.filter(record =>
        record.sinhVien?.maSinhVien.toLowerCase().includes(searchTerm)
    );

    const sortedRecords = filteredRecords.sort((a, b) =>
        a.maNgayCongTac.localeCompare(b.maNgayCongTac, undefined, { numeric: true })
    );

    const totalPages = Math.ceil(sortedRecords.length / recordsPerPage);
    const currentRecords = sortedRecords.slice(currentPage * recordsPerPage, (currentPage + 1) * recordsPerPage);

    return (
        <div className="container mx-auto p-4">
            <h2 className="text-3xl font-bold mb-6 text-center text-blue-600">Quản Lý Ngày Công Tác Xã Hội</h2>

            {/* Form Thêm */}
            {!isStudent && (
                <div className="mb-6">
                    <h3 className="text-xl font-semibold text-green-600 mb-2">Thêm Mới Ngày Công Tác</h3>
                    <div className="flex flex-wrap gap-2">
                        <input type="text" value={nextId} readOnly className="p-2 border bg-gray-100 rounded flex-1" />
                        <input type="text" placeholder="Mã Sinh Viên" value={newRecord.maSinhVien}
                            onChange={(e) => setNewRecord({ ...newRecord, maSinhVien: e.target.value })}
                            className="p-2 border rounded flex-1" />
                        <input type="date" value={newRecord.ngay}
                            onChange={(e) => setNewRecord({ ...newRecord, ngay: e.target.value })}
                            className="p-2 border rounded flex-1" />
                        <input type="text" placeholder="Nội Dung" value={newRecord.noiDung}
                            onChange={(e) => setNewRecord({ ...newRecord, noiDung: e.target.value })}
                            className="p-2 border rounded flex-1" />
                        <input type="text" placeholder="Ghi Chú" value={newRecord.ghiChu}
                            onChange={(e) => setNewRecord({ ...newRecord, ghiChu: e.target.value })}
                            className="p-2 border rounded flex-1" />
                        <button onClick={handleAddRecord}
                            className="bg-green-500 hover:bg-green-600 text-white p-2 rounded">
                            Thêm
                        </button>
                    </div>
                </div>
            )}

            {/* Form Sửa */}
            {!isStudent && editRecord && (
                <div className="mb-6">
                    <h3 className="text-xl font-semibold text-blue-600 mb-2">Sửa Ngày Công Tác</h3>
                    <div className="flex flex-wrap gap-2">
                        <input type="text" value={editRecord.maNgayCongTac} readOnly
                            className="p-2 border bg-gray-100 rounded flex-1" />
                        <input type="text" value={editRecord.sinhVien?.maSinhVien || ""}
                            onChange={(e) =>
                                setEditRecord({
                                    ...editRecord,
                                    sinhVien: {
                                        ...editRecord.sinhVien,
                                        maSinhVien: e.target.value,
                                    },
                                })
                            }
                            className="p-2 border rounded flex-1" />
                        <input type="date" value={editRecord.ngay}
                            onChange={(e) => setEditRecord({ ...editRecord, ngay: e.target.value })}
                            className="p-2 border rounded flex-1" />
                        <input type="text" value={editRecord.noiDung}
                            onChange={(e) => setEditRecord({ ...editRecord, noiDung: e.target.value })}
                            className="p-2 border rounded flex-1" />
                        <input type="text" value={editRecord.ghiChu}
                            onChange={(e) => setEditRecord({ ...editRecord, ghiChu: e.target.value })}
                            className="p-2 border rounded flex-1" />
                        <button onClick={handleEditRecord}
                            className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded">
                            Sửa
                        </button>
                    </div>
                </div>
            )}

            {/* Thanh tìm kiếm + export */}
            <div className="mb-4 flex flex-col md:flex-row justify-center items-center gap-4">
                <input
                    type="text"
                    placeholder="🔍 Tìm kiếm theo Mã Sinh Viên..."
                    onChange={handleSearch}
                    className="p-2 border border-gray-300 rounded w-full md:w-1/2"
                />
                <button
                    onClick={exportToExcel}
                    className="bg-green-600 hover:bg-green-700 text-white p-2 px-4 rounded"
                >
                    📤 Xuất Excel
                </button>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="min-w-full bg-white border border-gray-300 rounded">
                    <thead>
                        <tr className="bg-blue-100 border-b">
                            <th className="py-2 px-4">ID</th>
                            <th className="py-2 px-4">Mã Sinh Viên</th>
                            <th className="py-2 px-4">Ngày</th>
                            <th className="py-2 px-4">Nội Dung</th>
                            <th className="py-2 px-4">Ghi Chú</th>
                            {!isStudent && <th className="py-2 px-4">Hành Động</th>}
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="6" className="text-center py-4">Đang tải...</td>
                            </tr>
                        ) : (
                            currentRecords.map((record) => (
                                <tr key={record.maNgayCongTac} className="border-b hover:bg-gray-50">
                                    <td className="py-2 px-4 text-center">{record.maNgayCongTac}</td>
                                    <td className="py-2 px-4">{record.sinhVien?.maSinhVien}</td>
                                    <td className="py-2 px-4">{record.ngay}</td>
                                    <td className="py-2 px-4">{record.noiDung}</td>
                                    <td className="py-2 px-4">{record.ghiChu}</td>
                                    {!isStudent && (
                                        <td className="py-2 px-4 text-center">
                                            <button
                                                onClick={() => setEditRecord(record)}
                                                className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded mr-2"
                                            >
                                                ✏️ Sửa
                                            </button>
                                            <button
                                                onClick={() => handleDeleteRecord(record.maNgayCongTac)}
                                                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                                            >
                                                🗑️ Xóa
                                            </button>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Phân trang */}
            <div className="flex justify-center mt-6 space-x-2">
                {Array.from({ length: totalPages }, (_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentPage(index)}
                        className={`px-3 py-1 rounded border ${currentPage === index ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>

            {/* Toast Container */}
            <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
        </div>
    );
};

export default QuanLyNgayCTXH;
