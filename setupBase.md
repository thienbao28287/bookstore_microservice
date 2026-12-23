# II. PHẦN 1: CÀI ĐẶT VÀ DỰNG BASE PROJECT FRONTEND

## 1. Mục tiêu

Base Project là nền móng ban đầu của dự án Frontend. Base cần giúp các thành viên thống nhất cách tổ chức mã nguồn, vị trí đặt file, cách cấu hình thư viện và quy tắc làm việc.

Sau khi hoàn thành, dự án cần:

- Khởi chạy và build được.
- Sử dụng React + TypeScript + Vite.
- Có cấu hình Tailwind CSS.
- Có React Router để quản lý route.
- Có Axios instance và endpoint tập trung.
- Có Redux Toolkit và Provider để sẵn sàng quản lý global state.
- Có cấu trúc Feature-based.
- Có `.env.example`, `.gitignore` và README.
- Không hardcode API URL hoặc đưa secret vào mã nguồn frontend.

## 2. Công nghệ sử dụng

- **Vite**: công cụ khởi tạo và build dự án.
- **React + TypeScript**: xây dựng giao diện và kiểm soát kiểu dữ liệu.
- **Tailwind CSS**: styling.
- **React Router DOM**: quản lý điều hướng.
- **Axios**: gọi API.
- **Redux Toolkit + React Redux**: quản lý global state khi cần.
- **React Hook Form + Zod + `@hookform/resolvers`**: xử lý và kiểm tra dữ liệu form.

> Không bắt buộc sử dụng Redux cho mọi state. State chỉ phục vụ một component hoặc một nhóm component nhỏ nên ưu tiên `useState`, `useReducer` hoặc Context phù hợp.

## 3. Bước 1: Khởi tạo React + TypeScript bằng Vite

Chạy lệnh:

```bash
npm create vite@latest hit-fe-base -- --template react-ts
cd hit-fe-base
npm install
```

Nếu dùng tên dự án khác, thay `hit-fe-base` bằng tên tương ứng.

Khởi chạy thử:

```bash
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal, mặc định thường là `http://localhost:5173`.

## 4. Bước 2: Cài đặt các thư viện nền tảng

Cài các thư viện dùng chung:

```bash
npm install react-router-dom axios @reduxjs/toolkit react-redux react-hook-form zod @hookform/resolvers
```

Cài Tailwind CSS phiên bản 4 cho Vite:

```bash
npm install tailwindcss @tailwindcss/vite
```

Ý nghĩa các thư viện:

| Thư viện              | Trách nhiệm                              |
| --------------------- | ---------------------------------------- |
| `react-router-dom`    | Khai báo và điều hướng route             |
| `axios`               | Gửi HTTP request và cấu hình interceptor |
| `@reduxjs/toolkit`    | Tạo Redux store và slice                 |
| `react-redux`         | Kết nối Redux với React                  |
| `react-hook-form`     | Quản lý form                             |
| `zod`                 | Khai báo schema và validate dữ liệu      |
| `@hookform/resolvers` | Kết nối Zod với React Hook Form          |
| `tailwindcss`         | Cung cấp utility classes để styling      |
| `@tailwindcss/vite`   | Tích hợp Tailwind CSS 4 với Vite         |

> Chỉ cài thêm thư viện khác khi dự án thực sự cần. Không cài package chỉ để dự phòng nếu chưa có mục đích sử dụng.

## 5. Bước 3: Cấu hình Tailwind CSS 4

Mở `vite.config.ts`, thêm plugin Tailwind CSS:

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

Trong `src/index.css`, khai báo:

```css
@import "tailwindcss";
```

