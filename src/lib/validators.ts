import { z } from 'zod';

const UPLOAD_COVER_PATH_REGEX = /^\/uploads\/covers\/[a-zA-Z0-9._-]+$/;

export function isValidCoverValue(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return true;
  if (UPLOAD_COVER_PATH_REGEX.test(trimmed)) return true;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

export const loginFormSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerFormSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must be at least 2 characters')
      .max(100, 'Name must be at most 100 characters'),
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password must be at most 100 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const authorFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Author name must be at least 2 characters')
    .max(150, 'Author name must be at most 150 characters'),
  nationality: z.string().trim().max(100, 'Max 100 characters'),
  birthDate: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true;
        const parsed = new Date(val);
        return !Number.isNaN(parsed.getTime()) && parsed <= new Date();
      },
      { message: 'Enter a valid past date' }
    ),
  bio: z.string().trim().max(2000, 'Max 2000 characters'),
});

export const publisherFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Publisher name must be at least 2 characters')
    .max(150, 'Publisher name must be at most 150 characters'),
  email: z
    .string()
    .trim()
    .refine((val) => !val || z.string().email().safeParse(val).success, {
      message: 'Enter a valid email address',
    }),
  website: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true;
        try {
          const parsed = new URL(val);
          return parsed.protocol === 'http:' || parsed.protocol === 'https:';
        } catch {
          return false;
        }
      },
      { message: 'Website must start with http:// or https://' }
    ),
  address: z.string().trim().max(500, 'Max 500 characters'),
});

export const bookFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Book title is required')
    .max(255, 'Title must be at most 255 characters'),
  isbn: z
    .string()
    .trim()
    .min(5, 'ISBN must be at least 5 characters')
    .max(30, 'ISBN must be at most 30 characters'),
  publishedYear: z
    .string()
    .trim()
    .min(1, 'Published year is required')
    .refine(
      (val) => {
        const num = Number(val);
        return Number.isInteger(num) && num >= 1000 && num <= new Date().getFullYear() + 5;
      },
      { message: `Year must be an integer between 1000 and ${new Date().getFullYear() + 5}` }
    ),
  pages: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true;
        const num = Number(val);
        return Number.isInteger(num) && num >= 1 && num <= 50000;
      },
      { message: 'Pages must be a positive integer (1 - 50,000)' }
    ),
  authorId: z.string().uuid('Please select an author'),
  publisherId: z.string().uuid('Please select a publisher'),
  coverUrl: z
    .string()
    .trim()
    .refine(isValidCoverValue, {
      message: 'Cover must be a valid http(s) URL or uploaded cover image',
    }),
  description: z.string().trim().max(3000, 'Max 3000 characters'),
});

export type LoginFormValues = z.infer<typeof loginFormSchema>;
export type RegisterFormValues = z.infer<typeof registerFormSchema>;
export type AuthorFormValues = z.infer<typeof authorFormSchema>;
export type PublisherFormValues = z.infer<typeof publisherFormSchema>;
export type BookFormValues = z.infer<typeof bookFormSchema>;
