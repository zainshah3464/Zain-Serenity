const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function parseBookingDate(value: unknown): Date | null {
  if (typeof value !== "string" || !DATE_ONLY.test(value)) return null;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value ? null : date;
}

export function validateBookingInput(input: {
  checkIn: unknown;
  checkOut: unknown;
  guests: unknown;
  children?: unknown;
}, propertyToday = new Date()) {
  const errors: string[] = [];
  const checkIn = parseBookingDate(input.checkIn);
  const checkOut = parseBookingDate(input.checkOut);
  const today = new Date(propertyToday);
  today.setUTCHours(0, 0, 0, 0);

  if (!checkIn) errors.push("Check-in date must be a valid YYYY-MM-DD date.");
  if (!checkOut) errors.push("Check-out date must be a valid YYYY-MM-DD date.");
  if (checkIn && checkIn < today) errors.push("Check-in date cannot be in the past.");
  if (checkIn && checkOut && checkOut <= checkIn) errors.push("Check-out must be after check-in.");
  if (!Number.isSafeInteger(input.guests) || (input.guests as number) < 1 || (input.guests as number) > 20) {
    errors.push("Guests must be a whole number between 1 and 20.");
  }
  const children = input.children === undefined ? 0 : input.children;
  if (!Number.isSafeInteger(children) || (children as number) < 0 || (children as number) > 20) {
    errors.push("Children must be a whole number between 0 and 20.");
  }
  return errors;
}
