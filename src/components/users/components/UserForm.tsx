import {
  Alert,
  AlertDescription,
  AlertIcon,
  Box,
  Button,
  Divider,
  FormControl,
  FormErrorMessage,
  FormLabel,
  HStack,
  Icon,
  Input,
  InputGroup,
  InputRightElement,
  SimpleGrid,
  Text,
  useColorModeValue,
  VStack,
} from "@chakra-ui/react";
import { yupResolver } from "@hookform/resolvers/yup";
import { useState } from "react";
import {
  DefaultValues,
  FieldValues,
  Path,
  SubmitHandler,
  useForm,
} from "react-hook-form";
import { FiCheck, FiLock, FiMail, FiSend, FiUser } from "react-icons/fi";
import * as yup from "yup";
import { ApiError } from "../../../lib/apiClient";
import { EventDesignSystem } from "../../events/designSystem";

interface FormSectionProps {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}

const FormSection = ({ title, icon, children }: FormSectionProps) => (
  <Box
    bg={useColorModeValue("white", "gray.700")}
    borderRadius="xl"
    p={6}
    boxShadow="sm"
    borderWidth="1px"
    borderColor={useColorModeValue("gray.100", "gray.600")}
  >
    <HStack mb={5} spacing={3}>
      <Box
        p={2}
        borderRadius="lg"
        bg={`${EventDesignSystem.primaryColor}15`}
      >
        <Icon as={icon} color={EventDesignSystem.primaryColor} boxSize={5} />
      </Box>
      <Text fontWeight="bold" fontSize="lg" color="gray.700">
        {title}
      </Text>
    </HStack>
    {children}
  </Box>
);

interface FormFieldProps {
  label: string;
  icon?: React.ElementType;
  isRequired?: boolean;
  errorMessage?: string;
  children: React.ReactNode;
}

const FormField = ({
  label,
  icon,
  isRequired,
  errorMessage,
  children,
}: FormFieldProps) => (
  <FormControl isRequired={isRequired} isInvalid={Boolean(errorMessage)}>
    <FormLabel fontWeight="medium" fontSize="sm" color="gray.600" mb={1}>
      <HStack spacing={1}>
        {icon && <Icon as={icon} boxSize={3.5} />}
        <Text>{label}</Text>
      </HStack>
    </FormLabel>
    {children}
    <FormErrorMessage>{errorMessage}</FormErrorMessage>
  </FormControl>
);

type FormKey = "login" | "register" | "edit" | "create";

export interface UserFormProps<TFormValues extends FieldValues, TResult = unknown> {
  initialValues?: DefaultValues<TFormValues>;
  schema: yup.ObjectSchema<TFormValues>;
  onConfirm: (data: TFormValues) => Promise<TResult>;
  onSuccess?: (data: TResult) => void;
  onError?: (error: Error) => void;
  isPending?: boolean;
  title: string;
  formKey: FormKey;
}

export default function UserForm<
  TFormValues extends FieldValues,
  TResult = unknown,
