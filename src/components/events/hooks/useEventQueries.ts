import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ApiError } from "../../../lib/apiClient";
import { useAuth } from "../../auth/AuthProvider";
import {
  createEvent,
  deleteEvent,
  DeleteEventResponse,
  getEventById,
  getEvents,
  updateEvent,
} from "../api/eventApi";
import { CreateEventInput, Event, UpdateEventInput } from "../events.type";

export const EVENT_QUERY_KEYS = {
  all: ["events"] as const,
  list: (organizationId: string | null) =>
    ["organizations", organizationId, "events"] as const,
  detailPrefix: (eventId: string | undefined) => ["events", eventId] as const,
  detail: (organizationId: string | null, eventId: string | undefined) =>
    ["events", eventId, organizationId] as const,
};

export function useEventsQuery(organizationIdOverride?: string | null) {
  const { activeOrganizationId } = useAuth();
  const organizationId = organizationIdOverride ?? activeOrganizationId;

  return useQuery<Event[], ApiError>({
    queryKey: EVENT_QUERY_KEYS.list(organizationId),
    queryFn: () => getEvents(organizationId!),
    enabled: Boolean(organizationId),
  });
}

export function useEventQuery(
  eventId: string | undefined,
  options?: { enabled?: boolean; organizationId?: string | null }
) {
  const { activeOrganizationId } = useAuth();
  const organizationId = options?.organizationId ?? activeOrganizationId;
  const enabled =
    Boolean(organizationId && eventId) && (options?.enabled ?? true);

  return useQuery<Event, ApiError>({
    queryKey: EVENT_QUERY_KEYS.detail(organizationId, eventId),
    queryFn: () => getEventById(organizationId!, eventId!),
    enabled,
  });
}

export function useCreateEvent() {
  const queryClient = useQueryClient();
  const { activeOrganizationId } = useAuth();

  return useMutation<Event, ApiError, CreateEventInput>({
    mutationFn: (input) => {
      if (!activeOrganizationId) {
        return Promise.reject(
          new ApiError(400, "No active organization selected.")
        );
      }
      return createEvent(activeOrganizationId, input);
    },
    onSuccess: async (createdEvent) => {
      const orgId = createdEvent.organization_id || activeOrganizationId;
      queryClient.setQueryData<Event>(
        EVENT_QUERY_KEYS.detail(orgId, createdEvent.id),
        createdEvent
      );
      await queryClient.invalidateQueries({
        queryKey: EVENT_QUERY_KEYS.list(orgId),
      });
    },
  });
}

export interface UpdateEventVariables {
  eventId: string;
  data: UpdateEventInput;
}

export function useUpdateEvent() {
  const queryClient = useQueryClient();
  const { activeOrganizationId } = useAuth();

  return useMutation<Event, ApiError, UpdateEventVariables>({
    mutationFn: ({ eventId, data }) => {
      if (!activeOrganizationId) {
        return Promise.reject(
          new ApiError(400, "No active organization selected.")
        );
      }
      return updateEvent(activeOrganizationId, eventId, data);
    },
    onSuccess: async (updatedEvent, variables) => {
      const orgId = updatedEvent.organization_id || activeOrganizationId;
      queryClient.setQueryData<Event>(
        EVENT_QUERY_KEYS.detail(orgId, variables.eventId),
        updatedEvent
      );
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: EVENT_QUERY_KEYS.list(orgId),
        }),
        queryClient.invalidateQueries({
          queryKey: EVENT_QUERY_KEYS.detailPrefix(variables.eventId),
        }),
      ]);
    },
  });
}

export function useDeleteEvent() {
  const queryClient = useQueryClient();
  const { activeOrganizationId } = useAuth();

  return useMutation<DeleteEventResponse, ApiError, string>({
    mutationFn: (eventId) => {
      if (!activeOrganizationId) {
        return Promise.reject(
          new ApiError(400, "No active organization selected.")
        );
      }
      return deleteEvent(activeOrganizationId, eventId);
    },
    onSuccess: async (_data, eventId) => {
      queryClient.removeQueries({
        queryKey: EVENT_QUERY_KEYS.detailPrefix(eventId),
      });
      await queryClient.invalidateQueries({
        queryKey: EVENT_QUERY_KEYS.list(activeOrganizationId),
      });
    },
  });
}
