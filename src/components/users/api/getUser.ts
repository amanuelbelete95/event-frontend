import { apiRequest } from "../../../lib/apiClient";
import { UserAPIResponse } from "../users.type";

export const getUser = async (id: string): Promise<UserAPIResponse> => {
  return apiRequest<UserAPIResponse>(`/api/users/${id}`, {
    method: "GET",
  });
};
