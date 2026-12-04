'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BookOpen, ExternalLink, Pencil, Plus, RotateCcw, Search, Trash2 } from 'lucide-react';
import { PublisherFormModal } from '@/components/publishers/PublisherFormModal';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Pagination } from '@/components/ui/Pagination';
import { useToast } from '@/context/ToastContext';
import { apiClient, ApiClientError } from '@/lib/api-client';
import { ApiSuccessResponse, PaginationMeta, Publisher } from '@/types/api';

const DEFAULT_META: PaginationMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
  hasNextPage: false,
  hasPrevPage: false,
};

export default function PublishersPage() {
  const { showToast } = useToast();

  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingPublisher, setEditingPublisher] = useState<Publisher | null>(null);
  const [deletingPublisher, setDeletingPublisher] = useState<Publisher | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchPublishers = useCallback(async () => {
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

      const res = await apiClient.get<ApiSuccessResponse<Publisher[]>>('/api/proxy/publishers', {
        params,
      });
      setPublishers(res.data.data);
      setMeta(res.data.meta ?? DEFAULT_META);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Failed to load publishers');
    } finally {
      setIsLoading(false);
    }
  }, [page, limit, sortBy, sortOrder, debouncedSearch]);

  useEffect(() => {
    void fetchPublishers();
  }, [fetchPublishers]);

  const handleDelete = async () => {
    if (!deletingPublisher) return;
    setIsDeleting(true);
    try {
      await apiClient.delete(`/api/proxy/publishers/${deletingPublisher.id}`);
      showToast(`"${deletingPublisher.name}" was soft-deleted.`, 'success');
      setDeletingPublisher(null);
      void fetchPublishers();
    } catch (err) {
      showToast(
        err instanceof ApiClientError ? err.message : 'Failed to delete publisher',
        'error'
      );
      setDeletingPublisher(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Publishers</h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage publishing houses and monitor their active catalog count.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingPublisher(null);
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Publisher
        </button>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search publisher name, address, email..."
            aria-label="Search publishers"
            className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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
            aria-label="Sort publishers"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          >
            <option value="createdAt:desc">Newest Added</option>
            <option value="name:asc">Name (A-Z)</option>
            <option value="name:desc">Name (Z-A)</option>
          </select>

          <button
            type="button"
            onClick={() => {
              setSearchInput('');
              setDebouncedSearch('');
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
                <th scope="col" className="px-6 py-3.5">Publisher</th>
                <th scope="col" className="px-6 py-3.5">Contact</th>
                <th scope="col" className="px-6 py-3.5">Website</th>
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
              ) : publishers.length > 0 ? (
                publishers.map((publisher) => (
                  <tr key={publisher.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <p className="font-semibold text-slate-900">{publisher.name}</p>
                      {publisher.address && (
                        <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-slate-500">
                          {publisher.address}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{publisher.email ?? '—'}</td>
                    <td className="px-6 py-3.5">
                      {publisher.website ? (
                        <a
                          href={publisher.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-indigo-600 hover:underline"
                        >
                          <span className="max-w-[180px] truncate">{publisher.website}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                        <BookOpen className="h-3 w-3" />
                        {publisher._count?.books ?? 0}
                      </span>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPublisher(publisher);
                            setFormOpen(true);
                          }}
                          aria-label={`Edit ${publisher.name}`}
                          className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingPublisher(publisher)}
                          aria-label={`Delete ${publisher.name}`}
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
                    No publishers match the current filters.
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

      <PublisherFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingPublisher={editingPublisher}
        onSaved={(_saved, mode) => {
          showToast(
            mode === 'create'
              ? 'Publisher created successfully!'
              : 'Publisher updated successfully!',
            'success'
          );
          void fetchPublishers();
        }}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingPublisher)}
        onClose={() => setDeletingPublisher(null)}
        onConfirm={() => void handleDelete()}
        isLoading={isDeleting}
        title="Delete Publisher"
        message={`Are you sure you want to soft-delete "${deletingPublisher?.name}"? Publishers with active books cannot be deleted until their books are reassigned or deleted.`}
      />
    </div>
  );
}
