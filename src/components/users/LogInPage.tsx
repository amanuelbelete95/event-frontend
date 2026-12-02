import { useToast } from "@chakra-ui/react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthResponse } from "../../types/auth";
import { useAuth } from "../auth/AuthProvider";
import UserForm from "./components/UserForm";
import { LoginFormValues, logInSchema } from "./schema";

function LogInPage() {
  const { isAuthenticated, organizations, login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(organizations.length === 0 ? "/organizations/new" : "/", {
        replace: true,
      });
    }
  }, [isAuthenticated, organizations.length, navigate]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <UserForm<LoginFormValues, AuthResponse>
        formKey="login"
        schema={logInSchema}
        initialValues={{ email: "", password: "" }}
        onConfirm={(data) => login(data)}
        onSuccess={(data) => {
          toast({
            title: "Login successful!",
            description: data.message ?? "Welcome back.",
            status: "success",
            duration: 3000,
            isClosable: true,
            position: "top-right",
          });
          const nextPath =
            (data.organizations?.length ?? 0) === 0
              ? "/organizations/new"
              : "/";
          navigate(nextPath, { replace: true });
        }}
        onError={(error) => {
          toast({
            title: "Login failed",
            description: error.message,
            status: "error",
            duration: 4000,
            isClosable: true,
            position: "top-right",
          });
        }}
        title="Sign In"
      />
    </div>
  );
}

export default LogInPage;
