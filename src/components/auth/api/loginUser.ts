import { apiRequest } from "../../../lib/apiClient";
import { AuthResponse, LoginInput } from "../../../types/auth";

export const logInUser = async (credentials: LoginInput): Promise<AuthResponse> => {
  const response = await apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: {
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    },
    skipAuth: true,
    skipUnauthorizedHandler: true,
  });

  return {
    ...response,
    organizations: response.organizations ?? [],
    activeOrganizationId: response.activeOrganizationId ?? null,
  };
};
