import { Flex, Spinner, Text } from "@chakra-ui/react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { OrganizationRole } from "../../types/auth";
import { EventDesignSystem } from "../events/designSystem";
import { useAuth } from "./AuthProvider";

export type Role = OrganizationRole | "any";

interface ProtectedRouteProps {
  requiredRoles?: OrganizationRole[];
  redirectPath?: string;
  children?: React.ReactNode;
}

const ONBOARDING_EXEMPT_PATHS = ["/organizations/new", "/profile"];

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  requiredRoles,
  redirectPath = "/login",
  children,
}) => {
  const { isAuthenticated, isLoading, organizations, activeRole } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <Flex
        position="fixed"
        top={0}
        left={0}
        width="100vw"
        height="100vh"
        alignItems="center"
        justifyContent="center"
        backgroundColor="var(--bg-primary)"
        zIndex={9999}
        flexDirection="column"
        gap={4}
      >
        <Spinner
          thickness="4px"
          speed="0.7s"
          emptyColor="gray.200"
          color={EventDesignSystem.primaryColor}
          size="xl"
        />
        <Text
          fontSize={{ base: "md", md: "lg" }}
          fontWeight="bold"
          color={EventDesignSystem.primaryLight}
        >
          EMS
        </Text>
      </Flex>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectPath} replace={true} />;
  }

  const isExemptFromOnboarding = ONBOARDING_EXEMPT_PATHS.some((path) =>
    location.pathname.startsWith(path)
  );

  if (organizations.length === 0 && !isExemptFromOnboarding) {
    return <Navigate to="/organizations/new" replace={true} />;
  }

  if (requiredRoles && (!activeRole || !requiredRoles.includes(activeRole))) {
    return <Navigate to="/" replace={true} />;
  }

  return children ? <>{children}</> : <Outlet />;
};

export default ProtectedRoute;
