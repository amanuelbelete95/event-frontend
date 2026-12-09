import { OrganizationRole, User as AuthUser, UUID } from "../../types/auth";

export type UserRole = OrganizationRole;

export type User = AuthUser;

export interface Event {
  id: UUID;
  organization_id: UUID;
  title: string;
  location: string;
  description?: string | null;
  deadline: string;
  capacity: number;
  current_attendee_count: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateEventInput {
  title: string;
  location: string;
  description?: string | null;
  deadline: string;
  capacity: number;
}

export type UpdateEventInput = Partial<CreateEventInput>;
