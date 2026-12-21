export type Role = 'user' | 'admin';
export type UserStatus = 'active' | 'suspended' | 'pending';
export type SignupStatus = 'active' | 'bounced' | 'unsubscribed';
export type ReferralStatus = 'active' | 'completed';

export interface UserRow {
  id: string;
  email: string;
  name: string;
  role: Role;
  status: UserStatus;
  passwordHash: string;
  referralCode: string;
  referralCount: number;
  plan: string;
  createdAt: string;
  lastLogin: string | null;
  settings: Record<string, unknown> | null;
}

export interface WaitlistRow {
  id: string;
  ownerId: string;
  slug: string;
  title: string;
  description: string;
  productName: string;
  productUrl: string | null;
  widgetColor: string;
  widgetText: string | null;
  isActive: boolean;
  launchAt: string | null;
  launchedAt: string | null;
  createdAt: string;
  signupCount: number;
  referralCount: number;
}

export interface SignupRow {
  id: string;
  waitlistId: string;
  userId: string | null;
  email: string;
  name: string | null;
  referredBy: string | null;
  signedUpAt: string;
  isVerified: boolean;
  status: SignupStatus;
  accessGranted: boolean;
}

export interface ReferralRow {
  id: string;
  waitlistId: string;
  referrerId: string;
  referredSignupId: string;
  createdAt: string;
  status: ReferralStatus;
}

export interface AdminLogRow {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  targetId: string;
  details: Record<string, unknown> | null;
  createdAt: string;
}

export interface SessionRow {
  id: string;
  userId: string;
  tokenHash: string;
  createdAt: string;
  expiresAt: string;
  userAgent: string | null;
}

export interface ContactMessageRow {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'read' | 'closed';
  createdAt: string;
}

export interface RefundRow {
  id: string;
  paymentId: string;
  customerEmail: string | null;
  amount: number;
  currency: string;
  reason: string;
  status: 'requested' | 'approved' | 'refunded' | 'declined';
  note: string | null;
  createdAt: string;
  adminEmail: string;
}
