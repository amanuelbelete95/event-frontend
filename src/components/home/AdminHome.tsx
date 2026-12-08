import {
  Avatar,
  Badge,
  Box,
  Button,
  Card,
  CardBody,
  Container,
  Divider,
  Flex,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Stat,
  StatHelpText,
  StatLabel,
  StatNumber,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import {
  FiActivity,
  FiCalendar,
  FiCheckCircle,
  FiMapPin,
  FiPlus,
  FiUsers,
} from "react-icons/fi";
import { Link as RouterLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { EventDesignSystem } from "../events/designSystem";
import { Event } from "../events/events.type";
import { useEventsQuery } from "../events/hooks/useEventQueries";
import { AdminHomeSkeleton } from "./skeletons";

const StatCard = ({
  label,
  value,
  icon,
  helpText,
  colorScheme,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  helpText?: string;
  colorScheme: string;
}) => {
  const cardBg = useColorModeValue("white", "gray.800");

  return (
    <Card bg={cardBg} shadow="md" borderRadius="xl">
      <CardBody>
        <Flex align="center" justify="space-between">
          <Stat>
            <StatLabel color="gray.500" fontSize="sm" fontWeight="medium">
              {label}
            </StatLabel>
            <StatNumber
              fontSize="3xl"
              fontWeight="bold"
              color={EventDesignSystem.primaryColor}
            >
              {value}
            </StatNumber>
            {helpText && (
              <StatHelpText mb={0} color="gray.500">
                {helpText}
              </StatHelpText>
            )}
          </Stat>
          <Box
            p={3}
            borderRadius="lg"
            bg={`${colorScheme}.50`}
            color={`${colorScheme}.600`}
          >
            <Icon as={icon} boxSize={6} />
          </Box>
        </Flex>
      </CardBody>
    </Card>
  );
};

const AdminHome = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const pageBg = useColorModeValue(
    EventDesignSystem.background.primary,
    EventDesignSystem.background.dark
  );
  const cardBg = useColorModeValue(
    EventDesignSystem.background.secondary,
    EventDesignSystem.background.darkSecondary
  );
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const tableHoverBg = useColorModeValue("gray.50", "gray.700");
  const theadBg = useColorModeValue("gray.50", "gray.700");

  const { data: events = [], isLoading } = useEventsQuery();

  const now = Date.now();
  const totalEvents = events.length;
  const openEvents = events.filter(
    (e: Event) =>
      new Date(e.deadline).getTime() > now &&
      e.current_attendee_count < e.capacity
  ).length;
  const totalCapacity = events.reduce(
    (sum: number, e: Event) => sum + e.capacity,
    0
  );
  const totalAttendees = events.reduce(
    (sum: number, e: Event) => sum + e.current_attendee_count,
    0
  );

  const recentEvents = [...events]
    .sort(
      (a: Event, b: Event) =>
        new Date(b.deadline).getTime() - new Date(a.deadline).getTime()
    )
    .slice(0, 5);

  const upcomingEvents = events
    .filter((e: Event) => new Date(e.deadline).getTime() > now)
    .sort(
      (a: Event, b: Event) =>
        new Date(a.deadline).getTime() - new Date(b.deadline).getTime()
    )
    .slice(0, 4);

  if (isLoading) {
    return <AdminHomeSkeleton />;
  }

  return (
    <Box bg={pageBg} minH="calc(100vh - 80px)" py={8} px={4}>
      <Container maxW="7xl" w="100%">
        <VStack spacing={8} align="stretch">
          <Box
            bg={cardBg}
            borderRadius="2xl"
            p={8}
            boxShadow="lg"
            border="1px solid"
            borderColor={borderColor}
          >
            <Flex
              direction={{ base: "column", md: "row" }}
              justify="space-between"
              align={{ base: "flex-start", md: "center" }}
              gap={4}
            >
              <HStack spacing={4}>
                <Avatar
                  size="lg"
                  name={
                    [user?.firstname, user?.lastname]
                      .filter(Boolean)
                      .join(" ") || user?.email
                  }
                  bg={EventDesignSystem.primaryColor}
                  color="white"
                />
                <Box>
                  <Heading size="lg" color="gray.700">
                    Welcome back, {user?.firstname || user?.email}!
                  </Heading>
                  <Text color="gray.500">
                    Here's what's happening with your organization's events today.
                  </Text>
                </Box>
              </HStack>
              <HStack spacing={3}>
                <Button
                  as={RouterLink}
                  to="/events/new"
                  leftIcon={<FiPlus />}
                  bg={EventDesignSystem.primaryColor}
                  color="white"
                  _hover={{ bg: EventDesignSystem.primaryDark }}
                  size="md"
                >
                  Create Event
                </Button>
                <Button
                  as={RouterLink}
                  to="/users"
                  leftIcon={<FiUsers />}
                  variant="outline"
                  borderColor={EventDesignSystem.primaryColor}
                  color={EventDesignSystem.primaryColor}
                  size="md"
                >
                  Manage Users
                </Button>
              </HStack>
            </Flex>
          </Box>

          <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
            <StatCard
              label="Total Events"
              value={totalEvents}
              icon={FiCalendar}
              helpText="All organization events"
              colorScheme="blue"
            />
            <StatCard
              label="Open Events"
              value={openEvents}
              icon={FiActivity}
              helpText="Accepting registrations"
              colorScheme="green"
            />
            <StatCard
              label="Registered Attendees"
              value={totalAttendees}
              icon={FiUsers}
              helpText={`Across ${totalCapacity} total seats`}
              colorScheme="teal"
            />
            <StatCard
              label="Upcoming Deadlines"
              value={upcomingEvents.length}
              icon={FiCheckCircle}
              helpText="Next scheduled cutoffs"
              colorScheme="purple"
            />
          </SimpleGrid>

          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
            <Box
              bg={cardBg}
              borderRadius="xl"
              boxShadow="md"
              border="1px solid"
              borderColor={borderColor}
              overflow="hidden"
            >
              <Box p={6} pb={4}>
                <Flex justify="space-between" align="center">
                  <Heading size="md" color="gray.700">
                    Recent Events
                  </Heading>
                  <Button
                    as={RouterLink}
                    to="/events"
                    variant="ghost"
                    color={EventDesignSystem.primaryColor}
                    size="sm"
                  >
                    View All
                  </Button>
                </Flex>
              </Box>
              <Box overflowX="auto">
                <Table variant="simple">
                  <Thead bg={theadBg}>
                    <Tr>
                      <Th>Event</Th>
                      <Th>Deadline</Th>
                      <Th>Seats</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {recentEvents.length > 0 ? (
                      recentEvents.map((event: Event) => {
                        const isFull =
                          event.current_attendee_count >= event.capacity;
                        return (
                          <Tr
                            key={event.id}
                            _hover={{ bg: tableHoverBg }}
                            cursor="pointer"
                            onClick={() =>
                              navigate(`/events/${event.id}/detail`)
                            }
                          >
                            <Td>
                              <VStack align="start" spacing={0}>
                                <Text fontWeight="semibold" color="gray.700">
                                  {event.title}
                                </Text>
                                <HStack
                                  spacing={1}
                                  color="gray.500"
                                  fontSize="sm"
                                >
                                  <Icon as={FiMapPin} />
                                  <Text>{event.location || "TBD"}</Text>
                                </HStack>
                              </VStack>
                            </Td>
                            <Td>
                              <HStack spacing={1} color="gray.600">
                                <Icon as={FiCalendar} />
                                <Text>
                                  {new Date(
                                    event.deadline
                                  ).toLocaleDateString()}
                                </Text>
                              </HStack>
                            </Td>
                            <Td>
                              <Badge
                                colorScheme={isFull ? "orange" : "green"}
                                px={2}
                                py={1}
                                borderRadius="md"
                              >
                                {event.current_attendee_count} /{" "}
                                {event.capacity}
                              </Badge>
                            </Td>
                          </Tr>
                        );
                      })
                    ) : (
                      <Tr>
                        <Td
                          colSpan={3}
                          textAlign="center"
                          py={8}
                          color="gray.500"
                        >
                          No events found
                        </Td>
                      </Tr>
                    )}
                  </Tbody>
                </Table>
              </Box>
            </Box>

            <Box
              bg={cardBg}
              borderRadius="xl"
              boxShadow="md"
              border="1px solid"
              borderColor={borderColor}
              overflow="hidden"
            >
              <Box p={6} pb={4}>
                <Heading size="md" color="gray.700">
                  Upcoming Events
                </Heading>
              </Box>
              <VStack spacing={0} align="stretch" p={4} pt={0}>
                {upcomingEvents.length > 0 ? (
                  upcomingEvents.map((event: Event, index: number) => (
                    <Box
                      key={event.id}
                      as={RouterLink}
                      to={`/events/${event.id}/detail`}
                      p={4}
                      borderRadius="lg"
                      _hover={{ bg: tableHoverBg }}
                      transition="all 0.2s"
                      cursor="pointer"
                    >
                      <Flex justify="space-between" align="center">
                        <VStack align="start" spacing={1}>
                          <Text fontWeight="semibold" color="gray.700">
                            {event.title}
                          </Text>
                          <HStack spacing={3} color="gray.500" fontSize="sm">
                            <HStack spacing={1}>
                              <Icon as={FiCalendar} />
                              <Text>
                                {new Date(event.deadline).toLocaleDateString()}
                              </Text>
                            </HStack>
                            <HStack spacing={1}>
                              <Icon as={FiMapPin} />
                              <Text>{event.location || "TBD"}</Text>
                            </HStack>
                          </HStack>
                        </VStack>
                        <Box
                          bg={`${EventDesignSystem.primaryColor}10`}
                          color={EventDesignSystem.primaryColor}
                          px={3}
                          py={2}
                          borderRadius="lg"
                          textAlign="center"
                        >
                          <Text fontSize="xs" fontWeight="medium">
                            {new Date(event.deadline).toLocaleDateString(
                              "en-US",
                              {
                                weekday: "short",
                              }
                            )}
                          </Text>
                          <Text fontSize="lg" fontWeight="bold" lineHeight={1}>
                            {new Date(event.deadline).getDate()}
                          </Text>
                        </Box>
                      </Flex>
                      {index < upcomingEvents.length - 1 && <Divider mt={4} />}
                    </Box>
                  ))
                ) : (
                  <Box textAlign="center" py={8} color="gray.500">
                    No upcoming events
                  </Box>
                )}
              </VStack>
            </Box>
          </SimpleGrid>

          <Box
            bg={cardBg}
            borderRadius="xl"
            p={6}
            boxShadow="md"
            border="1px solid"
            borderColor={borderColor}
          >
            <Heading size="md" color="gray.700" mb={4}>
              Quick Actions
            </Heading>
            <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4}>
              <Button
                as={RouterLink}
                to="/events/new"
                h="auto"
                py={4}
                variant="outline"
                borderColor={borderColor}
                _hover={{
                  borderColor: EventDesignSystem.primaryColor,
                  bg: `${EventDesignSystem.primaryColor}10`,
                }}
              >
                <VStack spacing={2}>
                  <Icon
                    as={FiPlus}
                    boxSize={5}
                    color={EventDesignSystem.primaryColor}
                  />
                  <Text fontSize="sm" color="gray.600">
                    Create Event
                  </Text>
                </VStack>
              </Button>
              <Button
                as={RouterLink}
                to="/users"
                h="auto"
                py={4}
                variant="outline"
                borderColor={borderColor}
                _hover={{
                  borderColor: EventDesignSystem.primaryColor,
                  bg: `${EventDesignSystem.primaryColor}10`,
                }}
              >
                <VStack spacing={2}>
                  <Icon
                    as={FiUsers}
                    boxSize={5}
                    color={EventDesignSystem.primaryColor}
                  />
                  <Text fontSize="sm" color="gray.600">
                    Manage Users
                  </Text>
                </VStack>
              </Button>
              <Button
                as={RouterLink}
                to="/events"
                h="auto"
                py={4}
                variant="outline"
                borderColor={borderColor}
                _hover={{
                  borderColor: EventDesignSystem.primaryColor,
                  bg: `${EventDesignSystem.primaryColor}10`,
                }}
              >
                <VStack spacing={2}>
                  <Icon
                    as={FiCalendar}
                    boxSize={5}
                    color={EventDesignSystem.primaryColor}
                  />
                  <Text fontSize="sm" color="gray.600">
                    All Events
                  </Text>
                </VStack>
              </Button>
              <Button
                as={RouterLink}
                to="/contact"
                h="auto"
                py={4}
                variant="outline"
                borderColor={borderColor}
                _hover={{
                  borderColor: EventDesignSystem.primaryColor,
                  bg: `${EventDesignSystem.primaryColor}10`,
                }}
              >
                <VStack spacing={2}>
                  <Icon
                    as={FiActivity}
                    boxSize={5}
                    color={EventDesignSystem.primaryColor}
                  />
                  <Text fontSize="sm" color="gray.600">
                    Support
                  </Text>
                </VStack>
              </Button>
            </SimpleGrid>
          </Box>
        </VStack>
      </Container>
    </Box>
  );
};

export default AdminHome;
