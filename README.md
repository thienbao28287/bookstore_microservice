# BaDun Book Store

Frontend nhà sách BaDun gồm cửa hàng cho khách hàng và trang tổng quan cho quản trị viên.

- **Khách hàng** có thể tìm và lọc sách, xem chi tiết, lưu sách yêu thích, quản lý giỏ hàng, đặt hàng COD, theo dõi hoặc hủy đơn, đánh giá sách và cập nhật hồ sơ.
- **Quản trị viên** có thể xem doanh thu, đơn hàng, sách bán chạy, khách hàng mới và cảnh báo tồn kho theo khoảng ngày. Các mục quản trị khác trên thanh bên đang tạm khóa.

## Tech Stack

- **React 19, TypeScript 7, Vite 8** cho giao diện và quá trình build.
- **React Router DOM** cho điều hướng và kiểm tra quyền truy cập.
- **Redux Toolkit, React Redux** cho trạng thái đăng nhập.
- **Axios** cho các yêu cầu API và làm mới phiên đăng nhập.
- **React Hook Form, Zod** cho biểu mẫu và kiểm tra dữ liệu.
- **Tailwind CSS 4, Base UI, Font Awesome Free** cho giao diện và icon.
- **Oxlint** cho kiểm tra mã nguồn.

## Setup

Cần Node.js 20.19.x hoặc từ 22.12.0 trở lên, npm và backend nhà sách đang chạy. Kiểm tra [API gateway](http://127.0.0.1:8080/api/v1/health) trước khi mở cửa hàng.

Tạo file `.env` theo mục [Environment Variables](#environment-variables), rồi chạy từ thư mục gốc của frontend.

```bash
npm install
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal, mặc định là [http://localhost:5173](http://localhost:5173).

| Đường dẫn | Chức năng |
| --- | --- |
| `/`, `/books/:id` | Trang chủ và chi tiết sách |
| `/login`, `/login?mode=register`, `/login?mode=forgot` | Đăng nhập, đăng ký và quên mật khẩu |
| `/checkout` | Đặt hàng và thanh toán khi nhận hàng |
| `/orders`, `/orders/:id` | Lịch sử và chi tiết đơn hàng |
| `/profile`, `/profile?mode=password` | Hồ sơ và đổi mật khẩu |
| `/admin` | Tổng quan quản trị, yêu cầu quyền `ADMIN` |

Sau khi đăng nhập, tài khoản `ADMIN` vào thẳng `/admin`. Khách hàng về trang chủ hoặc quay lại trang đã yêu cầu đăng nhập. Phiên đăng nhập lưu trong bộ nhớ, nên tải lại trang sẽ kết thúc phiên trên trình duyệt.

Kiểm tra mã nguồn và tạo bản build trong `dist/`.

```bash
npm run lint
npm run build
npm run preview
```

## Environment Variables

Sao chép `.env.example` thành `.env` ở thư mục gốc. Với backend local, đặt địa chỉ gateway như sau.

```env
VITE_API_BASE_URL=http://127.0.0.1:8080
```

Các endpoint đã có tiền tố `/api/v1`. Backend cần cho phép origin của Vite trong `CORS_ALLOWED_ORIGINS`, ví dụ `http://localhost:5173`. Khởi động lại Vite sau khi đổi `.env`.

Xem hợp đồng API của Identity và Commerce trên [Swagger UI](http://127.0.0.1:8080/swagger-ui/index.html#/). Tài khoản quản trị và kênh gửi OTP qua email được cấu hình ở backend. Biến `VITE_*` được đưa vào mã chạy trên trình duyệt, vì vậy chỉ dùng cho thông tin công khai.

## Folder Structure

| Thư mục | Nội dung |
| --- | --- |
| `src/app` | Redux store và provider cấp ứng dụng |
| `src/assets` | Ảnh, phông chữ và icon dùng chung trong `icons/index.ts` |
| `src/components` | Component giao diện trong `ui` và bố cục trong `layout` |
| `src/constants` | Hằng số dùng chung, gồm đường dẫn trong `routes.ts` |
| `src/features/client` | Xác thực, sách, giỏ hàng, thanh toán, đơn hàng và hồ sơ |
| `src/features/admin` | Báo cáo tổng quan và component bảng tồn kho |
| `src/hooks` | Hook dùng chung, gồm `useRequest` để tải dữ liệu |
| `src/pages` | Màn hình theo route, chia thành `client` và `admin` |
| `src/routes` | `AppRoutes.tsx` kết hợp hai nhóm route khách hàng và quản trị |
| `src/services` | Axios client, interceptor và danh sách endpoint |
| `src/styles` | Biến CSS, style dùng chung và style riêng cho `client`, `admin` |
| `src/utils` | Hàm định dạng giá và nhãn trạng thái đơn hàng |

## Gitflow

1. Cập nhật `dev` và tạo nhánh mới. Ví dụ với chức năng quản lý danh mục.

   ```bash
   git switch dev
   git pull --ff-only origin dev
   git switch -c ThienBao/feature/admin_categories
   ```

2. Chạy `npm run lint` và `npm run build`, sau đó commit với thông điệp rõ ràng, ví dụ `feat(admin): add category list`.
3. Push nhánh và tạo pull request vào `dev`.

   ```bash
   git push -u origin ThienBao/feature/admin_categories
   ```

4. Merge vào `dev` sau khi review và các bước kiểm tra đều đạt.
