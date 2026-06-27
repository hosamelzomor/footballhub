export type EntityId = string;

export interface PaginationOptions {
  page: number;
  limit: number;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}

export interface ServiceResult<T> {
  success: boolean;
  data?: T;
  error?: string;
}