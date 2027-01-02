import { z } from 'zod';

export const signupFormSchema = z
  .object({
    clergy: z.boolean(),
    cellId: z.number().int().nonnegative(),
    teamIds: z.array(z.number().int().positive()),
    name: z.string().trim().min(1, '이름을 입력해주세요.'),
    phone: z
      .string()
      .trim()
      .regex(/^01\d-?\d{3,4}-?\d{4}$/, '휴대폰 번호 형식을 확인해주세요.'),
  })
  .refine((value) => value.clergy || value.cellId > 0, {
    path: ['cellId'],
    message: '소속 셀을 선택해주세요.',
  });

export type SignupFormValues = z.infer<typeof signupFormSchema>;

export function formatPhoneNumber(phoneNumber: string): string {
  const digits = phoneNumber.replace(/\D/g, '');
  if (digits.length === 11) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
  }
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return phoneNumber;
}
