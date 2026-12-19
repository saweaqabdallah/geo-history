export const egyptianGrades = [
  "رابعة ابتدائي",
  "خامسة ابتدائي",
  "سادسة ابتدائي",
  "أولى إعدادي",
  "ثانية إعدادي",
  "ثالثة إعدادي",
  "أولى ثانوي",
  "ثانية ثانوي",
  "ثالثة ثانوي",
] as const;

export type EgyptianGrade = (typeof egyptianGrades)[number];

export function normalizeEgyptianPhone(value: string): string | null {
  const digits = value.replace(/\D/g, "");
  if (!/^01[0125]\d{8}$/.test(digits)) return null;
  return `+2${digits}`;
}