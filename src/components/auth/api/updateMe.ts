import { apiRequest } from "../../../lib/apiClient";
import {
  UpdateProfileInput,
  UpdateProfileResponse,
  User,
} from "../../../types/auth";

export async function updateMe(
  input: UpdateProfileInput
): Promise<UpdateProfileResponse> {
  const payload: UpdateProfileInput = {};

  if (input.firstname !== undefined) {
    payload.firstname = input.firstname === null ? null : input.firstname.trim() || null;
  }
  if (input.lastname !== undefined) {
    payload.lastname = input.lastname === null ? null : input.lastname.trim() || null;
  }
  if (input.newPassword) {
    payload.currentPassword = input.currentPassword;
    payload.newPassword = input.newPassword;
  }

  const response = await apiRequest<UpdateProfileResponse | User>("/api/users/me", {
    method: "PATCH",
    body: payload,
    skipUnauthorizedHandler: Boolean(input.newPassword),
  });

  if ("user" in response) {
    return response;
  }

  return { user: response };
}
