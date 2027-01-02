import { JobOverviewFields } from "./JobOverviewFields";
import { JobRequirementsCard } from "./JobRequirementsCard";
import { JobSalaryCard } from "./JobSalaryCard";
import styles from "../pages/CreateJobPage.module.css";

export function CreateJobForm({ form, errors, onChange }) {
  return (
    <form className={styles.editor} onSubmit={(event) => event.preventDefault()} noValidate>
      <JobOverviewFields form={form} errors={errors} onChange={onChange} />
      <JobSalaryCard form={form} errors={errors} onChange={onChange} />
      <JobRequirementsCard form={form} errors={errors} onChange={onChange} />
    </form>
  );
}
