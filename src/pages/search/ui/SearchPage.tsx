import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

import type { Master, MasterCategory } from '@entities/master';
import {
  useSearchMasters,
  type MasterFilters,
  type MasterSort,
} from '@features/search-masters';
import { ROUTES } from '@shared/config';
import { useDebounce, useTelegram, useTelegramBackButton } from '@shared/hooks';
import { cn } from '@shared/lib';
import { Input } from '@shared/ui';
import { MasterCard } from '@widgets/master-card';

import styles from './SearchPage.module.css';

interface CategoryChip {
  id: MasterCategory | 'all';
  label: string;
}

const CATEGORY_CHIPS: CategoryChip[] = [
  { id: 'all', label: 'Все' },
  { id: 'nails', label: 'Ногти' },
  { id: 'hair', label: 'Волосы' },
  { id: 'massage', label: 'Массаж' },
  { id: 'brows', label: 'Брови' },
  { id: 'makeup', label: 'Макияж' },
  { id: 'other', label: 'Ещё' },
];

interface RatingChip {
  id: string;
  label: string;
  value?: number;
}

const RATING_CHIPS: RatingChip[] = [
  { id: 'any', label: 'Любой рейтинг' },
  { id: '4.5', label: '4.5★+', value: 4.5 },
  { id: '4.8', label: '4.8★+', value: 4.8 },
];

interface SortChip {
  id: MasterSort | 'default';
  label: string;
}

const SORT_CHIPS: SortChip[] = [
  { id: 'default', label: 'По умолчанию' },
  { id: 'rating', label: 'По рейтингу' },
  { id: 'reviews', label: 'По отзывам' },
];

export const SearchPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { hapticSelection } = useTelegram();

  useTelegramBackButton(() => navigate(-1));

  const urlQuery = searchParams.get('q') ?? '';
  const urlCategory = (searchParams.get('category') as MasterCategory | null) ?? undefined;
  const urlMinRating = searchParams.get('rating')
    ? Number(searchParams.get('rating'))
    : undefined;
  const urlSort = (searchParams.get('sort') as MasterSort | null) ?? undefined;

  const [query, setQuery] = useState(urlQuery);
  const debouncedQuery = useDebounce(query, 250);

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const next = new URLSearchParams(searchParams);
    if (debouncedQuery) {
      next.set('q', debouncedQuery);
    } else {
      next.delete('q');
    }
    if (next.toString() !== searchParams.toString()) {
      setSearchParams(next, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery]);

  const filters: MasterFilters = useMemo(
    () => ({
      query: debouncedQuery,
      category: urlCategory,
      minRating: urlMinRating,
      sort: urlSort,
    }),
    [debouncedQuery, urlCategory, urlMinRating, urlSort],
  );

  const results = useSearchMasters(filters);

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (value === null) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
    hapticSelection();
  };

  const handleCategory = (id: MasterCategory | 'all') => {
    setParam('category', id === 'all' ? null : id);
  };

  const handleRating = (chip: RatingChip) => {
    setParam('rating', chip.value ? String(chip.value) : null);
  };

  const handleSort = (chip: SortChip) => {
    setParam('sort', chip.id === 'default' ? null : chip.id);
  };

  const handleOpenMaster = (master: Master) => {
    navigate(`/master/${master.id}`);
  };

  const handleQueryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value);
  };

  const handleClearQuery = () => {
    setQuery('');
  };

  const activeFilters =
    Number(Boolean(urlCategory)) +
    Number(Boolean(urlMinRating)) +
    Number(Boolean(urlSort));

  return (
    <div className={styles.page}>
      <header className={styles.topBar}>
        <Input
          autoFocus
          placeholder="Имя мастера или услуга"
          value={query}
          onChange={handleQueryChange}
          leftIcon={<Search size={18} strokeWidth={1.8} />}
          rightSlot={
            query ? (
              <button
                type="button"
                aria-label="Очистить"
                className={styles.clear}
                onClick={handleClearQuery}
              >
                <X size={16} strokeWidth={1.8} />
              </button>
            ) : null
          }
        />
      </header>

      <div className={styles.filters}>
        <ul className={styles.chipRow}>
          {CATEGORY_CHIPS.map((chip) => {
            const isActive =
              (chip.id === 'all' && !urlCategory) || chip.id === urlCategory;
            return (
              <li key={chip.id}>
                <button
                  type="button"
                  onClick={() => handleCategory(chip.id)}
                  className={cn(styles.chip, { [styles.chipActive!]: isActive })}
                >
                  {chip.label}
                </button>
              </li>
            );
          })}
        </ul>

        <ul className={styles.chipRow}>
          {RATING_CHIPS.map((chip) => {
            const isActive =
              (chip.id === 'any' && !urlMinRating) || chip.value === urlMinRating;
            return (
              <li key={chip.id}>
                <button
                  type="button"
                  onClick={() => handleRating(chip)}
                  className={cn(styles.chip, { [styles.chipActive!]: isActive })}
                >
                  {chip.label}
                </button>
              </li>
            );
          })}
        </ul>

        <ul className={styles.chipRow}>
          {SORT_CHIPS.map((chip) => {
            const isActive =
              (chip.id === 'default' && !urlSort) || chip.id === urlSort;
            return (
              <li key={chip.id}>
                <button
                  type="button"
                  onClick={() => handleSort(chip)}
                  className={cn(styles.chip, { [styles.chipActive!]: isActive })}
                >
                  {chip.label}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={styles.resultsHeader}>
        <span className={styles.resultsCount}>
          Найдено: {results.length}
        </span>
        {activeFilters > 0 ? (
          <button
            type="button"
            className={styles.resetButton}
            onClick={() => {
              setSearchParams(query ? { q: query } : {}, { replace: true });
              hapticSelection();
            }}
          >
            <SlidersHorizontal size={13} strokeWidth={1.8} />
            Сбросить фильтры
          </button>
        ) : null}
      </div>

      {results.length === 0 ? (
        <div className={styles.empty}>
          <h2 className={styles.emptyTitle}>Никого не нашлось</h2>
          <p className={styles.emptyHint}>
            Попробуйте изменить запрос или сбросить фильтры.
          </p>
        </div>
      ) : (
        <div className={styles.list}>
          {results.map((master) => (
            <MasterCard key={master.id} master={master} onClick={handleOpenMaster} />
          ))}
        </div>
      )}

      <button
        type="button"
        className={styles.goHomeLink}
        onClick={() => navigate(ROUTES.HOME)}
      >
        На главную
      </button>
    </div>
  );
};
