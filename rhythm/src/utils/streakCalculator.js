import { format, subDays, parseISO, getDay } from 'date-fns';

function isDayInFrequency(dateStr, frequency) {
  if (frequency === 'daily') return true;
  const dayNum = getDay(parseISO(dateStr));
  if (frequency === 'weekdays') return dayNum >= 1 && dayNum <= 5;
  if (Array.isArray(frequency)) return frequency.includes(dayNum);
  return true;
}

export function calculateCurrentStreak(completions, frequency, createdAt) {
  if (!completions || Object.keys(completions).length === 0) return 0;

  const today = format(new Date(), 'yyyy-MM-dd');
  let streak = 0;
  let checkDate = new Date();

  if (completions[today]) {
    streak = 1;
    checkDate = subDays(checkDate, 1);
  } else {
    checkDate = subDays(checkDate, 1);
  }

  const createdDay = createdAt ? format(parseISO(createdAt), 'yyyy-MM-dd') : null;

  for (let i = 0; i < 365; i++) {
    const dateStr = format(checkDate, 'yyyy-MM-dd');

    if (createdDay && dateStr < createdDay) break;

    if (!isDayInFrequency(dateStr, frequency)) {
      checkDate = subDays(checkDate, 1);
      continue;
    }

    if (completions[dateStr]) {
      streak++;
      checkDate = subDays(checkDate, 1);
    } else {
      break;
    }
  }

  return streak;
}

export function calculateLongestStreak(completions, frequency) {
  if (!completions || Object.keys(completions).length === 0) return 0;

  const sortedDates = Object.keys(completions)
    .filter(d => completions[d])
    .sort();

  if (sortedDates.length === 0) return 0;

  let longest = 0;
  let current = 0;
  let prevDate = null;

  for (const dateStr of sortedDates) {
    if (!isDayInFrequency(dateStr, frequency)) continue;

    if (!prevDate) {
      current = 1;
    } else {
      let expectedDate = subDays(parseISO(dateStr), 1);
      let gap = false;

      while (format(expectedDate, 'yyyy-MM-dd') > prevDate) {
        const edStr = format(expectedDate, 'yyyy-MM-dd');
        if (isDayInFrequency(edStr, frequency)) {
          gap = true;
          break;
        }
        expectedDate = subDays(expectedDate, 1);
      }

      if (!gap && format(expectedDate, 'yyyy-MM-dd') <= prevDate) {
        current++;
      } else {
        current = 1;
      }
    }

    if (current > longest) longest = current;
    prevDate = dateStr;
  }

  return longest;
}

export function getCompletionRate(completions, frequency, days) {
  let applicable = 0;
  let completed = 0;

  for (const dateStr of days) {
    if (isDayInFrequency(dateStr, frequency)) {
      applicable++;
      if (completions && completions[dateStr]) {
        completed++;
      }
    }
  }

  return applicable > 0 ? { completed, total: applicable, rate: completed / applicable } : { completed: 0, total: 0, rate: 0 };
}
