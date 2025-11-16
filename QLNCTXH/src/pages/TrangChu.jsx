import { motion } from "framer-motion";
import Slider from "react-slick";
import "slick-carousel/slick/slick-theme.css";
import "slick-carousel/slick/slick.css";
import activity1 from "../assets/1.jpg";
import activity2 from "../assets/2.jpg";
import activity3 from "../assets/3.jpeg";
import logoImg from "../assets/logo.jpg";

const activities = [
    {
        title: "Tình nguyện mùa hè xanh",
        description: "Sinh viên tham gia các hoạt động giúp đỡ cộng đồng tại vùng sâu vùng xa.",
        image: activity1,
        link: "#"
    },
    {
        title: "Hiến máu nhân đạo",
        description: "Chương trình hiến máu cứu người được tổ chức định kỳ mỗi học kỳ.",
        image: activity2,
        link: "#"
    },
    {
        title: "Vì cộng đồng",
        description: "Các hoạt động vệ sinh môi trường, tuyên truyền bảo vệ sức khỏe cho người dân.",
        image: activity3,
        link: "#"
    },

    {
        title: "Vì cộng đồng",
        description: "Các hoạt động vệ sinh môi trường, tuyên truyền bảo vệ sức khỏe cho người dân.",
        image: activity3,
        link: "#"
    },
];

const TrangChu = () => {
    const settings = {
        dots: true,
        infinite: true,
        speed: 800,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: true,
        autoplaySpeed: 4000,
        arrows: true,
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-500 to-purple-600 flex flex-col items-center justify-start pt-24 px-6">
            {/* 🌟 Phần giới thiệu hệ thống */}
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1 }}
                className="bg-white w-full max-w-4xl rounded-3xl shadow-xl p-10 text-center mb-20"
            >
                <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800 leading-tight">
                    Đồng hành cùng sinh viên<br />trên hành trình vì cộng đồng
                </h1>
                <p className="text-lg text-gray-600 mt-4">
                    Ghi nhận, theo dõi và tôn vinh các hoạt động công tác xã hội của sinh viên.
                </p>
                <motion.img
                    src={logoImg}
                    alt="Công tác xã hội"
                    className="rounded-xl my-6 mx-auto w-52 h-52 object-cover shadow-md"
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 1, delay: 0.3 }}
                />
                <button className="mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-3 rounded-lg shadow-lg transition">
                    Bắt đầu ngay
                </button>
            </motion.div>

            {/* 💡 Các hoạt động tiêu biểu */}
            <div className="w-full max-w-5xl">
                <h2 className="text-3xl sm:text-4xl font-bold text-white text-center mb-8">
                    Các hoạt động tiêu biểu
                </h2>
                <Slider {...settings}>
                    {activities.map((item, index) => (
                        <div key={index}>
                            <motion.div
                                className="bg-white rounded-2xl overflow-hidden shadow-xl mx-6"
                                whileHover={{ scale: 1.02 }}
                                transition={{ duration: 0.3 }}
                            >
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-64 sm:h-72 object-cover"
                                />
                                <div className="p-6 text-left">
                                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{item.title}</h3>
                                    <p className="text-gray-600 mb-4 text-md">{item.description}</p>
                                    <a
                                        href={item.link}
                                        className="text-blue-600 hover:underline font-semibold"
                                    >
                                        Xem thêm →
                                    </a>
                                </div>
                            </motion.div>
                        </div>
                    ))}
                </Slider>
            </div>
        </div>
    );
};

export default TrangChu;
