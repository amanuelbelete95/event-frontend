import { getStoredActiveOrganizationId } from "../../../lib/apiClient";
import { Event } from "../events.type";
import { getEvents } from "./eventApi";

const getAllEvents = async (organizationId?: string): Promise<Event[]> => {
  const orgId = organizationId ?? getStoredActiveOrganizationId();
  if (!orgId) return [];
  return getEvents(orgId);
};

export default getAllEvents;
