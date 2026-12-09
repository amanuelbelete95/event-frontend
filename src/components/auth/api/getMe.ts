import { apiRequest } from "../../../lib/apiClient";
import { MeResponse } from "../../../types/auth";

export async function getMe(): Promise<MeResponse> {
  const response = await apiRequest<MeResponse>("/api/auth/me", {
    method: "GET",
  });

  return {
    user: response.user,
    organizations: response.organizations ?? [],
    activeOrganizationId: response.activeOrganizationId ?? null,
  };
}
