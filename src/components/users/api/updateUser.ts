import { apiRequest } from "../../../lib/apiClient";
import { UpdateProfileInput } from "../../../types/auth";
import { UserAPIResponse } from "../users.type";

export const updateUser = async (
  id: string,
  userData: UpdateProfileInput
): Promise<UserAPIResponse> => {
  return apiRequest<UserAPIResponse>(`/api/users/${id}`, {
    method: "PATCH",
    body: userData,
  });
};
