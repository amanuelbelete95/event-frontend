import { useToast } from "@chakra-ui/react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AuthResponse } from "../../types/auth";
import { useAuth } from "../auth/AuthProvider";
import UserForm from "./components/UserForm";
import { RegisterFormValues, registerSchema } from "./schema";

function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated, organizations, registerAccount } = useAuth();

  useEffect(() => {
    if (isAuthenticated) {
      navigate(organizations.length === 0 ? "/organizations/new" : "/", {
        replace: true,
      });
    }
  }, [isAuthenticated, organizations.length, navigate]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <UserForm<RegisterFormValues, AuthResponse>
        title="Register"
        formKey="register"
        schema={registerSchema}
        initialValues={{
          firstname: "",
          lastname: "",
          email: "",
          password: "",
          confirmPassword: "",
        }}
        onConfirm={(data) =>
          registerAccount({
            email: data.email,
            password: data.password,
            firstname: data.firstname || null,
            lastname: data.lastname || null,
          })
        }
        onSuccess={(data) => {
          toast({
            title: "Account created!",
            description: data.token
              ? "Let's set up your organization."
              : "Please sign in with your new account.",
            status: "success",
            duration: 3000,
            isClosable: true,
            position: "top-right",
          });

          if (data.token) {
            const nextPath =
              (data.organizations?.length ?? 0) === 0
                ? "/organizations/new"
                : "/";
            navigate(nextPath, { replace: true });
          } else {
            navigate("/login", { replace: true });
          }
        }}
        onError={(error) => {
          toast({
            title: "Registration failed",
            description: error.message,
            status: "error",
            duration: 4000,
            isClosable: true,
            position: "top-right",
          });
        }}
      />
    </div>
  );
}

export default RegisterPage;
