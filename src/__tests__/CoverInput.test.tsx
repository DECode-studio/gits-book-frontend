import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CoverInput } from '@/components/ui/CoverInput';

describe('CoverInput component', () => {
  it('allows switching between Upload File and Image URL modes and updating URL', () => {
    const onChange = vi.fn();
    render(<CoverInput value="" onChange={onChange} />);

    expect(screen.getByRole('tab', { name: /upload file/i })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    fireEvent.click(screen.getByRole('tab', { name: /image url/i }));
    const urlInput = screen.getByPlaceholderText('https://example.com/book-cover.jpg');
    expect(urlInput).toBeInTheDocument();

    fireEvent.change(urlInput, { target: { value: 'https://example.com/my-cover.png' } });
    expect(onChange).toHaveBeenCalledWith('https://example.com/my-cover.png');
  });
});
