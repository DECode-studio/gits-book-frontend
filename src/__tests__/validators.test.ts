import { describe, expect, it } from 'vitest';
import {
  authorFormSchema,
  bookFormSchema,
  loginFormSchema,
  publisherFormSchema,
  registerFormSchema,
} from '@/lib/validators';

describe('Frontend Zod validators', () => {
  it('validates login and register schemas', () => {
    expect(
      loginFormSchema.safeParse({
        email: 'admin@gitsbooks.com',
        password: 'Password123!',
      }).success
    ).toBe(true);

    expect(
      registerFormSchema.safeParse({
        name: 'Jane Doe',
        email: 'jane@example.com',
        password: 'Password123!',
        confirmPassword: 'Mismatch!',
      }).success
    ).toBe(false);
  });

  it('validates book form with either external URL or uploaded cover path', () => {
    const baseBook = {
      title: 'Bumi Manusia',
      isbn: '978-9799731234',
      publishedYear: '1980',
      pages: '535',
      authorId: '11111111-1111-4111-8111-111111111101',
      publisherId: '22222222-2222-4222-8222-222222222201',
      description: 'Novel klasik Indonesia.',
    };

    expect(
      bookFormSchema.safeParse({
        ...baseBook,
        coverUrl: 'https://example.com/cover.jpg',
      }).success
    ).toBe(true);

    expect(
      bookFormSchema.safeParse({
        ...baseBook,
        coverUrl: '/uploads/covers/abc123.png',
      }).success
    ).toBe(true);

    expect(
      bookFormSchema.safeParse({
        ...baseBook,
        coverUrl: 'invalid-cover-string',
      }).success
    ).toBe(false);
  });

  it('validates author and publisher schemas', () => {
    expect(
      authorFormSchema.safeParse({
        name: 'Andrea Hirata',
        nationality: 'Indonesian',
        birthDate: '1967-10-24',
        bio: 'Author of Laskar Pelangi.',
      }).success
    ).toBe(true);

    expect(
      publisherFormSchema.safeParse({
        name: 'Gramedia',
        email: '',
        website: 'not-a-url',
        address: '',
      }).success
    ).toBe(false);
  });
});
