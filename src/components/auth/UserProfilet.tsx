import { CalendarIcon, CheckCircleIcon, EmailIcon } from "@chakra-ui/icons";
import {
  Alert,
  AlertDescription,
  AlertIcon,
  Avatar,
  Badge,
  Box,
  Button,
  Collapse,
  Divider,
  Flex,
  FormControl,
  FormErrorMessage,
  FormLabel,
  Heading,
  HStack,
  Icon,
  Input,
  InputGroup,
  InputRightElement,
  SimpleGrid,
  Spinner,
  Text,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { FiBriefcase, FiLock, FiPlus, FiSave, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../lib/apiClient";
import { EventDesignSystem } from "../events/designSystem";
import {
  UpdateProfileFormValues,
  updateProfileSchema,
} from "../users/schema";
import { useAuth } from "./AuthProvider";
import { useCurrentUser, useUpdateProfile } from "./hooks/useAuthQueries";

const ROLE_BADGE_COLORS: Record<string, string> = {
  owner: "purple",
  admin: "teal",
  scanner: "blue",
};

export default function UserProfile() {
  const navigate = useNavigate();
  const toast = useToast();
  const { user: authUser, organizations, activeOrganizationId, setActiveOrganizationId } =
    useAuth();
  const { data: meData, isLoading } = useCurrentUser();
  const updateProfileMutation = useUpdateProfile();

  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const user = meData?.user ?? authUser;
  const memberships = meData?.organizations ?? organizations;

  const cardBg = useColorModeValue("white", "gray.800");
  const secondaryTextColor = useColorModeValue("gray.600", "gray.400");
  const hoverBg = useColorModeValue("gray.50", "gray.700");
  const inputBg = useColorModeValue("gray.50", "gray.700");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdateProfileFormValues>({
    defaultValues: {
      firstname: user?.firstname ?? "",
      lastname: user?.lastname ?? "",
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
    mode: "onTouched",
    resolver: yupResolver(updateProfileSchema),
  });

  useEffect(() => {
    if (user) {
      reset({
        firstname: user.firstname ?? "",
        lastname: user.lastname ?? "",
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
    }
  }, [user, reset]);

  const onSubmit: SubmitHandler<UpdateProfileFormValues> = async (values) => {
    setServerError(null);
    try {
      const response = await updateProfileMutation.mutateAsync({
        firstname: values.firstname ?? null,
        lastname: values.lastname ?? null,
        ...(values.newPassword
          ? {
              currentPassword: values.currentPassword,
              newPassword: values.newPassword,
            }
          : {}),
      });

      reset({
        firstname: response.user.firstname ?? "",
        lastname: response.user.lastname ?? "",
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });
      setShowPasswordSection(false);

      toast({
        title: "Profile updated",
        description: response.message ?? "Your profile changes have been saved.",
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "top-right",
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to update profile";
      setServerError(message);

      if (err instanceof ApiError && err.fieldErrors) {
        Object.entries(err.fieldErrors).forEach(([field, fieldMessage]) => {
          if (
            [
              "firstname",
              "lastname",
              "currentPassword",
              "newPassword",
              "confirmNewPassword",
            ].includes(field)
          ) {
            setError(field as keyof UpdateProfileFormValues, {
              type: "server",
              message: fieldMessage,
            });
          }
        });
      }

      toast({
        title: "Update failed",
        description: message,
        status: "error",
        duration: 4000,
        isClosable: true,
        position: "top-right",
      });
    }
  };

  if (isLoading && !user) {
    return (
      <Flex justify="center" align="center" minH="60vh">
        <Spinner size="xl" color={EventDesignSystem.primaryColor} />
      </Flex>
    );
  }

  if (!user) {
    return null;
  }

  const displayName =
    [user.firstname, user.lastname].filter(Boolean).join(" ") || user.email;
  const busy = isSubmitting || updateProfileMutation.isPending;

  return (
    <Box maxW="960px" mx="auto" mt={8} mb={12} px={4}>
      <Box
        bg={cardBg}
        borderWidth={EventDesignSystem.card.borderWidth}
        borderColor={EventDesignSystem.card.borderColor}
        borderRadius={EventDesignSystem.card.borderRadius}
        overflow="hidden"
        boxShadow={EventDesignSystem.card.shadow}
      >
        <Box
          h="120px"
          bgGradient={`linear(to-r, ${EventDesignSystem.primaryColor}, ${EventDesignSystem.primaryDark})`}
        />

        <Box p={{ base: 5, md: 8 }} mt="-60px" bg={cardBg}>
          <Flex
            direction={{ base: "column", md: "row" }}
            align={{ base: "start", md: "flex-end" }}
            justify="space-between"
            mb={8}
            gap={4}
          >
            <HStack spacing={6} align="flex-end">
              <Avatar
                size="2xl"
                name={displayName}
                border="4px solid"
                borderColor={cardBg}
                boxShadow="xl"
                bg={EventDesignSystem.primaryColor}
                color="white"
              />
              <VStack align="start" spacing={1} pb={2}>
                <HStack>
                  <Heading size="lg" color="gray.800">
                    {displayName}
                  </Heading>
                  <Icon
                    as={CheckCircleIcon}
                    color={EventDesignSystem.primaryColor}
                    boxSize={5}
                  />
                </HStack>
                <Text color={secondaryTextColor} fontSize="md" fontWeight="medium">
                  {user.email}
                </Text>
              </VStack>
            </HStack>
            <Button
              leftIcon={<FiPlus />}
              colorScheme="teal"
              variant="outline"
              onClick={() => navigate("/organizations/new")}
            >
              Create Organization
            </Button>
          </Flex>

          <Divider mb={8} />

          <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={10}>
            {/* Left column: Account Info & Organizations */}
            <VStack align="stretch" spacing={6}>
              <VStack align="start" spacing={3}>
                <Text
                  fontWeight="bold"
                  textTransform="uppercase"
                  fontSize="xs"
                  letterSpacing="widest"
                  color="gray.500"
                >
                  Account Information
                </Text>
                <HStack p={3} bg={hoverBg} borderRadius="lg" w="full">
                  <Box
                    p={2}
                    bg={`${EventDesignSystem.primaryColor}20`}
                    borderRadius="md"
                  >
                    <Icon as={EmailIcon} color={EventDesignSystem.primaryColor} />
                  </Box>
                  <Box>
                    <Text fontSize="xs" color="gray.500">
                      Email
                    </Text>
                    <Text fontSize="sm" color="gray.700" fontWeight="medium">
                      {user.email}
                    </Text>
                  </Box>
                </HStack>
                <HStack p={3} bg={hoverBg} borderRadius="lg" w="full">
                  <Box
                    p={2}
                    bg={`${EventDesignSystem.primaryColor}20`}
                    borderRadius="md"
                  >
                    <Icon as={FiUser} color={EventDesignSystem.primaryColor} />
                  </Box>
                  <Box minW={0}>
                    <Text fontSize="xs" color="gray.500">
                      User ID (UUID)
                    </Text>
                    <Text
                      fontSize="xs"
                      color="gray.700"
                      fontFamily="mono"
                      wordBreak="break-all"
                    >
                      {user.id}
                    </Text>
                  </Box>
                </HStack>
                <HStack p={3} bg={hoverBg} borderRadius="lg" w="full">
                  <Box
                    p={2}
                    bg={`${EventDesignSystem.primaryColor}20`}
                    borderRadius="md"
                  >
                    <Icon
                      as={CalendarIcon}
                      color={EventDesignSystem.primaryColor}
                    />
                  </Box>
                  <Box>
                    <Text fontSize="xs" color="gray.500">
                      Member Since
                    </Text>
                    <Text fontSize="sm" color="gray.700">
                      {new Date(user.created_at).toLocaleDateString()}
                    </Text>
                  </Box>
                </HStack>
              </VStack>

              <VStack align="stretch" spacing={3}>
                <Text
                  fontWeight="bold"
                  textTransform="uppercase"
                  fontSize="xs"
                  letterSpacing="widest"
                  color="gray.500"
                >
                  Organization Memberships
                </Text>
                {memberships.length === 0 ? (
                  <Alert status="info" borderRadius="lg">
                    <AlertIcon />
                    <Box flex="1">
                      <AlertDescription fontSize="sm">
                        You do not belong to any organization yet.
                      </AlertDescription>
                    </Box>
                    <Button
                      size="sm"
                      colorScheme="teal"
                      onClick={() => navigate("/organizations/new")}
                    >
                      Create One
                    </Button>
                  </Alert>
                ) : (
                  memberships.map((org) => {
                    const isActive = org.organization_id === activeOrganizationId;
                    return (
                      <Flex
                        key={org.organization_id}
                        p={3}
                        bg={hoverBg}
                        borderRadius="lg"
                        borderWidth="1px"
                        borderColor={
                          isActive ? EventDesignSystem.primaryColor : "transparent"
                        }
                        justify="space-between"
                        align="center"
                        gap={3}
                      >
                        <HStack spacing={3}>
                          <Box
                            p={2}
                            bg={`${EventDesignSystem.primaryColor}20`}
                            borderRadius="md"
                          >
                            <Icon
                              as={FiBriefcase}
                              color={EventDesignSystem.primaryColor}
                            />
                          </Box>
                          <Box>
                            <Text fontSize="sm" fontWeight="semibold" color="gray.800">
                              {org.organization_name}
                            </Text>
                            <Text fontSize="xs" color="gray.500">
                              /{org.slug}
                            </Text>
                          </Box>
                        </HStack>
                        <HStack spacing={2}>
                          <Badge
                            colorScheme={ROLE_BADGE_COLORS[org.role] ?? "gray"}
                            variant="subtle"
                            textTransform="capitalize"
                            px={2.5}
                            py={0.5}
                            borderRadius="full"
                          >
                            {org.role}
                          </Badge>
                          {!isActive && (
                            <Button
                              size="xs"
                              variant="ghost"
                              onClick={() =>
                                setActiveOrganizationId(org.organization_id)
                              }
                            >
                              Switch
                            </Button>
                          )}
                        </HStack>
                      </Flex>
                    );
                  })
                )}
              </VStack>
            </VStack>

            {/* Right column: Edit Profile Form (PATCH /api/users/me) */}
            <Box>
              <Text
                fontWeight="bold"
                textTransform="uppercase"
                fontSize="xs"
                letterSpacing="widest"
                color="gray.500"
                mb={4}
              >
                Edit Profile
              </Text>

              <form onSubmit={handleSubmit(onSubmit)} noValidate>
                <VStack spacing={4} align="stretch">
                  {serverError && (
                    <Alert status="error" borderRadius="lg">
                      <AlertIcon />
                      <AlertDescription fontSize="sm">
                        {serverError}
                      </AlertDescription>
                    </Alert>
                  )}

                  <SimpleGrid columns={{ base: 1, sm: 2 }} spacing={4}>
                    <FormControl isInvalid={Boolean(errors.firstname)}>
                      <FormLabel fontSize="sm" color="gray.600">
                        First Name
                      </FormLabel>
                      <Input
                        {...register("firstname")}
                        placeholder="First name"
                        bg={inputBg}
                        focusBorderColor={EventDesignSystem.primaryColor}
                      />
                      <FormErrorMessage>
                        {errors.firstname?.message}
                      </FormErrorMessage>
                    </FormControl>

                    <FormControl isInvalid={Boolean(errors.lastname)}>
                      <FormLabel fontSize="sm" color="gray.600">
                        Last Name
                      </FormLabel>
                      <Input
                        {...register("lastname")}
                        placeholder="Last name"
                        bg={inputBg}
                        focusBorderColor={EventDesignSystem.primaryColor}
                      />
                      <FormErrorMessage>
                        {errors.lastname?.message}
                      </FormErrorMessage>
                    </FormControl>
                  </SimpleGrid>

                  <Box pt={1}>
                    <Button
                      variant="link"
                      size="sm"
                      leftIcon={<FiLock />}
                      color={EventDesignSystem.primaryColor}
                      onClick={() => setShowPasswordSection((prev) => !prev)}
                    >
                      {showPasswordSection
                        ? "Cancel password change"
                        : "Change password"}
                    </Button>
                  </Box>

                  <Collapse in={showPasswordSection} animateOpacity>
                    <VStack
                      spacing={4}
                      align="stretch"
                      p={4}
                      bg={hoverBg}
                      borderRadius="lg"
                    >
                      <FormControl isInvalid={Boolean(errors.currentPassword)}>
                        <FormLabel fontSize="sm" color="gray.600">
                          Current Password
                        </FormLabel>
                        <InputGroup>
                          <Input
                            {...register("currentPassword")}
                            type={showCurrentPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="Enter current password"
                            bg={cardBg}
                            focusBorderColor={EventDesignSystem.primaryColor}
                          />
                          <InputRightElement>
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() =>
                                setShowCurrentPassword((prev) => !prev)
                              }
                            >
                              {showCurrentPassword ? "Hide" : "Show"}
                            </Button>
                          </InputRightElement>
                        </InputGroup>
                        <FormErrorMessage>
                          {errors.currentPassword?.message}
                        </FormErrorMessage>
                      </FormControl>

                      <FormControl isInvalid={Boolean(errors.newPassword)}>
                        <FormLabel fontSize="sm" color="gray.600">
                          New Password
                        </FormLabel>
                        <InputGroup>
                          <Input
                            {...register("newPassword")}
                            type={showNewPassword ? "text" : "password"}
                            autoComplete="new-password"
                            placeholder="At least 6 characters"
                            bg={cardBg}
                            focusBorderColor={EventDesignSystem.primaryColor}
                          />
                          <InputRightElement>
                            <Button
                              variant="ghost"
                              size="xs"
                              onClick={() => setShowNewPassword((prev) => !prev)}
                            >
                              {showNewPassword ? "Hide" : "Show"}
                            </Button>
                          </InputRightElement>
                        </InputGroup>
                        <FormErrorMessage>
                          {errors.newPassword?.message}
                        </FormErrorMessage>
                      </FormControl>

                      <FormControl isInvalid={Boolean(errors.confirmNewPassword)}>
                        <FormLabel fontSize="sm" color="gray.600">
                          Confirm New Password
                        </FormLabel>
                        <Input
                          {...register("confirmNewPassword")}
                          type="password"
                          autoComplete="new-password"
                          placeholder="Repeat new password"
                          bg={cardBg}
                          focusBorderColor={EventDesignSystem.primaryColor}
                        />
                        <FormErrorMessage>
                          {errors.confirmNewPassword?.message}
                        </FormErrorMessage>
                      </FormControl>
                    </VStack>
                  </Collapse>

                  <Flex justify="flex-end" pt={2}>
                    <Button
                      type="submit"
                      leftIcon={<FiSave />}
                      bg={EventDesignSystem.primaryColor}
                      color="white"
                      _hover={{ bg: EventDesignSystem.primaryDark }}
                      isLoading={busy}
                      loadingText="Saving..."
                      isDisabled={busy}
                    >
                      Save Changes
                    </Button>
                  </Flex>
                </VStack>
              </form>
            </Box>
          </SimpleGrid>
        </Box>
      </Box>
    </Box>
  );
}
