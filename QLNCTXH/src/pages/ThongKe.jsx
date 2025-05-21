import axios from "axios";
import {
    ArcElement,
    BarElement,
    CategoryScale,
    Chart as ChartJS,
    Legend,
    LinearScale,
    Title,
    Tooltip,
} from "chart.js";
import { useEffect, useState } from "react";
import { Bar, Pie } from "react-chartjs-2";

ChartJS.register(Title, Tooltip, Legend, ArcElement, BarElement, CategoryScale, LinearScale);

const ThongKe = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const rowsPerPage = 10;

    // Lấy vai trò người dùng từ localStorage
    const role = (localStorage.getItem("vaiTro") || "").toUpperCase();

    // Chỉ cho phép ADMIN, GIANGVIEN xem, SINHVIEN không xem được
    const isAllowed = role === "ADMIN" || role === "GIANGVIEN";

    useEffect(() => {
        if (!isAllowed) {
            setLoading(false);
            return;
        }

        axios
            .get("http://localhost:8082/api/thongke/thongke")
            .then((response) => {
                const dataWithStatus = response.data.map((entry) => {
                    const trangThai = entry.soNgayThamGia >= 5 ? "Đạt" : "Không đạt";
                    return {
                        ...entry,
                        trangThai,
                    };
                });
                setData(dataWithStatus);
                setLoading(false);
            })
            .catch((error) => {
                console.error("Có lỗi khi lấy dữ liệu thống kê:", error);
                setLoading(false);
            });
    }, [isAllowed]);

    if (loading) return <div>Đang tải dữ liệu...</div>;

    if (!isAllowed)
        return (
            <div className="text-center text-red-600 mt-10 text-xl font-semibold">
                Bạn không có quyền truy cập trang này!
            </div>
        );

    const pieData = {
        labels: ['Đạt', 'Không đạt'],
        datasets: [
            {
                data: [
                    data.filter(item => item.trangThai === 'Đạt').length,
                    data.filter(item => item.trangThai === 'Không đạt').length
                ],
                backgroundColor: ['#36A2EB', '#FF6384'],
            }
        ]
    };

    const generateColors = (count) => {
        const colors = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
            '#9966FF', '#FF9F40', '#00A8A8', '#A52A2A',
            '#2E8B57', '#D2691E', '#8A2BE2', '#DC143C'
        ];
        return Array.from({ length: count }, (_, i) => colors[i % colors.length]);
    };

    const barData = {
        labels: data.map(entry => entry.maSinhVien),
        datasets: [
            {
                label: 'Tổng Ngày Tham Gia',
                data: data.map(entry => entry.soNgayThamGia),
                backgroundColor: generateColors(data.length),
                borderColor: generateColors(data.length),
                borderWidth: 1,
            }
        ]
    };

    const startIndex = (currentPage - 1) * rowsPerPage;
    const currentRows = data.slice(startIndex, startIndex + rowsPerPage);
    const totalPages = Math.ceil(data.length / rowsPerPage);

    return (
        <div className="container mx-auto p-6">
            <h2 className="text-3xl font-bold mb-6 text-center">Thống Kê Ngày Công Tác Xã Hội</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                <div className="bg-white shadow rounded-xl p-4">
                    <h3 className="text-xl font-semibold mb-4">Trạng Thái Tham Gia</h3>
                    <Pie data={pieData} width={200} height={200} />
                </div>

                <div className="bg-white shadow rounded-xl p-4">
                    <h3 className="text-xl font-semibold mb-4">Ngày Công Tác Của Mỗi Sinh Viên</h3>
                    <Bar data={barData} />
                </div>
            </div>

            <div className="bg-white shadow rounded-xl p-4">
                <h3 className="text-xl font-semibold mb-4">Bảng Thống Kê</h3>
                <table className="min-w-full text-center border border-gray-300">
                    <thead className="bg-gray-200">
                        <tr>
                            <th className="py-2 px-4 border">Sinh Viên</th>
                            <th className="py-2 px-4 border">Tổng Ngày Tham Gia</th>
                            <th className="py-2 px-4 border">Trạng Thái</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentRows.map((entry, index) => (
                            <tr key={index} className="border-t">
                                <td className="py-2 px-4 border">{entry.maSinhVien}</td>
                                <td className="py-2 px-4 border">{entry.soNgayThamGia} ngày</td>
                                <td className="py-2 px-4 border">{entry.trangThai}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                <div className="flex justify-center items-center gap-2 mt-4">
                    <button
                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300"
                    >
                        Trước
                    </button>
                    <span className="px-4">Trang {currentPage} / {totalPages}</span>
                    <button
                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300"
                    >
                        Sau
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ThongKe;
