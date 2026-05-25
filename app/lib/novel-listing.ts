export type NovelOrder = 'latest' | 'newest' | 'trending' | 'rating' | 'title' | 'chapters';

export function parsePage(value: string | null) {
  const page = Number.parseInt(value ?? '1', 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

export function sortToOrder(value: string | null, fallback: NovelOrder): NovelOrder {
  if (value === 'Latest Update') return 'latest';
  if (value === 'Newest') return 'newest';
  if (value === 'Trending' || value === 'Popularity' || value === 'Trending Week') return 'trending';
  if (value === 'Best Rating') return 'rating';
  if (value === 'Most Chapters') return 'chapters';
  if (value === 'Title') return 'title';
  return fallback;
}

export function orderToSort(value: NovelOrder) {
  if (value === 'latest') return 'Latest Update';
  if (value === 'newest') return 'Newest';
  if (value === 'trending') return 'Trending';
  if (value === 'rating') return 'Best Rating';
  if (value === 'chapters') return 'Most Chapters';
  if (value === 'title') return 'Title';
  return 'Newest';
}

export function paginationItems(page: number, totalPages: number) {
  if (totalPages <= 4) return Array.from({ length: totalPages }, (_, index) => index + 1);
  return [1, 2, 3, '...', totalPages] as Array<number | string>;
}
