'use client';

import React, { useEffect, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { apiClient, ApiClientError } from '@/lib/api-client';
import { publisherFormSchema, PublisherFormValues } from '@/lib/validators';
import { ApiSuccessResponse, Publisher } from '@/types/api';

interface PublisherFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (publisher: Publisher, mode: 'create' | 'edit') => void;
  editingPublisher: Publisher | null;
}

export function PublisherFormModal({
  isOpen,
  onClose,
  onSaved,
  editingPublisher,
}: PublisherFormModalProps) {
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<PublisherFormValues>({
    resolver: zodResolver(publisherFormSchema),
    defaultValues: {
      name: '',
      email: '',
      website: '',
      address: '',
    },
  });

  useEffect(() => {
    if (!isOpen) return;
    setServerError(null);
    if (editingPublisher) {
      reset({
        name: editingPublisher.name,
        email: editingPublisher.email ?? '',
        website: editingPublisher.website ?? '',
        address: editingPublisher.address ?? '',
      });
    } else {
      reset({
        name: '',
        email: '',
        website: '',
        address: '',
      });
    }
  }, [isOpen, editingPublisher, reset]);

  const onSubmit = async (values: PublisherFormValues) => {
    setServerError(null);
    const payload = {
      name: values.name,
      email: values.email ? values.email : null,
      website: values.website ? values.website : null,
      address: values.address ? values.address : null,
    };

    try {
      if (editingPublisher) {
        const res = await apiClient.put<ApiSuccessResponse<Publisher>>(
          `/api/proxy/publishers/${editingPublisher.id}`,
          payload
        );
        onSaved(res.data.data, 'edit');
      } else {
        const res = await apiClient.post<ApiSuccessResponse<Publisher>>(
          '/api/proxy/publishers',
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
            fe.field === 'email' ||
            fe.field === 'website' ||
            fe.field === 'address'
          ) {
            setError(fe.field, { message: fe.message });
          }
        });
      } else {
        setServerError('Failed to save publisher. Please try again.');
      }
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingPublisher ? 'Edit Publisher' : 'Add New Publisher'}
      description="Enter publishing company details."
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
          <label
            htmlFor="publisher-name"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Publisher Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="publisher-name"
            type="text"
            placeholder="e.g. Gramedia Pustaka Utama"
            {...register('name')}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="publisher-email"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Contact Email
            </label>
            <input
              id="publisher-email"
              type="email"
              placeholder="editorial@publisher.com"
              {...register('email')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>

          <div>
            <label
              htmlFor="publisher-website"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Website
            </label>
            <input
              id="publisher-website"
              type="url"
              placeholder="https://www.publisher.com"
              {...register('website')}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            {errors.website && (
              <p className="mt-1 text-xs text-rose-600">{errors.website.message}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="publisher-address"
            className="mb-1 block text-sm font-medium text-slate-700"
          >
            Address
          </label>
          <textarea
            id="publisher-address"
            rows={2}
            placeholder="Street address, city, country..."
            {...register('address')}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {errors.address && (
            <p className="mt-1 text-xs text-rose-600">{errors.address.message}</p>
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
            {editingPublisher ? 'Save Changes' : 'Create Publisher'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
