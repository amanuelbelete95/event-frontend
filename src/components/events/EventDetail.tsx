import { ArrowBackIcon, EditIcon, ExternalLinkIcon, ViewIcon } from "@chakra-ui/icons";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Center,
  Divider,
  Flex,
  Grid,
  GridItem,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Spinner,
  Stat,
  StatArrow,
  StatHelpText,
  StatLabel,
  StatNumber,
  Text,
  useColorModeValue,
  useDisclosure,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FiCalendar, FiClock, FiMapPin, FiUsers } from "react-icons/fi";
import { useNavigate, useParams } from "react-router-dom";
import { formatDate, formatTime } from "../../utils/dateUtility";
import { useAuth } from "../auth/AuthProvider";
import BasicEventModalRegModal from "../BasicEventModalReg";
import { PermissionGuard } from "../PermissionGuard";
import { registerToEvent } from "../register-events/api/registerToEvent";
import { EventDesignSystem } from "./designSystem";
import { EVENT_QUERY_KEYS, useEventQuery } from "./hooks/useEventQueries";
import { useRegistrationInfo } from "./useRegistrationInfo";

const EventDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { activeOrganizationId } = useAuth();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();

  const { data: event, isLoading, isError, error } = useEventQuery(id);

  const bgColor = useColorModeValue("gray.50", "gray.900");
  const cardBg = useColorModeValue("white", "gray.800");

  const { canRegister, isEventFull, isEventExpired } = useRegistrationInfo(event);

  const { mutate: registerEventFn } = useMutation({
    mutationFn: async (data: any) => registerToEvent(data),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: EVENT_QUERY_KEYS.list(activeOrganizationId),
        }),
        queryClient.invalidateQueries({
          queryKey: EVENT_QUERY_KEYS.detailPrefix(id),
        }),
      ]);
      toast({
        title: "Event joined",
        description: "Event joined successfully",
        status: "success",
        duration: 5000,
        isClosable: true,
      });
      navigate("/events");
    },
    onError: (err: any) => {
      toast({
        title: "Event join failed",
        description: `${err.message}`,
        status: "error",
        duration: 5000,
        isClosable: true,
      });
    },
  });

  if (isLoading) {
    return (
      <Center minH="60vh">
        <VStack spacing={3}>
          <Spinner size="xl" color={EventDesignSystem.primaryColor} />
          <Text color="gray.500">Loading event details...</Text>
        </VStack>
      </Center>
    );
  }

  if (isError || !event) {
    return (
      <Box bg={bgColor} minH="60vh" py={8} px={4}>
        <Box maxW="700px" mx="auto">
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
      </Box>
    );
  }

  const remainingSeats = Math.max(0, event.capacity - event.current_attendee_count);
  const fillPercentage =
    event.capacity > 0
      ? Math.min(Math.round((event.current_attendee_count / event.capacity) * 100), 100)
      : 0;

  return (
    <Box bg={bgColor} minH="100vh" py={{ base: 4, md: 8 }} px={{ base: 4, md: 8 }}>
      <Box maxW="1200px" mx="auto">
        <Button
          leftIcon={<ArrowBackIcon />}
          variant="ghost"
          mb={4}
          onClick={() => navigate("/events")}
          color={EventDesignSystem.primaryColor}
        >
          Back to Events
        </Button>

        <Grid templateColumns={{ base: "1fr", lg: "2fr 1fr" }} gap={6}>
          <GridItem>
            <Card bg={cardBg} borderRadius="xl" boxShadow="lg" overflow="hidden">
              <Box
                bg={`linear-gradient(135deg, ${EventDesignSystem.primaryColor} 0%, #2c5282 100%)`}
                px={{ base: 6, md: 8 }}
                py={{ base: 8, md: 10 }}
                position="relative"
              >
                <Box position="absolute" top={4} right={4}>
                  <Badge
                    colorScheme={
                      isEventExpired ? "red" : isEventFull ? "orange" : "green"
                    }
                    px={3}
                    py={1}
                    borderRadius="full"
                    fontSize="sm"
                    textTransform="uppercase"
                  >
                    {isEventExpired
                      ? "Deadline Passed"
                      : isEventFull
                        ? "Full"
                        : "Open"}
                  </Badge>
                </Box>
                <VStack align="start" spacing={3}>
                  <Heading size={{ base: "xl", md: "2xl" }} color="white" fontWeight="bold">
                    {event.title}
                  </Heading>
                  <HStack spacing={4} flexWrap="wrap">
                    <HStack spacing={2} color="whiteAlpha.900">
                      <Icon as={FiCalendar} boxSize={5} />
                      <Text fontSize="md" fontWeight="medium">
                        {formatDate(event.deadline)}
                      </Text>
                    </HStack>
                    <HStack spacing={2} color="whiteAlpha.900">
                      <Icon as={FiClock} boxSize={5} />
                      <Text fontSize="md" fontWeight="medium">
                        {formatTime(event.deadline)}
                      </Text>
                    </HStack>
                  </HStack>
                </VStack>
              </Box>

              <CardBody p={{ base: 5, md: 8 }}>
                <VStack align="stretch" spacing={6}>
                  <Box>
                    <Heading size="md" mb={4} color="gray.700">
                      About this event
                    </Heading>
                    <Text fontSize="md" color="gray.600" lineHeight="tall" whiteSpace="pre-line">
                      {event.description || "No description provided."}
                    </Text>
                  </Box>

                  <Divider />

                  <Box>
                    <Heading size="md" mb={4} color="gray.700">
                      Event Details
                    </Heading>
                    <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                      <Flex align="center" p={4} bg={bgColor} borderRadius="lg">
                        <Box
                          p={3}
                          bg={`${EventDesignSystem.primaryColor}15`}
                          borderRadius="lg"
                          mr={4}
                        >
                          <Icon as={FiMapPin} boxSize={5} color={EventDesignSystem.primaryColor} />
                        </Box>
                        <Box>
                          <Text fontSize="sm" color="gray.500" fontWeight="medium">
                            Location
                          </Text>
                          <Text fontSize="md" fontWeight="semibold" color="gray.700" noOfLines={2}>
                            {event.location || "TBD"}
                          </Text>
                        </Box>
                      </Flex>

                      <Flex align="center" p={4} bg={bgColor} borderRadius="lg">
                        <Box
                          p={3}
                          bg={`${EventDesignSystem.primaryColor}15`}
                          borderRadius="lg"
                          mr={4}
                        >
                          <Icon as={FiCalendar} boxSize={5} color={EventDesignSystem.primaryColor} />
                        </Box>
                        <Box>
                          <Text fontSize="sm" color="gray.500" fontWeight="medium">
                            Deadline Date
                          </Text>
                          <Text fontSize="md" fontWeight="semibold" color="gray.700">
                            {formatDate(event.deadline)}
                          </Text>
                        </Box>
                      </Flex>

                      <Flex align="center" p={4} bg={bgColor} borderRadius="lg">
                        <Box
                          p={3}
                          bg={`${EventDesignSystem.primaryColor}15`}
                          borderRadius="lg"
                          mr={4}
                        >
                          <Icon as={FiClock} boxSize={5} color={EventDesignSystem.primaryColor} />
                        </Box>
                        <Box>
                          <Text fontSize="sm" color="gray.500" fontWeight="medium">
                            Deadline Time
                          </Text>
                          <Text fontSize="md" fontWeight="semibold" color="gray.700">
                            {formatTime(event.deadline)}
                          </Text>
                        </Box>
                      </Flex>

                      <Flex align="center" p={4} bg={bgColor} borderRadius="lg">
                        <Box
                          p={3}
                          bg={`${EventDesignSystem.primaryColor}15`}
                          borderRadius="lg"
                          mr={4}
                        >
                          <Icon as={FiUsers} boxSize={5} color={EventDesignSystem.primaryColor} />
                        </Box>
                        <Box>
                          <Text fontSize="sm" color="gray.500" fontWeight="medium">
                            Capacity
                          </Text>
                          <Text fontSize="md" fontWeight="semibold" color="gray.700">
                            {event.capacity} attendees
                          </Text>
                        </Box>
                      </Flex>
                    </SimpleGrid>
                  </Box>
                </VStack>
              </CardBody>
            </Card>
          </GridItem>

          <GridItem>
            <VStack spacing={6} align="stretch">
              <Card bg={cardBg} borderRadius="xl" boxShadow="lg" p={6}>
                <Heading size="md" mb={4} color="gray.700">
                  Registration Status
                </Heading>
                <VStack spacing={4} align="stretch">
                  <SimpleGrid columns={2} spacing={4}>
                    <Stat>
                      <StatLabel color="gray.500" fontSize="sm">
                        Registered
                      </StatLabel>
                      <StatNumber color={EventDesignSystem.primaryColor} fontSize="2xl">
                        {event.current_attendee_count}
                      </StatNumber>
                      <StatHelpText mb={0}>
                        <StatArrow type="increase" />
                        of {event.capacity}
                      </StatHelpText>
                    </Stat>
                    <Stat>
                      <StatLabel color="gray.500" fontSize="sm">
                        Available
                      </StatLabel>
                      <StatNumber color="green.500" fontSize="2xl">
                        {remainingSeats}
                      </StatNumber>
                      <StatHelpText mb={0}>spots left</StatHelpText>
                    </Stat>
                  </SimpleGrid>

                  <Box>
                    <Box
                      h="8px"
                      bg="gray.200"
                      borderRadius="full"
                      overflow="hidden"
                    >
                      <Box
                        h="full"
                        w={`${fillPercentage}%`}
                        bg={isEventFull ? "red.400" : EventDesignSystem.primaryColor}
                        borderRadius="full"
                        transition="width 0.3s ease"
                      />
                    </Box>
                    <Text fontSize="xs" color="gray.500" mt={2} textAlign="center">
                      {fillPercentage}% filled
                    </Text>
                  </Box>

                  {isEventExpired && (
                    <Badge colorScheme="red" variant="subtle" p={2} borderRadius="md" textAlign="center">
                      Registration deadline has passed
                    </Badge>
                  )}
                </VStack>
              </Card>

              <Card bg={cardBg} borderRadius="xl" boxShadow="lg" p={6}>
                <Heading size="md" mb={4} color="gray.700">
                  Quick Actions
                </Heading>
                <VStack spacing={3} align="stretch">
                  <Button
                    w="full"
                    bg={EventDesignSystem.primaryColor}
                    color="white"
                    _hover={{ opacity: 0.9 }}
                    leftIcon={<ViewIcon />}
                    onClick={() => navigate("/events")}
                  >
                    View All Events
                  </Button>
                  <PermissionGuard allowedRoles={["owner", "admin"]}>
                    <Button
                      w="full"
                      variant="outline"
                      colorScheme="teal"
                      leftIcon={<EditIcon />}
                      onClick={() => navigate(`/events/${event.id}/edit`)}
                    >
                      Edit Event
                    </Button>
                  </PermissionGuard>
                  {canRegister && (
                    <Button
                      w="full"
                      bg={EventDesignSystem.primaryColor}
                      color="white"
                      _hover={{ opacity: 0.9 }}
                      leftIcon={<ExternalLinkIcon />}
                      onClick={onOpen}
                    >
                      Register
                    </Button>
                  )}
                </VStack>
              </Card>
            </VStack>
          </GridItem>
        </Grid>
      </Box>

      <BasicEventModalRegModal
        isOpen={isOpen}
        title="Register for Event"
        onConfirm={registerEventFn}
        event={event}
        onClose={onClose}
      />
    </Box>
  );
};

export default EventDetail;
