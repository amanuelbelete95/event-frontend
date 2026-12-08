import { ArrowBackIcon } from "@chakra-ui/icons";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Box,
  Button,
  Center,
  Spinner,
  Text,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { useNavigate, useParams } from "react-router-dom";
import EventForm from "./components/EventForm";
import { EventDesignSystem } from "./designSystem";
import { useEventQuery, useUpdateEvent } from "./hooks/useEventQueries";

const EventEdit = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const toast = useToast();

  const { data: event, isLoading, isError, error } = useEventQuery(id);
  const updateEventMutation = useUpdateEvent();

  if (isLoading) {
    return (
      <Center minH="50vh">
        <VStack spacing={3}>
          <Spinner size="xl" color={EventDesignSystem.primaryColor} />
          <Text color="gray.500">Loading event...</Text>
        </VStack>
      </Center>
    );
  }

  if (isError || !event) {
    return (
      <Box maxW="700px" mx="auto" py={8}>
        <Button
          leftIcon={<ArrowBackIcon />}
          variant="ghost"
          mb={4}
          onClick={() => navigate("/events")}
          color={EventDesignSystem.primaryColor}
        >
          Back to Events
        </Button>
        <Alert status="error" borderRadius="xl">
          <AlertIcon />
          <Box>
            <AlertTitle>Unable to load event</AlertTitle>
            <AlertDescription fontSize="sm">
              {error?.message || "The requested event could not be found."}
            </AlertDescription>
          </Box>
        </Alert>
      </Box>
    );
  }

  return (
    <Box>
      <Button
        leftIcon={<ArrowBackIcon />}
        variant="ghost"
        mb={2}
        onClick={() => navigate(`/events/${event.id}/detail`)}
        color={EventDesignSystem.primaryColor}
      >
        Back to Event
      </Button>
      <EventForm
        mode="edit"
        event={event}
        onSubmitForm={(data) =>
          updateEventMutation.mutateAsync({ eventId: event.id, data })
        }
        onSuccess={() => {
          toast({
            title: "Event updated",
            description: "Event updated successfully",
            status: "success",
            duration: 5000,
            isClosable: true,
          });
          navigate("/events");
        }}
        title="Edit Event"
      />
    </Box>
  );
};

export default EventEdit;
