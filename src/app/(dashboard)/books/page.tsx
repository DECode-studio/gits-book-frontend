'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Eye, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { BookDetailModal } from '@/components/books/BookDetailModal';
import { BookFormModal } from '@/components/books/BookFormModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CoverImage } from '@/components/ui/CoverImage';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/context/ToastContext';
import { apiClient, ApiClientError } from '@/lib/api-client';
import { ApiSuccessResponse, Author, Book, PaginationMeta, Publisher } from '@/types/api';

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

export default function BooksPage() {
  const { showToast } = useToast();

  const [books, setBooks] = useState<Book[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [authorId, setAuthorId] = useState('');
  const [publisherId, setPublisherId] = useState('');
  const [publishedYear, setPublishedYear] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  // Modals
  const [formOpen, setFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [viewingBook, setViewingBook] = useState<Book | null>(null);
  const [deletingBook, setDeletingBook] = useState<Book | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Load filter options (authors & publishers)
  useEffect(() => {
    const loadDropdowns = async () => {
      try {
        const [authorsRes, publishersRes] = await Promise.all([
          apiClient.get<ApiSuccessResponse<Author[]>>('/api/proxy/authors', {
            params: { limit: 100, sortBy: 'name', sortOrder: 'asc' },
          }),
          apiClient.get<ApiSuccessResponse<Publisher[]>>('/api/proxy/publishers', {
            params: { limit: 100, sortBy: 'name', sortOrder: 'asc' },
          }),
        ]);
        setAuthors(authorsRes.data.data);
        setPublishers(publishersRes.data.data);
      } catch {
        // Non-blocking; main books fetch will display any connectivity error
      }
    };
    void loadDropdowns();
  }, []);

  const fetchBooks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params: Record<string, string | number> = {
        page,
        limit,
        sortBy,
        sortOrder,
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (authorId) params.authorId = authorId;
      if (publisherId) params.publisherId = publisherId;
      if (publishedYear.trim()) params.publishedYear = Number(publishedYear.trim());

      const res = await apiClient.get<ApiSuccessResponse<Book[]>>('/api/proxy/books', {
        params,
      });
      setBooks(res.data.data);
      setMeta(res.data.meta ?? DEFAULT_META);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load books');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, sortBy, sortOrder, debouncedSearch, authorId, publisherId, publishedYear]);

  useEffect(() => {
    void fetchBooks();
  }, [fetchBooks]);

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setAuthorId('');
    setPublisherId('');
    setPublishedYear('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  const handleDelete = async () => {
    if (!deletingBook) return;
    setIsDeleting(true);
    try {
      await apiClient.delete(`/api/proxy/books/${deletingBook.id}`);
      showToast(`"${deletingBook.title}" was moved to archive (soft-deleted).`, 'success');
      setDeletingBook(null);
      void fetchBooks();
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : 'Failed to delete book',
        'error'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Books Catalog</h1>
          <p className="mt-1 text-sm text-slate-500">
            Browse, filter, and manage published books with their authors and publishers.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingBook(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Book
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search title, ISBN, author, publisher..."
            aria-label="Search books"
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <select
          value={authorId}
          onChange={(e) => {
            setAuthorId(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by author"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Authors</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          value={publisherId}
          onChange={(e) => {
            setPublisherId(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by publisher"
          className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">All Publishers</option>
          {publishers.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>

        <div className="flex gap-2">
          <input
            type="number"
            value={publishedYear}
            onChange={(e) => {
              setPublishedYear(e.target.value);
              setPage(1);
            }}
            placeholder="Year"
            aria-label="Filter by published year"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split(':');
              setSortBy(field);
              setSortOrder(order as 'asc' | 'desc');
              setPage(1);
            }}
            aria-label="Sort books"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="createdAt:desc">Newest Added</option>
            <option value="title:asc">Title (A-Z)</option>
            <option value="title:desc">Title (Z-A)</option>
            <option value="publishedYear:desc">Year (Newest)</option>
            <option value="publishedYear:asc">Year (Oldest)</option>
          </select>

          <button
            type="button"
            onClick={handleResetFilters}
            title="Reset filters"
            aria-label="Reset filters"
            className="shrink-0 rounded-xl border border-slate-300 px-3 py-2 text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3.5">Book</th>
                <th scope="col" className="px-6 py-3.5">Author</th>
                <th scope="col" className="px-6 py-3.5">Publisher</th>
                <th scope="col" className="px-6 py-3.5">Year</th>
                <th scope="col" className="px-6 py-3.5">Pages</th>
                <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={6} className="px-6 py-4">
                      <div className="h-8 w-full animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : books.length > 0 ? (
                books.map((book) => (
                  <tr key={book.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <CoverImage
                          src={book.coverUrl}
                          alt={book.title}
                          className="h-14 w-10 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">{book.title}</p>
                          <p className="font-mono text-xs text-slate-500">{book.isbn}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{book.author.name}</td>
                    <td className="px-6 py-3.5 text-slate-700">{book.publisher.name}</td>
                    <td className="px-6 py-3.5 text-slate-600">{book.publishedYear}</td>
                    <td className="px-6 py-3.5 text-slate-600">{book.pages ?? '—'}</td>
                    <td className="px-6 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingBook(book)}
                          aria-label={`View ${book.title}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBook(book);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${book.title}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingBook(book)}
                          aria-label={`Delete ${book.title}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    No books match the current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          meta={meta}
          onPageChange={(nextPage) => setPage(nextPage)}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
        />
      </div>

      <BookFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingBook={editingBook}
        authors={authors}
        publishers={publishers}
        onSaved={(_saved, mode) => {
          showToast(
            mode === 'create' ? 'Book created successfully!' : 'Book updated successfully!',
            'success'
          );
          void fetchBooks();
        }}
      />

      <BookDetailModal book={viewingBook} onClose={() => setViewingBook(null)} />

      <ConfirmDialog
        isOpen={Boolean(deletingBook)}
        onClose={() => setDeletingBook(null)}
        onConfirm={() => void handleDelete()}
        isLoading={isDeleting}
        title="Delete Book"
        message={`Are you sure you want to delete "${deletingBook?.title}"? This record will be soft-deleted from the active catalog.`}
      />
    </div>
  );
}
