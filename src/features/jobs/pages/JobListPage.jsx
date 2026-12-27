import { useSearchParams } from "react-router";
import { Button } from "../../../shared/components/Button";
import { PageMessage } from "../../../shared/components/PageMessage";
import { Pagination } from "../../../shared/components/Pagination";
import { JobFilters } from "../components/JobFilters";
import { JobRow } from "../components/JobRow";
import { useJobs } from "../hooks/useJobs";
import styles from "./JobListPage.module.css";

/**
 * MÀN HÌNH MẪU cho danh sách: gọi API, đang tải, lỗi, trống, có dữ liệu.
 * Bộ lọc nằm trên đường dẫn nên nút quay lại và chia sẻ link đều dùng được.
 */
export function JobListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.toString();
  const { data, error, retry } = useJobs(query);

  function handlePageChange(page) {
    const next = new URLSearchParams(searchParams);
    next.set("page", page);
    setSearchParams(next);
  }

  return (
    <div className={styles.page}>
      <h1>Việc làm IT, biết lương trước khi ứng tuyển</h1>
      {/* key đổi thì form nhận lại giá trị từ đường dẫn. */}
      <JobFilters key={query} searchParams={searchParams} onSearch={setSearchParams} />
      <JobResults
        data={data}
        error={error}
        onRetry={retry}
        onClear={() => setSearchParams({})}
        onPageChange={handlePageChange}
      />
    </div>
  );
}

function JobResults({ data, error, onRetry, onClear, onPageChange }) {
  if (error) {
    return (
      <PageMessage isError title="Không tải được danh sách tin" action={<Button onClick={onRetry}>Tải lại</Button>}>
        Kiểm tra kết nối mạng rồi thử lại.
      </PageMessage>
    );
  }
  if (!data) return <PageMessage title="Đang tải tin..." />;
  if (data.items.length === 0) {
    return (
      <PageMessage title="Không có tin phù hợp" action={<Button onClick={onClear}>Xóa bộ lọc</Button>}>
        Bỏ bớt điều kiện hoặc dùng từ khóa ngắn hơn.
      </PageMessage>
    );
  }

  // Mọi tin trên trang dùng chung một thang lương, nhờ vậy so sánh được bằng mắt.
  const highest = Math.max(...data.items.map((job) => job.salaryMax ?? 0));
  const scaleMax = Math.max(10, Math.ceil(highest / 10_000_000) * 10) * 1_000_000;

  return (
    <>
      <p className={styles.count}>{data.totalItems} tin đang tuyển</p>
      <ul className={styles.list}>
        {data.items.map((job) => (
          <JobRow key={job.jobId} job={job} scaleMax={scaleMax} />
        ))}
      </ul>
      <Pagination page={data.page} totalPages={data.totalPages} onChange={onPageChange} />
    </>
  );
}
