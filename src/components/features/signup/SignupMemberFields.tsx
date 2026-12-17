import type { FieldErrors, UseFormRegister } from "react-hook-form";
import type { SignupFormValues } from "@/libs/utils/signup";
import styles from "./Signup.module.css";

type SignupMemberFieldsProps = {
  register: UseFormRegister<SignupFormValues>;
  errors: FieldErrors<SignupFormValues>;
  onChange: () => void;
};

export function SignupMemberFields({ register, errors, onChange }: SignupMemberFieldsProps) {
  return (
    <section className={styles.group} aria-label="회원 정보">
      <label className={styles.field}>
        <span className={styles.labelRow}><span className={styles.label}>이름</span></span>
        <input {...register("name", { onChange })} type="text" autoComplete="name" placeholder="이름을 입력해주세요" aria-invalid={Boolean(errors.name)} />
        {errors.name?.message && <span className={styles.error} role="alert">{errors.name.message}</span>}
      </label>
      <label className={styles.field}>
        <span className={styles.labelRow}><span className={styles.label}>휴대폰 번호</span></span>
        <input {...register("phone", { onChange })} type="tel" autoComplete="tel" inputMode="tel" placeholder="010-0000-0000" aria-invalid={Boolean(errors.phone)} />
        {errors.phone?.message && <span className={styles.error} role="alert">{errors.phone.message}</span>}
      </label>
      <label className={styles.field}>
        <span className={styles.labelRow}><span className={styles.label}>생년월일</span></span>
        <input {...register("birth", { onChange })} type="date" autoComplete="bday" aria-invalid={Boolean(errors.birth)} />
        {errors.birth?.message && <span className={styles.error} role="alert">{errors.birth.message}</span>}
      </label>
    </section>
  );
}