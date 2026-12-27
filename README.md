# F-Work Frontend

React + Vite, viết bằng JavaScript.

- Mới bắt đầu: đọc `onboarding/kien-thuc-co-ban.md` trong repo `F-Work-document`.
- Trước khi viết code: đọc [CODING_CONVENTIONS.md](CODING_CONVENTIONS.md).

## Chạy hằng ngày

```bash
npm install     # sau khi clone, hoặc khi package.json đổi
npm run dev     # chạy web
npm run lint    # kiểm tra lỗi code
npm test        # chạy test
npm run build   # chạy trước khi tạo PR
```

Sao chép `.env.example` thành `.env` và điền địa chỉ BE.

## Tài khoản dùng thử

FE đang chạy bằng **dữ liệu giả**, chưa cần BE. Mật khẩu chung: `Matkhau123`.

| Email | Vai trò |
|---|---|
| `ungvien1@example.com` | Ứng viên |
| `haivaitro@example.com` | Ứng viên và nhà tuyển dụng |
| `admin@example.com` | Quản trị viên |

## Làm một màn hình mới

1. Mở `/mau` khi đang chạy web để xem các component có sẵn.
2. Chép màn hình mẫu gần giống nhất:
   - Có form: `features/auth/pages/LoginPage.jsx`
   - Có danh sách: `features/jobs/pages/JobListPage.jsx` và `features/jobs/hooks/useJobs.js`
3. Trong `src/app/router.jsx`, thay `<ComingSoonPage />` của màn đó bằng trang vừa làm.
4. BE xong API thì chỉ sửa `services.js`: thay phần dữ liệu giả bằng dòng ghi ở "API thật".
