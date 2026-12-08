import { getStoredActiveOrganizationId } from "../../../lib/apiClient";
import { Event } from "../events.type";
import { getEventById as fetchEventById } from "./eventApi";

const getEventById = async (
  id: string | undefined,
  organizationId?: string
): Promise<Event> => {
  const orgId = organizationId ?? getStoredActiveOrganizationId() ?? "";
  return fetchEventById(orgId, id ?? "");
};

export default getEventById;
