import { getStoredActiveOrganizationId } from "../../../lib/apiClient";
import { Event, UpdateEventInput } from "../events.type";
import { updateEvent as patchEvent } from "./eventApi";

const updateEvent = async (
  event: UpdateEventInput,
  id: string,
  organizationId?: string
): Promise<Event> => {
  const orgId = organizationId ?? getStoredActiveOrganizationId() ?? "";
  return patchEvent(orgId, id, event);
};

export default updateEvent;
