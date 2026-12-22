export function toAsciiDigits(value: string) {
  return value.replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function normalizeIranPhone(raw: string): string | null {
  let value = toAsciiDigits(raw).replace(/[\s()-]/g, "");
  if (value.startsWith("0098")) value = "+98" + value.slice(4);
  if (value.startsWith("98") && !value.startsWith("+")) value = "+" + value;
  if (/^09\d{9}$/.test(value)) value = "+98" + value.slice(1);
  if (/^9\d{9}$/.test(value)) value = "+98" + value;
  return /^\+989\d{9}$/.test(value) ? value : null;
}

export function isValidIranNationalCode(raw: string): boolean {
  const value = toAsciiDigits(raw).replace(/\D/g, "");
  if (!/^\d{10}$/.test(value) || /^([0-9])\1{9}$/.test(value)) return false;
  const sum = value.slice(0, 9).split("").reduce((total, digit, index) => total + Number(digit) * (10 - index), 0);
  const remainder = sum % 11;
  const check = remainder < 2 ? remainder : 11 - remainder;
  return check === Number(value[9]);
}

export function normalizeIranPostalCode(raw: string): string | null {
  const value = toAsciiDigits(raw).replace(/\D/g, "");
  return /^\d{10}$/.test(value) && !/^0{10}$/.test(value) ? value : null;
}
