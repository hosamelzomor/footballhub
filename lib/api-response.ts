import { NextResponse } from "next/server";

export interface ApiSuccessResponse<TData> {
  success: true;
  data: TData;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiErrorResponse {
  success: false;
  error: ApiErrorBody;
}

export type ApiResponse<TData> = ApiSuccessResponse<TData> | ApiErrorResponse;

export function apiSuccess<TData>(data: TData, init?: ResponseInit) {
  return NextResponse.json<ApiSuccessResponse<TData>>(
    {
      success: true,
      data,
    },
    init,
  );
}

export function apiError(error: ApiErrorBody, init?: ResponseInit) {
  return NextResponse.json<ApiErrorResponse>(
    {
      success: false,
      error,
    },
    init,
  );
}
