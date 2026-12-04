'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Building2, Users } from 'lucide-react';
import { CoverImage } from '@/components/ui/CoverImage';
import { apiClient, ApiClientError } from '@/lib/api-client';
import { ApiSuccessResponse, DashboardStats } from '@/types/api';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const res = await apiClient.get<ApiSuccessResponse<DashboardStats>>('/api/proxy/stats');
        if (active) {
          setStats(res.data.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof ApiClientError ? err.message : 'Failed to load dashboard statistics'
          );
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    };
    void loadStats();
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      label: 'Total Books',
      value: stats?.totalBooks ?? 0,
      href: '/books',
      icon: BookOpen,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      label: 'Active Authors',
      value: stats?.totalAuthors ?? 0,
      href: '/authors',
      icon: Users,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Active Publishers',
      value: stats?.totalPublishers ?? 0,
      href: '/publishers',
      icon: Building2,
      accent: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Catalog Overview</h1>
          <p className="mt-1 text-sm text-slate-500">
            Summary of active books, authors, and publishers in your publishing platform.
          </p>
        </div>
        <Link
          href="/books"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          Manage Books
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:border-indigo-300 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500">{card.label}</span>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between">
                {isLoading ? (
                  <div className="h-8 w-16 animate-pulse rounded bg-slate-200" />
                ) : (
                  <span className="text-3xl font-bold text-slate-900">{card.value}</span>
                )}
                <span className="text-xs font-medium text-indigo-600 opacity-0 transition-opacity group-hover:opacity-100">
                  View all →
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Books */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">Recently Added Books</h2>
          <Link href="/books" className="text-sm font-medium text-indigo-600 hover:text-indigo-700">
            See full catalog
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th scope="col" className="px-6 py-3">Book</th>
                <th scope="col" className="px-6 py-3">Author</th>
                <th scope="col" className="px-6 py-3">Publisher</th>
                <th scope="col" className="px-6 py-3">Year</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                Array.from({ length: 4 }).map((_, idx) => (
                  <tr key={idx}>
                    <td colSpan={4} className="px-6 py-4">
                      <div className="h-6 w-full animate-pulse rounded bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : stats && stats.recentBooks.length > 0 ? (
                stats.recentBooks.map((book) => (
                  <tr key={book.id} className="hover:bg-slate-50/70">
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <CoverImage src={book.coverUrl} alt={book.title} className="h-12 w-9 shrink-0" />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">{book.title}</p>
                          <p className="font-mono text-xs text-slate-500">{book.isbn}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3.5 text-slate-700">{book.author.name}</td>
                    <td className="px-6 py-3.5 text-slate-700">{book.publisher.name}</td>
                    <td className="px-6 py-3.5 text-slate-600">{book.publishedYear}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-slate-500">
                    No books found in the catalog yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
