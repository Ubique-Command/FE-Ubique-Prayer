import { z } from "zod";

export const signupFormSchema = z.object({
  cellId: z.number().int().positive("소속 셀을 선택해주세요."),
  teamIds: z.array(z.number().int().positive()),
  name: z.string().trim().min(1, "이름을 입력해주세요."),
  phone: z
    .string()
    .trim()
    .regex(/^01\d-?\d{3,4}-?\d{4}$/, "휴대폰 번호 형식을 확인해주세요."),
  birth: z.string().refine(
    (value) => value === "" || /^\d{4}-\d{2}-\d{2}$/.test(value),
    "생년월일 형식을 확인해주세요.",
  ),
});

export type SignupFormValues = z.infer<typeof signupFormSchema>;

export function formatPhoneNumber(phoneNumber: string): string {
  const digits = phoneNumber.replace(/\D/g, "");
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phoneNumber;
}
