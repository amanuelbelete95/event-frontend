import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import {
  ApiError,
  clearAuthSession,
  getAuthToken,
  setAuthToken,
  setStoredActiveOrganizationId,
} from "../../../lib/apiClient";
import {
  AuthResponse,
  CreateOrganizationInput,
  CreateOrganizationResponse,
  LoginInput,
  MeResponse,
  OrganizationMembership,
  RegisterInput,
  UpdateProfileInput,
  UpdateProfileResponse,
} from "../../../types/auth";
import {
  createOrganization,
  getOrganizations,
} from "../../organizations/api/organizationApi";
import { getMe } from "../api/getMe";
import { logInUser } from "../api/loginUser";
import { registerUser } from "../api/registerUser";
import { updateMe } from "../api/updateMe";

export const AUTH_QUERY_KEYS = {
  me: ["auth", "me"] as const,
  organizations: ["organizations"] as const,
};

export function useCurrentUser(enabled = true) {
  const token = getAuthToken();

  return useQuery<MeResponse, ApiError>({
    queryKey: AUTH_QUERY_KEYS.me,
    queryFn: getMe,
    enabled: enabled && Boolean(token),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useOrganizationsQuery(enabled = true) {
  const token = getAuthToken();

  return useQuery<OrganizationMembership[], ApiError>({
    queryKey: AUTH_QUERY_KEYS.organizations,
    queryFn: getOrganizations,
    enabled: enabled && Boolean(token),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation<AuthResponse, ApiError, LoginInput>({
    mutationFn: logInUser,
    onSuccess: async (data) => {
      if (data.token) {
        setAuthToken(data.token);
      }
      const organizations = data.organizations ?? [];
      const activeOrgId =
        data.activeOrganizationId ?? organizations[0]?.organization_id ?? null;
      setStoredActiveOrganizationId(activeOrgId);

      queryClient.setQueryData<MeResponse>(AUTH_QUERY_KEYS.me, {
        user: data.user,
        organizations,
        activeOrganizationId: activeOrgId,
      });
      queryClient.setQueryData<OrganizationMembership[]>(
        AUTH_QUERY_KEYS.organizations,
        organizations
      );

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.me }),
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.organizations }),
      ]);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();

  return useMutation<AuthResponse, ApiError, RegisterInput>({
    mutationFn: registerUser,
    onSuccess: async (data) => {
      const organizations = data.organizations ?? [];
      const activeOrgId =
        data.activeOrganizationId ?? organizations[0]?.organization_id ?? null;

      if (data.token) {
        setAuthToken(data.token);
        setStoredActiveOrganizationId(activeOrgId);

        queryClient.setQueryData<MeResponse>(AUTH_QUERY_KEYS.me, {
          user: data.user,
          organizations,
          activeOrganizationId: activeOrgId,
        });
        queryClient.setQueryData<OrganizationMembership[]>(
          AUTH_QUERY_KEYS.organizations,
          organizations
        );
      }

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.me }),
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.organizations }),
      ]);
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation<UpdateProfileResponse, ApiError, UpdateProfileInput>({
    mutationFn: updateMe,
    onSuccess: async (data) => {
      queryClient.setQueryData<MeResponse>(AUTH_QUERY_KEYS.me, (previous) =>
        previous ? { ...previous, user: data.user } : undefined
      );

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.me }),
        queryClient.invalidateQueries({ queryKey: ["users"] }),
      ]);
    },
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation<
    CreateOrganizationResponse,
    ApiError,
    CreateOrganizationInput
  >({
    mutationFn: createOrganization,
    onSuccess: async (data) => {
      if (data.token) {
        setAuthToken(data.token);
      }
      const newMembership: OrganizationMembership = data.membership ?? {
        organization_id: data.organization.id,
        organization_name: data.organization.name,
        slug: data.organization.slug,
        role: "owner",
      };

      setStoredActiveOrganizationId(newMembership.organization_id);

      queryClient.setQueryData<MeResponse>(AUTH_QUERY_KEYS.me, (previous) => {
        if (!previous) return undefined;
        const exists = previous.organizations.some(
          (org) => org.organization_id === newMembership.organization_id
        );
        return {
          ...previous,
          organizations: exists
            ? previous.organizations
            : [...previous.organizations, newMembership],
          activeOrganizationId: newMembership.organization_id,
        };
      });

      await Promise.all([
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.me }),
        queryClient.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.organizations }),
      ]);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useCallback(() => {
    clearAuthSession();
    queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.me });
    queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.organizations });
    queryClient.clear();
  }, [queryClient]);
}
