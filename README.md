# BaDun Book Store

Frontend của nhà sách BaDun, gồm cửa hàng dành cho khách hàng và khu vực quản trị. Ứng dụng gọi API của hai dịch vụ Identity và Commerce qua cùng một gateway.

- **Khách hàng** có thể tìm sách, lọc theo thể loại và khoảng giá, xem đánh giá, lưu sách yêu thích, quản lý giỏ hàng, áp dụng mã giảm giá và theo dõi đơn hàng.
- **Quản trị viên** có thể xem báo cáo, quản lý danh mục, sách, tồn kho, đơn hàng, khuyến mãi và tài khoản người dùng.

## Tech Stack

| Công nghệ | Vai trò |
| --- | --- |
| React 19, React DOM, TypeScript 7 | Xây dựng giao diện và kiểm tra kiểu dữ liệu |
| Vite 8 | Chạy máy chủ phát triển và tạo bản build |
| React Router DOM 7 | Điều hướng và kiểm tra quyền truy cập theo route |
| Redux Toolkit, React Redux | Quản lý thông tin người dùng và trạng thái phiên đăng nhập |
| Axios | Gọi API, gắn access token và làm mới phiên |
| React Hook Form, Zod, `@hookform/resolvers` | Quản lý biểu mẫu và kiểm tra dữ liệu đầu vào |
| Tailwind CSS 4, CSS, Base UI | Bố cục, giao diện và các thành phần tương tác |
| Font Awesome Free | Biểu tượng giao diện và mạng xã hội |
| Oxlint | Kiểm tra mã nguồn |

## Setup

### Yêu cầu

- Node.js 20.19.x hoặc từ 22.12.0 trở lên và npm.
- Backend BaDun đang chạy. Nếu chạy backend bằng Docker Compose, thực hiện lệnh dưới đây trong thư mục `bookstore-microservices` sau khi cấu hình `.env` của backend.

```bash
docker compose up --build -d
```

