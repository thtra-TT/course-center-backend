const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors()); // cho phép frontend (React) gọi API sau này
app.use(express.json());

// ---------- Dữ liệu ----------
const center = {
  name: "Trung tâm Đào tạo Tin học TechViet",
  address: "123 Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức, TP. Hồ Chí Minh",
  phone: "028 1234 5678",
  email: "contact@techviet.edu.vn",
};

const courses = [
  { id: 1, courseName: "Lập trình Web với HTML, CSS, JavaScript", duration: 60, tuition: 3500000, description: "Nền tảng xây dựng giao diện web responsive từ cơ bản đến nâng cao.", status: true },
  { id: 2, courseName: "ReactJS Căn bản", duration: 45, tuition: 4200000, description: "Xây dựng ứng dụng một trang (SPA) với React, Hooks và React Router.", status: true },
  { id: 3, courseName: "Node.js và Express", duration: 48, tuition: 4500000, description: "Xây dựng RESTful API với Node.js, Express và triển khai lên Internet.", status: true },
  { id: 4, courseName: "MongoDB cho lập trình viên", duration: 30, tuition: 3000000, description: "Thiết kế dữ liệu NoSQL, truy vấn và Mongoose.", status: false },
  { id: 5, courseName: "Python cơ bản", duration: 40, tuition: 3200000, description: "Làm quen lập trình với Python, xử lý dữ liệu và viết script tự động.", status: true },
  { id: 6, courseName: "Fullstack MERN", duration: 90, tuition: 9800000, description: "Kết hợp MongoDB, Express, React, Node.js để làm dự án hoàn chỉnh.", status: false },
];

// ---------- Hàm tiện ích ----------
// Bỏ dấu tiếng Việt để tìm kiếm thuận tiện hơn
const normalize = (str) =>
  String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();

// ---------- Routes ----------
app.get("/", (req, res) => {
  res.json({
    message: "Course Center API",
    endpoints: [
      "GET /health",
      "GET /api/center",
      "GET /api/courses?status=true",
      "GET /api/courses/search?name=React",
      "GET /api/courses/:id",
    ],
  });
});

// Chức năng 1: kiểm tra trạng thái server
app.get("/health", (req, res) => {
  res.json({ status: "ok", message: "Server đang hoạt động", time: new Date().toISOString() });
});

// Chức năng 2: thông tin trung tâm
app.get("/api/center", (req, res) => {
  res.json(center);
});

// Chức năng 5: tìm kiếm (phải khai báo TRƯỚC /api/courses/:id)
app.get("/api/courses/search", (req, res) => {
  const { name } = req.query;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ message: "Vui lòng nhập tham số name, ví dụ: /api/courses/search?name=React" });
  }
  const keyword = normalize(name);
  const result = courses.filter((c) => normalize(c.courseName).includes(keyword));
  res.json({ count: result.length, data: result });
});

// Chức năng 3: danh sách khóa học (lọc ?status=true / false)
app.get("/api/courses", (req, res) => {
  const { status } = req.query;
  let result = courses;
  if (status !== undefined) {
    if (status !== "true" && status !== "false") {
      return res.status(400).json({ message: "Tham số status chỉ nhận true hoặc false" });
    }
    result = courses.filter((c) => c.status === (status === "true"));
  }
  res.json({ count: result.length, data: result });
});

// Chức năng 4: chi tiết khóa học
app.get("/api/courses/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ message: "Mã khóa học không hợp lệ" });
  }
  const course = courses.find((c) => c.id === id);
  if (!course) {
    return res.status(404).json({ message: `Không tìm thấy khóa học có mã ${id}` });
  }
  res.json(course);
});

// 404 cho đường dẫn không tồn tại
app.use((req, res) => {
  res.status(404).json({ message: "Đường dẫn không tồn tại" });
});

app.listen(PORT, () => {
  console.log(`Server đang chạy tại cổng ${PORT}`);
});
