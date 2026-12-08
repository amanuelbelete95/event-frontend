import { Box, useToast } from "@chakra-ui/react";
import { useNavigate } from "react-router-dom";
import EventForm from "./components/EventForm";
import { useCreateEvent } from "./hooks/useEventQueries";

function EventNew() {
  const toast = useToast();
  const navigate = useNavigate();
  const createEventMutation = useCreateEvent();

  const handleSuccess = () => {
    toast({
      title: "Event created",
      description: "Event created successfully",
      status: "success",
      duration: 5000,
      isClosable: true,
    });
    navigate("/events");
  };

  return (
    <Box>
      <EventForm
        mode="create"
        onSubmitForm={(data) => createEventMutation.mutateAsync(data)}
        onSuccess={handleSuccess}
        title="Create Event"
      />
    </Box>
  );
}

export default EventNew;
