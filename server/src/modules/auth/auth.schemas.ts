import { z } from 'zod';
import { SIGNUP_ROLES } from '../users/user.types.js';

const email = z
  .string({ error: 'Enter your email.' })
  .trim()
  .toLowerCase()
  .min(1, 'Enter your email.')
  .max(254, 'This email is too long.')
  .pipe(z.email({ error: 'Enter a valid email, like you@example.com.' }));

/**
 * At least 8 characters, with a letter and a number.
 * At most 72 bytes, because bcrypt ignores anything after 72 bytes.
 */
const newPassword = z
  .string({ error: 'Enter a password.' })
  .min(8, 'Use at least 8 characters.')
  .refine((p) => new TextEncoder().encode(p).length <= 72, 'Use 72 characters or fewer.')
  .refine((p) => /\p{L}/u.test(p) && /\d/.test(p), 'Use at least one letter and one number.');

export const registerSchema = z.object({
  fullName: z
    .string({ error: 'Enter your full name.' })
    .trim()
    .min(2, 'Enter your full name.')
    .max(80, 'Use 80 characters or fewer.'),
  email,
  password: newPassword,
  role: z.enum(SIGNUP_ROLES, { error: 'Choose how you will use Livoreya.' }),
  acceptTerms: z.literal(true, { error: 'Please agree to the terms and privacy policy.' }),
});

export const loginSchema = z.object({
  email,
  // No strength rules here: we only check it matches.
  password: z.string({ error: 'Enter your password.' }).min(1, 'Enter your password.').max(200),
  remember: z.boolean().optional().default(false),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
