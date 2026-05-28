export type MasterCategory = 'nails' | 'hair' | 'massage' | 'brows' | 'makeup' | 'other';

export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export interface DaySchedule {
  enabled: boolean;
  start: string;
  end: string;
}

export type WeeklySchedule = Record<Weekday, DaySchedule>;

export interface Master {
  id: string;
  name: string;
  specialization: string;
  category: MasterCategory;
  rating: number;
  reviewsCount: number;
  avatarUrl?: string;
  nextAvailableSlot?: string;
  city?: string;
  description?: string;
  workingHours?: WeeklySchedule;
}

export const WEEKDAYS: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];

export const WEEKDAY_LABELS: Record<Weekday, string> = {
  mon: 'Пн',
  tue: 'Вт',
  wed: 'Ср',
  thu: 'Чт',
  fri: 'Пт',
  sat: 'Сб',
  sun: 'Вс',
};

export const WEEKDAY_LABELS_FULL: Record<Weekday, string> = {
  mon: 'Понедельник',
  tue: 'Вторник',
  wed: 'Среда',
  thu: 'Четверг',
  fri: 'Пятница',
  sat: 'Суббота',
  sun: 'Воскресенье',
};

export const DEFAULT_SCHEDULE: WeeklySchedule = {
  mon: { enabled: true, start: '10:00', end: '19:00' },
  tue: { enabled: true, start: '10:00', end: '19:00' },
  wed: { enabled: true, start: '10:00', end: '19:00' },
  thu: { enabled: true, start: '10:00', end: '19:00' },
  fri: { enabled: true, start: '10:00', end: '19:00' },
  sat: { enabled: true, start: '11:00', end: '17:00' },
  sun: { enabled: false, start: '11:00', end: '17:00' },
};
