import { useState } from "react";
import { Button } from "../shared/components/Button";
import { Input } from "../shared/components/Input";
import { Modal } from "../shared/components/Modal";
import { Select } from "../shared/components/Select";
import { StatusBadge } from "../shared/components/StatusBadge";
import {
  AI_TASK_STATUS,
  APPLICATION_STATUS,
  JOB_STATUS,
  VERIFICATION_STATUS,
  WORK_MODES,
} from "../shared/constants/labels";
import styles from "./StyleGuidePage.module.css";

const STATUS_GROUPS = [
  ["Hồ sơ ứng tuyển", APPLICATION_STATUS],
  ["Tin tuyển dụng", JOB_STATUS],
  ["Xác minh", VERIFICATION_STATUS],
  ["Tác vụ AI", AI_TASK_STATUS],
];

export function StyleGuidePage() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={styles.page}>
      <h1>Component mẫu</h1>
      <p>Tìm ở đây trước khi tự viết component mới. Trang này chỉ có khi chạy trên máy.</p>

      <section className={styles.section}>
        <h2>Button</h2>
        <div className={styles.row}>
          <Button>Gửi duyệt</Button>
          <Button variant="secondary">Lưu nháp</Button>
          <Button variant="danger">Từ chối hồ sơ</Button>
          <Button isLoading>Gửi duyệt</Button>
        </div>
      </section>

      <section className={styles.section}>
        <h2>Input và Select</h2>
        <div className={styles.fields}>
          <Input label="Tiêu đề tin" placeholder="Ví dụ: Frontend Intern" />
          <Input label="Mật khẩu" type="password" error="Mật khẩu cần ít nhất 8 ký tự" />
          <Select label="Hình thức" options={WORK_MODES} emptyLabel="Chọn hình thức" />
        </div>
      </section>

      <section className={styles.section}>
        <h2>StatusBadge</h2>
        {STATUS_GROUPS.map(([name, group]) => (
          <div key={name}>
            <p>{name}</p>
            <div className={styles.row}>
              {Object.keys(group).map((status) => (
                <StatusBadge key={status} status={status} group={group} />
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className={styles.section}>
        <h2>Modal</h2>
        <div className={styles.row}>
          <Button variant="secondary" onClick={() => setIsOpen(true)}>
            Rút hồ sơ
          </Button>
        </div>
        <Modal isOpen={isOpen} title="Rút hồ sơ này?" onClose={() => setIsOpen(false)}>
          <p>Bạn không thể hoàn tác sau khi rút.</p>
          <div className={styles.row}>
            <Button variant="danger" onClick={() => setIsOpen(false)}>
              Rút hồ sơ
            </Button>
            <Button variant="secondary" onClick={() => setIsOpen(false)}>
              Giữ lại
            </Button>
          </div>
        </Modal>
      </section>
    </div>
  );
}
