import { Button } from "./Button";
import styles from "./Pagination.module.css";

export function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  return (
    <nav className={styles.pagination} aria-label="Phân trang">
      <Button variant="secondary" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Trang trước
      </Button>
      <span>
        Trang {page} trên {totalPages}
      </span>
      <Button variant="secondary" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Trang sau
      </Button>
    </nav>
  );
}
