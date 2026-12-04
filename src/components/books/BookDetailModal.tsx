'use client';

import React from 'react';
import { Calendar, FileText, Hash, Building2, User } from 'lucide-react';
import { CoverImage } from '@/components/ui/CoverImage';
import { Modal } from '@/components/ui/Modal';
import { Book } from '@/types/api';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
}

export function BookDetailModal({ book, onClose }: BookDetailModalProps) {
  if (!book) return null;

  return (
    <Modal isOpen={Boolean(book)} onClose={onClose} title="Book Details" size="md">
      <div className="flex flex-col gap-5 sm:flex-row">
        <CoverImage
          src={book.coverUrl}
          alt={book.title}
          className="h-48 w-32 shrink-0 self-center sm:self-start"
        />

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <h3 className="text-xl font-bold text-slate-900">{book.title}</h3>
            <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-xs text-slate-500">
              <Hash className="h-3.5 w-3.5" />
              ISBN: {book.isbn}
            </p>
          </div>

          <dl className="grid grid-cols-1 gap-2 rounded-xl bg-slate-50 p-3.5 text-sm">
            <div className="flex items-center gap-2 text-slate-700">
              <User className="h-4 w-4 text-slate-400" />
              <dt className="font-medium text-slate-500">Author:</dt>
              <dd className="font-semibold text-slate-900">{book.author.name}</dd>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Building2 className="h-4 w-4 text-slate-400" />
              <dt className="font-medium text-slate-500">Publisher:</dt>
              <dd className="font-semibold text-slate-900">{book.publisher.name}</dd>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar className="h-4 w-4 text-slate-400" />
              <dt className="font-medium text-slate-500">Published Year:</dt>
              <dd>{book.publishedYear}</dd>
            </div>
            {book.pages !== null && (
              <div className="flex items-center gap-2 text-slate-700">
                <FileText className="h-4 w-4 text-slate-400" />
                <dt className="font-medium text-slate-500">Pages:</dt>
                <dd>{book.pages} pages</dd>
              </div>
            )}
          </dl>

          {book.description && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Synopsis
              </h4>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{book.description}</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
