import {
  Avatar,
  Button,
  Card,
  CardBody,
  Divider,
  Flex,
  Heading,
  HStack,
  Icon,
  Text,
  VStack,
} from "@chakra-ui/react";
import { memo, useCallback } from "react";
import { FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { EventDesignSystem } from "../../events/designSystem";
import { UserAPIResponse } from "../users.type";

interface UserCardProps {
  user: UserAPIResponse;
  onDelete?: (id: string) => void;
}

const UserCard = memo(({ user }: UserCardProps) => {
  const navigate = useNavigate();

  const handleView = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      navigate(`/users/${user.id}/detail`);
    },
    [user.id, navigate]
  );

  const fullName =
    [user.firstname, user.lastname].filter(Boolean).join(" ") || user.email;

  return (
    <Card
      borderRadius="xl"
      overflow="hidden"
      boxShadow="md"
      transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
      _hover={{
        transform: "translateY(-4px)",
        boxShadow: "xl",
        borderColor: EventDesignSystem.primaryColor,
      }}
      borderWidth="2px"
      borderColor="gray.100"
      cursor="pointer"
      onClick={handleView}
      h="100%"
    >
      <CardBody p={6}>
        <VStack spacing={4} align="stretch">
          <Flex direction="column" align="center" gap={3}>
            <Avatar
              size="xl"
              name={fullName}
              bg={EventDesignSystem.primaryColor}
              color="white"
              fontSize="xl"
              fontWeight="bold"
              icon={<Icon as={FiUser} boxSize={8} />}
            />
            <VStack spacing={1}>
              <Heading
                size="md"
                color="gray.700"
                textAlign="center"
                noOfLines={1}
              >
                {fullName}
              </Heading>
              <Text fontSize="sm" color="gray.500" noOfLines={1}>
                {user.email}
              </Text>
            </VStack>
          </Flex>
          <Divider />

          <VStack spacing={2} align="stretch">
            <HStack justify="space-between">
              <Text fontSize="sm" color="gray.500">
                User ID
              </Text>
              <Text
                fontSize="sm"
                fontWeight="medium"
                color="gray.700"
                noOfLines={1}
                fontFamily="mono"
              >
                {user.id}
              </Text>
            </HStack>
          </VStack>

          <Divider />

          <HStack spacing={2} justify="center">
            <Button
              size="sm"
              variant="outline"
              colorScheme="teal"
              leftIcon={<Icon as={FiUser} boxSize={4} />}
              onClick={handleView}
            >
              View
            </Button>
          </HStack>
        </VStack>
      </CardBody>
    </Card>
  );
});

export default UserCard;