>(props: UserFormProps<TFormValues, TResult>) {
  const {
    initialValues,
    onConfirm,
    onSuccess,
    onError,
    isPending = false,
    title,
    schema,
    formKey,
  } = props;

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const inputBg = useColorModeValue("gray.50", "gray.600");
  const inputHoverBg = useColorModeValue("gray.100", "gray.500");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<TFormValues>({
    defaultValues: initialValues,
    mode: "onTouched",
    resolver: yupResolver(schema as unknown as yup.ObjectSchema<FieldValues>) as never,
  });

  const onSubmit: SubmitHandler<TFormValues> = async (data) => {
    setServerError(null);
    try {
      const result = await onConfirm(data);
      onSuccess?.(result);
    } catch (err) {
      const errorObj =
        err instanceof Error ? err : new Error("Something went wrong");
      setServerError(errorObj.message);

      if (err instanceof ApiError && err.fieldErrors) {
        Object.entries(err.fieldErrors).forEach(([field, message]) => {
          setError(field as Path<TFormValues>, {
            type: "server",
            message,
          });
        });
      }

      onError?.(errorObj);
    }
  };

  const getSubtitle = () => {
    switch (formKey) {
      case "login":
        return "Sign in with your email and password";
      case "register":
        return "Create a new account to get started";
      case "edit":
        return "Update your profile information";
      case "create":
        return "Add a new user account";
      default:
        return "Fill in the details below";
    }
  };

  const busy = isPending || isSubmitting;
  const fieldError = (name: string) =>
    (errors as Record<string, { message?: string } | undefined>)[name]?.message;

  return (
    <Box maxW="600px" mx="auto" py={4}>
      <Box mb={6} textAlign="center">
        <Text fontSize="2xl" fontWeight="bold" color="gray.800" mb={1}>
          {title}
        </Text>
        <Text color="gray.500" fontSize="sm">
          {getSubtitle()}
        </Text>
      </Box>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <VStack spacing={5} align="stretch">
          {serverError && (
            <Alert status="error" borderRadius="lg">
              <AlertIcon />
              <AlertDescription fontSize="sm">{serverError}</AlertDescription>
            </Alert>
          )}

          {["register", "edit", "create"].includes(formKey) && (
            <FormSection title="Personal Information" icon={FiUser}>
              <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
                <FormField
                  label="First Name"
                  icon={FiUser}
                  errorMessage={fieldError("firstname")}
                >
                  <Input
                    {...register("firstname" as Path<TFormValues>)}
                    type="text"
                    placeholder="Enter first name (optional)"
                    size="lg"
                    focusBorderColor={EventDesignSystem.primaryColor}
                    bg={inputBg}
                    border="2px"
                    borderColor="transparent"
                    _hover={{ bg: inputHoverBg }}
                    _focus={{
                      bg: "white",
                      borderColor: EventDesignSystem.primaryColor,
                    }}
                  />
                </FormField>

                <FormField
                  label="Last Name"
                  icon={FiUser}
                  errorMessage={fieldError("lastname")}
                >
                  <Input
                    {...register("lastname" as Path<TFormValues>)}
                    type="text"
                    placeholder="Enter last name (optional)"
                    size="lg"
                    focusBorderColor={EventDesignSystem.primaryColor}
                    bg={inputBg}
                    border="2px"
                    borderColor="transparent"
                    _hover={{ bg: inputHoverBg }}
                    _focus={{
                      bg: "white",
                      borderColor: EventDesignSystem.primaryColor,
                    }}
                  />
                </FormField>
              </SimpleGrid>
            </FormSection>
          )}

          {["login", "register", "create"].includes(formKey) && (
            <FormSection title="Account Credentials" icon={FiMail}>
              <VStack spacing={4} align="stretch">
                <FormField
                  label="Email Address"
                  icon={FiMail}
                  isRequired
                  errorMessage={fieldError("email")}
                >
                  <Input
                    {...register("email" as Path<TFormValues>)}
                    type="email"
                    autoComplete="email"
                    placeholder="Enter your email address"
                    size="lg"
                    focusBorderColor={EventDesignSystem.primaryColor}
                    bg={inputBg}
                    border="2px"
                    borderColor="transparent"
                    _hover={{ bg: inputHoverBg }}
                    _focus={{
                      bg: "white",
                      borderColor: EventDesignSystem.primaryColor,
                    }}
                  />
                </FormField>

                <FormField
                  label="Password"
                  icon={FiLock}
                  isRequired
                  errorMessage={fieldError("password")}
                >
                  <InputGroup size="lg">
                    <Input
                      {...register("password" as Path<TFormValues>)}
                      type={showPassword ? "text" : "password"}
                      autoComplete={
                        formKey === "login" ? "current-password" : "new-password"
                      }
                      placeholder="Enter your password"
                      focusBorderColor={EventDesignSystem.primaryColor}
                      bg={inputBg}
                      border="2px"
                      borderColor="transparent"
                      _hover={{ bg: inputHoverBg }}
                      _focus={{
                        bg: "white",
                        borderColor: EventDesignSystem.primaryColor,
                      }}
                    />
                    <InputRightElement h="full" pr={2}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowPassword((prev) => !prev)}
                        tabIndex={-1}
                      >
                        {showPassword ? "Hide" : "Show"}
                      </Button>
                    </InputRightElement>
                  </InputGroup>
                </FormField>
              </VStack>
            </FormSection>
          )}

          {formKey === "register" && (
            <FormSection
              title="Confirm Password"
              icon={fieldError("confirmPassword") ? FiLock : FiCheck}
            >
              <FormField
                label="Confirm Password"
                icon={FiLock}
                isRequired
                errorMessage={fieldError("confirmPassword")}
              >
                <InputGroup size="lg">
                  <Input
                    {...register("confirmPassword" as Path<TFormValues>)}
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Confirm your password"
                    focusBorderColor={EventDesignSystem.primaryColor}
                    bg={inputBg}
                    border="2px"
                    borderColor="transparent"
                    _hover={{ bg: inputHoverBg }}
                    _focus={{
                      bg: "white",
                      borderColor: EventDesignSystem.primaryColor,
                    }}
                  />
                  <InputRightElement h="full" pr={2}>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      tabIndex={-1}
                    >
                      {showConfirmPassword ? "Hide" : "Show"}
                    </Button>
                  </InputRightElement>
                </InputGroup>
              </FormField>
            </FormSection>
          )}

          <Divider borderColor="gray.300" />

          <HStack spacing={4} justify="flex-end" pt={2}>
            {["create", "register"].includes(formKey) && (
              <Button
                variant="outline"
                size="lg"
                onClick={() => {
                  setServerError(null);
                  reset();
                }}
                colorScheme="gray"
                px={6}
                isDisabled={busy}
              >
                Reset
              </Button>
            )}
            <Button
              type="submit"
              bg={EventDesignSystem.primaryColor}
              color="white"
              size="lg"
              px={10}
              isLoading={busy}
              loadingText={`${title}...`}
              _hover={{
                bg: EventDesignSystem.primaryDark,
                transform: "translateY(-2px)",
                boxShadow: "lg",
              }}
              _active={{ transform: "translateY(0)" }}
              boxShadow="md"
              fontWeight="bold"
              isDisabled={busy}
              leftIcon={<FiSend />}
              transition="all 0.2s"
            >
              {title}
            </Button>
          </HStack>
        </VStack>
      </form>
    </Box>
  );
}
