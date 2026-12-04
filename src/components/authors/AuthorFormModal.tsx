'use client';

import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { apiClient, ApiClientError } from '@/lib/api-client';
import { authorFormSchema, AuthorFormValues } from '@/lib/validators';
import { ApiSuccessResponse, Author } from '@/types/api';

interface AuthorFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (author: Author, mode: 'create' | 'edit') => void;
  editingAuthor: Author | null;
}

export function AuthorFormModal({
  isOpen,
  onClose,
  onSaved,
  editingAuthor,
}: AuthorFormModalProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<AuthorFormValues>({
    resolver: zodResolver(authorFormSchema),
    defaultValues: {
      name: '',
      nationality: '',
      birthDate: '',
      bio: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setServerError(null);
    if (editingAuthor) {
      reset({
        name: editingAuthor.name,
        nationality: editingAuthor.nationality ?? '',
        birthDate: editingAuthor.birthDate
          ? editingAuthor.birthDate.slice(0, 10)
          : '',
        bio: editingAuthor.bio ?? '',
      });
    } else {
      reset({
        name: '',
        nationality: '',
        birthDate: '',
        bio: '',
      });
    }
  }, [isOpen, editingAuthor, reset]);

  const onSubmit = async (values: AuthorFormValues) => {
    setServerError(null);
    const payload = {
      name: values.name,
      nationality: values.nationality ? values.nationality : null,
      birthDate: values.birthDate ? values.birthDate : null,
      bio: values.bio ? values.bio : null,
    };

    try {
      if (editingAuthor) {
        const res = await apiClient.put<ApiSuccessResponse<Author>>(
          `/api/proxy/authors/${editingAuthor.id}`,
          payload
        );
        onSaved(res.data.data, 'edit');
      } else {
        const res = await apiClient.post<ApiSuccessResponse<Author>>(
          '/api/proxy/authors',
          payload
        );
        onSaved(res.data.data, 'create');
      }
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.message);
        err.fieldErrors.forEach((fe) => {
          if (
            fe.field === 'name' ||
            fe.field === 'nationality' ||
            fe.field === 'birthDate' ||
            fe.field === 'bio'
          ) {
            setError(fe.field, { message: fe.message });
          }
        });
      } else {
        setServerError('Failed to save author. Please try again.');
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingAuthor ? 'Edit Author' : 'Add New Author'}
      description="Enter author profile information."
      size="md"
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
        <div>
          <label htmlFor="author-name" className="mb-1 block text-sm font-medium text-slate-700">
            Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="author-name"
            type="text"
            placeholder="e.g. Pramoedya Ananta Toer"
            {...register('name')}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="author-nationality"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Nationality
            </label>
            <input
              id="author-nationality"
              type="text"
              placeholder="e.g. Indonesian"
              {...register('nationality')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.nationality && (
              <p className="mt-1 text-xs text-rose-600">{errors.nationality.message}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="author-birthdate"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Birth Date
            </label>
            <input
              id="author-birthdate"
              type="date"
              {...register('birthDate')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.birthDate && (
              <p className="mt-1 text-xs text-rose-600">{errors.birthDate.message}</p>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="author-bio" className="mb-1 block text-sm font-medium text-slate-700">
            Biography
          </label>
          <textarea
            id="author-bio"
            rows={3}
            placeholder="Short biography..."
            {...register('bio')}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.bio && <p className="mt-1 text-xs text-rose-600">{errors.bio.message}</p>}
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
            {editingAuthor ? 'Save Changes' : 'Create Author'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
