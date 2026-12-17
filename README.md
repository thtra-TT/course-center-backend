# Course Center Backend

Backend Node.js + Express cung cấp thông tin trung tâm tin học và các khóa học (dữ liệu khai báo bằng mảng).

## Chạy local

```bash
npm install
npm start
```

Server chạy tại http://localhost:3000

## API

| Method | Endpoint | Mô tả |
|--------|----------|-------|
| GET | `/health` | Kiểm tra trạng thái server |
| GET | `/api/center` | Thông tin trung tâm |
| GET | `/api/courses` | Danh sách khóa học (`?status=true` chỉ lấy khóa đang mở) |
| GET | `/api/courses/:id` | Chi tiết khóa học, 404 nếu không tồn tại |
| GET | `/api/courses/search?name=React` | Tìm theo tên, không phân biệt hoa/thường |

## Đẩy lên GitHub

```bash
git init
git add .
git commit -m "Course center backend"
git branch -M main
git remote add origin https://github.com/<ten-ban>/course-center-backend.git
git push -u origin main
```

## Triển khai lên Render

1. Vào https://render.com, đăng nhập bằng GitHub, chọn **New > Web Service**.
2. Chọn repository vừa đẩy lên.
3. Cấu hình: Runtime `Node`, Build Command `npm install`, Start Command `npm start`.
4. Chọn gói **Free**, bấm **Create Web Service**.
5. Khi deploy xong, thử `https://<ten-service>.onrender.com/health`.

Lưu ý: gói Free của Render sẽ "ngủ" sau một thời gian không dùng, lần gọi đầu có thể chậm 30–60 giây.

## Link nộp bài

- GitHub: _(điền link)_
- Backend: _(điền link Render)_
# course-center-backend
