import { apiRequest } from "../../../lib/apiClient";
import { UserAPIResponse } from "../users.type";

export const getAllUsers = async (): Promise<UserAPIResponse[]> => {
  return apiRequest<UserAPIResponse[]>("/api/users", {
    method: "GET",
  });
};
