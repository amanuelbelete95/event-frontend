import { useMemo } from "react";
import { Event } from "./events.type";

export const useRegistrationInfo = (
  event?: Event | null,
  isRegistered = false
) => {
  return useMemo(() => {
    if (!event) {
      return {
        isEventFull: false,
        isEventExpired: false,
        canRegister: false,
        isRegistered,
      };
    }

    const isEventFull = event.current_attendee_count >= event.capacity;
    const isEventExpired = new Date(event.deadline) < new Date();
    const canRegister = !isEventExpired && !isEventFull;

    return {
      isEventFull,
      isEventExpired,
      canRegister,
      isRegistered,
    };
  }, [
    event,
    isRegistered,
  ]);
};
