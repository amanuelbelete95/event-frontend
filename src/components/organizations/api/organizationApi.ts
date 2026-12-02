import { apiRequest } from "../../../lib/apiClient";
import {
  CreateOrganizationInput,
  CreateOrganizationResponse,
  Organization,
  OrganizationMembership,
} from "../../../types/auth";

export async function createOrganization(
  input: CreateOrganizationInput
): Promise<CreateOrganizationResponse> {
  const response = await apiRequest<CreateOrganizationResponse | Organization>(
    "/api/organizations",
    {
      method: "POST",
      body: {
        name: input.name.trim(),
        slug: input.slug.trim().toLowerCase(),
      },
    }
  );

  if ("organization" in response) {
    return response;
  }

  return { organization: response };
}

export async function getOrganizations(): Promise<OrganizationMembership[]> {
  const response = await apiRequest<
    OrganizationMembership[] | { organizations: OrganizationMembership[] }
  >("/api/organizations", {
    method: "GET",
  });

  if (Array.isArray(response)) {
    return response;
  }

  return response.organizations ?? [];
}
