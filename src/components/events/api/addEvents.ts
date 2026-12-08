import { getStoredActiveOrganizationId } from "../../../lib/apiClient";
import { CreateEventInput, Event } from "../events.type";
import { createEvent } from "./eventApi";

export const addEvents = async (
  event: CreateEventInput,
  organizationId?: string
): Promise<Event> => {
  const orgId = organizationId ?? getStoredActiveOrganizationId() ?? "";
  return createEvent(orgId, event);
};
