import { useAuth } from "../auth/AuthProvider";
import AdminHome from "./AdminHome";
import UserHome from "./UserHome";

const RoleBasedHome = () => {
  const { hasPrivilegedOrgRole } = useAuth();

  if (hasPrivilegedOrgRole) {
    return <AdminHome />;
  }

  return <UserHome />;
};

export default RoleBasedHome;
