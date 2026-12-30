export const SIGNUP_ROLES = ['buyer', 'seller', 'agent', 'agency_owner', 'developer'] as const;
export type SignupRole = (typeof SIGNUP_ROLES)[number];

export function sanitizeSignupRole(value: unknown): SignupRole {
  return typeof value === 'string' && (SIGNUP_ROLES as readonly string[]).includes(value) ? (value as SignupRole) : 'buyer';
}
