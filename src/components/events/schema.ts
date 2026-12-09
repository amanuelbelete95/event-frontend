import * as yup from "yup";

export interface EventSchemaOptions {
  isEdit?: boolean;
  minCapacity?: number;
  originalDeadlineLocal?: string;
}

export function createEventSchema(options: EventSchemaOptions = {}) {
  const minCapacity = Math.max(1, options.minCapacity ?? 1);

  return yup.object({
    title: yup
      .string()
      .trim()
      .required("Event title is required")
      .min(3, "Event title must be at least 3 characters"),
    location: yup.string().trim().required("Location is required"),
    description: yup.string().trim().optional().default(""),
    deadline: yup
      .string()
      .required("Registration deadline is required")
      .test(
        "is-valid-deadline",
        "Please enter a valid date and time",
        (value) => {
          if (!value) return false;
          return !isNaN(new Date(value).getTime());
        }
      )
      .test(
        "is-future-deadline",
        "Registration deadline must be in the future",
        (value) => {
          if (!value) return false;
          if (
            options.isEdit &&
            options.originalDeadlineLocal &&
            value === options.originalDeadlineLocal
          ) {
            return true;
          }
          const parsed = new Date(value);
          return !isNaN(parsed.getTime()) && parsed.getTime() > Date.now();
        }
      ),
    capacity: yup
      .number()
      .transform((value, originalValue) =>
        originalValue === "" || originalValue === null || Number.isNaN(value)
          ? undefined
          : value
      )
      .typeError("Capacity must be a valid number")
      .required("Capacity is required")
      .integer("Capacity must be a whole number")
      .positive("Capacity must be a positive integer")
      .min(
        minCapacity,
        minCapacity > 1
          ? `Capacity cannot be less than current attendees (${minCapacity})`
          : "Capacity must be at least 1"
      ),
  });
}

export const eventSchema = createEventSchema();

export type EventFormValues = yup.InferType<typeof eventSchema>;
export type CreateUpdateEvent = EventFormValues;
