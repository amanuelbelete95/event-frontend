import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  clearAuthSession,
  getAuthToken,
  getStoredActiveOrganizationId,
  setStoredActiveOrganizationId,
  subscribeUnauthorized,
} from "../../lib/apiClient";
import {
  AuthResponse,
  LoginInput,
  OrganizationMembership,
  OrganizationRole,
  RegisterInput,
  User,
} from "../../types/auth";
import {
  AUTH_QUERY_KEYS,
  useCurrentUser,
  useLogin,
  useLogout,
  useRegister,
} from "./hooks/useAuthQueries";

export type { OrganizationMembership, OrganizationRole, User };

interface AuthContextType {
  user: User | null;
  organizations: OrganizationMembership[];
  activeOrganizationId: string | null;
  activeOrganization: OrganizationMembership | null;
  activeRole: OrganizationRole | null;
  hasPrivilegedOrgRole: boolean;
  setActiveOrganizationId: (organizationId: string) => void;
  isLoading: boolean;
  error: Error | null;
  isAuthenticated: boolean;
  login: (data: LoginInput) => Promise<AuthResponse>;
  registerAccount: (data: RegisterInput) => Promise<AuthResponse>;
  logout: () => void;
}

interface AuthProviderProps {
  children: ReactNode;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState<boolean>(() => Boolean(getAuthToken()));
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(() =>
    getStoredActiveOrganizationId()
  );

  const {
    data: meData,
    isLoading: isMeLoading,
    error: meError,
  } = useCurrentUser(hasToken);

  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const performLogout = useLogout();

  const logout = useCallback(() => {
    setHasToken(false);
    setSelectedOrgId(null);
    performLogout();
  }, [performLogout]);

  useEffect(() => {
    return subscribeUnauthorized(() => {
      setHasToken(false);
      setSelectedOrgId(null);
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.me });
      queryClient.removeQueries({ queryKey: AUTH_QUERY_KEYS.organizations });
      queryClient.clear();
    });
  }, [queryClient]);

  useEffect(() => {
    if (meError?.status === 401) {
      clearAuthSession();
      setHasToken(false);
      setSelectedOrgId(null);
    }
  }, [meError]);

  const organizations = useMemo<OrganizationMembership[]>(
    () => meData?.organizations ?? [],
    [meData?.organizations]
  );

  const activeOrganizationId = useMemo<string | null>(() => {
    if (organizations.length === 0) return null;

    if (
      selectedOrgId &&
      organizations.some((org) => org.organization_id === selectedOrgId)
    ) {
      return selectedOrgId;
    }

    if (
      meData?.activeOrganizationId &&
      organizations.some(
        (org) => org.organization_id === meData.activeOrganizationId
      )
    ) {
      return meData.activeOrganizationId;
    }

    return organizations[0].organization_id;
  }, [organizations, selectedOrgId, meData?.activeOrganizationId]);

  useEffect(() => {
    setStoredActiveOrganizationId(activeOrganizationId);
  }, [activeOrganizationId]);

  const activeOrganization = useMemo<OrganizationMembership | null>(() => {
    if (!activeOrganizationId) return null;
    return (
      organizations.find(
        (org) => org.organization_id === activeOrganizationId
      ) ?? null
    );
  }, [organizations, activeOrganizationId]);

  const activeRole: OrganizationRole | null = activeOrganization?.role ?? null;
  const hasPrivilegedOrgRole =
    activeRole === "owner" || activeRole === "admin";

  const setActiveOrganizationId = useCallback((organizationId: string) => {
    setSelectedOrgId(organizationId);
    setStoredActiveOrganizationId(organizationId);
  }, []);

  const login = useCallback(
    async (data: LoginInput): Promise<AuthResponse> => {
      const result = await loginMutation.mutateAsync(data);
      setHasToken(Boolean(result.token));
      const nextOrgId =
        result.activeOrganizationId ??
        result.organizations[0]?.organization_id ??
        null;
      setSelectedOrgId(nextOrgId);
      return result;
    },
    [loginMutation]
  );

  const registerAccount = useCallback(
    async (data: RegisterInput): Promise<AuthResponse> => {
      const result = await registerMutation.mutateAsync(data);
      if (result.token) {
        setHasToken(true);
        const nextOrgId =
          result.activeOrganizationId ??
          result.organizations[0]?.organization_id ??
          null;
        setSelectedOrgId(nextOrgId);
      }
      return result;
    },
    [registerMutation]
  );

  const user = hasToken ? (meData?.user ?? null) : null;
  const isAuthenticated = Boolean(hasToken && user);
  const isLoading = hasToken && isMeLoading && !user;
  const error =
    loginMutation.error ?? registerMutation.error ?? meError ?? null;

  const contextValue = useMemo<AuthContextType>(
    () => ({
      user,
      organizations,
      activeOrganizationId,
      activeOrganization,
      activeRole,
      hasPrivilegedOrgRole,
      setActiveOrganizationId,
      isLoading,
      error,
      isAuthenticated,
      login,
      registerAccount,
      logout,
    }),
    [
      user,
      organizations,
      activeOrganizationId,
      activeOrganization,
      activeRole,
      hasPrivilegedOrgRole,
      setActiveOrganizationId,
      isLoading,
      error,
      isAuthenticated,
      login,
      registerAccount,
      logout,
    ]
  );

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
};
