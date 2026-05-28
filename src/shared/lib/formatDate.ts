const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  day: 'numeric',
  month: 'short',
});

const TIME_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  hour: '2-digit',
  minute: '2-digit',
});

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat('ru-RU', {
  weekday: 'short',
});

export const formatShortDate = (date: Date | string): string => {
  const value = typeof date === 'string' ? new Date(date) : date;
  return SHORT_DATE_FORMATTER.format(value);
};

export const formatTime = (date: Date | string): string => {
  const value = typeof date === 'string' ? new Date(date) : date;
  return TIME_FORMATTER.format(value);
};

export const formatWeekday = (date: Date | string): string => {
  const value = typeof date === 'string' ? new Date(date) : date;
  return WEEKDAY_FORMATTER.format(value);
};

const startOfDay = (date: Date): Date => {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
};

export const formatBookingDateTime = (input: Date | string): string => {
  const date = typeof input === 'string' ? new Date(input) : input;
  const time = formatTime(date);
  const today = startOfDay(new Date());
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const target = startOfDay(date);

  if (target.getTime() === today.getTime()) {
    return `Сегодня, ${time}`;
  }
  if (target.getTime() === tomorrow.getTime()) {
    return `Завтра, ${time}`;
  }
  return `${formatShortDate(date)}, ${time}`;
};

export const formatTimeRange = (
  startInput: Date | string,
  durationMinutes: number,
): string => {
  const start = typeof startInput === 'string' ? new Date(startInput) : startInput;
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  return `${formatTime(start)}–${formatTime(end)}`;
};

export const formatDuration = (minutes: number): string => {
  if (minutes < 60) {
    return `${minutes} мин`;
  }

  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  if (rest === 0) {
    return `${hours} ч`;
  }

  return `${hours} ч ${rest} мин`;
};
