require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const Course = require("./models/Course");
const { normalize } = Course;
const seedCourses = require("./data/courses");

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/course_center";

app.use(cors()); // cho phép frontend (React) gọi API
app.use(express.json());

const center = {
  name: "Trung tâm Đào tạo Tin học TechViet",
  address: "123 Võ Văn Ngân, Phường Linh Chiểu, TP. Thủ Đức, TP. Hồ Chí Minh",
  phone: "028 1234 5678",
  email: "contact@techviet.edu.vn",
};

// Bọc handler async để lỗi DB được chuyển sang middleware xử lý lỗi
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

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
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({
    status: "ok",
    message: "Server đang hoạt động",
    database: dbConnected ? "connected" : "disconnected",
    time: new Date().toISOString(),
  });
});

// Chức năng 2: thông tin trung tâm
app.get("/api/center", (req, res) => {
  res.json(center);
});

// Chức năng 5: tìm kiếm (phải khai báo TRƯỚC /api/courses/:id)
app.get(
  "/api/courses/search",
  wrap(async (req, res) => {
    const { name } = req.query;
    if (!name || !String(name).trim()) {
      return res.status(400).json({ message: "Vui lòng nhập tham số name, ví dụ: /api/courses/search?name=React" });
    }
    const keyword = normalize(name).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // escape regex
    const data = await Course.find({ searchName: { $regex: keyword } }).sort({ id: 1 });
    res.json({ count: data.length, data });
  })
);

// Chức năng 3: danh sách khóa học (lọc ?status=true / false)
app.get(
  "/api/courses",
  wrap(async (req, res) => {
    const { status } = req.query;
    const filter = {};
    if (status !== undefined) {
      if (status !== "true" && status !== "false") {
        return res.status(400).json({ message: "Tham số status chỉ nhận true hoặc false" });
      }
      filter.status = status === "true";
    }
    const data = await Course.find(filter).sort({ id: 1 });
    res.json({ count: data.length, data });
  })
);

// Chức năng 4: chi tiết khóa học
app.get(
  "/api/courses/:id",
  wrap(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ message: "Mã khóa học không hợp lệ" });
    }
    const course = await Course.findOne({ id });
    if (!course) {
      return res.status(404).json({ message: `Không tìm thấy khóa học có mã ${id}` });
    }
    res.json(course);
  })
);

// 404 cho đường dẫn không tồn tại
app.use((req, res) => {
  res.status(404).json({ message: "Đường dẫn không tồn tại" });
});

// Xử lý lỗi chung
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Lỗi server" });
});

// ---------- Khởi động ----------
async function start() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Đã kết nối MongoDB:", mongoose.connection.host, "| DB:", mongoose.connection.name);
    if ((await Course.countDocuments()) === 0) {
      await Course.create(seedCourses);
      console.log(`Đã nạp ${seedCourses.length} khóa học mẫu`);
    }

    app.listen(PORT, () => console.log(`Server đang chạy tại cổng ${PORT}`));
  } catch (err) {
    console.error("Không thể kết nối MongoDB:", err.message);
    process.exit(1);
  }
}

start();