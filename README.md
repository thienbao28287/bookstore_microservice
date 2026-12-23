# HDV Frontend Base

Dự án nền tảng dùng React, TypeScript, Vite, Tailwind CSS 4, React Router, Axios, Redux Toolkit, React Hook Form và Zod.

## Yêu cầu

- Node.js 20.19+ hoặc 22.12+ với một dòng Node.js được Vite hỗ trợ. Dự án đã được kiểm tra với Node.js 24.
- npm

## Cài đặt và chạy

```bash
npm ci
npm run dev
```

Mở đường dẫn Vite hiển thị trong terminal. Mặc định là `http://localhost:5173`.

## Biến môi trường

Nếu thiếu `.env`, sao chép `.env.example` thành `.env` trong thư mục gốc. Điền `VITE_API_BASE_URL` khi có địa chỉ backend. Trang Home chạy được với giá trị rỗng.

Biến bắt đầu bằng `VITE_` có thể xuất hiện trong mã gửi đến trình duyệt. Giữ khóa bí mật ở backend.

## Kiểm tra và build

```bash
npm run lint
npm run build
```

Kết quả build nằm trong `dist/`. Dùng `npm run preview` để xem bản build ở máy cục bộ.

## Cấu trúc mã nguồn

| Thư mục | Nội dung |
| --- | --- |
| `src/app` | Redux store và các provider cấp ứng dụng |
| `src/assets` | Ảnh, biểu tượng và phông chữ dùng trong mã nguồn |
| `src/components` | UI và layout dùng chung |
| `src/constants` | Các hằng số dùng chung, gồm đường dẫn route |
| `src/features` | Các module theo nghiệp vụ |
| `src/hooks` | React hooks dùng chung |
| `src/pages` | Màn hình tương ứng với route |
| `src/routes` | Cấu hình điều hướng |
| `src/services` | Axios instance và endpoint dùng chung |
| `src/styles` | CSS dùng chung khi cần |
| `src/types` | Kiểu dữ liệu dùng chung |
| `src/utils` | Hàm tiện ích dùng chung |
# bookstore_microservice
