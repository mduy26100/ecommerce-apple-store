export const USER_ROLES = {
  ADMIN: "Admin",
  SUPER_ADMIN: "SuperAdmin",
  STAFF: "Staff",
  USER: "User",
  OPERATOR: "Operator",
  SUPPORT: "Support",
} as const;

export type UserRole = typeof USER_ROLES[keyof typeof USER_ROLES];

export const JWT_CLAIMS = {
  SUB: "sub",
  ROLE: "role",
  TENANT_ID: "tenant_id",
} as const;
