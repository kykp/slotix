import type { Review } from './types';

export const MOCK_REVIEWS: Review[] = [
  {
    id: 'r-1',
    masterId: 'm-1',
    authorName: 'Светлана К.',
    rating: 5,
    comment: 'Анна — настоящая фея! Маникюр держится 4 недели без сколов.',
    createdAt: '2026-05-18T10:00:00.000Z',
  },
  {
    id: 'r-2',
    masterId: 'm-1',
    authorName: 'Ирина М.',
    rating: 5,
    comment: 'Очень аккуратно, без боли. Цены адекватные, запись удобная.',
    createdAt: '2026-05-10T15:30:00.000Z',
  },
  {
    id: 'r-3',
    masterId: 'm-1',
    authorName: 'Дарья В.',
    rating: 4,
    comment: 'Хороший результат, чуть задержалась по времени, но это не критично.',
    createdAt: '2026-04-28T12:15:00.000Z',
  },
  {
    id: 'r-4',
    masterId: 'm-2',
    authorName: 'Алиса П.',
    rating: 5,
    comment: 'Мария сделала стрижку именно так, как я хотела. Записалась на следующую.',
    createdAt: '2026-05-20T18:00:00.000Z',
  },
  {
    id: 'r-5',
    masterId: 'm-2',
    authorName: 'Нина О.',
    rating: 5,
    createdAt: '2026-05-05T11:00:00.000Z',
  },
  {
    id: 'r-6',
    masterId: 'm-3',
    authorName: 'Андрей К.',
    rating: 5,
    comment: 'Лучший массаж в городе. Снимает напряжение за один сеанс.',
    createdAt: '2026-05-22T19:30:00.000Z',
  },
  {
    id: 'r-7',
    masterId: 'm-4',
    authorName: 'Юлия Р.',
    rating: 5,
    comment: 'Брови получились идеальной формы. Спасибо, Ольга!',
    createdAt: '2026-05-15T13:45:00.000Z',
  },
];

export const selectReviewsByMaster = (masterId: string): Review[] =>
  MOCK_REVIEWS.filter((review) => review.masterId === masterId).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