Đảm bảo `src/main.tsx` import file CSS:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
```

> Tailwind CSS 4 với Vite sử dụng package `@tailwindcss/vite` và cú pháp `@import "tailwindcss";`. Không áp dụng máy móc cấu hình `tailwind.config.js`, `postcss.config.js` và ba directive `@tailwind` của Tailwind CSS 3 cho cấu hình mặc định này.

## 6. Bước 4: Dọn mã nguồn mặc định của Vite

Xóa nội dung demo không sử dụng, ví dụ:

- Nội dung mẫu trong `App.tsx`.
- `src/App.css` nếu không còn import hoặc sử dụng.
- Logo và tài nguyên demo của Vite/React nếu không cần.

Không xóa các file cấu hình cần thiết của Vite, TypeScript hoặc package manager.

Sau khi dọn, giữ `App.tsx`, `main.tsx` và file CSS đầu vào để làm điểm khởi chạy ứng dụng.

## 7. Bước 5: Tạo cấu trúc thư mục Feature-based

Cấu trúc đề xuất:

```text
hit-fe-base/
├── public/
├── src/
│   ├── app/
│   │   ├── providers.tsx
│   │   └── store.ts
│   ├── assets/
│   │   ├── fonts/
│   │   ├── icons/
│   │   └── images/
│   ├── components/
│   │   ├── layout/
│   │   └── ui/
│   ├── constants/
│   │   ├── routes.ts
│   │   └── storageKeys.ts
│   ├── features/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── types/
│   │   ├── cart/
│   │   │   ├── components/
│   │   │   ├── services/
│   │   │   └── types/
│   │   └── products/
│   │       ├── components/
│   │       ├── services/
│   │       └── types/
│   ├── hooks/
│   ├── pages/
│   ├── routes/
│   │   └── AppRoutes.tsx
│   ├── services/
│   │   ├── apiClient.ts
│   │   └── endpoints.ts
│   ├── styles/
│   │   └── global.css
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── tsconfig.json
└── vite.config.ts
```

Quy tắc:

- Chỉ tạo thư mục và file phù hợp với phạm vi dự án.
- Khi dựng base theo yêu cầu, tạo các thư mục gốc đã thống nhất.
- Chỉ đặt `.gitkeep` trong thư mục chưa có file thực tế để Git theo dõi thư mục rỗng.
- Không tạo `.gitkeep` trong thư mục đã có file.
- Khi thêm file thực tế đầu tiên vào một thư mục, xóa `.gitkeep` trong thư mục đó.
- Không bắt buộc tạo sẵn các feature mẫu nếu dự án chưa có nghiệp vụ tương ứng; có thể tạo cấu trúc feature khi bắt đầu triển khai nghiệp vụ.

## 8. Bước 6: Cấu hình Redux Store và Providers

Tạo `src/app/store.ts`:

```ts
import { configureStore } from "@reduxjs/toolkit";

