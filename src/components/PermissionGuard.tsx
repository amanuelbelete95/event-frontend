import { ReactNode } from "react";
import { OrganizationRole } from "../types/auth";
import { useAuth } from "./auth/AuthProvider";

interface PermissionGuardProps {
  children: ReactNode;
  allowedRoles?: OrganizationRole[];
  fallback?: ReactNode;
}

export const PermissionGuard = ({
  children,
  allowedRoles,
  fallback = null,
}: PermissionGuardProps) => {
  const { user, activeRole } = useAuth();
  if (!user) return <>{fallback}</>;

  if (allowedRoles && (!activeRole || !allowedRoles.includes(activeRole))) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};
