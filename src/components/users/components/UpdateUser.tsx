import {
  Avatar,
  Box,
  Button,
  Card,
  CardBody,
  Flex,
  Heading,
  HStack,
  Icon,
  Text,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { FiArrowLeft, FiEdit2, FiUser } from "react-icons/fi";
import { LoaderFunction, useLoaderData, useNavigate } from "react-router-dom";
import * as yup from "yup";
import { UpdateProfileInput } from "../../../types/auth";
import { EventDesignSystem } from "../../events/designSystem";
import { getUser } from "../api/getUser";
import { updateUser } from "../api/updateUser";
import { updateUserSchema } from "../schema";
import { UserAPIResponse } from "../users.type";
import UpdateUserForm from "./UserForm";

type EditUserFormValues = yup.InferType<typeof updateUserSchema>;

export const loader: LoaderFunction = async ({
  params,
}): Promise<UserAPIResponse> => {
  const { id } = params;
  return getUser(id ?? "");
};

function UpdateUserPage() {
  const user = useLoaderData() as UserAPIResponse;
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const cardBg = useColorModeValue("white", "gray.700");

  const updateMutation = useMutation({
    mutationFn: (data: UpdateProfileInput) => updateUser(user.id, data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const handleBack = () => navigate("/users");
  const fullName =
    [user.firstname, user.lastname].filter(Boolean).join(" ") || user.email;

  return (
    <Box p={6} maxW="900px" mx="auto" bg="gray.50" minHeight="100vh">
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

      <Card borderRadius="2xl" shadow="lg" overflow="hidden" bg={cardBg}>
        <Box
          h="100px"
          bgGradient={`linear(to-r, ${EventDesignSystem.primaryColor}, ${EventDesignSystem.primaryLight})`}
        />
        <CardBody px={8} py={6}>
          <Flex
            direction={{ base: "column", sm: "row" }}
            align="center"
            gap={6}
            mt="-50px"
            mb={6}
          >
            <Avatar
              size="xl"
              name={fullName}
              bg={EventDesignSystem.primaryColor}
              color="white"
              fontSize="xl"
              fontWeight="bold"
              border="4px solid white"
              shadow="lg"
            />
            <VStack
              align={{ base: "center", sm: "flex-start" }}
              spacing={1}
              flex={1}
              mt={3}
            >
              <Heading
                size="lg"
                color="gray.800"
                textAlign={{ base: "center", sm: "left" }}
              >
                Edit User
              </Heading>
              <HStack spacing={2} color="gray.500">
                <Icon as={FiUser} boxSize={4} />
                <Text fontSize="sm">{user.email}</Text>
              </HStack>
            </VStack>
            <Button
              leftIcon={<Icon as={FiEdit2} />}
              variant="outline"
              mt={3}
              color="gray"
              colorScheme="green"
              _hover={{ bg: EventDesignSystem.primaryDark, color: "white" }}
              size="md"
            >
              Editing Profile
            </Button>
          </Flex>

          <Box borderTop="1px" borderColor="gray.100" pt={6}>
            <UpdateUserForm<EditUserFormValues, UserAPIResponse>
              initialValues={{
                firstname: user.firstname ?? "",
                lastname: user.lastname ?? "",
              }}
              title="Save Changes"
              formKey="edit"
              schema={updateUserSchema}
              isPending={updateMutation.isPending}
              onConfirm={(data) =>
                updateMutation.mutateAsync({
                  firstname: data.firstname || null,
                  lastname: data.lastname || null,
                })
              }
              onSuccess={() => {
                toast({
                  title: "User Updated Successfully!",
                  description: `${fullName}'s profile has been updated.`,
                  status: "success",
                  duration: 3000,
                  isClosable: true,
                });
                navigate("/users");
              }}
              onError={(error) =>
                toast({
                  title: "Error Updating User",
                  status: "error",
                  duration: 3000,
                  description: error.message,
                  isClosable: true,
                  position: "top-right",
                })
              }
            />
          </Box>
        </CardBody>
      </Card>
    </Box>
  );
}

export default UpdateUserPage;