export const store = configureStore({
  reducer: {},
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

Tạo `src/app/providers.tsx`:

```tsx
import type { ReactNode } from "react";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import { store } from "./store";

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  return (
    <Provider store={store}>
      <BrowserRouter>{children}</BrowserRouter>
    </Provider>
  );
}
```

`store.ts` là nơi cấu hình Redux store. `providers.tsx` tập trung các provider cấp ứng dụng, tránh bọc provider rải rác trong nhiều component.

Nếu dự án chưa cần Redux, có thể bỏ Redux Provider và chỉ giữ những provider thực sự sử dụng.

## 9. Bước 7: Cấu hình Route

Tạo `src/constants/routes.ts`:

```ts
export const ROUTES = {
  HOME: "/",
  LOGIN: "/login",
  PRODUCTS: "/products",
  PRODUCT_DETAIL: "/products/:id",
} as const;
```

Tạo `src/routes/AppRoutes.tsx`:

```tsx
import { Route, Routes } from "react-router-dom";
import { ROUTES } from "../constants/routes";
import { HomePage } from "../pages/HomePage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path={ROUTES.HOME} element={<HomePage />} />
    </Routes>
  );
}
```

Tạo `src/pages/HomePage.tsx`:

```tsx
export function HomePage() {
  return <main className="p-6">Frontend Base Project</main>;
}
```

Cập nhật `src/App.tsx`:

```tsx
import { AppRoutes } from "./routes/AppRoutes";

function App() {
  return <AppRoutes />;
}

export default App;
```

Cập nhật `src/main.tsx`:

```tsx
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AppProviders } from "./app/providers";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <AppProviders>
      <App />
    </AppProviders>
  </React.StrictMode>,
);
```

Khi thêm page hoặc route mới, khai báo path trong `constants/routes.ts` và cấu hình tập trung tại `routes/AppRoutes.tsx`. Không hardcode route path rải rác trong component.

## 10. Bước 8: Cấu hình Axios và Endpoint

Tạo `.env` ở thư mục gốc:

```env
VITE_API_BASE_URL=https://example.com/api
```

Tạo `src/services/apiClient.ts`:

```ts
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});
```

Tạo `src/services/endpoints.ts`:

```ts
export const ENDPOINTS = {
  AUTH: {
    LOGIN: "/auth/login",
  },
  PRODUCTS: {
    LIST: "/products",
    DETAIL: (id: string | number) => `/products/${id}`,
  },
} as const;
```

Ví dụ service theo feature, tạo `src/features/products/services/productService.ts`:

```ts
import { apiClient } from "../../../services/apiClient";
import { ENDPOINTS } from "../../../services/endpoints";

export async function getProducts() {
  return apiClient.get(ENDPOINTS.PRODUCTS.LIST);
}
```

Mọi request phải đi qua Axios instance trong `services/`. Không gọi trực tiếp `axios.get()` hoặc `fetch()` trong component UI. Bổ sung kiểu dữ liệu response cụ thể khi đã xác định được cấu trúc API; không sử dụng `any` để né kiểm tra kiểu.

Có thể bổ sung request/response interceptor trong `apiClient.ts` khi dự án cần xử lý token, chuẩn hóa response hoặc lỗi tập trung. Không tự giả định cấu trúc response của backend.

## 11. Bước 9: Cấu hình biến môi trường và Git

Tạo `.env.example`:

```env
VITE_API_BASE_URL=
```

Cập nhật `.gitignore`, đảm bảo có các mục:

```gitignore
node_modules
dist
.env
.env.local
.env.*.local
*.log
```

Quy tắc:

- Biến môi trường được truy cập từ code frontend của Vite phải có tiền tố `VITE_`.
- Không commit `.env` và các file môi trường local.
- Commit `.env.example` với tên biến và giá trị mẫu rỗng.
- Không đưa secret key, private key hoặc thông tin bí mật vào biến `VITE_`; các giá trị này có thể bị lộ trong bundle frontend.
- Khi thêm biến môi trường mới, cập nhật `.env.example`.
- Sau khi thay đổi `.env`, khởi động lại Vite nếu giá trị chưa được cập nhật.

## 12. Bước 10: Cấu hình TypeScript

Đảm bảo cấu hình TypeScript bật strict mode:

```json
{
  "compilerOptions": {
    "strict": true
  }
}
```

Đây là yêu cầu cần kiểm tra trong cấu hình TypeScript hiện có, không ghi đè toàn bộ `tsconfig` do Vite tạo ra chỉ để thêm một tùy chọn. Giữ lại các thiết lập cần thiết khác của template.

Quy tắc code:

- Không dùng `any`; ưu tiên `unknown` và narrowing khi chưa rõ kiểu.
- Dùng `interface` cho object model và component props; dùng `type` cho union, intersection và các kiểu kết hợp.
- Dùng `import type` khi chỉ import kiểu dữ liệu.
- Khai báo kiểu rõ ràng cho tham số hàm và kiểu trả về ở những nơi cần thiết.
- Không ép kiểu tùy tiện bằng `as` để bỏ qua lỗi TypeScript.

## 13. Bước 11: Tạo README.md

README tối thiểu cần có:

````markdown
# HIT Frontend Base

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- Axios
- Redux Toolkit
- React Hook Form
- Zod

## Requirements

- Node.js phiên bản tương thích với Vite đang sử dụng
- npm

## Installation

```bash
npm install
```

## Environment Variables

Tạo file `.env` từ `.env.example` và cấu hình:

```env
VITE_API_BASE_URL=
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Folder Structure

- `src/app`: cấu hình store và providers cấp ứng dụng.
- `src/components`: UI dùng chung và layout.
- `src/features`: module theo nghiệp vụ.
- `src/pages`: component cấp route.
- `src/routes`: cấu hình route.
- `src/services`: Axios instance và endpoint.
- `src/types`: kiểu dữ liệu dùng chung.
- `src/utils`: hàm tiện ích thuần.
````

## 14. Bước 12: Kiểm tra Base Project

Chạy lần lượt:

```bash
npm run dev
npm run build
```

Kiểm tra:

- [ ] Project cài dependencies thành công.
- [ ] `npm run dev` chạy không có lỗi.
- [ ] Trang Home hiển thị.
- [ ] Route được cấu hình tập trung.
- [ ] Tailwind CSS hoạt động.
- [ ] Redux Provider và store hoạt động nếu dự án sử dụng Redux.
- [ ] Axios instance đọc `VITE_API_BASE_URL` từ `.env`.
- [ ] Endpoint được quản lý tập trung.
- [ ] `.env.example` có đầy đủ tên biến môi trường.
- [ ] `.env` được Git ignore.
- [ ] Không có secret trong mã nguồn frontend.
- [ ] TypeScript strict mode được bật.
- [ ] `npm run build` hoàn thành thành công.
- [ ] README có hướng dẫn cài đặt và chạy dự án.

## 15. Lệnh cài đặt tổng hợp

Dùng các lệnh sau khi muốn khởi tạo nhanh một base mới:

```bash
npm create vite@latest hit-fe-base -- --template react-ts
cd hit-fe-base
npm install
npm install react-router-dom axios @reduxjs/toolkit react-redux react-hook-form zod @hookform/resolvers
npm install tailwindcss @tailwindcss/vite
npm run dev
```

Sau khi khởi tạo bằng lệnh, tiếp tục thực hiện các bước cấu hình Tailwind, folder, providers, routes, Axios, environment và README ở trên. Lệnh cài package không tự tạo ra toàn bộ kiến trúc Feature-based.

## 16. Tiêu chuẩn bàn giao Base Project

Chỉ xem base là hoàn thành khi:

1. Dự án chạy và build thành công.
2. Cấu trúc thư mục đúng quy ước Feature-based.
3. React Router được cấu hình tập trung.
4. Provider cấp ứng dụng được tổ chức tại `app/providers.tsx`.
5. Axios instance và endpoint được tách riêng.
6. Biến môi trường và Git ignore được cấu hình an toàn.
7. TypeScript strict mode được bật và không sử dụng `any`.
8. Tailwind CSS hoạt động.
9. README hướng dẫn thành viên mới cài đặt và chạy dự án.
10. Không tạo file demo, feature mẫu hoặc cấu hình thừa không phục vụ mục đích của base.

---

## 17. Giải thích từng folder trong `src/`

| Folder        | Vai trò chính                        | Ví dụ file / Quy tắc cốt lõi                                                                                                                                                                                                |
| ------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/`        | Cấu hình cấp toàn ứng dụng.          | `store.ts`, `providers.tsx`. Chứa Redux store và các provider bọc toàn app (`Provider`, `BrowserRouter`, theme...).                                                                                                         |
| `assets/`     | Tài nguyên tĩnh import trong code.   | `images/`, `icons/`, `fonts/`. Không chứa logic JS/TS. Khác với `public/` (truy cập trực tiếp qua URL), file ở đây đi qua bundler của Vite.                                                                                 |
| `components/` | Component dùng lại nhiều nơi.        | Chia thành `ui/` (`Button`, `Input`, `Modal`...) và `layout/` (`Header`, `Sidebar`, `MainLayout`...). **Quy tắc:** Component trong `ui/` không gọi API, không biết Redux store, chỉ nhận dữ liệu qua props.                 |
| `constants/`  | Giá trị cố định dùng chung.          | `routes.ts`, `storageKeys.ts`, `appConfig.ts`. Tránh hardcode string/path; đổi một nơi ăn toàn app.                                                                                                                         |
| `features/`   | Code chia theo từng nghiệp vụ chính. | `auth/`, `products/`, `cart/`. Mỗi feature tự chứa `components/`, `services/`, `slice`, `selectors`, `types/` riêng. _(VD: `ProductCard` nằm trong `features/products/components`, còn `Button` nằm trong `components/ui`)_ |
| `hooks/`      | Custom hook dùng chung toàn app.     | `useDebounce.ts`, `useToggle.ts`, `useLocalStorage.ts`. Bắt đầu bằng `use`, chỉ đóng gói logic (không render UI). Hook riêng của nghiệp vụ nào đặt trong feature đó.                                                        |
| `pages/`      | Màn hình chính ứng với từng route.   | `HomePage.tsx`, `LoginPage.tsx`, `ProductsPage.tsx`. Đóng vai trò lắp ráp layout + feature component + route params. Không nhồi nhét toàn bộ UI dài vào một page.                                                           |
| `routes/`     | Quản lý điều hướng tập trung.        | `AppRoutes.tsx`. Giúp `App.tsx` gọn gàng và dễ mở rộng protected route sau này.                                                                                                                                             |
| `services/`   | Cấu hình HTTP client & gọi API.      | `apiClient.ts` (Axios instance, interceptors) và `endpoints.ts`. **Quy tắc:** Không gọi `fetch`/`axios` hay hardcode URL trong component; luôn lấy base URL từ `.env`.                                                      |
| `styles/`     | Style dùng chung toàn app.           | `global.css`, `variables.css`. Chứa CSS reset, CSS variables và base style (đi kèm Tailwind CSS nếu cần).                                                                                                                   |
| `utils/`      | Hàm tiện ích thuần (pure functions). | `formatCurrency.ts`, `formatDate.ts`, `validators.ts`. **Quy tắc:** Không phụ thuộc React, không dùng hook.                                                                                                                 |
