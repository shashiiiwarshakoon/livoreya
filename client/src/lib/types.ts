/** Shapes the API sends back. They match the server's user and division types. */
export type Role = 'user' | 'owner' | 'admin';

export interface PublicUser {
  id: string;
  fullName: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Division {
  slug: string;
  name: string;
  nameSi: string;
  order: number;
}

export interface LoginInput {
  email: string;
  password: string;
  remember: boolean;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
  role: 'user' | 'owner';
  acceptTerms: boolean;
}
