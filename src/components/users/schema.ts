import * as yup from "yup";

export const logInSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: yup.string().required("Password is required"),
});

export type LoginFormValues = yup.InferType<typeof logInSchema>;

export const registerSchema = yup.object({
  firstname: yup.string().trim().optional().default(""),
  lastname: yup.string().trim().optional().default(""),
  email: yup
    .string()
    .trim()
    .email("Please enter a valid email address")
    .required("Email is required"),
  password: yup
    .string()
    .required("Password is required")
    .min(6, "Password must be at least 6 characters"),
  confirmPassword: yup
    .string()
    .required("Confirm Password is required")
    .oneOf([yup.ref("password")], "Passwords must match"),
});

export type RegisterFormValues = yup.InferType<typeof registerSchema>;

export const updateProfileSchema = yup.object({
  firstname: yup.string().trim().optional().default(""),
  lastname: yup.string().trim().optional().default(""),
  currentPassword: yup
    .string()
    .optional()
    .default("")
    .when("newPassword", {
      is: (val: string | undefined) => Boolean(val && val.length > 0),
      then: (schema) =>
        schema.required("Current password is required to set a new password"),
      otherwise: (schema) => schema.optional(),
    }),
  newPassword: yup
    .string()
    .optional()
    .default("")
    .test(
      "min-if-present",
      "New password must be at least 6 characters",
      (val) => !val || val.length >= 6
    ),
  confirmNewPassword: yup
    .string()
    .optional()
    .default("")
    .when("newPassword", {
      is: (val: string | undefined) => Boolean(val && val.length > 0),
      then: (schema) =>
        schema
          .required("Please confirm your new password")
          .oneOf([yup.ref("newPassword")], "New passwords must match"),
      otherwise: (schema) => schema.optional(),
    }),
});

export type UpdateProfileFormValues = yup.InferType<typeof updateProfileSchema>;

export const updateUserSchema = yup.object({
  firstname: yup.string().trim().optional().default(""),
  lastname: yup.string().trim().optional().default(""),
});

export type CreateUpdateUser = RegisterFormValues;

export const createOrganizationSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required("Organization name is required")
    .min(2, "Organization name must be at least 2 characters")
    .max(100, "Organization name must be 100 characters or fewer"),
  slug: yup
    .string()
    .trim()
    .lowercase()
    .required("Organization slug is required")
    .min(2, "Slug must be at least 2 characters")
    .max(80, "Slug must be 80 characters or fewer")
    .matches(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and single hyphens"
    ),
});

export type CreateOrganizationFormValues = yup.InferType<
  typeof createOrganizationSchema
>;
