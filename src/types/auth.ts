export type UUID = string;

export type OrganizationRole = "owner" | "admin" | "scanner";

export interface User {
  id: UUID;
  email: string;
  firstname: string | null;
  lastname: string | null;
  created_at: string;
  updated_at?: string;
}

export interface OrganizationMembership {
  organization_id: UUID;
  organization_name: string;
  slug: string;
  role: OrganizationRole;
}

export interface Organization {
  id: UUID;
  name: string;
  slug: string;
  is_verified: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthResponse {
  message?: string;
  token: string;
  user: User;
  organizations: OrganizationMembership[];
  activeOrganizationId?: UUID | null;
}

export interface MeResponse {
  user: User;
  organizations: OrganizationMembership[];
  activeOrganizationId?: UUID | null;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  password: string;
  firstname?: string | null;
  lastname?: string | null;
}

export interface UpdateProfileInput {
  firstname?: string | null;
  lastname?: string | null;
  currentPassword?: string;
  newPassword?: string;
}

export interface UpdateProfileResponse {
  message?: string;
  user: User;
}

export interface CreateOrganizationInput {
  name: string;
  slug: string;
}

export interface CreateOrganizationResponse {
  message?: string;
  organization: Organization;
  membership?: OrganizationMembership;
  token?: string;
}
