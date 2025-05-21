import axios from "axios";
import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import debounce from "lodash.debounce";

import { useCallback, useEffect, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import * as XLSX from "xlsx";

const QuanLySinhVien = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const studentsPerPage = 5;

    const [departments, setDepartments] = useState([]);
    const [newStudent, setNewStudent] = useState({
        maSinhVien: "",
        hoTen: "",
        ngaySinh: "",
        khoa: { maKhoa: "" },
    });
    const [editStudent, setEditStudent] = useState(null);

    // Lấy role từ localStorage, uppercase để chuẩn hóa
    const role = (localStorage.getItem("vaiTro") || "").toUpperCase();


    // Phân quyền: Chỉ admin và giangvien mới truy cập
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
        if (role === "SINHVIEN") {
            // Sinh viên chỉ xem, không cần load form
            setLoading(false);
        }
    }, [role]);

    // Hàm lấy danh sách sinh viên với debounce để tìm kiếm
    const fetchStudents = useCallback(
        debounce(() => {
            let url = "http://localhost:8082/api/sinhvien/danhsach";
            if (searchQuery.trim()) {
                url = `http://localhost:8082/api/sinhvien/timkiem?searchQuery=${encodeURIComponent(
                    searchQuery
                )}`;
            }
            axios
                .get(url)
                .then((res) => {
                    const sorted = res.data.sort((a, b) =>
                        a.maSinhVien.localeCompare(b.maSinhVien)
                    );
                    setStudents(sorted);
                    setCurrentPage(1);
                    setLoading(false);
                })
                .catch((err) => {
                    console.error("Lỗi khi tải sinh viên:", err);
                    setLoading(false);
                });
        }, 300),
        [searchQuery]
    );

    useEffect(() => {
        // Nếu role không phải SINHVIEN thì tải danh sách sinh viên
        if (role === "ADMIN" || role === "GIANGVIEN" || role === "SINHVIEN") {
            fetchStudents();
        }
        return () => fetchStudents.cancel();
    }, [searchQuery, fetchStudents, role]);

    // Lấy danh sách khoa (dùng cho add/edit)
    useEffect(() => {
        axios
            .get("http://localhost:8082/api/khoa/danhsach")
            .then((res) => setDepartments(res.data))
            .catch((err) => console.error("Lỗi khi tải danh sách khoa:", err));
    }, []);

    const resetForm = () => {
        setNewStudent({ maSinhVien: "", hoTen: "", ngaySinh: "", khoa: { maKhoa: "" } });
        setEditStudent(null);
    };

    const handleAddStudent = (e) => {
        e.preventDefault();

        const studentIdRegex = /^SV\d{3}$/;
        const nameRegex = /^[a-zA-ZÀ-ỹ\s]+$/u;

        if (!newStudent.maSinhVien || !newStudent.hoTen || !newStudent.ngaySinh || !newStudent.khoa.maKhoa) {
            toast.error("Vui lòng nhập đầy đủ thông tin!");
            return;
        }

        if (!studentIdRegex.test(newStudent.maSinhVien)) {
            toast.error("❌ Mã sinh viên phải có định dạng SV + 3 chữ số (VD: SV001)!");
            return;
        }

        if (!nameRegex.test(newStudent.hoTen)) {
            toast.error("❌ Họ tên chỉ được chứa chữ cái và khoảng trắng!");
            return;
        }

        axios
            .post("http://localhost:8082/api/sinhvien/them", newStudent)
            .then(() => {
                toast.success("🎉 Thêm sinh viên thành công!");
                fetchStudents();
                resetForm();
            })
            .catch(() => toast.error("❌ Thêm thất bại!"));
    };


    const handleUpdateStudent = (e) => {
        e.preventDefault();
        axios
            .put(`http://localhost:8082/api/sinhvien/${editStudent.maSinhVien}`, newStudent)
            .then(() => {
                toast.success("✅ Cập nhật sinh viên thành công!");
                fetchStudents();
                resetForm();
            })
            .catch(() => toast.error("❌ Cập nhật thất bại!"));
    };

    const handleDeleteStudent = (maSinhVien) => {
        if (window.confirm("Bạn có chắc muốn xoá sinh viên này không?")) {
            axios
                .delete(`http://localhost:8082/api/sinhvien/xoa/${maSinhVien}`)
                .then(() => {
                    toast.success("🗑️ Xóa sinh viên thành công!");
                    fetchStudents();
                })
                .catch(() => toast.error("❌ Xóa thất bại!"));
        }
    };

    const handleEditStudent = (student) => {
        setEditStudent(student);
        setNewStudent({
            maSinhVien: student.maSinhVien,
            hoTen: student.hoTen,
            ngaySinh: student.ngaySinh,
            khoa: { maKhoa: student.khoa?.maKhoa || "" },
        });
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        doc.setFontSize(16);
        doc.text("Danh sách sinh viên", 70, 15);

        const headers = [["STT", "Mã SV", "Họ tên", "Ngày sinh", "Khoa"]];
        const data = students.map((s, i) => [
            i + 1,
            s.maSinhVien,
            s.hoTen,
            s.ngaySinh,
            s.khoa?.tenKhoa || s.khoa?.maKhoa || "",
        ]);

        autoTable(doc, {
            startY: 25,
            head: headers,
            body: data,
            theme: "grid",
            styles: { font: "times", fontSize: 11, cellPadding: 3 },
            headStyles: { fillColor: [41, 128, 185], textColor: [255, 255, 255], halign: "center" },
            bodyStyles: { halign: "left" },
            columnStyles: {
                0: { halign: "center", cellWidth: 15 },
                1: { halign: "center", cellWidth: 30 },
                2: { cellWidth: 60 },
                3: { halign: "center", cellWidth: 30 },
                4: { halign: "center", cellWidth: 40 },
            },
        });

        doc.save("danhsach_sinhvien.pdf");
    };

    const exportToExcel = () => {
        const data = students.map((s) => ({
            "Mã Sinh Viên": s.maSinhVien,
            "Họ và Tên": s.hoTen,
            "Ngày Sinh": s.ngaySinh,
            Khoa: s.khoa?.tenKhoa || s.khoa?.maKhoa || "",
        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "SinhVien");
        const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
        const file = new Blob([excelBuffer], { type: "application/octet-stream" });
        saveAs(file, "danhsach_sinhvien.xlsx");
    };

    // Phân trang
    const indexOfLastStudent = currentPage * studentsPerPage;
    const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
    const currentStudents = students.slice(indexOfFirstStudent, indexOfLastStudent);
    const totalPages = Math.ceil(students.length / studentsPerPage);

    // Quyết định sinh viên chỉ xem
    const isStudent = role === "SINHVIEN";

    if (loading) {
        return <div className="text-center mt-8">Đang tải dữ liệu...</div>;
    }

    // Nếu không phải role hợp lệ
    if (role !== "ADMIN" && role !== "GIANGVIEN" && role !== "SINHVIEN") {
        return (
            <div className="text-center text-red-600 mt-8">
                Bạn không có quyền truy cập trang này!
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto p-4">
            <ToastContainer />
            <h1 className="text-3xl font-bold mb-4 text-center">🎓 Quản Lý Sinh Viên</h1>

            <div className="flex mb-4 gap-2">
                <input
                    type="text"
                    className="p-2 border rounded flex-1"
                    placeholder="🔍 Tìm kiếm sinh viên..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                />
                {!isStudent && (
                    <>
                        <button onClick={exportToPDF} className="bg-red-500 text-white px-3 rounded">PDF</button>
                        <button onClick={exportToExcel} className="bg-green-600 text-white px-3 rounded">Excel</button>
                    </>
                )}
            </div>

            {!isStudent && (
                <form onSubmit={editStudent ? handleUpdateStudent : handleAddStudent} className="grid grid-cols-4 gap-4 mb-4">
                    <input type="text" placeholder="Mã SV" className="p-2 border rounded"
                        value={newStudent.maSinhVien}
                        onChange={(e) => setNewStudent({ ...newStudent, maSinhVien: e.target.value })}
                        required disabled={editStudent !== null}
                    />
                    <input
                        type="text"
                        placeholder="Họ tên"
                        className="p-2 border rounded"
                        value={newStudent.hoTen}
                        pattern="^[^\d]+$"
                        title="Họ tên không được chứa số"
                        onChange={(e) => setNewStudent({ ...newStudent, hoTen: e.target.value })}
                        required
                    />

                    <input type="date"
                        value={newStudent.ngaySinh}
                        onChange={(e) => setNewStudent({ ...newStudent, ngaySinh: e.target.value })}
                        className="border px-4 py-2"
                        min="1900-01-01"
                        max="2025-12-31"
                    />
                    <select
                        value={newStudent.khoa.maKhoa}
                        onChange={(e) => setNewStudent({ ...newStudent, khoa: { maKhoa: e.target.value } })}
                        className="p-2 border rounded"
                        required
                    >
                        <option value="">-- Chọn khoa --</option>
                        {departments.map((khoa) => (
                            <option key={khoa.maKhoa} value={khoa.maKhoa}>{khoa.tenKhoa}</option>
                        ))}
                    </select>
                    <div className="col-span-4 flex gap-2 mt-2">
                        <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded">
                            {editStudent ? "Cập nhật" : "Thêm mới"}
                        </button>
                        <button type="button" className="bg-gray-400 text-white px-4 py-2 rounded" onClick={resetForm}>
                            Hủy
                        </button>
                    </div>
                </form>
            )}

            <table className="w-full border border-gray-300">
                <thead>
                    <tr className="bg-gray-200">
                        <th className="border p-2">Mã SV</th>
                        <th className="border p-2">Họ Tên</th>
                        <th className="border p-2">Ngày Sinh</th>
                        <th className="border p-2">Khoa</th>
                        {!isStudent && <th className="border p-2">Hành động</th>}
                    </tr>
                </thead>
                <tbody>
                    {currentStudents.map((sv) => (
                        <tr key={sv.maSinhVien}>
                            <td className="border p-2">{sv.maSinhVien}</td>
                            <td className="border p-2">{sv.hoTen}</td>
                            <td className="border p-2">{sv.ngaySinh}</td>
                            <td className="border p-2">{sv.khoa?.tenKhoa || sv.khoa?.maKhoa || ""}</td>
                            {!isStudent && (
                                <td className="border p-2 text-center space-x-2">
                                    <button onClick={() => handleEditStudent(sv)} className="bg-yellow-500 text-white px-2 py-1 rounded">Sửa</button>
                                    <button onClick={() => handleDeleteStudent(sv.maSinhVien)} className="bg-red-600 text-white px-2 py-1 rounded">Xóa</button>
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="flex justify-center mt-4 space-x-2">
                {[...Array(totalPages)].map((_, idx) => (
                    <button
                        key={idx}
                        className={`px-3 py-1 rounded ${currentPage === idx + 1 ? 'bg-blue-500 text-white' : 'bg-gray-200'}`}
                        onClick={() => setCurrentPage(idx + 1)}
                    >
                        {idx + 1}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default QuanLySinhVien;
