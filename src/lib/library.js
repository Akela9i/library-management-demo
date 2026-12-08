export const BOOK_CATEGORIES = [
  "Уран зохиол",
  "Шинжлэх ухаан",
  "Түүх",
  "Хүүхдийн",
  "Сурах бичиг",
  "Урлаг",
  "Бусад",
];

export const MEMBER_TYPES = ["Насанд хүрэгч", "Оюутан", "Хүүхэд", "Тэтгэвэртэн", "Бусад"];

export const MEMBER_STATUSES = ["Идэвхтэй", "Түдгэлзүүлсэн"];

export function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10);
}

export function addDaysISO(days, from = todayISO()) {
  const [year, month, day] = from.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("mn-MN", { year: "numeric", month: "2-digit", day: "2-digit" });
}

export function longDate(value) {
  const date = value ? new Date(value) : new Date();
  return date.toLocaleDateString("mn-MN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });
}

export function daysLate(dueDate) {
  if (!dueDate) return 0;
  const due = new Date(`${dueDate}T00:00:00`);
  const now = new Date(`${todayISO()}T00:00:00`);
  return Math.max(0, Math.round((now - due) / 86400000));
}

export function isOverdue(loan) {
  return !loan.returned_date && loan.due_date && loan.due_date < todayISO();
}

export function loanTone(loan) {
  if (loan.returned_date) return "returned";
  return isOverdue(loan) ? "overdue" : "active";
}

export function loanStatusLabel(loan) {
  if (loan.returned_date) return "Буцаасан";
  return isOverdue(loan) ? "Хугацаа хэтэрсэн" : "Идэвхтэй";
}

export function initials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}