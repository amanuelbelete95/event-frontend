import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Card,
  CardBody,
  FormControl,
  FormErrorMessage,
  FormHelperText,
  FormLabel,
  Heading,
  HStack,
  Icon,
  Input,
  Text,
  useColorModeValue,
  useToast,
  VStack,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useEffect, useState } from "react";
import { SubmitHandler, useForm } from "react-hook-form";
import { FiArrowRight, FiBriefcase } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { ApiError } from "../../lib/apiClient";
import { useAuth } from "../auth/AuthProvider";
import { useCreateOrganization } from "../auth/hooks/useAuthQueries";
import { EventDesignSystem } from "../events/designSystem";
import {
  CreateOrganizationFormValues,
  createOrganizationSchema,
} from "../users/schema";

function toSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export default function CreateOrganizationPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { organizations, user } = useAuth();
  const createOrgMutation = useCreateOrganization();
  const [slugTouched, setSlugTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const cardBg = useColorModeValue("white", "gray.800");
  const inputBg = useColorModeValue("gray.50", "gray.700");

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrganizationFormValues>({
    defaultValues: {
      name: "",
      slug: "",
    },
    mode: "onTouched",
    resolver: yupResolver(createOrganizationSchema),
  });

  const watchedName = watch("name");

  useEffect(() => {
    if (!slugTouched) {
      setValue("slug", toSlug(watchedName || ""), {
        shouldValidate: Boolean(watchedName),
      });
    }
  }, [watchedName, slugTouched, setValue]);

  const onSubmit: SubmitHandler<CreateOrganizationFormValues> = async (
    values
  ) => {
    setServerError(null);
    try {
      const result = await createOrgMutation.mutateAsync({
        name: values.name,
        slug: values.slug,
      });

      toast({
        title: "Organization created!",
        description: `${result.organization.name} is ready.`,
        status: "success",
        duration: 3000,
        isClosable: true,
        position: "top-right",
      });

      navigate("/", { replace: true });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to create organization";
      setServerError(message);

      if (err instanceof ApiError) {
        if (err.status === 409 && !err.fieldErrors?.slug) {
          setError("slug", {
            type: "server",
            message: "This organization slug is already taken.",
          });
        }
        if (err.fieldErrors) {
          Object.entries(err.fieldErrors).forEach(([field, fieldMessage]) => {
            if (field === "name" || field === "slug") {
              setError(field, { type: "server", message: fieldMessage });
            }
          });
        }
      }

      toast({
        title: "Could not create organization",
        description: message,
        status: "error",
        duration: 4000,
        isClosable: true,
        position: "top-right",
      });
    }
  };

  const busy = isSubmitting || createOrgMutation.isPending;
  const isFirstOrg = organizations.length === 0;
  const slugField = register("slug");

  return (
    <Box maxW="560px" mx="auto" py={10} px={4}>
      <Card bg={cardBg} borderRadius="2xl" boxShadow="lg" overflow="hidden">
        <Box
          h="8px"
          bgGradient={`linear(to-r, ${EventDesignSystem.primaryColor}, ${EventDesignSystem.primaryDark})`}
        />
        <CardBody p={{ base: 6, md: 8 }}>
          <VStack spacing={6} align="stretch">
            <HStack spacing={3}>
              <Box
                p={3}
                borderRadius="xl"
                bg={`${EventDesignSystem.primaryColor}15`}
              >
                <Icon
                  as={FiBriefcase}
                  boxSize={6}
                  color={EventDesignSystem.primaryColor}
                />
              </Box>
              <Box>
                <Heading size="md" color="gray.800">
                  {isFirstOrg
                    ? "Create your first organization"
                    : "Create a new organization"}
                </Heading>
                <Text fontSize="sm" color="gray.500">
                  {isFirstOrg
                    ? `Welcome${user?.firstname ? `, ${user.firstname}` : ""}! Set up an organization to manage events and team members.`
                    : "You will be added as the owner of this organization."}
                </Text>
              </Box>
            </HStack>

            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <VStack spacing={5} align="stretch">
                {serverError && (
                  <Alert status="error" borderRadius="lg">
                    <AlertIcon />
                    <AlertDescription fontSize="sm">
                      {serverError}
                    </AlertDescription>
                  </Alert>
                )}

                <FormControl isRequired isInvalid={Boolean(errors.name)}>
                  <FormLabel fontSize="sm" fontWeight="medium" color="gray.700">
                    Organization Name
                  </FormLabel>
                  <Input
                    {...register("name")}
                    placeholder="e.g. Addis Tech Events"
                    size="lg"
                    bg={inputBg}
                    focusBorderColor={EventDesignSystem.primaryColor}
                  />
                  <FormErrorMessage>{errors.name?.message}</FormErrorMessage>
                </FormControl>

                <FormControl isRequired isInvalid={Boolean(errors.slug)}>
                  <FormLabel fontSize="sm" fontWeight="medium" color="gray.700">
                    URL Slug
                  </FormLabel>
                  <Input
                    {...slugField}
                    onChange={(e) => {
                      setSlugTouched(true);
                      slugField.onChange(e);
                    }}
                    placeholder="e.g. addis-tech-events"
                    size="lg"
                    bg={inputBg}
                    focusBorderColor={EventDesignSystem.primaryColor}
                  />
                  <FormHelperText>
                    Lowercase letters, numbers, and hyphens only.
                  </FormHelperText>
                  <FormErrorMessage>{errors.slug?.message}</FormErrorMessage>
                </FormControl>

                <HStack justify="flex-end" spacing={3} pt={2}>
                  {!isFirstOrg && (
                    <Button
                      variant="ghost"
                      onClick={() => navigate(-1)}
                      isDisabled={busy}
                    >
                      Cancel
                    </Button>
                  )}
                  <Button
                    type="submit"
                    bg={EventDesignSystem.primaryColor}
                    color="white"
                    size="lg"
                    rightIcon={<FiArrowRight />}
                    _hover={{ bg: EventDesignSystem.primaryDark }}
                    isLoading={busy}
                    loadingText="Creating..."
                    isDisabled={busy}
                  >
                    Create Organization
                  </Button>
                </HStack>
              </VStack>
            </form>
          </VStack>
        </CardBody>
      </Card>
    </Box>
  );
}
