import { Link } from "react-router";
import { EMPLOYMENT_TYPES, WORK_MODES } from "../../../shared/constants/labels";
import { formatDeadline } from "../../../shared/utils/format";
import { SalaryBand } from "./SalaryBand";
import styles from "./JobRow.module.css";

export function JobRow({ job, scaleMax }) {
  const details = [EMPLOYMENT_TYPES[job.employmentType], WORK_MODES[job.workMode], job.location];

  return (
    <li className={styles.row}>
      <div className={styles.info}>
        <h2>
          <Link to={`/jobs/${job.jobId}`}>{job.title}</Link>
        </h2>
        <p>{job.companyName}</p>
        <p className={styles.details}>{details.filter(Boolean).join(", ")}</p>
        <ul className={styles.skills} aria-label="Kỹ năng">
          {job.skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
      </div>
      <div className={styles.side}>
        <SalaryBand min={job.salaryMin} max={job.salaryMax} scaleMax={scaleMax} />
        <p className={styles.details}>{formatDeadline(job.deadline)}</p>
      </div>
    </li>
  );
}