Khi gateway sẵn sàng, endpoint kiểm tra sức khỏe trả về `{"status":"ok"}`. [Kiểm tra gateway](http://127.0.0.1:8080/api/v1/health)

### Chạy frontend

Tạo `.env` theo mục [Environment Variables](#environment-variables). Chạy các lệnh sau trong thư mục gốc chứa `package.json`.

```bash
npm install
npm run dev
```

Mở địa chỉ Vite in trong terminal. Cổng mặc định là `5173`. [Mở cửa hàng](http://localhost:5173)

### Kiểm tra và build

```bash
npm run lint
npm run build
npm run preview
```

- `npm run lint` chạy Oxlint.
- `npm run build` kiểm tra TypeScript bằng `tsc -b` rồi tạo bản build trong `dist/`.
- `npm run preview` phục vụ bản build vừa tạo để kiểm tra trên máy local.

### Trang khách hàng

| Đường dẫn | Chức năng |
| --- | --- |
| `/` | Trang chủ, sách mới, sách bán chạy và các kệ sách theo thể loại |
| `/?q=...`, `/?categoryId=...`, `/?collection=...` | Tìm kiếm và xem danh sách sách. Bộ lọc, sắp xếp và phân trang dùng tham số URL |
| `/books/:id`, `/books/:id?tab=reviews` | Chi tiết sách, sách liên quan và đánh giá. Backend kiểm tra quyền gửi đánh giá |
| `/login`, `/login?mode=register`, `/login?mode=forgot` | Đăng nhập, đăng ký và đặt lại mật khẩu bằng OTP qua email |
| `/checkout` | Kiểm tra đơn, áp dụng mã giảm giá và đặt hàng thanh toán khi nhận hàng (COD) |
| `/orders`, `/orders/:id` | Xem lịch sử, chi tiết và hủy đơn khi backend cho phép |
| `/profile`, `/profile?mode=password` | Cập nhật hồ sơ, địa chỉ nhận hàng và đổi mật khẩu |

Mở **Yêu thích** hoặc **Giỏ hàng** từ biểu tượng trên thanh đầu trang. Cả hai hiển thị trong hộp thoại. Khi khách chưa đăng nhập chọn một thao tác cần tài khoản, ứng dụng chuyển đến trang đăng nhập.

**Phạm vi thanh toán hiện tại** gồm COD và mã giảm giá. MoMo, ZaloPay, thêm địa chỉ vào sổ địa chỉ và yêu cầu hóa đơn điện tử hiện thông báo “Đang trong quá trình hoàn thiện”.

### Trang quản trị

Các route dưới đây yêu cầu tài khoản có `role` là `ADMIN`.

| Đường dẫn | Chức năng |
| --- | --- |
| `/admin` | Doanh thu, đơn hàng, sách đã bán, khách hàng mới, sách bán chạy và tình trạng tồn kho theo khoảng ngày |
| `/admin/categories` | Tìm kiếm, thêm, sửa và xóa danh mục chưa có sách |
| `/admin/books` | Tìm kiếm, lọc, xem chi tiết, thêm, sửa và xóa sách hoặc ngừng kinh doanh |
| `/admin/inventory` | Tra cứu theo tên sách hoặc ISBN, điều chỉnh tồn kho, ngưỡng cảnh báo và giá |
| `/admin/orders` | Tìm đơn, lọc theo trạng thái, xem chi tiết và cập nhật theo các bước backend cho phép |
| `/admin/promotions` | Quản lý mã giảm theo phần trăm hoặc số tiền, thời hạn và giới hạn lượt dùng. Mã đã dùng chỉ được tắt |
| `/admin/users` | Tìm tài khoản, lọc theo vai trò và trạng thái, xem số đơn hàng, khóa hoặc mở khóa tài khoản khác |

### Phiên đăng nhập

Quản trị viên đăng nhập từ `/login` sẽ đến `/admin`. Khách hàng về trang chủ. Nếu truy cập trực tiếp một trang cần đăng nhập, người dùng có thể quay lại trang đó sau khi xác thực.

Ứng dụng giữ token trong bộ nhớ. Khi API trả về `401` cho yêu cầu có phiên hợp lệ, Axios thử làm mới phiên và gửi lại yêu cầu một lần. Tải lại toàn bộ trang sẽ xóa phiên trong bộ nhớ và yêu cầu đăng nhập lại để truy cập các trang được bảo vệ.

## Environment Variables

Sao chép `.env.example` thành `.env` ở thư mục gốc của frontend nếu chưa có file này.

```bash
cp .env.example .env
```

Trên PowerShell, dùng `Copy-Item .env.example .env`. Ví dụ cấu hình khi gateway chạy trên cùng máy.

```env
VITE_API_BASE_URL=http://127.0.0.1:8080
```

- Dùng URL gốc của gateway. Các endpoint trong [endpoints.ts](./src/services/endpoints.ts) đã có tiền tố `/api/v1`.
- Backend cần cho phép đúng origin của frontend trong `CORS_ALLOWED_ORIGINS`. Ví dụ, nếu truy cập Vite bằng cả hai tên máy, đặt `CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173` trong cấu hình backend.
- Khởi động lại Vite sau khi sửa `.env`. Nếu đổi URL cho bản triển khai, chạy lại `npm run build`.
- Biến `VITE_*` xuất hiện trong mã chạy trên trình duyệt. Chỉ dùng biến này cho URL API công khai. Cấu hình tài khoản quản trị và dịch vụ gửi OTP ở backend.

Gateway cung cấp tài liệu API của Identity và Commerce. [Swagger UI](http://127.0.0.1:8080/swagger-ui/index.html)

## Folder Structure

Mỗi thư mục trong `src/features` tập trung vào một nhóm nghiệp vụ. Các trang trong `src/pages` kết hợp bố cục và component của từng feature. Service của mỗi feature dùng chung Axios client.

| Thư mục hoặc file | Nội dung |
| --- | --- |
| `src/main.tsx`, `src/App.tsx` | Điểm khởi động React và bộ định tuyến ứng dụng |
| `src/app` | Redux store, React Redux Provider và BrowserRouter |
| `src/assets` | Ảnh, phông chữ và biểu tượng dùng chung |
| `src/components` | Bố cục trong `layout` và thành phần giao diện dùng chung trong `ui` |
| `src/constants` | Hằng số và đường dẫn trong `routes.ts` |
| `src/features/client` | `auth`, `books`, `cart`, `checkout`, `orders`, `profile` |
| `src/features/admin` | `dashboard`, `categories`, `books`, `inventory`, `orders`, `promotions`, `users` |
| `src/hooks` | Hook dùng chung, gồm `useRequest` để tải dữ liệu và hủy yêu cầu cũ |
| `src/pages` | Màn hình theo route, chia thành `client` và `admin` |
| `src/routes` | `AppRoutes.tsx` kết hợp các route khách hàng và quản trị |
| `src/services` | Axios client, interceptor và cấu hình endpoint |
| `src/styles` | Biến CSS, kiểu dùng chung và giao diện riêng cho `client`, `admin` |
| `src/utils` | Hàm định dạng giá và chuyển trạng thái đơn hàng thành nhãn tiếng Việt |

## Gitflow

1. Cập nhật nhánh `dev` và tạo nhánh riêng cho công việc. Ví dụ với thay đổi giao diện cửa hàng.

   ```bash
   git switch dev
   git pull --ff-only origin dev
   git switch -c ThienBao/feature/footer_links
   ```

2. Kiểm tra thay đổi, chạy lint và build, rồi commit với thông điệp rõ ràng.

   ```bash
   git status --short
   npm run lint
   npm run build
   git add src/components/layout/StoreFooter.tsx
   git commit -m "feat(storefront): update footer links"
   ```

3. Push nhánh và tạo pull request vào `dev`. Mô tả thay đổi và các bước đã kiểm tra.

   ```bash
   git push -u origin ThienBao/feature/footer_links
   ```

4. Merge vào `dev` sau khi review và các bước kiểm tra đều đạt.
