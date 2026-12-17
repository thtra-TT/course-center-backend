const mongoose = require("mongoose");

// Bỏ dấu tiếng Việt để tìm kiếm không phân biệt hoa/thường và dấu
const normalize = (str) =>
  String(str)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();

const courseSchema = new mongoose.Schema(
  {
    id: { type: Number, required: true, unique: true }, // mã khóa học
    courseName: { type: String, required: true, trim: true },
    duration: { type: Number, required: true }, // giờ
    tuition: { type: Number, required: true }, // học phí
    description: { type: String, default: "" },
    status: { type: Boolean, default: true }, // true = đang mở lớp
    searchName: { type: String, select: false }, // tên đã bỏ dấu, dùng để tìm kiếm
  },
  { versionKey: false }
);

courseSchema.pre("validate", function (next) {
  this.searchName = normalize(this.courseName);
  next();
});

// Không trả _id về cho client, chỉ trả id (mã khóa học)
courseSchema.set("toJSON", {
  transform: (doc, ret) => {
    delete ret._id;
    delete ret.searchName;
    return ret;
  },
});

const Course = mongoose.model("Course", courseSchema);

module.exports = Course;
module.exports.normalize = normalize;