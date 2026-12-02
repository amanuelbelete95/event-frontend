import { apiRequest } from "../../../lib/apiClient";

interface DeleteUserApiResponse {
  message: string;
}

export const onDeleteUser = async (
  userId: string
): Promise<DeleteUserApiResponse> => {
  return apiRequest<DeleteUserApiResponse>(`/api/users/${userId}/delete`, {
    method: "DELETE",
  });
};
