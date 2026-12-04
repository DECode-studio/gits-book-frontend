export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface FieldError {
  field: string;
  message: string;
}

export interface ApiSuccessResponse<T> {
  success: true;
  message: string;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  message: string;
  errorCode: string;
  errors?: FieldError[];
}

export interface Author {
  id: string;
  name: string;
  bio: string | null;
  nationality: string | null;
  birthDate: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    books: number;
  };
}

export interface Publisher {
  id: string;
  name: string;
  address: string | null;
  website: string | null;
  email: string | null;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
  _count?: {
    books: number;
  };
}

export interface Book {
  id: string;
  title: string;
  isbn: string;
  publishedYear: number;
  description: string | null;
  pages: number | null;
  coverUrl: string | null;
  authorId: string;
  publisherId: string;
  author: {
    id: string;
    name: string;
    nationality?: string | null;
  };
  publisher: {
    id: string;
    name: string;
    website?: string | null;
  };
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalBooks: number;
  totalAuthors: number;
  totalPublishers: number;
  recentBooks: Book[];
}

export interface UploadCoverResponse {
  url: string;
  filename: string;
  mimeType: string;
  size: number;
}
