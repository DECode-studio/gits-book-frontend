import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Pagination } from '@/components/ui/Pagination';

describe('Pagination component', () => {
  it('renders page summary and triggers page changes', () => {
    const onPageChange = vi.fn();
    render(
      <Pagination
        meta={{
          page: 2,
          limit: 10,
          total: 25,
          totalPages: 3,
          hasNextPage: true,
          hasPrevPage: true,
        }}
        onPageChange={onPageChange}
      />
    );

    expect(screen.getByText('11')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();
    expect(screen.getByText('25')).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Next page'));
    expect(onPageChange).toHaveBeenCalledWith(3);

    fireEvent.click(screen.getByLabelText('Previous page'));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it('disables Previous button on first page', () => {
    render(
      <Pagination
        meta={{
          page: 1,
          limit: 10,
          total: 5,
          totalPages: 1,
          hasNextPage: false,
          hasPrevPage: false,
        }}
        onPageChange={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Previous page')).toBeDisabled();
    expect(screen.getByLabelText('Next page')).toBeDisabled();
  });
});
