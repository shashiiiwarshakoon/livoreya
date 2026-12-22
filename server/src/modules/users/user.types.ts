/** user = finds places and writes reviews; owner = also lists places; admin = moderates. */
export const ROLES = ['user', 'owner', 'admin'] as const;
export type Role = (typeof ROLES)[number];

/** Roles a person can pick when signing up. Admins are only created by the seed script. */
export const SIGNUP_ROLES = ['user', 'owner'] as const satisfies readonly Role[];

export const USER_STATUSES = ['active', 'suspended'] as const;
export type UserStatus = (typeof USER_STATUSES)[number];

/** A user as the rest of the app sees it. Never contains the password hash. */
export interface User {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  status: UserStatus;
  createdAt: Date;
}

/** Only the login code needs the hash, so only this type carries it. */
export interface UserWithSecret extends User {
  passwordHash: string;
}

export interface NewUser {
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
}

/** The safe shape we send to the browser. */
export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  createdAt: string;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt.toISOString(),
  };
}
