# Coding Conventions — Frontend

Quy tắc chung: **làm giống code gần nhất đã được duyệt**. Thấy quy tắc nào bất tiện thì đề xuất đổi ở đây, không tự làm khác.

## 1. Cấu trúc thư mục

```text
src/
├── app/                 App.jsx, router.jsx, providers/
├── features/<tên>/
│   ├── pages/           Trang gắn với đường dẫn
│   ├── components/      Component của riêng chức năng
│   ├── hooks/           Hook của riêng chức năng
│   └── services.js      Hàm gọi API
├── shared/
│   ├── components/      Button, Input, Modal, StatusBadge...
│   ├── constants/       Nhãn trạng thái, đường dẫn
│   ├── hooks/           Hook dùng chung
│   ├── layouts/         AppLayout: khung chung, menu đổi theo vai trò
│   └── utils/           format.js: formatDate, formatSalary...
├── lib/                 apiClient.js, signalr.js
├── assets/
└── styles/              index.css chứa màu, cỡ chữ, khoảng cách
```

| Thư mục trong `features/` | UC |
|---|---|
| `auth` | 01, 02, 06 |
| `profile` | 03, 21 |
| `verification` | 04 |
| `company` | 05 |
| `jobs` | 07, 08, 09, 23 |
| `cv` | 10, 20 |
| `applications` | 11, 12, 13, 14, 17, 19, 22 |
| `assessments` | 15 |
| `interviews` | 16 |
| `notifications` | 18 |
| `mock-interview` | 24 |
| `chatbot` | 25 |
| `admin` | 26, 27, 28, phần xử lý của 29 |
| `reports` | phần gửi báo cáo của 29 |

**Quy tắc import**

- `features` được dùng `shared` và `lib`. `shared` và `lib` không được dùng `features`.
- Hạn chế một feature import từ feature khác. Cần dùng chung thì chuyển sang `shared`.
- `.gitkeep` chỉ để Git giữ thư mục trống. Khi thư mục có file thật thì xóa nó.

## 2. Đặt tên

| Loại | Kiểu | Ví dụ |
|---|---|---|
| Component và file của nó | PascalCase | `JobCard.jsx` |
| Trang | PascalCase, đuôi `Page` | `JobDetailPage.jsx` |
| CSS của component | Cùng tên, `.module.css` | `JobCard.module.css` |
| Hook | camelCase, bắt đầu bằng `use` | `useJobs.js` |
| Hàm, biến | camelCase | `formatSalary` |
| Biến đúng/sai | bắt đầu bằng `is`, `has`, `can` | `isLoading` |
| Hàm xử lý sự kiện | bắt đầu bằng `handle` | `handleSubmit` |
| Hằng số | UPPER_SNAKE_CASE | `MAX_CV_SIZE` |
| Thư mục feature | kebab-case | `mock-interview` |

Tên trong code viết tiếng Anh. Chữ người dùng nhìn thấy viết tiếng Việt.

## 3. Component

```jsx
import styles from "./JobCard.module.css";
import { formatSalary } from "../../../shared/utils/format";

export function JobCard({ job, onSelect }) {
  return (
    <article className={styles.card}>
      <h3>{job.title}</h3>
      <p>{formatSalary(job.salaryMin, job.salaryMax)}</p>
      <button type="button" onClick={() => onSelect(job.id)}>
        Xem chi tiết
      </button>
    </article>
  );
}
```

- Mỗi file một component chính, dùng function và named export.
- Dài quá khoảng 150 dòng thì tách nhỏ.
- `key` trong danh sách dùng `id`, không dùng vị trí trong mảng.
- Không sửa trực tiếp state: dùng `setJobs([...jobs, newJob])`, không dùng `jobs.push(newJob)`.
- Giá trị tính được từ state khác thì tính luôn khi render, không tạo thêm state.
- `useEffect` dùng để làm việc với bên ngoài (API, SignalR). Có đăng ký thì phải có hủy đăng ký.

## 4. Gọi API

Component **không gọi `fetch` trực tiếp**. Thứ tự: `Page → hook hoặc services.js → lib/apiClient.js → BE`.

