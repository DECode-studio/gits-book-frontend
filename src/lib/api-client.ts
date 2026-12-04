import axios, { AxiosError } from 'axios';
import { ApiErrorResponse, ApiSuccessResponse, FieldError, UploadCoverResponse } from '@/types/api';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errorCode: string;
  public readonly fieldErrors: FieldError[];

  constructor(
    message: string,
    status = 500,
    errorCode = 'UNKNOWN_ERROR',
    fieldErrors: FieldError[] = []
  ) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errorCode = errorCode;
    this.fieldErrors = fieldErrors;
  }
}

export const apiClient = axios.create({
  baseURL: '/',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    const status = error.response?.status ?? 500;
    const data = error.response?.data;
    const message = data?.message || error.message || 'An unexpected error occurred';
    const errorCode = data?.errorCode || 'REQUEST_FAILED';
    const fieldErrors = data?.errors ?? [];

    return Promise.reject(new ApiClientError(message, status, errorCode, fieldErrors));
  }
);

export function resolveCoverSrc(coverUrl: string | null | undefined): string | null {
  if (!coverUrl) return null;
  const trimmed = coverUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/uploads/')) {
    return `/api${trimmed}`;
  }
  return trimmed;
}

export async function uploadCoverFile(file: File): Promise<UploadCoverResponse> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await apiClient.post<ApiSuccessResponse<UploadCoverResponse>>(
    '/api/proxy/uploads/cover',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  return res.data.data;
}
