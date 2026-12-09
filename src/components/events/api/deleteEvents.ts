import { getStoredActiveOrganizationId } from "../../../lib/apiClient";
import { deleteEvent, DeleteEventResponse } from "./eventApi";

export const onDelete = async (
  eventId: string,
  organizationId?: string
): Promise<DeleteEventResponse> => {
  const orgId = organizationId ?? getStoredActiveOrganizationId() ?? "";
  return deleteEvent(orgId, eventId);
};
