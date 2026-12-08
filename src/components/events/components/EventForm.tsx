import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Badge,
  Box,
  Button,
  Divider,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  HStack,
  Icon,
  Input,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  Text,
  Textarea,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useMemo, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import {
  FiCalendar,
  FiFileText,
  FiMapPin,
  FiSend,
  FiUsers,
} from "react-icons/fi";
import { ApiError } from "../../../lib/apiClient";
import {
  toDateTimeLocalValue,
  toISO8601String,
} from "../../../utils/dateUtility";
import { useAuth } from "../../auth/AuthProvider";
import { EventDesignSystem } from "../designSystem";
import { CreateEventInput, Event } from "../events.type";
import { createEventSchema, EventFormValues } from "../schema";

interface FormSectionProps {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}

const FormSection = ({ title, icon, children }: FormSectionProps) => {
  const sectionBg = useColorModeValue("white", "gray.700");
  const borderColor = useColorModeValue("gray.100", "gray.600");
  const headingColor = useColorModeValue("gray.700", "gray.100");

  return (
    <Box
      bg={sectionBg}
      borderRadius="xl"
      p={6}
      boxShadow="sm"
      borderWidth="1px"
      borderColor={borderColor}
    >
      <HStack mb={5} spacing={3}>
        <Box p={2} borderRadius="lg" bg={`${EventDesignSystem.primaryColor}15`}>
          <Icon as={icon} color={EventDesignSystem.primaryColor} boxSize={5} />
        </Box>
        <Text fontWeight="bold" fontSize="lg" color={headingColor}>
          {title}
        </Text>
      </HStack>
      {children}
    </Box>
  );
};

interface FormFieldProps {
  label: string;
  icon?: React.ElementType;
  isRequired?: boolean;
  children: React.ReactNode;
  isInvalid?: boolean;
}

const FormField = ({
  label,
  icon,
  isRequired,
  children,
  isInvalid,
}: FormFieldProps) => {
  const labelColor = useColorModeValue("gray.600", "gray.300");

  return (
    <FormControl isRequired={isRequired} isInvalid={isInvalid}>
      <FormLabel fontWeight="medium" fontSize="sm" color={labelColor} mb={1}>
        <HStack spacing={1}>
          {icon && <Icon as={icon} boxSize={3.5} />}
          <Text>{label}</Text>
        </HStack>
      </FormLabel>
      {children}
    </FormControl>
  );
};

const FIELD_ALIAS_MAP: Record<string, keyof EventFormValues> = {
  title: "title",
  event_name: "title",
  name: "title",
  location: "location",
  description: "description",
  deadline: "deadline",
  event_date: "deadline",
  capacity: "capacity",
};

function formatApiErrorBanner(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 403) {
      return (
        err.message ||
        "You do not have permission to modify events in this organization (owner or admin role required)."
      );
    }
    if (err.status === 409) {
      return (
        err.message ||
        "Conflict with current event state (for example, capacity cannot be lower than current attendees)."
      );
    }
    if (err.status === 400) {
      return err.message || "Please review the highlighted validation errors.";
    }
    return err.message || "Request failed. Please try again.";
  }

  if (err instanceof Error) {
    return err.message;
  }

  return "An unexpected error occurred while saving the event.";
}

export interface EventFormProps {
  mode: "create" | "edit";
  event?: Event;
  onSubmitForm: (data: CreateEventInput) => Promise<Event>;
  onSuccess?: (event: Event) => void;
  title: string;
  subtitle?: string;
}

