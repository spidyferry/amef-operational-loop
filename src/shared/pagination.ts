export interface PaginationParams {
  page: number;
  pageSize: number;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export function createPagination(
  page: unknown,
  pageSize: unknown,
): PaginationParams {
  const p = Math.max(1, Math.floor(Number(page) || 1));
  const ps = Math.max(1, Math.min(100, Math.floor(Number(pageSize) || 20)));
  return { page: p, pageSize: ps };
}

export function paginate<T>(
  items: T[],
  total: number,
  params: PaginationParams,
): PaginatedResult<T> {
  const totalPages = Math.max(1, Math.ceil(total / params.pageSize));
  return {
    items,
    total,
    page: params.page,
    pageSize: params.pageSize,
    totalPages,
    hasNext: params.page < totalPages,
    hasPrev: params.page > 1,
  };
}
