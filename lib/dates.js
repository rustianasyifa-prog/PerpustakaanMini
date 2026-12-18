const MILLISECONDS_PER_DAY = 24 * 60 * 60 * 1000;
const INDONESIAN_DATE_FORMATTER = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function isValidCalendarDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function formatCalendarDate(value) {
  if (!isValidCalendarDate(value)) {
    throw new Error("Tanggal harus valid dan menggunakan format YYYY-MM-DD.");
  }

  return INDONESIAN_DATE_FORMATTER.format(new Date(`${value}T00:00:00.000Z`));
}

export function getCalendarDaysBetween(startDate, endDate) {
  if (!isValidCalendarDate(startDate) || !isValidCalendarDate(endDate)) {
    throw new Error("Tanggal harus valid dan menggunakan format YYYY-MM-DD.");
  }

  const start = Date.parse(`${startDate}T00:00:00.000Z`);
  const end = Date.parse(`${endDate}T00:00:00.000Z`);

  return (end - start) / MILLISECONDS_PER_DAY;
}

export function getDaysOverdue(dueDate, today = getLocalDateString()) {
  return Math.max(0, getCalendarDaysBetween(dueDate, today));
}
