import { useEffect, useId, useRef } from "react";
import styles from "./Modal.module.css";

/** Dùng thẻ <dialog> có sẵn: tự giữ focus bên trong và đóng bằng phím Esc. */
export function Modal({ isOpen, title, onClose, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);

  return (
    <dialog ref={dialogRef} className={styles.modal} aria-labelledby={titleId} onClose={onClose}>
      <div className={styles.content}>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </dialog>
  );
}
