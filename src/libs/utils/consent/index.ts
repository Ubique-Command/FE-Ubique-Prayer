import { z } from "zod";

const requiredConsent = z.boolean().refine((accepted) => accepted, {
  error: "필수 항목에 모두 동의해주세요.",
});

export const consentFormSchema = z.object({
  terms: requiredConsent,
  privacy: requiredConsent,
  sensitiveInfo: requiredConsent,
  age: requiredConsent,
});

export type ConsentFormValues = z.infer<typeof consentFormSchema>;
