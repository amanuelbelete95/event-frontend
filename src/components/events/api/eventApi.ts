import { apiRequest, ApiError } from "../../../lib/apiClient";
import { toISO8601String } from "../../../utils/dateUtility";
import { CreateEventInput, Event, UpdateEventInput } from "../events.type";

type EventEnvelope = Event | { event: Event };
type EventsEnvelope = Event[] | { events: Event[] };

export interface DeleteEventResponse {
  message?: string;
}

const UUID_V4_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function assertOrganizationId(
  organizationId: string | null | undefined
): string {
  const trimmed = organizationId?.trim();
  if (!trimmed) {
    throw new ApiError(
      400,
      "An active organization is required to access events."
    );
  }
  if (!UUID_V4_REGEX.test(trimmed)) {
    throw new ApiError(400, "Invalid organizationId UUID.");
  }
  return trimmed;
}

function assertEventId(eventId: string | null | undefined): string {
  const trimmed = eventId?.trim();
  if (!trimmed) {
    throw new ApiError(400, "Event ID is required.");
  }
  return trimmed;
}

function unwrapEvent(response: EventEnvelope): Event {
  if (response && typeof response === "object" && "event" in response) {
    return response.event;
  }
  return response;
}

function unwrapEvents(response: EventsEnvelope): Event[] {
  if (Array.isArray(response)) {
    return response;
  }
  if (response && typeof response === "object" && Array.isArray(response.events)) {
    return response.events;
  }
  return [];
}

function serializeEventPayload(
  input: CreateEventInput | UpdateEventInput
): Record<string, unknown> {
  const payload: Record<string, unknown> = {};

  if (input.title !== undefined) {
    payload.title = input.title.trim();
  }
  if (input.location !== undefined) {
    payload.location = input.location.trim();
  }
  if (input.description !== undefined) {
    payload.description = input.description?.trim()
      ? input.description.trim()
      : null;
  }
  if (input.deadline !== undefined) {
    payload.deadline = toISO8601String(input.deadline);
  }
  if (input.capacity !== undefined) {
    payload.capacity = Number(input.capacity);
  }

  return payload;
}

export async function getEvents(organizationId: string): Promise<Event[]> {
  const orgId = assertOrganizationId(organizationId);
  const response = await apiRequest<EventsEnvelope>("/api/events", {
    method: "GET",
    organizationId: orgId,
  });
  return unwrapEvents(response);
}

export async function getEventById(
  organizationId: string,
  eventId: string
): Promise<Event> {
  const orgId = assertOrganizationId(organizationId);
  const id = assertEventId(eventId);
  const response = await apiRequest<EventEnvelope>(
    `/api/events/${encodeURIComponent(id)}`,
    {
      method: "GET",
      organizationId: orgId,
    }
  );
  return unwrapEvent(response);
}

export async function createEvent(
  organizationId: string,
  input: CreateEventInput
): Promise<Event> {
  const orgId = assertOrganizationId(organizationId);
  const response = await apiRequest<EventEnvelope>("/api/events", {
    method: "POST",
    organizationId: orgId,
    body: serializeEventPayload(input),
  });
  return unwrapEvent(response);
}

export async function updateEvent(
  organizationId: string,
  eventId: string,
  input: UpdateEventInput
): Promise<Event> {
  const orgId = assertOrganizationId(organizationId);
  const id = assertEventId(eventId);
  const response = await apiRequest<EventEnvelope>(
    `/api/events/${encodeURIComponent(id)}/update`,
    {
      method: "PUT",
      organizationId: orgId,
      body: serializeEventPayload(input),
    }
  );
  return unwrapEvent(response);
}

export async function deleteEvent(
  organizationId: string,
  eventId: string
): Promise<DeleteEventResponse> {
  const orgId = assertOrganizationId(organizationId);
  const id = assertEventId(eventId);
  const response = await apiRequest<DeleteEventResponse | undefined>(
    `/api/events/${encodeURIComponent(id)}/delete`,
    {
      method: "DELETE",
      organizationId: orgId,
    }
  );
  return response ?? {};
}