export default function EventForm({
  mode,
  event,
  onSubmitForm,
  onSuccess,
  title,
  subtitle,
}: EventFormProps) {
  const toast = useToast();
  const { hasPrivilegedOrgRole, activeRole, activeOrganization } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const inputBg = useColorModeValue("gray.50", "gray.600");
  const inputHoverBg = useColorModeValue("gray.100", "gray.500");
  const inputFocusBg = useColorModeValue("white", "gray.700");
  const seatCardBg = useColorModeValue("gray.50", "gray.600");
  const dividerColor = useColorModeValue("gray.300", "gray.600");
  const headingColor = useColorModeValue("gray.800", "white");

  const currentAttendeeCount = event?.current_attendee_count ?? 0;
  const minCapacity =
    mode === "edit" ? Math.max(1, currentAttendeeCount) : 1;
  const originalDeadlineLocal = useMemo(
    () => (mode === "edit" ? toDateTimeLocalValue(event?.deadline) : undefined),
    [mode, event?.deadline]
  );

  const schema = useMemo(
    () =>
      createEventSchema({
        isEdit: mode === "edit",
        minCapacity,
        originalDeadlineLocal,
      }),
    [mode, minCapacity, originalDeadlineLocal]
  );

  const defaultValues = useMemo<EventFormValues>(
    () =>
      mode === "edit" && event
        ? {
            title: event.title,
            location: event.location ?? "",
            description: event.description ?? "",
            deadline: toDateTimeLocalValue(event.deadline),
            capacity: event.capacity,
          }
        : {
            title: "",
            location: "",
            description: "",
            deadline: "",
            capacity: 1,
          },
    [mode, event]
  );

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<EventFormValues>({
    defaultValues,
    mode: "onTouched",
    resolver: yupResolver(schema),
  });

  useEffect(() => {
    reset(defaultValues);
    setServerError(null);
  }, [defaultValues, reset]);

  const watchedCapacity = watch("capacity");
  const numericCapacity = Number.isFinite(watchedCapacity)
    ? watchedCapacity
    : (event?.capacity ?? 0);
  const remainingSeats = Math.max(0, numericCapacity - currentAttendeeCount);

  const canManageEvents = hasPrivilegedOrgRole;
  const isFormDisabled = !canManageEvents || isSubmitting;

  const onSubmit: SubmitHandler<EventFormValues> = async (values) => {
    if (!canManageEvents) {
      setServerError(
        "Only organization owners and admins can create or edit events."
      );
      return;
    }

    setServerError(null);

    try {
      const payload: CreateEventInput = {
        title: values.title.trim(),
        location: values.location.trim(),
        description: values.description?.trim() ? values.description.trim() : null,
        deadline: toISO8601String(values.deadline),
        capacity: Number(values.capacity),
      };

      const savedEvent = await onSubmitForm(payload);
      onSuccess?.(savedEvent);
    } catch (err) {
      const bannerMessage = formatApiErrorBanner(err);
      setServerError(bannerMessage);

      if (err instanceof ApiError && err.fieldErrors) {
        Object.entries(err.fieldErrors).forEach(([rawField, fieldMessage]) => {
          const mappedField = FIELD_ALIAS_MAP[rawField];
          if (mappedField) {
            setError(mappedField, {
              type: "server",
              message: fieldMessage,
            });
          }
        });
      }

      toast({
        title:
          mode === "edit" ? "Failed to update event" : "Failed to create event",
        description: bannerMessage,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    }
  };

  return (
    <Box maxW="800px" mx="auto" py={8}>
      <Box mb={8} textAlign="center">
        <Text fontSize="2xl" fontWeight="bold" color={headingColor} mb={2}>
          {title}
        </Text>
        <Text color="gray.500" fontSize="sm">
          {subtitle ??
            (mode === "edit"
              ? "Update event details, registration deadline, and attendee capacity"
              : "Fill in the details below to create a new event")}
        </Text>
        {activeOrganization && (
          <Badge mt={2} colorScheme="teal" variant="subtle" px={3} py={1}>
            Organization: {activeOrganization.organization_name}
          </Badge>
        )}
      </Box>

      {!canManageEvents && (
        <Alert status="warning" borderRadius="xl" mb={6}>
          <AlertIcon />
          <Box>
            <AlertTitle>Insufficient permissions</AlertTitle>
            <AlertDescription fontSize="sm">
              Your current organization role ({activeRole ?? "none"}) does not
              allow creating or editing events. Only organization owners and
              admins can manage events.
            </AlertDescription>
          </Box>
        </Alert>
      )}

      {serverError && (
        <Alert status="error" borderRadius="xl" mb={6}>
          <AlertIcon />
          <AlertDescription fontSize="sm">{serverError}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <VStack spacing={6} align="stretch">
          <FormSection title="Basic Information" icon={FiFileText}>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
              <FormField
                label="Event Title"
                icon={FiFileText}
                isRequired
                isInvalid={Boolean(errors.title)}
              >
                <Input
                  {...register("title")}
                  type="text"
                  placeholder="Enter event title"
                  size="lg"
                  isDisabled={isFormDisabled}
                  focusBorderColor={EventDesignSystem.primaryColor}
                  bg={inputBg}
                  border="2px"
                  borderColor="transparent"
                  _hover={{ bg: inputHoverBg }}
                  _focus={{
                    bg: inputFocusBg,
                    borderColor: EventDesignSystem.primaryColor,
                  }}
                />
                <FormErrorMessage>{errors.title?.message}</FormErrorMessage>
              </FormField>

              <FormField
                label="Location / Venue"
                icon={FiMapPin}
                isRequired
                isInvalid={Boolean(errors.location)}
              >
                <Input
                  {...register("location")}
                  type="text"
                  placeholder="Enter venue or address"
                  size="lg"
                  isDisabled={isFormDisabled}
                  focusBorderColor={EventDesignSystem.primaryColor}
                  bg={inputBg}
                  border="2px"
                  borderColor="transparent"
                  _hover={{ bg: inputHoverBg }}
                  _focus={{
                    bg: inputFocusBg,
                    borderColor: EventDesignSystem.primaryColor,
                  }}
                />
                <FormErrorMessage>{errors.location?.message}</FormErrorMessage>
              </FormField>
            </SimpleGrid>

            <Box mt={5}>
              <FormField
                label="Event Description"
                icon={FiFileText}
                isInvalid={Boolean(errors.description)}
              >
                <Textarea
                  {...register("description")}
                  placeholder="Describe your event details, agenda, and what attendees can expect..."
                  rows={4}
                  size="lg"
                  isDisabled={isFormDisabled}
                  focusBorderColor={EventDesignSystem.primaryColor}
                  bg={inputBg}
                  border="2px"
                  borderColor="transparent"
                  _hover={{ bg: inputHoverBg }}
                  _focus={{
                    bg: inputFocusBg,
                    borderColor: EventDesignSystem.primaryColor,
                  }}
                  resize="vertical"
                />
                <FormErrorMessage>
                  {errors.description?.message}
                </FormErrorMessage>
              </FormField>
            </Box>
          </FormSection>

          <FormSection title="Deadline & Capacity" icon={FiCalendar}>
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
              <FormField
                label="Registration Deadline"
                icon={FiCalendar}
                isRequired
                isInvalid={Boolean(errors.deadline)}
              >
                <Input
                  {...register("deadline")}
                  type="datetime-local"
                  size="lg"
                  isDisabled={isFormDisabled}
                  focusBorderColor={EventDesignSystem.primaryColor}
                  bg={inputBg}
                  border="2px"
                  borderColor="transparent"
                  _hover={{ bg: inputHoverBg }}
                  _focus={{
                    bg: inputFocusBg,
                    borderColor: EventDesignSystem.primaryColor,
                  }}
                />
                <FormHelperText>
                  Registration closes at this local date and time.
                </FormHelperText>
                <FormErrorMessage>{errors.deadline?.message}</FormErrorMessage>
              </FormField>

              <FormField
                label="Attendee Capacity"
                icon={FiUsers}
                isRequired
                isInvalid={Boolean(errors.capacity)}
              >
                <Input
                  {...register("capacity", { valueAsNumber: true })}
                  type="number"
                  placeholder="Max number of attendees"
                  size="lg"
                  min={minCapacity}
                  step={1}
                  isDisabled={isFormDisabled}
                  focusBorderColor={EventDesignSystem.primaryColor}
                  bg={inputBg}
                  border="2px"
                  borderColor="transparent"
                  _hover={{ bg: inputHoverBg }}
                  _focus={{
                    bg: inputFocusBg,
                    borderColor: EventDesignSystem.primaryColor,
                  }}
                />
                {mode === "edit" && (
                  <FormHelperText>
                    Minimum allowed capacity is {minCapacity} (based on{" "}
                    {currentAttendeeCount} registered{" "}
                    {currentAttendeeCount === 1 ? "attendee" : "attendees"}).
                  </FormHelperText>
                )}
                <FormErrorMessage>{errors.capacity?.message}</FormErrorMessage>
              </FormField>
            </SimpleGrid>

            {mode === "edit" && event && (
              <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4} mt={5}>
                <Box p={4} bg={seatCardBg} borderRadius="lg">
                  <Stat size="sm">
                    <StatLabel color="gray.500">Current Attendees</StatLabel>
                    <StatNumber color={EventDesignSystem.primaryColor}>
                      {currentAttendeeCount}
                    </StatNumber>
                  </Stat>
                </Box>
                <Box p={4} bg={seatCardBg} borderRadius="lg">
                  <Stat size="sm">
                    <StatLabel color="gray.500">Remaining Seats</StatLabel>
                    <StatNumber
                      color={remainingSeats === 0 ? "orange.500" : "green.500"}
                    >
                      {remainingSeats}
                    </StatNumber>
                  </Stat>
                </Box>
              </SimpleGrid>
            )}
          </FormSection>

          <Divider borderColor={dividerColor} />

          <HStack spacing={4} justify="flex-end" pt={2}>
            <Button
              variant="outline"
              size="lg"
              onClick={() => {
                reset(defaultValues);
                setServerError(null);
              }}
              colorScheme="gray"
              px={8}
              isDisabled={isFormDisabled}
            >
              Reset Form
            </Button>
            {canManageEvents && (
              <Button
                type="submit"
                bg={EventDesignSystem.primaryColor}
                color="white"
                size="lg"
                px={10}
                isLoading={isSubmitting}
                loadingText="Saving..."
                isDisabled={isSubmitting}
                _hover={{
                  bg: EventDesignSystem.primaryDark,
                  transform: "translateY(-2px)",
                  boxShadow: "lg",
                }}
                _active={{ transform: "translateY(0)" }}
                boxShadow="md"
                fontWeight="bold"
                leftIcon={<FiSend />}
                transition="all 0.2s"
              >
                {title}
              </Button>
            )}
          </HStack>
        </VStack>
      </form>
    </Box>
  );
}
