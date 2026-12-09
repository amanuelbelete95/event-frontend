import {
  Avatar,
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  Grid,
  Heading,
  HStack,
  Icon,
  SimpleGrid,
  Text,
  VStack,
} from "@chakra-ui/react";
import { useCallback } from "react";
import {
  FiArrowLeft,
  FiCalendar,
  FiClock,
  FiMail,
  FiUser,
  FiUsers,
} from "react-icons/fi";
import { LoaderFunction, useLoaderData, useNavigate } from "react-router-dom";
import { EventDesignSystem } from "../../events/designSystem";
import { getUser } from "../api/getUser";
import { UserAPIResponse } from "../users.type";

export const loader: LoaderFunction = async ({ params }) => {
  return getUser(params.id as string);
};

const InfoItem = ({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) => (
  <HStack
    spacing={3}
    align="flex-start"
    p={4}
    bg="gray.50"
    borderRadius="lg"
    flex={1}
  >
    <Flex
      align="center"
      justify="center"
      w={10}
      h={10}
      borderRadius="full"
      bg={`${EventDesignSystem.primaryColor}15`}
    >
      <Icon as={icon} color={EventDesignSystem.primaryColor} boxSize={5} />
    </Flex>
    <VStack align="flex-start" spacing={0}>
      <Text fontSize="sm" color="gray.500" fontWeight="medium">
        {label}
      </Text>
      <Text fontSize="md" color="gray.800" fontWeight="semibold" noOfLines={1}>
        {value || "N/A"}
      </Text>
    </VStack>
  </HStack>
);

const StatCard = ({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color: string;
}) => (
  <Card
    variant="outline"
    borderRadius="xl"
    borderColor="gray.100"
    shadow="sm"
    _hover={{ shadow: "md", transform: "translateY(-2px)" }}
    transition="all 0.2s"
  >
    <CardBody p={4}>
      <VStack spacing={2} align="center">
        <Text fontSize="3xl" fontWeight="bold" color={color}>
          {value}
        </Text>
        <Text fontSize="sm" color="gray.500" fontWeight="medium">
          {label}
        </Text>
      </VStack>
    </CardBody>
  </Card>
);

const UserDetail = () => {
  const user = useLoaderData() as UserAPIResponse;
  const navigate = useNavigate();

  const handleBack = useCallback(() => {
    navigate("/users");
  }, [navigate]);

  const fullName =
    [user.firstname, user.lastname].filter(Boolean).join(" ") || user.email;

  return (
    <Box p={6} maxW="1200px" mx="auto" bg="gray.50" minHeight="100vh">
      <Button
        variant="ghost"
        leftIcon={<Icon as={FiArrowLeft} />}
        onClick={handleBack}
        mb={4}
        color="gray.600"
        _hover={{ bg: "gray.100" }}
      >
        Back to Users
      </Button>

      <Grid templateColumns={{ base: "1fr", lg: "2fr 1fr" }} gap={6}>
        <VStack spacing={6} align="stretch">
          <Card borderRadius="2xl" shadow="lg" overflow="hidden">
            <Box
              h="120px"
              bgGradient={`linear(to-r, ${EventDesignSystem.primaryColor}, ${EventDesignSystem.primaryLight})`}
              position="relative"
            />
            <CardBody pt={4} pb={6} px={6}>
              <Flex
                direction={{ base: "column", sm: "row" }}
                align="flex-end"
                mt="-60px"
                mb={4}
                gap={4}
              >
                <Avatar
                  size="2xl"
                  name={fullName}
                  bg={EventDesignSystem.primaryColor}
                  color="white"
                  fontSize="2xl"
                  fontWeight="bold"
                  border="4px solid white"
                  shadow="xl"
                />
                <VStack
                  align={{ base: "center", sm: "flex-start" }}
                  spacing={1}
                  flex={1}
                  mb={2}
                >
                  <Heading
                    size="lg"
                    color="gray.800"
                    textAlign={{ base: "center", sm: "left" }}
                  >
                    {fullName}
                  </Heading>
                  <Text fontSize="sm" color="gray.500">
                    {user.email}
                  </Text>
                </VStack>
              </Flex>
            </CardBody>
          </Card>

          <Card borderRadius="2xl" shadow="md">
            <CardHeader pb={2}>
              <Heading size="md" color="gray.700">
                Account Information
              </Heading>
            </CardHeader>
            <CardBody pt={0}>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={4}>
                <InfoItem label="User ID" value={user.id} icon={FiUser} />
                <InfoItem label="Email" value={user.email} icon={FiMail} />
                <InfoItem
                  label="Created"
                  value={
                    user.created_at
                      ? new Date(user.created_at).toLocaleDateString()
                      : "N/A"
                  }
                  icon={FiClock}
                />
                <InfoItem
                  label="Updated"
                  value={
                    user.updated_at
                      ? new Date(user.updated_at).toLocaleDateString()
                      : "N/A"
                  }
                  icon={FiClock}
                />
              </SimpleGrid>
            </CardBody>
          </Card>
        </VStack>

        <VStack spacing={6} align="stretch">
          <Card borderRadius="2xl" shadow="md">
            <CardHeader pb={2}>
              <Heading size="md" color="gray.700">
                Account Stats
              </Heading>
            </CardHeader>
            <CardBody pt={0}>
              <SimpleGrid columns={2} spacing={4}>
                <StatCard
                  label="Events"
                  value={0}
                  color={EventDesignSystem.primaryColor}
                />
                <StatCard label="Registrations" value={0} color="blue.500" />
              </SimpleGrid>
            </CardBody>
          </Card>

          <Card borderRadius="2xl" shadow="md">
            <CardHeader pb={2}>
              <Heading size="md" color="gray.700">
                Quick Actions
              </Heading>
            </CardHeader>
            <CardBody pt={0}>
              <VStack spacing={3} align="stretch">
                <Button
                  variant="outline"
                  colorScheme="blue"
                  justifyContent="flex-start"
                  leftIcon={<Icon as={FiCalendar} />}
                  onClick={() => navigate("/register-events")}
                >
                  View Registrations
                </Button>
                <Button
                  variant="outline"
                  colorScheme="green"
                  justifyContent="flex-start"
                  leftIcon={<Icon as={FiUsers} />}
                  onClick={() => navigate("/users")}
                >
                  View All Users
                </Button>
              </VStack>
            </CardBody>
          </Card>
        </VStack>
      </Grid>
    </Box>
  );
};

export default UserDetail;
