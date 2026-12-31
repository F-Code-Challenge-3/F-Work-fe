import styles from "./AuthShell.module.css";

const BENEFITS = [
  "Theo dõi tiến trình minh bạch",
  "AI góp ý CV có căn cứ",
  "Nâng cấp lên tài khoản nhà tuyển dụng bất kỳ lúc nào sau khi đăng ký",
];

function BadgeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="4" y="5" width="16" height="16" rx="2" />
      <path d="M9 5V3h6v2" />
      <path d="M8 12h8M8 16h5" />
    </svg>
  );
}

function CheckCircleIcon({ className }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </svg>
  );
}

export function AuthShell({ asideTitle, title, subtitle, footer, children }) {
  return (
    <section className={styles.shell}>
      <aside className={styles.aside}>
        <div className={styles.badgeWrap}>
          <div className={styles.clip} aria-hidden="true">
            <span className={styles.clipSlot} />
          </div>
          <div className={styles.badge}>
            <div className={styles.badgeTop}>
              <span className={styles.badgeTag}>
                <BadgeIcon />
                Thẻ ứng viên F-Work
              </span>
              <span className={styles.badgeBar} aria-hidden="true" />
            </div>
            <div className={styles.badgeProfile}>
              <div className={styles.avatar} aria-hidden="true">
                NV
              </div>
              <div className={styles.profileInfo}>
                <p className={styles.profileName}>Nguyễn Văn A</p>
                <p className={styles.profileMeta}>Ứng viên IT • Hồ sơ mới</p>
                <p className={styles.profileStatus}>
                  <CheckCircleIcon />
                  Sẵn sàng
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.asideContent}>
          <h2 className={styles.asideTitle}>{asideTitle}</h2>
          <ul className={styles.benefits}>
            {BENEFITS.map((text) => (
              <li key={text} className={styles.benefitItem}>
                <CheckCircleIcon className={styles.benefitIcon} />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </aside>

      <div className={styles.content}>
        <div className={styles.card}>
          <header className={styles.cardHeader}>
            <h1 className={styles.cardTitle}>{title}</h1>
            <p className={styles.cardSubtitle}>{subtitle}</p>
          </header>
          {children}
          {footer && <p className={styles.footerText}>{footer}</p>}
        </div>
      </div>
    </section>
  );
}
