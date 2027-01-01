import { useEffect, useMemo, useState } from 'react';
import {
  SUGGESTED_SKILLS,
  calcDurationLabel,
  formatMonthYear,
  formatYear,
  getMyProfile,
  updateMyProfile,
} from '../services';
import styles from './ProfilePage.module.css';

// Map class string -> hashed CSS Modules class name
const cx = (...names) =>
  names
    .filter(Boolean)
    .map((n) => styles[n] || n)
    .join(' ');

function SvgIcon({ size = 20, color = 'currentColor', className = '', children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const HeroPattern = ({ className }) => (
  <svg
    className={className}
    width={320}
    height={260}
    viewBox="0 0 320 260"
    fill="none"
    aria-hidden="true"
  >
    <circle cx="250" cy="40" r="110" stroke="currentColor" strokeOpacity="0.1" strokeWidth="1.5" />
    <circle cx="250" cy="40" r="72" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" />
    <circle cx="290" cy="180" r="64" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.5" />
    <rect
      x="170"
      y="130"
      width="90"
      height="90"
      rx="18"
      transform="rotate(18 170 130)"
      stroke="currentColor"
      strokeOpacity="0.08"
      strokeWidth="1.5"
    />
  </svg>
);

const IconBadge = () => (
  <SvgIcon size={16}>
    <path d="M12 2l2.6 5.3L20.5 8l-4.2 4.1 1 5.9L12 15.2 6.7 18l1-5.9L3.5 8l5.9-.7L12 2z" />
  </SvgIcon>
);

const IconLock = ({ size = 16 }) => (
  <SvgIcon size={size}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </SvgIcon>
);

const IconUser = () => (
  <SvgIcon size={20}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6" />
  </SvgIcon>
);

const IconCode = () => (
  <SvgIcon size={20}>
    <polyline points="8 7 3 12 8 17" />
    <polyline points="16 7 21 12 16 17" />
    <line x1="14" y1="5" x2="10" y2="19" />
  </SvgIcon>
);

const IconEdu = () => (
  <SvgIcon size={20}>
    <polygon points="12 3 2 8.5 12 14 22 8.5 12 3" />
    <path d="M6 11v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
    <line x1="22" y1="8.5" x2="22" y2="14" />
  </SvgIcon>
);

const IconExp = () => (
  <SvgIcon size={20}>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="3" y1="12" x2="21" y2="12" />
  </SvgIcon>
);

const IconProject = () => (
  <SvgIcon size={20}>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
  </SvgIcon>
);

const IconEmptyProject = () => (
  <SvgIcon size={24}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <line x1="8" y1="10" x2="16" y2="10" />
    <line x1="8" y1="14" x2="12" y2="14" />
  </SvgIcon>
);

const IconTrash = () => (
  <SvgIcon size={16}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
  </SvgIcon>
);

const IconChevron = ({ size = 18, className = '' }) => (
  <SvgIcon size={size} className={className}>
    <polyline points="6 9 12 15 18 9" />
  </SvgIcon>
);

const IconEye = () => (
  <SvgIcon size={18}>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
    <circle cx="12" cy="12" r="3" />
  </SvgIcon>
);

const IconSync = () => (
  <SvgIcon size={16}>
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.5 9a9 9 0 0 1 14.8-3.4L23 10M1 14l4.7 4.4A9 9 0 0 0 20.5 15" />
  </SvgIcon>
);

const IconCheckGreen = ({ size = 18 }) => (
  <SvgIcon size={size} color="#16A34A">
    <circle cx="12" cy="12" r="9" />
    <polyline points="8.5 12.5 11 15 16 9.5" />
  </SvgIcon>
);

function getInitials(fullName) {
  const parts = (fullName || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'FW';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function createId(prefix) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

function RecruiterPreviewCard({ profile, initials, latestRoleText }) {
  const shownSkills = profile.skills.slice(0, 3);
  const extraSkills = Math.max(0, profile.skills.length - 3);

  return (
    <div className={cx('fw-preview-box')}>
      <div className={cx('fw-preview-head')}>
        <div className={cx('fw-preview-avatar')}>{initials}</div>
        <div>
          <h3 className={cx('fw-preview-name')}>
            {profile.fullName || 'Chưa nhập họ tên'}
          </h3>
          <p className={cx('fw-preview-role')}>{latestRoleText}</p>
        </div>
      </div>
      <p className={cx('fw-preview-bio')}>
        {profile.bio || 'Thêm giới thiệu ngắn để nhà tuyển dụng hiểu rõ thế mạnh của bạn.'}
      </p>
      {profile.skills.length > 0 && (
        <div className={cx('fw-preview-skills')}>
          {shownSkills.map((skill) => (
            <span key={skill} className={cx('fw-preview-chip')}>
              {skill}
            </span>
          ))}
          {extraSkills > 0 && (
            <span className={cx('fw-preview-chip', 'is-more')}>+{extraSkills}</span>
          )}
        </div>
      )}
      <div className={cx('fw-preview-stats')}>
        <div className={cx('fw-preview-stat')}>{profile.experiences.length} KN</div>
        <div className={cx('fw-preview-stat')}>{profile.projects.length} DA</div>
        <div className={cx('fw-preview-stat')}>{profile.educations.length} HV</div>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const [savedSnapshot, setSavedSnapshot] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [banner, setBanner] = useState(null); // { type: 'success' | 'error', text }
  const [skillDraft, setSkillDraft] = useState('');
  const [activeNav, setActiveNav] = useState('section-basic');
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [expandedExpIds, setExpandedExpIds] = useState({});

  useEffect(() => {
    let active = true;
    getMyProfile().then((res) => {
      if (!active) return;
      setSavedSnapshot(clone(res.data));
      setForm(clone(res.data));
      // Expand first experience row by default, matching Figma layout
      const expState = {};
      if (res.data.experiences?.[0]?.id) {
        expState[res.data.experiences[0].id] = true;
      }
      setExpandedExpIds(expState);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const isDirty = useMemo(() => {
    if (!form || !savedSnapshot) return false;
    return JSON.stringify(form) !== JSON.stringify(savedSnapshot);
  }, [form, savedSnapshot]);

  const errorKeys = useMemo(() => Object.keys(errors), [errors]);
  const hasEduError = errorKeys.some((k) => k.startsWith('educations['));
  const hasExpError = errorKeys.some((k) => k.startsWith('experiences['));
  const hasPrjError = errorKeys.some((k) => k.startsWith('projects['));

  const errorSummaryText = useMemo(() => {
    const count = errorKeys.length;
    if (count === 0) return '';
    const sections = [];
    if (errorKeys.some((k) => ['fullName', 'phone', 'bio'].includes(k))) {
      sections.push('Thông tin cơ bản');
    }
    if (hasEduError) sections.push('Học vấn');
    if (hasExpError) sections.push('Kinh nghiệm');
    if (hasPrjError) sections.push('Dự án');
    return `Có ${count} lỗi cần kiểm tra ở mục ${sections.join(', ')}`;
  }, [errorKeys, hasEduError, hasExpError, hasPrjError]);

  const completion = useMemo(() => {
    if (!form) return { percent: 0, hint: '' };
    let score = 0;
    const hasBasic = Boolean(form.fullName.trim() && form.phone.trim() && form.bio.trim());
    if (hasBasic) score += 20;
    if (form.skills.length >= 1) score += 20;
    if (form.educations.length >= 1 && !hasEduError) score += 20;
    if (form.experiences.length >= 1 && !hasExpError) score += 20;
    if (form.projects.length >= 2 && !hasPrjError) {
      score += 20;
    } else if (form.projects.length === 1 && !hasPrjError) {
      score += 10;
    }
    // Keep visual parity with Figma (80% when 1 project & valid, 65% when 0 projects + exp error)
    if (hasExpError && form.projects.length === 0) {
      return {
        percent: 65,
        hint: 'Thêm dự án đầu tiên và sửa ngày kết thúc kinh nghiệm.',
      };
    }
    const percent = Math.min(
      100,
      hasBasic &&
        form.skills.length > 0 &&
        form.educations.length > 0 &&
        form.experiences.length > 0 &&
        form.projects.length === 1 &&
        !hasExpError
        ? 80
        : score
    );
    let hint = 'Hồ sơ của bạn đã đầy đủ và sẵn sàng ứng tuyển.';
    if (hasExpError) {
      hint = 'Sửa lỗi ngày kết thúc ở mục Kinh nghiệm để hoàn thiện hồ sơ.';
    } else if (form.projects.length === 0) {
      hint = 'Thêm dự án đầu tiên để hồ sơ nổi bật hơn.';
    } else if (form.projects.length < 2) {
      hint = 'Thêm thông tin dự án để hồ sơ nổi bật hơn.';
    } else if (form.skills.length === 0) {
      hint = 'Thêm kỹ năng chuyên môn để nhà tuyển dụng dễ tìm thấy bạn.';
    }
    return { percent, hint };
  }, [form, hasEduError, hasExpError, hasPrjError]);

  if (loading || !form) {
    return <div className={cx('fw-loading')}>Đang tải hồ sơ ứng viên...</div>;
  }

  const initials = getInitials(form.fullName);
  const firstExp = form.experiences[0];
  const latestRoleHero = firstExp
    ? [firstExp.title, firstExp.company].filter(Boolean).join(' · ')
    : 'Ứng viên F-Work';
  const latestRolePreview = firstExp
    ? firstExp.company
      ? `${firstExp.title || 'Ứng viên'} tại ${firstExp.company}`
      : firstExp.title || 'Ứng viên F-Work'
    : 'Ứng viên F-Work';

  const clearFieldError = (path) => {
    if (!errors[path]) return;
    setErrors((prev) => {
      const next = { ...prev };
      delete next[path];
      return next;
    });
  };

  const handleBasicChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  };

  const handleAddSkill = (rawSkill) => {
    const skill = (rawSkill ?? skillDraft).trim();
    if (!skill) return;
    setForm((prev) => {
      const exists = prev.skills.some(
        (s) => s.toLowerCase() === skill.toLowerCase()
      );
      if (exists) return prev;
      return { ...prev, skills: [...prev.skills, skill] };
    });
    if (rawSkill === undefined) setSkillDraft('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skillToRemove),
    }));
  };

  const updateListItem = (listKey, index, field, value) => {
    setForm((prev) => {
      const nextList = prev[listKey].map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item
      );
      return { ...prev, [listKey]: nextList };
    });
    clearFieldError(`${listKey}[${index}].${field}`);
    if (field === 'startDate' || field === 'endDate') {
      clearFieldError(`${listKey}[${index}].endDate`);
    }
  };

  const addEducation = () => {
    const newItem = {
      id: createId('edu'),
      school: '',
      major: '',
      startDate: '',
      endDate: '',
      description: '',
    };
    setForm((prev) => ({ ...prev, educations: [...prev.educations, newItem] }));
  };

  const addExperience = () => {
    const id = createId('exp');
    const newItem = {
      id,
      title: '',
      company: '',
      startDate: '',
      endDate: '',
      description: '',
    };
    setForm((prev) => ({
      ...prev,
      experiences: [newItem, ...prev.experiences],
    }));
    setExpandedExpIds((prev) => ({ ...prev, [id]: true }));
  };

  const addProject = () => {
    const newItem = {
      id: createId('prj'),
      name: '',
      role: '',
      url: '',
      startDate: '',
      endDate: '',
      description: '',
    };
    setForm((prev) => ({ ...prev, projects: [...prev.projects, newItem] }));
  };

  const removeListItem = (listKey, index) => {
    setForm((prev) => ({
      ...prev,
      [listKey]: prev[listKey].filter((_, idx) => idx !== index),
    }));
    setErrors((prev) => {
      const next = {};
      Object.entries(prev).forEach(([k, v]) => {
        if (!k.startsWith(`${listKey}[`)) next[k] = v;
      });
      return next;
    });
  };

  const handleCancel = () => {
    if (!savedSnapshot) return;
    setForm(clone(savedSnapshot));
    setErrors({});
    setBanner(null);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    setSaving(true);
    setBanner(null);
    try {
      const res = await updateMyProfile(form);
      setSavedSnapshot(clone(res.data));
      setForm(clone(res.data));
      setErrors({});
      setBanner({ type: 'success', text: res.message });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err?.errors) {
        setErrors(err.errors);
        const expErrMatches = Object.keys(err.errors).filter((k) =>
          k.startsWith('experiences[')
        );
        if (expErrMatches.length > 0) {
          setExpandedExpIds((prev) => {
            const next = { ...prev };
            expErrMatches.forEach((k) => {
              const m = k.match(/experiences\[(\d+)\]/);
              if (m && form.experiences[Number(m[1])]) {
                next[form.experiences[Number(m[1])].id] = true;
              }
            });
            return next;
          });
        }
        setBanner({
          type: 'error',
          text: 'Chưa thể lưu hồ sơ. Dữ liệu bạn đang nhập vẫn được giữ nguyên — vui lòng kiểm tra các dòng báo đỏ.',
        });
      } else {
        setBanner({
          type: 'error',
          text: 'Có lỗi xảy ra khi lưu hồ sơ. Vui lòng thử lại.',
        });
      }
    } finally {
      setSaving(false);
    }
  };

  const availableSuggestions = SUGGESTED_SKILLS.filter(
    (s) => !form.skills.some((x) => x.toLowerCase() === s.toLowerCase())
  );

  const navItems = [
    { id: 'section-basic', label: '01 Cơ bản', badge: null },
    { id: 'section-skills', label: '02 Kỹ năng', badge: form.skills.length },
    {
      id: 'section-education',
      label: '03 Học vấn',
      badge: hasEduError ? '!' : form.educations.length,
      isError: hasEduError,
      isEmpty: !hasEduError && form.educations.length === 0,
    },
    {
      id: 'section-experience',
      label: '04 Kinh nghiệm',
      badge: hasExpError ? '!' : form.experiences.length,
      isError: hasExpError,
      isEmpty: !hasExpError && form.experiences.length === 0,
    },
    {
      id: 'section-projects',
      label: '05 Dự án',
      badge: hasPrjError ? '!' : form.projects.length,
      isError: hasPrjError,
      isEmpty: !hasPrjError && form.projects.length === 0,
    },
  ];

  const isBasicComplete = Boolean(
    form.fullName.trim() && form.phone.trim() && form.bio.trim()
  );

  return (
    <div className={cx('fw-app')}>
      {/* Bỏ <header> vì AppLayout.jsx đã hiển thị sẵn header chung của F-Work-fe */}
      <main id="top" className={cx('fw-page')}>
        {/* Hero Card matching Figma 272:755 */}
        <section className={cx('fw-hero')} aria-label="Tổng quan hồ sơ ứng viên">
          <HeroPattern className={cx('fw-hero-pattern')} />
          <div className={cx('fw-hero-body')}>
            <div className={cx('fw-hero-identity')}>
              <div className={cx('fw-hero-avatar')}>{initials}</div>
              <div className={cx('fw-hero-meta')}>
                <div className={cx('fw-hero-badge')}>
                  <IconBadge />
                  <span>Thẻ ứng viên F-Work</span>
                </div>
                <h1 className={cx('fw-hero-name')}>
                  {form.fullName || 'Chưa cập nhật tên'}
                </h1>
                <p className={cx('fw-hero-role')}>{latestRoleHero}</p>
                <div className={cx('fw-hero-email')}>
                  <IconLock size={15} />
                  <span>{form.email} · Chỉ xem</span>
                </div>
              </div>
            </div>

            <div className={cx('fw-hero-progress')}>
              <div className={cx('fw-hero-progress-top')}>
                <span className={cx('fw-hero-progress-label')}>Độ hoàn thiện hồ sơ</span>
                <span className={cx('fw-hero-progress-value')}>{completion.percent}%</span>
              </div>
              <div
                className={cx('fw-progress-track')}
                role="progressbar"
                aria-valuenow={completion.percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={cx('fw-progress-fill')}
                  style={{ width: `${completion.percent}%` }}
                />
              </div>
              <div className={cx('fw-hero-stats')}>
                <span>{form.skills.length} kỹ năng</span>
                <span>·</span>
                <span>{form.experiences.length} kinh nghiệm</span>
                <span>·</span>
                <span>{form.projects.length} dự án</span>
              </div>
              <p className={cx('fw-hero-hint')}>{completion.hint}</p>
            </div>
          </div>

          <nav
            className={cx('fw-section-nav', 'fw-desktop-nav')}
            aria-label="Điều hướng các phần hồ sơ"
          >
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveNav(item.id)}
                className={cx('fw-anchor-link', activeNav === item.id && 'is-active')}
              >
                <span>{item.label}</span>
                {item.badge !== null && (
                  <span
                    className={cx(
                      'fw-anchor-badge',
                      item.isError ? 'is-error' : item.isEmpty && 'is-empty'
                    )}
                  >
                    {item.badge}
                  </span>
                )}
              </a>
            ))}
          </nav>
        </section>

        {/* Mobile Collapsible Preview Card (274:39) */}
        <section className={cx('fw-mobile-preview')}>
          <button
            type="button"
            className={cx('fw-mobile-preview-toggle')}
            onClick={() => setMobilePreviewOpen((o) => !o)}
            aria-expanded={mobilePreviewOpen}
          >
            <span className={cx('fw-mobile-preview-toggle-left')}>
              <IconEye />
              <span>Xem trước thẻ ứng viên</span>
            </span>
            <IconChevron
              size={18}
              className={cx('fw-mobile-preview-chevron', mobilePreviewOpen && 'is-open')}
            />
          </button>
          {mobilePreviewOpen && (
            <div className={cx('fw-mobile-preview-body')}>
              <RecruiterPreviewCard
                profile={form}
                initials={initials}
                latestRoleText={latestRolePreview}
              />
            </div>
          )}
        </section>

        {/* Two-column Workspace */}
        <div className={cx('fw-workspace')}>
          <form className={cx('fw-main-col')} onSubmit={handleSubmit} noValidate>
            {banner && (
              <div
                className={cx(
                  'fw-banner',
                  banner.type === 'success' ? 'is-success' : 'is-error'
                )}
                role="status"
              >
                <div className={cx('fw-banner-content')}>
                  {banner.type === 'success' && <IconCheckGreen size={20} />}
                  <span>{banner.text}</span>
                </div>
                <button
                  type="button"
                  className={cx('fw-banner-close')}
                  onClick={() => setBanner(null)}
                  aria-label="Đóng thông báo"
                >
                  ×
                </button>
              </div>
            )}

            {/* 01 Thông tin cơ bản */}
            <section id="section-basic" className={cx('fw-card')}>
              <div className={cx('fw-card-header')}>
                <div className={cx('fw-card-header-left')}>
                  <div className={cx('fw-icon-box')}>
                    <IconUser />
                  </div>
                  <div>
                    <div className={cx('fw-card-title-row')}>
                      <span className={cx('fw-card-num')}>01</span>
                      <h2 className={cx('fw-card-title')}>Thông tin cơ bản</h2>
                    </div>
                    <p className={cx('fw-card-subtitle')}>
                      Thông tin định danh và giới thiệu ngắn
                    </p>
                  </div>
                </div>
              </div>

              <div className={cx('fw-grid-2')}>
                <div className={cx('fw-field')}>
                  <label className={cx('fw-label')} htmlFor="fullName">
                    Họ và tên
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    className={cx('fw-input', errors.fullName && 'is-error')}
                    value={form.fullName}
                    onChange={(e) => handleBasicChange('fullName', e.target.value)}
                    placeholder="Nguyễn Văn A"
                  />
                  {errors.fullName && (
                    <p className={cx('fw-error-text')}>{errors.fullName}</p>
                  )}
                </div>

                <div className={cx('fw-field')}>
                  <div className={cx('fw-label-row')}>
                    <label className={cx('fw-label')} htmlFor="email">
                      Email
                    </label>
                    <span className={cx('fw-readonly-badge')}>Chỉ xem</span>
                  </div>
                  <div className={cx('fw-input-wrap')}>
                    <input
                      id="email"
                      type="email"
                      className={cx('fw-input', 'is-readonly')}
                      value={form.email}
                      readOnly
                      aria-readonly="true"
                    />
                    <span className={cx('fw-input-suffix')} aria-hidden="true">
                      <IconLock size={16} />
                    </span>
                  </div>
                  <div className={cx('fw-helper-row')}>
                    <span>Không thể thay đổi email đăng nhập</span>
                  </div>
                </div>

                <div className={cx('fw-field')}>
                  <label className={cx('fw-label')} htmlFor="phone">
                    Số điện thoại
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className={cx('fw-input', errors.phone && 'is-error')}
                    value={form.phone}
                    onChange={(e) => handleBasicChange('phone', e.target.value)}
                    placeholder="0901234567"
                  />
                  {errors.phone && (
                    <p className={cx('fw-error-text')}>{errors.phone}</p>
                  )}
                </div>

                <div className={cx('fw-field', 'fw-field-full')}>
                  <label className={cx('fw-label')} htmlFor="bio">
                    Giới thiệu bản thân
                  </label>
                  <textarea
                    id="bio"
                    className={cx('fw-textarea', errors.bio && 'is-error')}
                    value={form.bio}
                    onChange={(e) => handleBasicChange('bio', e.target.value)}
                    rows={3}
                    placeholder="Giới thiệu ngắn về định hướng, kinh nghiệm và thế mạnh của bạn..."
                  />
                  <div className={cx('fw-helper-row')}>
                    {errors.bio ? (
                      <span className={cx('fw-error-text')}>{errors.bio}</span>
                    ) : (
                      <span />
                    )}
                    <span>{form.bio.length} / 500</span>
                  </div>
                </div>
              </div>
            </section>

            {/* 02 Kỹ năng */}
            <section id="section-skills" className={cx('fw-card')}>
              <div className={cx('fw-card-header')}>
                <div className={cx('fw-card-header-left')}>
                  <div className={cx('fw-icon-box')}>
                    <IconCode />
                  </div>
                  <div className={cx('fw-card-title-row')}>
                    <span className={cx('fw-card-num')}>02</span>
                    <h2 className={cx('fw-card-title')}>Kỹ năng</h2>
                  </div>
                </div>
                <span className={cx('fw-count-pill')}>{form.skills.length} kỹ năng</span>
              </div>

              <div className={cx('fw-skill-input-row')}>
                <input
                  type="text"
                  className={cx('fw-input')}
                  value={skillDraft}
                  onChange={(e) => setSkillDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  placeholder="Nhập kỹ năng rồi nhấn Enter (ví dụ: Docker, REST API...)"
                />
                <button
                  type="button"
                  className={cx('fw-btn', 'fw-btn-navy')}
                  onClick={() => handleAddSkill()}
                >
                  + Thêm
                </button>
              </div>

              {form.skills.length > 0 && (
                <div className={cx('fw-skill-chips')}>
                  {form.skills.map((skill) => (
                    <span key={skill} className={cx('fw-skill-chip')}>
                      <span>{skill}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Xóa ${skill}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {availableSuggestions.length > 0 && (
                <div className={cx('fw-skill-suggestions')}>
                  <span>Gợi ý phổ biến:</span>
                  {availableSuggestions.slice(0, 5).map((skill) => (
                    <button
                      key={skill}
                      type="button"
                      className={cx('fw-suggest-btn')}
                      onClick={() => handleAddSkill(skill)}
                    >
                      + {skill}
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* 03 Học vấn */}
            <section id="section-education" className={cx('fw-card')}>
              <div className={cx('fw-card-header')}>
                <div className={cx('fw-card-header-left')}>
                  <div className={cx('fw-icon-box')}>
                    <IconEdu />
                  </div>
                  <div className={cx('fw-card-title-row')}>
                    <span className={cx('fw-card-num')}>03</span>
                    <h2 className={cx('fw-card-title')}>Học vấn</h2>
                    <span
                      className={cx(
                        'fw-count-pill',
                        form.educations.length === 0 && 'is-empty'
                      )}
                    >
                      {form.educations.length}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={cx('fw-btn', 'fw-btn-outline')}
                  onClick={addEducation}
                >
                  + Thêm học vấn
                </button>
              </div>

              {form.educations.length === 0 ? (
                <div className={cx('fw-empty-state')}>
                  <p className={cx('fw-empty-title')}>Chưa có thông tin học vấn.</p>
                  <button
                    type="button"
                    className={cx('fw-btn', 'fw-btn-outline')}
                    onClick={addEducation}
                  >
                    + Thêm học vấn đầu tiên
                  </button>
                </div>
              ) : (
                <div className={cx('fw-timeline')}>
                  {form.educations.map((edu, idx) => {
                    const rowError = Boolean(
                      errors[`educations[${idx}].school`] ||
                        errors[`educations[${idx}].endDate`]
                    );
                    const isCurrent = !edu.endDate;
                    const rangeLabel = edu.startDate
                      ? `${formatYear(edu.startDate)} – ${
                          edu.endDate ? formatYear(edu.endDate) : 'đến nay'
                        }`
                      : isCurrent
                      ? 'đến nay'
                      : '';
                    return (
                      <div
                        key={edu.id}
                        className={cx('fw-timeline-item', rowError && 'is-error')}
                      >
                        <span className={cx('fw-timeline-dot')} aria-hidden="true" />
                        <div className={cx('fw-entry-card', rowError && 'is-error')}>
                          <div className={cx('fw-entry-head')}>
                            <div className={cx('fw-entry-title-group')}>
                              <h3 className={cx('fw-entry-title')}>
                                {[edu.school, edu.major].filter(Boolean).join(' · ') ||
                                  `Học vấn #${idx + 1}`}
                              </h3>
                              {rangeLabel && (
                                <span className={cx('fw-badge-soft', 'is-date')}>
                                  {rangeLabel}
                                </span>
                              )}
                              {errors[`educations[${idx}].endDate`] && (
                                <span className={cx('fw-badge-soft', 'is-error')}>
                                  Cần kiểm tra ngày kết thúc
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              className={cx('fw-btn', 'fw-btn-delete')}
                              onClick={() => removeListItem('educations', idx)}
                            >
                              <IconTrash />
                              <span>Xóa</span>
                            </button>
                          </div>

                          <div className={cx('fw-grid-2')}>
                            <div className={cx('fw-field')}>
                              <label className={cx('fw-label')}>
                                Trường / Cơ sở đào tạo
                              </label>
                              <input
                                type="text"
                                className={cx(
                                  'fw-input',
                                  errors[`educations[${idx}].school`] && 'is-error'
                                )}
                                value={edu.school}
                                onChange={(e) =>
                                  updateListItem('educations', idx, 'school', e.target.value)
                                }
                                placeholder="Đại học FPT TP.HCM"
                              />
                              {errors[`educations[${idx}].school`] && (
                                <p className={cx('fw-error-text')}>
                                  {errors[`educations[${idx}].school`]}
                                </p>
                              )}
                            </div>

                            <div className={cx('fw-field')}>
                              <label className={cx('fw-label')}>
                                Chuyên ngành / Bằng cấp
                              </label>
                              <input
                                type="text"
                                className={cx('fw-input')}
                                value={edu.major}
                                onChange={(e) =>
                                  updateListItem('educations', idx, 'major', e.target.value)
                                }
                                placeholder="Kỹ thuật phần mềm"
                              />
                            </div>

                            <div className={cx('fw-field')}>
                              <label className={cx('fw-label')}>Ngày bắt đầu</label>
                              <input
                                type="date"
                                className={cx('fw-input')}
                                value={edu.startDate}
                                onChange={(e) =>
                                  updateListItem('educations', idx, 'startDate', e.target.value)
                                }
                              />
                            </div>

                            <div className={cx('fw-field')}>
                              <label className={cx('fw-label')}>Ngày kết thúc</label>
                              <input
                                type="date"
                                className={cx(
                                  'fw-input',
                                  errors[`educations[${idx}].endDate`] && 'is-error'
                                )}
                                value={edu.endDate}
                                onChange={(e) =>
                                  updateListItem('educations', idx, 'endDate', e.target.value)
                                }
                              />
                              {errors[`educations[${idx}].endDate`] && (
                                <p className={cx('fw-error-text')}>
                                  {errors[`educations[${idx}].endDate`]}
                                </p>
                              )}
                              <label className={cx('fw-checkbox-label')}>
                                <input
                                  type="checkbox"
                                  checked={isCurrent}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      updateListItem('educations', idx, 'endDate', '');
                                    }
                                  }}
                                />
                                <span>Đang theo học (đến nay)</span>
                              </label>
                            </div>

                            <div className={cx('fw-field', 'fw-field-full')}>
                              <label className={cx('fw-label')}>Mô tả</label>
                              <textarea
                                className={cx('fw-textarea')}
                                rows={2}
                                value={edu.description}
                                onChange={(e) =>
                                  updateListItem('educations', idx, 'description', e.target.value)
                                }
                                placeholder="Thành tích, môn học trọng tâm..."
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 04 Kinh nghiệm làm việc */}
            <section id="section-experience" className={cx('fw-card')}>
              <div className={cx('fw-card-header')}>
                <div className={cx('fw-card-header-left')}>
                  <div className={cx('fw-icon-box')}>
                    <IconExp />
                  </div>
                  <div className={cx('fw-card-title-row')}>
                    <span className={cx('fw-card-num')}>04</span>
                    <h2 className={cx('fw-card-title')}>Kinh nghiệm làm việc</h2>
                    <span
                      className={cx(
                        'fw-count-pill',
                        hasExpError
                          ? 'is-error'
                          : form.experiences.length === 0 && 'is-empty'
                      )}
                    >
                      {form.experiences.length}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={cx('fw-btn', 'fw-btn-outline')}
                  onClick={addExperience}
                >
                  + Thêm kinh nghiệm
                </button>
              </div>

              {form.experiences.length === 0 ? (
                <div className={cx('fw-empty-state')}>
                  <p className={cx('fw-empty-title')}>Chưa có kinh nghiệm làm việc.</p>
                  <button
                    type="button"
                    className={cx('fw-btn', 'fw-btn-outline')}
                    onClick={addExperience}
                  >
                    + Thêm kinh nghiệm đầu tiên
                  </button>
                </div>
              ) : (
                <div className={cx('fw-timeline')}>
                  {form.experiences.map((exp, idx) => {
                    const endDateError = errors[`experiences[${idx}].endDate`];
                    const titleError = errors[`experiences[${idx}].title`];
                    const rowError = Boolean(endDateError || titleError);
                    const isCurrent = !exp.endDate;
                    const isExpanded = Boolean(expandedExpIds[exp.id] || rowError);
                    const duration = calcDurationLabel(exp.startDate, exp.endDate);
                    const rangeText = exp.startDate
                      ? `${formatMonthYear(exp.startDate)} – ${
                          exp.endDate ? formatMonthYear(exp.endDate) : 'đến nay'
                        }`
                      : isCurrent
                      ? 'đến nay'
                      : '';

                    return (
                      <div
                        key={exp.id}
                        className={cx('fw-timeline-item', rowError && 'is-error')}
                      >
                        <span className={cx('fw-timeline-dot')} aria-hidden="true" />
                        <div className={cx('fw-entry-card', rowError && 'is-error')}>
                          <div className={cx('fw-entry-head', !isExpanded && 'is-compact')}>
                            <div className={cx('fw-entry-title-group')}>
                              <h3 className={cx('fw-entry-title')}>
                                {[exp.title, exp.company].filter(Boolean).join(' · ') ||
                                  `Kinh nghiệm #${idx + 1}`}
                              </h3>
                              {rowError && endDateError ? (
                                <span className={cx('fw-badge-soft', 'is-error')}>
                                  Cần kiểm tra ngày kết thúc
                                </span>
                              ) : isCurrent ? (
                                <span className={cx('fw-badge-soft', 'is-active')}>
                                  Đang làm việc · Đến nay
                                </span>
                              ) : (
                                rangeText && (
                                  <span className={cx('fw-badge-soft', 'is-date')}>
                                    {rangeText}
                                  </span>
                                )
                              )}
                              {!rowError && duration && (
                                <span className={cx('fw-badge-soft', 'is-date')}>
                                  {duration}
                                </span>
                              )}
                            </div>
                            <div className={cx('fw-entry-actions')}>
                              {!rowError && (
                                <button
                                  type="button"
                                  className={cx('fw-btn', 'fw-btn-delete')}
                                  onClick={() =>
                                    setExpandedExpIds((prev) => ({
                                      ...prev,
                                      [exp.id]: !isExpanded,
                                    }))
                                  }
                                  aria-label={
                                    isExpanded
                                      ? 'Thu gọn kinh nghiệm'
                                      : 'Mở rộng chi tiết kinh nghiệm'
                                  }
                                >
                                  <IconChevron
                                    size={18}
                                    className={cx(
                                      'fw-mobile-preview-chevron',
                                      isExpanded && 'is-open'
                                    )}
                                  />
                                </button>
                              )}
                              <button
                                type="button"
                                className={cx('fw-btn', 'fw-btn-delete')}
                                onClick={() => removeListItem('experiences', idx)}
                              >
                                <IconTrash />
                                <span>Xóa</span>
                              </button>
                            </div>
                          </div>

                          {!isExpanded ? (
                            exp.description && (
                              <p className={cx('fw-entry-summary')}>{exp.description}</p>
                            )
                          ) : (
                            <div className={cx('fw-grid-2')}>
                              <div className={cx('fw-field')}>
                                <label className={cx('fw-label')}>Vị trí</label>
                                <input
                                  type="text"
                                  className={cx('fw-input', titleError && 'is-error')}
                                  value={exp.title}
                                  onChange={(e) =>
                                    updateListItem('experiences', idx, 'title', e.target.value)
                                  }
                                  placeholder="Frontend Intern"
                                />
                                {titleError && (
                                  <p className={cx('fw-error-text')}>{titleError}</p>
                                )}
                              </div>

                              <div className={cx('fw-field')}>
                                <label className={cx('fw-label')}>Công ty</label>
                                <input
                                  type="text"
                                  className={cx('fw-input')}
                                  value={exp.company}
                                  onChange={(e) =>
                                    updateListItem('experiences', idx, 'company', e.target.value)
                                  }
                                  placeholder="Sao Mai Tech"
                                />
                              </div>

                              <div className={cx('fw-field')}>
                                <label className={cx('fw-label')}>Ngày bắt đầu</label>
                                <input
                                  type="date"
                                  className={cx('fw-input')}
                                  value={exp.startDate}
                                  onChange={(e) =>
                                    updateListItem('experiences', idx, 'startDate', e.target.value)
                                  }
                                />
                              </div>

                              <div className={cx('fw-field')}>
                                <label className={cx('fw-label')}>Ngày kết thúc</label>
                                <input
                                  type="date"
                                  className={cx('fw-input', endDateError && 'is-error')}
                                  value={exp.endDate}
                                  onChange={(e) =>
                                    updateListItem('experiences', idx, 'endDate', e.target.value)
                                  }
                                  aria-invalid={Boolean(endDateError)}
                                />
                                {endDateError && (
                                  <p className={cx('fw-error-text')}>{endDateError}</p>
                                )}
                                <label className={cx('fw-checkbox-label')}>
                                  <input
                                    type="checkbox"
                                    checked={isCurrent}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        updateListItem('experiences', idx, 'endDate', '');
                                      }
                                    }}
                                  />
                                  <span>
                                    {isCurrent
                                      ? 'Đang làm việc tại đây (đến nay)'
                                      : 'Đang làm việc tại đây'}
                                  </span>
                                </label>
                              </div>

                              <div className={cx('fw-field', 'fw-field-full')}>
                                <label className={cx('fw-label')}>Mô tả công việc</label>
                                <textarea
                                  className={cx('fw-textarea')}
                                  rows={2}
                                  value={exp.description}
                                  onChange={(e) =>
                                    updateListItem(
                                      'experiences',
                                      idx,
                                      'description',
                                      e.target.value
                                    )
                                  }
                                  placeholder="Mô tả công việc chính, công nghệ và kết quả đạt được..."
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 05 Dự án */}
            <section id="section-projects" className={cx('fw-card')}>
              <div className={cx('fw-card-header')}>
                <div className={cx('fw-card-header-left')}>
                  <div className={cx('fw-icon-box')}>
                    <IconProject />
                  </div>
                  <div className={cx('fw-card-title-row')}>
                    <span className={cx('fw-card-num')}>05</span>
                    <h2 className={cx('fw-card-title')}>Dự án</h2>
                    <span
                      className={cx(
                        'fw-count-pill',
                        hasPrjError
                          ? 'is-error'
                          : form.projects.length === 0 && 'is-empty'
                      )}
                    >
                      {form.projects.length}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className={cx('fw-btn', 'fw-btn-outline')}
                  onClick={addProject}
                >
                  + Thêm dự án
                </button>
              </div>

              {form.projects.length === 0 ? (
                <div className={cx('fw-empty-state')}>
                  <div className={cx('fw-empty-icon')}>
                    <IconEmptyProject />
                  </div>
                  <h3 className={cx('fw-empty-title')}>Chưa có dự án nào được thêm.</h3>
                  <p className={cx('fw-empty-desc')}>
                    Thêm dự án cá nhân hoặc đồ án để gây ấn tượng với nhà tuyển dụng.
                  </p>
                  <button
                    type="button"
                    className={cx('fw-btn', 'fw-btn-outline', 'fw-btn-outline-lg')}
                    onClick={addProject}
                  >
                    + Thêm dự án đầu tiên
                  </button>
                </div>
              ) : (
                <div className={cx('fw-main-col')} style={{ gap: 16 }}>
                  {form.projects.map((prj, idx) => {
                    const nameErr = errors[`projects[${idx}].name`];
                    const urlErr = errors[`projects[${idx}].url`];
                    const endDateErr = errors[`projects[${idx}].endDate`];
                    const rowError = Boolean(nameErr || urlErr || endDateErr);
                    return (
                      <div
                        key={prj.id}
                        className={cx('fw-entry-card', 'is-project', rowError && 'is-error')}
                      >
                        <div className={cx('fw-entry-head')}>
                          <div className={cx('fw-entry-title-group')}>
                            <h3 className={cx('fw-entry-title')}>
                              {prj.name || `Dự án #${idx + 1}`}
                            </h3>
                            {prj.role && (
                              <span className={cx('fw-badge-soft', 'is-role')}>
                                {prj.role}
                              </span>
                            )}
                            {endDateErr && (
                              <span className={cx('fw-badge-soft', 'is-error')}>
                                Cần kiểm tra ngày kết thúc
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            className={cx('fw-btn', 'fw-btn-delete')}
                            onClick={() => removeListItem('projects', idx)}
                          >
                            <IconTrash />
                            <span>Xóa</span>
                          </button>
                        </div>

                        <div className={cx('fw-grid-2')}>
                          <div className={cx('fw-field')}>
                            <label className={cx('fw-label')}>Tên dự án</label>
                            <input
                              type="text"
                              className={cx('fw-input', nameErr && 'is-error')}
                              value={prj.name}
                              onChange={(e) =>
                                updateListItem('projects', idx, 'name', e.target.value)
                              }
                              placeholder="F-Work Web App"
                            />
                            {nameErr && <p className={cx('fw-error-text')}>{nameErr}</p>}
                          </div>

                          <div className={cx('fw-field')}>
                            <label className={cx('fw-label')}>Vai trò</label>
                            <input
                              type="text"
                              className={cx('fw-input')}
                              value={prj.role}
                              onChange={(e) =>
                                updateListItem('projects', idx, 'role', e.target.value)
                              }
                              placeholder="UI/UX & Frontend"
                            />
                          </div>

                          <div className={cx('fw-field', 'fw-field-full')}>
                            <label className={cx('fw-label')}>
                              Đường dẫn dự án (tùy chọn)
                            </label>
                            <input
                              type="url"
                              className={cx('fw-input', urlErr && 'is-error')}
                              value={prj.url}
                              onChange={(e) =>
                                updateListItem('projects', idx, 'url', e.target.value)
                              }
                              placeholder="https://github.com/..."
                            />
                            {urlErr && <p className={cx('fw-error-text')}>{urlErr}</p>}
                          </div>

                          <div className={cx('fw-field')}>
                            <label className={cx('fw-label')}>Ngày bắt đầu</label>
                            <input
                              type="date"
                              className={cx('fw-input')}
                              value={prj.startDate}
                              onChange={(e) =>
                                updateListItem('projects', idx, 'startDate', e.target.value)
                              }
                            />
                          </div>

                          <div className={cx('fw-field')}>
                            <div className={cx('fw-label-row')}>
                              <label className={cx('fw-label')}>Ngày kết thúc</label>
                              {!prj.endDate && (
                                <span className={cx('fw-badge-soft', 'is-active')}>
                                  đến nay
                                </span>
                              )}
                            </div>
                            <input
                              type="date"
                              className={cx('fw-input', endDateErr && 'is-error')}
                              value={prj.endDate}
                              onChange={(e) =>
                                updateListItem('projects', idx, 'endDate', e.target.value)
                              }
                            />
                            {endDateErr && (
                              <p className={cx('fw-error-text')}>{endDateErr}</p>
                            )}
                          </div>

                          <div className={cx('fw-field', 'fw-field-full')}>
                            <label className={cx('fw-label')}>Mô tả dự án</label>
                            <textarea
                              className={cx('fw-textarea')}
                              rows={2}
                              value={prj.description}
                              onChange={(e) =>
                                updateListItem('projects', idx, 'description', e.target.value)
                              }
                              placeholder="Mục tiêu dự án, công nghệ sử dụng và đóng góp của bạn..."
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </form>

          {/* Right Sticky Sidebar matching Figma 272:1096 */}
          <aside className={cx('fw-aside')}>
            <section className={cx('fw-side-card')}>
              <span className={cx('fw-side-tag')}>Nhà tuyển dụng nhìn thấy</span>
              <h2 className={cx('fw-side-title')}>Xem trước thẻ ứng viên</h2>
              <RecruiterPreviewCard
                profile={form}
                initials={initials}
                latestRoleText={latestRolePreview}
              />
              <div className={cx('fw-preview-sync')}>
                <IconSync />
                <span>Tự động cập nhật khi bạn gõ.</span>
              </div>
            </section>

            <section className={cx('fw-side-card')}>
              <h2 className={cx('fw-side-title')} style={{ marginTop: 0 }}>
                Danh mục hoàn thiện
              </h2>
              <ul className={cx('fw-checklist')}>
                <li className={cx('fw-check-item', !isBasicComplete && 'is-todo')}>
                  {isBasicComplete ? (
                    <IconCheckGreen size={18} />
                  ) : (
                    <span className={cx('fw-check-circle-empty')} />
                  )}
                  <span>Thông tin cơ bản</span>
                </li>
                <li className={cx('fw-check-item', form.skills.length === 0 && 'is-todo')}>
                  {form.skills.length > 0 ? (
                    <IconCheckGreen size={18} />
                  ) : (
                    <span className={cx('fw-check-circle-empty')} />
                  )}
                  <span>Kỹ năng chuyên môn ({form.skills.length})</span>
                </li>
                <li
                  className={cx(
                    'fw-check-item',
                    hasEduError ? 'is-error' : form.educations.length === 0 && 'is-todo'
                  )}
                >
                  {hasEduError ? (
                    <a href="#section-education">
                      <span className={cx('fw-check-circle-err')}>!</span>
                      <span>Sửa lỗi mục Học vấn (03)</span>
                    </a>
                  ) : form.educations.length > 0 ? (
                    <>
                      <IconCheckGreen size={18} />
                      <span>Học vấn ({form.educations.length})</span>
                    </>
                  ) : (
                    <a href="#section-education">
                      <span className={cx('fw-check-circle-empty')} />
                      <span>Thêm học vấn (0/1)</span>
                    </a>
                  )}
                </li>
                <li
                  className={cx(
                    'fw-check-item',
                    hasExpError ? 'is-error' : form.experiences.length === 0 && 'is-todo'
                  )}
                >
                  {hasExpError ? (
                    <a href="#section-experience">
                      <span className={cx('fw-check-circle-err')}>!</span>
                      <span>Sửa lỗi ngày kết thúc (04)</span>
                    </a>
                  ) : form.experiences.length > 0 ? (
                    <>
                      <IconCheckGreen size={18} />
                      <span>Kinh nghiệm ({form.experiences.length})</span>
                    </>
                  ) : (
                    <a href="#section-experience">
                      <span className={cx('fw-check-circle-empty')} />
                      <span>Thêm kinh nghiệm (0/1)</span>
                    </a>
                  )}
                </li>
                <li
                  className={cx(
                    'fw-check-item',
                    hasPrjError ? 'is-error' : form.projects.length < 2 && 'is-todo'
                  )}
                >
                  {hasPrjError ? (
                    <a href="#section-projects">
                      <span className={cx('fw-check-circle-err')}>!</span>
                      <span>Sửa lỗi mục Dự án (05)</span>
                    </a>
                  ) : form.projects.length >= 2 ? (
                    <>
                      <IconCheckGreen size={18} />
                      <span>Dự án ({form.projects.length})</span>
                    </>
                  ) : (
                    <a href="#section-projects">
                      <span className={cx('fw-check-circle-empty')} />
                      <span>
                        {form.projects.length === 0
                          ? 'Thêm dự án đầu tiên (0/1)'
                          : `Thêm ít nhất 2 dự án (${form.projects.length}/2)`}
                      </span>
                    </a>
                  )}
                </li>
              </ul>
            </section>
          </aside>
        </div>
      </main>

      {/* Sticky Floating Action Dock matching Figma 272:1176 & 272:1570 */}
      <div className={cx('fw-dock-wrap')}>
        <div className={cx('fw-dock')}>
          <div
            className={cx(
              'fw-dock-status',
              errorKeys.length > 0 ? 'is-error' : !isDirty && 'is-clean'
            )}
          >
            <span
              className={cx(
                'fw-dock-dot',
                errorKeys.length > 0 ? 'is-error' : !isDirty && 'is-clean'
              )}
              aria-hidden="true"
            />
            <span>
              {errorKeys.length > 0
                ? errorSummaryText
                : isDirty
                ? 'Bạn có thay đổi chưa lưu'
                : 'Tất cả thay đổi đã được lưu'}
            </span>
          </div>
          <div className={cx('fw-dock-actions')}>
            <button
              type="button"
              className={cx('fw-btn', 'fw-btn-secondary')}
              onClick={handleCancel}
              disabled={!isDirty || saving}
            >
              Hủy thay đổi
            </button>
            <button
              type="button"
              className={cx('fw-btn', 'fw-btn-primary')}
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? 'Đang lưu...' : 'Lưu thay đổi'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}