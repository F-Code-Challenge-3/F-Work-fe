import { Button } from "../../../shared/components/Button";
import { Input } from "../../../shared/components/Input";
import { Select } from "../../../shared/components/Select";
import { EMPLOYMENT_TYPES, WORK_MODES } from "../../../shared/constants/labels";
import styles from "./JobFilters.module.css";

const SALARY_OPTIONS = {
  5000000: "Từ 5 triệu",
  10000000: "Từ 10 triệu",
  20000000: "Từ 20 triệu",
  30000000: "Từ 30 triệu",
};

export function JobFilters({ searchParams, onSearch }) {
  function handleSubmit(event) {
    event.preventDefault();
    const entries = [...new FormData(event.target)].map(([name, value]) => [name, value.trim()]);
    // Chỉ đưa ô có giá trị lên đường dẫn. Tìm mới thì về trang 1.
    onSearch(entries.filter(([, value]) => value));
  }

  const initial = (name) => searchParams.get(name) ?? "";

  return (
    <form className={styles.filters} onSubmit={handleSubmit} role="search">
      <div className={styles.keyword}>
        <Input
          label="Vị trí hoặc công ty"
          name="keyword"
          type="search"
          placeholder="Ví dụ: Frontend"
          defaultValue={initial("keyword")}
        />
      </div>
      <Input label="Kỹ năng" name="skill" placeholder="Ví dụ: React" defaultValue={initial("skill")} />
      <Input label="Địa điểm" name="location" placeholder="Ví dụ: Đà Nẵng" defaultValue={initial("location")} />
      <Select
        label="Loại hình"
        name="employmentType"
        options={EMPLOYMENT_TYPES}
        emptyLabel="Tất cả"
        defaultValue={initial("employmentType")}
      />
      <Select
        label="Hình thức"
        name="workMode"
        options={WORK_MODES}
        emptyLabel="Tất cả"
        defaultValue={initial("workMode")}
      />
      <Select
        label="Mức lương"
        name="minSalary"
        options={SALARY_OPTIONS}
        emptyLabel="Tất cả"
        defaultValue={initial("minSalary")}
      />
      <Button type="submit">Tìm việc</Button>
    </form>
  );
}
