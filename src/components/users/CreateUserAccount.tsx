import { Box, useToast } from "@chakra-ui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { registerUser } from "../../components/auth/api/registerUser";
import CreateUserAccountForm from "../../components/users/components/UserForm";
import { AuthResponse } from "../../types/auth";
import { RegisterFormValues, registerSchema } from "./schema";

const CreateUserAccount = () => {
  const toast = useToast();
  const queryClient = useQueryClient();

  const createMutation = useMutation({
    mutationFn: (data: RegisterFormValues) =>
      registerUser({
        email: data.email,
        password: data.password,
        firstname: data.firstname || null,
        lastname: data.lastname || null,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    },
  });

  const handleSuccess = () => {
    toast({
      title: "User created",
      description: "User created successfully",
      status: "success",
      duration: 5000,
      isClosable: true,
    });
  };

  const handleError = (error: Error) => {
    toast({
      title: "User Creation Failed",
      description: error.message || "User creation failed",
      status: "error",
      duration: 5000,
      isClosable: true,
    });
  };

  return (
    <Box>
      <CreateUserAccountForm<RegisterFormValues, AuthResponse>
        schema={registerSchema}
        initialValues={{
          firstname: "",
          lastname: "",
          email: "",
          password: "",
          confirmPassword: "",
        }}
        isPending={createMutation.isPending}
        onConfirm={(data) => createMutation.mutateAsync(data)}
        onSuccess={handleSuccess}
        onError={handleError}
        formKey="register"
        title="Add User"
        key="create-user"
      />
    </Box>
  );
};

export default CreateUserAccount;
