import { useMemo } from 'react';

import { useMasterStore, type Master, type MasterCategory } from '@entities/master';

export type MasterSort = 'rating' | 'reviews';

export interface MasterFilters {
  query?: string;
  category?: MasterCategory;
  minRating?: number;
  sort?: MasterSort;
}

const normalize = (value: string): string => value.trim().toLowerCase();

export const useSearchMasters = (filters: MasterFilters): Master[] => {
  const masters = useMasterStore((state) => state.masters);

  return useMemo(() => {
    const query = filters.query ? normalize(filters.query) : '';
    const { category, minRating, sort } = filters;

    let results = masters.filter((master) => {
      if (query) {
        const haystack = `${master.name} ${master.specialization}`.toLowerCase();
        if (!haystack.includes(query)) {
          return false;
        }
      }
      if (category && master.category !== category) {
        return false;
      }
      if (minRating && master.rating < minRating) {
        return false;
      }
      return true;
    });

    if (sort === 'rating') {
      results = [...results].sort((a, b) => b.rating - a.rating);
    } else if (sort === 'reviews') {
      results = [...results].sort((a, b) => b.reviewsCount - a.reviewsCount);
    }

    return results;
  }, [masters, filters.query, filters.category, filters.minRating, filters.sort]);
};
