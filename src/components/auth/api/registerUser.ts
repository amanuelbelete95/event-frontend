import { apiRequest } from "../../../lib/apiClient";
import { AuthResponse, RegisterInput } from "../../../types/auth";

export const registerUser = async (userData: RegisterInput): Promise<AuthResponse> => {
  const payload: RegisterInput = {
    email: userData.email.trim().toLowerCase(),
    password: userData.password,
    ...(userData.firstname?.trim() ? { firstname: userData.firstname.trim() } : {}),
    ...(userData.lastname?.trim() ? { lastname: userData.lastname.trim() } : {}),
  };

  const response = await apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: payload,
    skipAuth: true,
    skipUnauthorizedHandler: true,
  });

  return {
    ...response,
    organizations: response.organizations ?? [],
    activeOrganizationId: response.activeOrganizationId ?? null,
  };
};