`src/lib/apiClient.js` là nơi duy nhất gắn token, đọc khuôn response và tạo lỗi. Hàm `apiClient` trả về phần `value`, khi lỗi thì ném lỗi có `status`, `errorCode` và `errors`.

```js
// features/jobs/services.js
import { apiClient } from "../../lib/apiClient";

export function getJob(jobId) {
  return apiClient(`/api/v1/jobs/${jobId}`);
}
```

```jsx
// features/jobs/pages/JobDetailPage.jsx
import { useEffect, useState } from "react";
import { useParams } from "react-router";
import { getJob } from "../services";

export function JobDetailPage() {
  const { jobId } = useParams();
  const [result, setResult] = useState({});

  useEffect(() => {
    let isCurrent = true;

    getJob(jobId)
      .then((job) => isCurrent && setResult({ jobId, job }))
      .catch((error) => isCurrent && setResult({ jobId, error }));

    return () => {
      isCurrent = false;
    };
  }, [jobId]);

  // Kết quả của tin trước thì coi như đang tải.
  const { job, error } = result.jobId === jobId ? result : {};

  if (error) return <p role="alert">Không tải được tin. Vui lòng thử lại.</p>;
  if (!job) return <p>Đang tải...</p>;
  return <h1>{job.title}</h1>;
}
```

`isCurrent` giúp bỏ qua kết quả cũ khi người dùng đã chuyển sang tin khác.

- Mỗi trang có dữ liệu phải xử lý đủ bốn trường hợp: **đang tải, lỗi, trống, có dữ liệu**.
- Khóa nút gửi trong lúc chờ để tránh gửi hai lần.
- Viết điều kiện theo `errorCode`, không theo `message`.
- API chưa xong: để `services.js` tạm trả dữ liệu giả đúng khuôn trong `api-contract/`. Khi có API thật chỉ sửa file này.

## 5. Form

- Mỗi ô có `<label>` gắn với `id`.
- Lỗi hiện ngay dưới ô, nói cách sửa: "Mật khẩu cần ít nhất 8 ký tự".
- Gửi lỗi thì giữ nguyên dữ liệu người dùng đã nhập.
- FE kiểm tra để tiện dùng, BE vẫn kiểm tra lại. Hiện cả lỗi trong `errors` do BE trả về.

## 6. CSS

- Dùng CSS Modules, đi kèm component.
- Màu, khoảng cách, cỡ chữ lấy từ biến trong `styles/index.css`: `var(--color-primary)`. Không tự chọn mã màu trong component.
- Không dùng `!important` và `style={{ }}`, trừ giá trị tính lúc chạy.
- Làm cho điện thoại trước, sau đó thêm `@media (min-width: 768px)`.

## 7. Bảo mật và quyền

- Ẩn nút theo vai trò chỉ để dễ dùng. BE mới là nơi chặn thật (BR-003).
- Không dùng `dangerouslySetInnerHTML`, nhất là với nội dung CV và kết quả AI.
- Không lưu CV, eKYC hay mật khẩu trong `localStorage`. Không `console.log` dữ liệu người dùng.
- Không gọi LLM từ FE.

## 8. Màn hình có AI

- Ghi rõ đây là kết quả AI, chỉ để tham khảo (BR-031).
- Nhận định đi kèm đoạn trích từ CV (BR-032).
- `NOT_MENTIONED` hiện là "CV chưa đề cập, nên hỏi thêm", không dùng màu đỏ hay chữ "Không đạt" (BR-033).
- Hiện đủ trạng thái: đang chờ, đang xử lý, xong, lỗi kèm nút thử lại (BR-038).

## 9. Dễ dùng cho mọi người

- Bấm được thì dùng `<button>` hoặc `<a>`, không dùng `<div onClick>`.
- Ảnh có `alt`. Trạng thái có chữ, không chỉ phân biệt bằng màu.
- Dùng được bằng phím Tab và Enter.

## 10. Trước khi tạo PR

- [ ] `npm run lint`, `npm test` và `npm run build` không lỗi.
- [ ] Đã xóa `console.log`, code bỏ đi và import thừa.
- [ ] Đã chạy các ST của UC.
- [ ] Đã xem ở chiều rộng 375px và 1280px.
- [ ] Không thêm thư viện mới khi chưa hỏi nhóm.
