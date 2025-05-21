import { useEffect, useState } from "react";
import { FaUser } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/LOGO_HOI.jpg";

// ✅ Component NavItem (đừng xóa!)
const NavItem = ({ to, label }) => (
    <Link
        to={to}
        className="hover:text-yellow-400 transition duration-300 font-medium"
    >
        {label}
    </Link>
);

const Navbar = () => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);
    const toggleUserMenu = () => setIsUserMenuOpen(!isUserMenuOpen);

    const handleLogout = () => {
        localStorage.removeItem("user");
        setUser(null);
        setIsUserMenuOpen(false);
        navigate("/dang-nhap");
    };

    return (
        <nav className="bg-blue-600 text-white p-4 shadow-md">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                {/* ✅ Logo và tiêu đề */}
                <Link to="/" className="flex items-center space-x-2">
                    <img
                        src={logo}
                        alt="Logo"
                        className="w-10 h-10 object-contain rounded-full"
                    />
                    <span className="text-2xl font-bold tracking-wide">
                        Quản Lý CTXH
                    </span>
                </Link>

                {/* ✅ Menu chính */}
                <div className="flex space-x-6 text-lg">
                    <NavItem to="/" label="Trang Chủ" />
                    <NavItem to="/quan-ly-tai-khoan" label="Quản Lý Tài Khoản" />
                    <NavItem to="/quan-ly-sinh-vien" label="Quản Lý Sinh Viên" />

                    <div className="relative">
                        <button className="text-lg" onClick={toggleDropdown}>
                            Quản Lý Ngày CTXH
                        </button>
                        {isDropdownOpen && (
                            <div className="absolute left-0 mt-2 w-48 bg-blue-500 shadow-lg rounded-md z-10">
                                <Link
                                    to="/quan-ly-ngay-ctxh"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className="block px-4 py-2 text-white hover:bg-blue-400"
                                >
                                    Ngày Công Tác
                                </Link>
                                <Link
                                    to="/tham-gia"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className="block px-4 py-2 text-white hover:bg-blue-400"
                                >
                                    Tham Gia
                                </Link>
                                <Link
                                    to="/hoat-dong"
                                    onClick={() => setIsDropdownOpen(false)}
                                    className="block px-4 py-2 text-white hover:bg-blue-400"
                                >
                                    Hoạt Động
                                </Link>
                            </div>
                        )}
                    </div>

                    <NavItem to="/thong-ke" label="Thống Kê" />
                </div>

                {/* ✅ User icon + tên + menu */}
                <div className="relative flex items-center space-x-2">
                    <button
                        className="text-white text-xl hover:text-yellow-400 transition"
                        onClick={toggleUserMenu}
                    >
                        <FaUser />
                    </button>

                    {user && (
                        <div className="text-sm font-medium text-yellow-300">
                            Xin chào, {user.name}  <span className="uppercase">{user.vaiTro}</span>
                        </div>
                    )}

                    {isUserMenuOpen && (
                        <div className="absolute right-0 mt-2 w-40 bg-white text-blue-600 rounded-lg shadow-lg z-10">
                            {!user ? (
                                <>
                                    <Link
                                        to="/dang-nhap"
                                        onClick={() => setIsUserMenuOpen(false)}
                                        className="block px-4 py-2 hover:bg-gray-100"
                                    >
                                        Đăng Nhập
                                    </Link>
                                    <Link
                                        to="/dang-ky"
                                        onClick={() => setIsUserMenuOpen(false)}
                                        className="block px-4 py-2 hover:bg-gray-100"
                                    >
                                        Đăng Ký
                                    </Link>
                                </>
                            ) : (
                                <button
                                    onClick={handleLogout}
                                    className="block w-full text-left px-4 py-2 hover:bg-gray-100"
                                >
                                    Đăng Xuất
                                </button>

                            )}
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
