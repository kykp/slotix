export interface TimeSlot {
  iso: string;
  label: string;
  available: boolean;
}

export interface BookedInterval {
  start: string;
  end: string;
}

export interface DayWorkingHours {
  enabled: boolean;
  start: string;
  end: string;
}

const SLOT_INTERVAL_MIN = 30;
const DEFAULT_DURATION_MIN = 30;
const DEFAULT_WORKING_HOURS: DayWorkingHours = {
  enabled: true,
  start: '10:00',
  end: '19:00',
};

const parseHHMM = (value: string): { hour: number; minute: number } => {
  const [h, m] = value.split(':');
  return { hour: Number(h) || 0, minute: Number(m) || 0 };
};

const hashString = (value: string): number => {
  let hash = 0;
  for (let i = 0; i < value.length; i += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
};

const isSameDay = (a: Date, b: Date): boolean =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const intervalsOverlap = (
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean => aStart < bEnd && bStart < aEnd;

export const startOfDay = (date: Date): Date => {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
};

export const generateDays = (count = 14, startDate: Date = new Date()): Date[] => {
  const start = startOfDay(startDate);
  return Array.from({ length: count }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
};

interface GenerateSlotsOptions {
  bookedIntervals?: BookedInterval[];
  durationMinutes?: number;
  workingHours?: DayWorkingHours;
}

export const generateSlots = (
  masterId: string,
  date: Date,
  options: GenerateSlotsOptions = {},
): TimeSlot[] => {
  const {
    bookedIntervals = [],
    durationMinutes = DEFAULT_DURATION_MIN,
    workingHours = DEFAULT_WORKING_HOURS,
  } = options;

  if (!workingHours.enabled) {
    return [];
  }

  const { hour: startHour, minute: startMinute } = parseHHMM(workingHours.start);
  const { hour: endHour, minute: endMinute } = parseHHMM(workingHours.end);
  const dayStart = new Date(date);
  dayStart.setHours(startHour, startMinute, 0, 0);
  const dayEnd = new Date(date);
  dayEnd.setHours(endHour, endMinute, 0, 0);
  const dayStartMs = dayStart.getTime();
  const dayEndMs = dayEnd.getTime();
  if (dayEndMs <= dayStartMs) {
    return [];
  }

  const now = new Date();
  const isToday = isSameDay(date, now);
  const nowMs = now.getTime();

  const intervals = bookedIntervals.map((interval) => ({
    start: new Date(interval.start).getTime(),
    end: new Date(interval.end).getTime(),
  }));

  // Pass 1: per-cell availability — past / overlapping real booking / mock-busy
  const cells: TimeSlot[] = [];
  for (
    let cellStartMs = dayStartMs;
    cellStartMs + SLOT_INTERVAL_MIN * 60_000 <= dayEndMs;
    cellStartMs += SLOT_INTERVAL_MIN * 60_000
  ) {
    const cellStart = new Date(cellStartMs);
    const cellEndMs = cellStartMs + SLOT_INTERVAL_MIN * 60_000;
    const iso = cellStart.toISOString();
    const label = `${String(cellStart.getHours()).padStart(2, '0')}:${String(cellStart.getMinutes()).padStart(2, '0')}`;

    const isPast = isToday && cellStartMs <= nowMs;
    const overlapsBooking = intervals.some((interval) =>
      intervalsOverlap(cellStartMs, cellEndMs, interval.start, interval.end),
    );
    const isMockBusy = hashString(`${masterId}-${iso}`) % 7 === 0;

    cells.push({
      iso,
      label,
      available: !isPast && !overlapsBooking && !isMockBusy,
    });
  }

  // Pass 2: a free slot is kept only if N consecutive cells fit starting here.
  // Truly busy cells remain visible (crossed out); free cells that can't be
  // valid starts for the requested duration are filtered out entirely.
  const slotsNeeded = Math.max(1, Math.ceil(durationMinutes / SLOT_INTERVAL_MIN));
  if (slotsNeeded === 1) {
    return cells;
  }

  return cells.filter((cell, index) => {
    if (!cell.available) {
      return true;
    }
    for (let offset = 1; offset < slotsNeeded; offset += 1) {
      const next = cells[index + offset];
      if (!next || !next.available) {
        return false;
      }
    }
    return true;
  });
};
