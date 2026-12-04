'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { AuthorFormModal } from '@/components/authors/AuthorFormModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/context/ToastContext';
import { apiClient, ApiClientError } from '@/lib/api-client';
import { ApiSuccessResponse, Author, PaginationMeta } from '@/types/api';

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

export default function AuthorsPage() {
  const { showToast } = useToast();

  const [authors, setAuthors] = useState<Author[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [nationality, setNationality] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [deletingAuthor, setDeletingAuthor] = useState<Author | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchAuthors = useCallback(async () => {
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
      if (nationality.trim()) params.nationality = nationality.trim();

      const res = await apiClient.get<ApiSuccessResponse<Author[]>>('/api/proxy/authors', {
        params,
      });
      setAuthors(res.data.data);
      setMeta(res.data.meta ?? DEFAULT_META);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load authors');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, sortBy, sortOrder, debouncedSearch, nationality]);

  useEffect(() => {
    void fetchAuthors();
  }, [fetchAuthors]);

  const handleDelete = async () => {
    if (!deletingAuthor) return;
    setIsDeleting(true);
    try {
      await apiClient.delete(`/api/proxy/authors/${deletingAuthor.id}`);
      showToast(`"${deletingAuthor.name}" was soft-deleted.`, 'success');
      setDeletingAuthor(null);
      void fetchAuthors();
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : 'Failed to delete author',
        'error'
      );
      setDeletingAuthor(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Authors</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage writers and view how many active books are linked to each author.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingAuthor(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Author
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search author name, bio, nationality..."
            aria-label="Search authors"
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <input
          type="text"
          value={nationality}
          onChange={(e) => {
            setNationality(e.target.value);
            setPage(1);
          }}
          placeholder="Filter nationality (e.g. Indonesian)"
          aria-label="Filter by nationality"
          className="rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
        />

        <div className="flex gap-2">
          <select
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split(':');
              setSortBy(field);
              setSortOrder(order as 'asc' | 'desc');
              setPage(1);
            }}
            aria-label="Sort authors"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="createdAt:desc">Newest Added</option>
            <option value="name:asc">Name (A-Z)</option>
            <option value="name:desc">Name (Z-A)</option>
            <option value="nationality:asc">Nationality (A-Z)</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              setDebouncedSearch('');
              setNationality('');
              setSortBy('createdAt');
              setSortOrder('desc');
              setPage(1);
            }}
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
                <th scope="col" className="px-6 py-3.5">Author</th>
                <th scope="col" className="px-6 py-3.5">Nationality</th>
                <th scope="col" className="px-6 py-3.5">Birth Date</th>
                <th scope="col" className="px-6 py-3.5">Books</th>
                <th scope="col" className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={5} className="px-6 py-4">
                      <div className="h-7 w-full animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : authors.length > 0 ? (
                authors.map((author) => (
                  <tr key={author.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900">{author.name}</p>
                      {author.bio && (
                        <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-slate-500">
                          {author.bio}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{author.nationality ?? '—'}</td>
                    <td className="px-6 py-3.5 text-slate-600">
                      {author.birthDate ? author.birthDate.slice(0, 10) : '—'}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        <BookOpen className="h-3 w-3" />
                        {author._count?.books ?? 0}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAuthor(author);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${author.name}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingAuthor(author)}
                          aria-label={`Delete ${author.name}`}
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
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    No authors match the current filters.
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

      <AuthorFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingAuthor={editingAuthor}
        onSaved={(_saved, mode) => {
          showToast(
            mode === 'create'
              ? 'Author created successfully!'
              : 'Author updated successfully!',
            'success'
          );
          void fetchAuthors();
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingAuthor)}
        onClose={() => setDeletingAuthor(null)}
        onConfirm={() => void handleDelete()}
        isLoading={isDeleting}
        title="Delete Author"
        message={`Are you sure you want to soft-delete "${deletingAuthor?.name}"? Authors with active books cannot be deleted until their books are reassigned or deleted.`}
      />
    </div>
  );
}
