import { OrganizationRole, User as AuthUser } from "../../types/auth";

export type UserRole = OrganizationRole;

export type User = AuthUser;

export interface Event {
  id: string;
  title: string;
  description: string;
  location: string;
  capacity: number;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface EventAPIResponse {
  id: string;
  name: string;
  location: string;
  event_date: string;
  event_status: string;
  description?: string;
  capacity: number;
  is_registered: boolean;
  registration_count: number;
}
