import { format, isToday, isBefore, isAfter, startOfDay, endOfDay, subDays, addDays, startOfWeek, endOfWeek, eachDayOfInterval, parseISO, isSameDay, getDay, differenceInDays } from 'date-fns';

export function formatDate(date, pattern = 'yyyy-MM-dd') {
  return format(new Date(date), pattern);
}

export function formatDisplayDate(date) {
  return format(new Date(date), 'EEEE, MMMM d, yyyy');
}

export function formatShortDate(date) {
  return format(new Date(date), 'MMM d');
}

export function todayString() {
  return format(new Date(), 'yyyy-MM-dd');
}

export function isDateToday(dateStr) {
  return isToday(parseISO(dateStr));
}

export function isOverdue(dateStr) {
  if (!dateStr) return false;
  return isBefore(endOfDay(parseISO(dateStr)), startOfDay(new Date()));
}

export function isDueToday(dateStr) {
  if (!dateStr) return false;
  return isToday(parseISO(dateStr));
}

export function isFutureDate(dateStr) {
  if (!dateStr) return false;
  return isAfter(startOfDay(parseISO(dateStr)), endOfDay(new Date()));
}

export function getLastNDays(n) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    days.push(format(subDays(new Date(), i), 'yyyy-MM-dd'));
  }
  return days;
}

export function getWeekDays(date = new Date()) {
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const end = endOfWeek(date, { weekStartsOn: 1 });
  return eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'));
}

export function getDaysInMonth(year, month) {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0);
  return eachDayOfInterval({ start, end }).map(d => format(d, 'yyyy-MM-dd'));
}

export function getStartOfWeek(date = new Date()) {
  return startOfWeek(date, { weekStartsOn: 1 });
}

export function getTimeOfDay() {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

export function getDayOfWeek(dateStr) {
  return getDay(parseISO(dateStr));
}

export function parseDateStr(dateStr) {
  return parseISO(dateStr);
}

export function areSameDay(date1, date2) {
  return isSameDay(new Date(date1), new Date(date2));
}

export function daysBetween(date1, date2) {
  return differenceInDays(new Date(date1), new Date(date2));
}

export { subDays, addDays, format, parseISO, startOfWeek, endOfWeek, eachDayOfInterval };
