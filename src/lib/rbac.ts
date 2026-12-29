/**
 * RBAC Tivela — 7 rôles, matrice de permissions, anti-contournement.
 * Les contacts vendeur (téléphone, e-mail, adresse exacte) restent masqués
 * tant qu'un pitch n'est pas accepté ou qu'un lead_unlock n'existe pas.
 */

export const TIVELA_ROLES = [
  'buyer',
  'seller',
  'agent',
  'agency_owner',
  'agency_member',
  'developer',
  'admin'
] as const;

export type TivelaRole = (typeof TIVELA_ROLES)[number];

export const TIVELA_PERMISSIONS = [
  'workspace.view',
  'catalog.view',
  'mandate.manage',
  'pitch.submit',
  'pitch.review',
  'team.view',
  'team.manage',
  'lead.unlock',
  'seller.contact.view',
  'developer.projects.view',
  'developer.projects.manage',
  'admin.console'
] as const;

export type TivelaPermission = (typeof TIVELA_PERMISSIONS)[number];

export const ROLE_PERMISSIONS: Record<TivelaRole, readonly TivelaPermission[]> = {
  buyer: ['workspace.view', 'catalog.view'],
  seller: ['workspace.view', 'catalog.view', 'mandate.manage', 'pitch.review', 'seller.contact.view'],
  agent: ['workspace.view', 'catalog.view', 'pitch.submit', 'lead.unlock'],
  agency_owner: [
    'workspace.view',
    'catalog.view',
    'pitch.submit',
    'team.view',
    'team.manage',
    'lead.unlock'
  ],
  agency_member: ['workspace.view', 'catalog.view', 'pitch.submit', 'team.view', 'lead.unlock'],
  developer: ['workspace.view', 'catalog.view', 'developer.projects.view', 'developer.projects.manage'],
  admin: [...TIVELA_PERMISSIONS]
};

export const SEAT_ROLES = ['owner', 'manager', 'agent', 'assistant'] as const;
export type SeatRole = (typeof SEAT_ROLES)[number];

export const SEAT_STATUSES = ['invited', 'active', 'suspended'] as const;
export type SeatStatus = (typeof SEAT_STATUSES)[number];

export const PITCH_STATUSES = ['pending', 'shortlisted', 'accepted', 'rejected'] as const;
export type PitchStatus = (typeof PITCH_STATUSES)[number];

export const PLAN_TIERS = ['starter', 'pro', 'enterprise'] as const;
export type PlanTier = (typeof PLAN_TIERS)[number];

export const PROJECT_STATUSES = ['draft', 'launching', 'selling', 'sold_out', 'delivered'] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export function isTivelaRole(value: unknown): value is TivelaRole {
  return typeof value === 'string' && (TIVELA_ROLES as readonly string[]).includes(value);
}

export function hasPermission(role: TivelaRole, permission: TivelaPermission): boolean {
  return ROLE_PERMISSIONS[role].includes(permission);
}

export function isAgencyRole(role: TivelaRole): boolean {
  return role === 'agency_owner' || role === 'agency_member';
}

export function canManageTeam(role: TivelaRole): boolean {
  return hasPermission(role, 'team.manage');
}

export function canSubmitPitch(role: TivelaRole): boolean {
  return hasPermission(role, 'pitch.submit');
}

export function canReviewPitch(role: TivelaRole): boolean {
  return hasPermission(role, 'pitch.review');
}

export interface SellerContactVisibility {
  role: TivelaRole;
  userId: string;
  sellerId: string;
  hasAcceptedMandate: boolean;
  hasLeadUnlock: boolean;
}

/**
 * Anti-contournement : téléphone, e-mail et adresse exacte du vendeur
 * ne sont visibles qu'au vendeur lui-même, à un admin, ou à l'agent/agence
 * dont le mandat est accepté ou qui dispose d'un lead_unlock vérifié.
 */
export function canViewSellerContact(input: SellerContactVisibility): boolean {
  const { role, userId, sellerId, hasAcceptedMandate, hasLeadUnlock } = input;
  if (!userId || !sellerId) return false;
  if (role === 'admin') return true;
  if (userId === sellerId) return true;
  if (role === 'seller') return false;
  if (role === 'buyer' || role === 'developer') return false;
  if (role === 'agent' || role === 'agency_owner' || role === 'agency_member') {
    return hasAcceptedMandate || hasLeadUnlock;
  }
  return false;
}

export interface ContactInfo {
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface MaskedContactInfo {
  phone: string | null;
  email: string | null;
  address: string | null;
  masked: boolean;
}

const MASK_DOT = '•';

export function maskPhone(phone: string | null | undefined): string | null {
  if (!phone) return null;
  const trimmed = phone.trim();
  if (!trimmed) return null;

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 4) return MASK_DOT.repeat(Math.max(trimmed.length, 4));

  const lastTwo = digits.slice(-2);
  const hadPlus = trimmed.startsWith('+');

  // Maroc : +212 6•• ••• •89
  if (digits.startsWith('212') && digits.length >= 11) {
    const national = digits.slice(3);
    const first = national[0] ?? '6';
    return `+212 ${first}${MASK_DOT}${MASK_DOT} ${MASK_DOT.repeat(3)} ${MASK_DOT}${lastTwo}`;
  }

  // EAU : +971 5• ••• ••02
  if (digits.startsWith('971') && digits.length >= 11) {
    const national = digits.slice(3);
    const first = national[0] ?? '5';
    return `+971 ${first}${MASK_DOT} ${MASK_DOT.repeat(3)} ${MASK_DOT}${lastTwo}`;
  }

  const prefixLen = Math.min(hadPlus ? 3 : 2, Math.max(digits.length - 2, 1));
  const prefix = `${hadPlus ? '+' : ''}${digits.slice(0, prefixLen)}`;
  return `${prefix} ${MASK_DOT.repeat(3)} ${MASK_DOT}${lastTwo}`.trim();
}

export function maskEmail(email: string | null | undefined): string | null {
  if (!email) return null;
  const trimmed = email.trim();
  const at = trimmed.indexOf('@');
  if (at <= 0 || at === trimmed.length - 1) return `${MASK_DOT.repeat(3)}`;
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  const first = local[0] ?? MASK_DOT;
  return `${first}${MASK_DOT.repeat(3)}@${domain}`;
}

export function maskAddress(address: string | null | undefined): string | null {
  if (!address) return null;
  const trimmed = address.trim();
  if (!trimmed) return null;
  const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length >= 2) {
    return `${MASK_DOT.repeat(3)}, ${parts[parts.length - 1]}`;
  }
  return MASK_DOT.repeat(3);
}

export function maskContactInfo(contact: ContactInfo, visible = false): MaskedContactInfo {
  if (visible) {
    return {
      phone: contact.phone ?? null,
      email: contact.email ?? null,
      address: contact.address ?? null,
      masked: false
    };
  }
  return {
    phone: maskPhone(contact.phone),
    email: maskEmail(contact.email),
    address: maskAddress(contact.address),
    masked: true
  };
}

export function occupiedSeatCount(seats: { status: SeatStatus }[]): number {
  return seats.filter((s) => s.status === 'invited' || s.status === 'active').length;
}

export function canInviteSeat(maxSeats: number, seats: { status: SeatStatus }[]): boolean {
  return occupiedSeatCount(seats) < maxSeats;
}
