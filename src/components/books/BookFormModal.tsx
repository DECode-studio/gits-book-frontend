'use client';

import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { CoverInput } from '@/components/ui/CoverInput';
import { Modal } from '@/components/ui/Modal';
import { apiClient, ApiClientError } from '@/lib/api-client';
import { bookFormSchema, BookFormValues } from '@/lib/validators';
import { ApiSuccessResponse, Author, Book, Publisher } from '@/types/api';

interface BookFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (book: Book, mode: 'create' | 'edit') => void;
  editingBook: Book | null;
  authors: Author[];
  publishers: Publisher[];
}

export function BookFormModal({
  isOpen,
  onClose,
  onSaved,
  editingBook,
  authors,
  publishers,
}: BookFormModalProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<BookFormValues>({
    resolver: zodResolver(bookFormSchema),
    defaultValues: {
      title: '',
      isbn: '',
      publishedYear: String(new Date().getFullYear()),
      pages: '',
      authorId: '',
      publisherId: '',
      coverUrl: '',
      description: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setServerError(null);
    if (editingBook) {
      reset({
        title: editingBook.title,
        isbn: editingBook.isbn,
        publishedYear: String(editingBook.publishedYear),
        pages: editingBook.pages ? String(editingBook.pages) : '',
        authorId: editingBook.authorId,
        publisherId: editingBook.publisherId,
        coverUrl: editingBook.coverUrl ?? '',
        description: editingBook.description ?? '',
      });
    } else {
      reset({
        title: '',
        isbn: '',
        publishedYear: String(new Date().getFullYear()),
        pages: '',
        authorId: authors[0]?.id ?? '',
        publisherId: publishers[0]?.id ?? '',
        coverUrl: '',
        description: '',
      });
    }
  }, [isOpen, editingBook, authors, publishers, reset]);

  const onSubmit = async (values: BookFormValues) => {
    setServerError(null);
    const payload = {
      title: values.title,
      isbn: values.isbn,
      publishedYear: Number(values.publishedYear),
      pages: values.pages ? Number(values.pages) : null,
      authorId: values.authorId,
      publisherId: values.publisherId,
      coverUrl: values.coverUrl ? values.coverUrl : null,
      description: values.description ? values.description : null,
    };

    try {
      if (editingBook) {
        const res = await apiClient.put<ApiSuccessResponse<Book>>(
          `/api/proxy/books/${editingBook.id}`,
          payload
        );
        onSaved(res.data.data, 'edit');
      } else {
        const res = await apiClient.post<ApiSuccessResponse<Book>>('/api/proxy/books', payload);
        onSaved(res.data.data, 'create');
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
        err.fieldErrors.forEach((fe) => {
          if (
            fe.field === 'title' ||
            fe.field === 'isbn' ||
            fe.field === 'publishedYear' ||
            fe.field === 'pages' ||
            fe.field === 'authorId' ||
            fe.field === 'publisherId' ||
            fe.field === 'coverUrl' ||
            fe.field === 'description'
          ) {
            setError(fe.field, { message: fe.message });
          }
        });
      } else {
        setServerError('Failed to save book. Please try again.');
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingBook ? 'Edit Book' : 'Add New Book'}
      description="Fill in book metadata and assign an author and publisher."
      size="lg"
    >
      {serverError && (
        <div
          role="alert"
          className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="book-title" className="mb-1 block text-sm font-medium text-slate-700">
              Title <span className="text-rose-500">*</span>
            </label>
            <input
              id="book-title"
              type="text"
              placeholder="e.g. Bumi Manusia"
              {...register('title')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.title && <p className="mt-1 text-xs text-rose-600">{errors.title.message}</p>}
          </div>

          <div>
            <label htmlFor="book-isbn" className="mb-1 block text-sm font-medium text-slate-700">
              ISBN <span className="text-rose-500">*</span>
            </label>
            <input
              id="book-isbn"
              type="text"
              placeholder="978-9799731234"
              {...register('isbn')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 font-mono text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.isbn && <p className="mt-1 text-xs text-rose-600">{errors.isbn.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="book-year" className="mb-1 block text-sm font-medium text-slate-700">
                Year <span className="text-rose-500">*</span>
              </label>
              <input
                id="book-year"
                type="number"
                {...register('publishedYear')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.publishedYear && (
                <p className="mt-1 text-xs text-rose-600">{errors.publishedYear.message}</p>
              )}
            </div>

            <div>
              <label htmlFor="book-pages" className="mb-1 block text-sm font-medium text-slate-700">
                Pages
              </label>
              <input
                id="book-pages"
                type="number"
                placeholder="e.g. 320"
                {...register('pages')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
              {errors.pages && (
                <p className="mt-1 text-xs text-rose-600">{errors.pages.message}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="book-author" className="mb-1 block text-sm font-medium text-slate-700">
              Author <span className="text-rose-500">*</span>
            </label>
            <select
              id="book-author"
              {...register('authorId')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">Select author...</option>
              {authors.map((author) => (
                <option key={author.id} value={author.id}>
                  {author.name}
                </option>
              ))}
            </select>
            {errors.authorId && (
              <p className="mt-1 text-xs text-rose-600">{errors.authorId.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="book-publisher"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Publisher <span className="text-rose-500">*</span>
            </label>
            <select
              id="book-publisher"
              {...register('publisherId')}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">Select publisher...</option>
              {publishers.map((publisher) => (
                <option key={publisher.id} value={publisher.id}>
                  {publisher.name}
                </option>
              ))}
            </select>
            {errors.publisherId && (
              <p className="mt-1 text-xs text-rose-600">{errors.publisherId.message}</p>
            )}
          </div>
        </div>

        <Controller
          control={control}
          name="coverUrl"
          render={({ field }) => (
            <CoverInput
              value={field.value ?? ''}
              onChange={field.onChange}
              error={errors.coverUrl?.message}
            />
          )}
        />

        <div>
          <label
            htmlFor="book-description"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Description
          </label>
          <textarea
            id="book-description"
            rows={3}
            placeholder="Brief synopsis of the book..."
            {...register('description')}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-600">{errors.description.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {editingBook ? 'Save Changes' : 'Create Book'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
