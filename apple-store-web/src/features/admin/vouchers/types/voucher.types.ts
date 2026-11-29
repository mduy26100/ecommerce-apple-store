export type VoucherTargetType = "Public" | "RegisteredOnly" | "AssignedOnly";
export type VoucherDiscountType = "Percentage" | "FixedAmount";

export interface Voucher {
  id: number;
  code: string;
  description?: string | null;
  targetType: VoucherTargetType;
  discountType: VoucherDiscountType;
  discountValue: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  startDate: string;
  endDate: string;
  usageLimit?: number | null;
  usageCount: number;
  perUserLimit: number;
  isActive: boolean;
  assignedUsersCount: number;
  rowVersion?: string | null;
}

export interface AssignedUser {
  id: number;
  userId: number;
  email: string;
  userName: string;
  fullName: string;
  phoneNumber?: string | null;
  assignedUsageLimit: number;
  usedCount: number;
  remainingUses: number;
  assignedAt: string;
  expiresAt?: string | null;
  note?: string | null;
  isActive: boolean;
}

export interface VoucherDetail extends Voucher {
  canChangeTargetType: boolean;
  totalDiscountAmount: number;
  assignedUsers: AssignedUser[];
}

export interface VoucherPagedParams {
  pageNumber?: number;
  pageSize?: number;
  searchTerm?: string;
  targetType?: VoucherTargetType;
  discountType?: VoucherDiscountType;
  isActive?: boolean;
}

export interface CreateVoucherPayload {
  code: string;
  name?: string;
  description?: string;
  targetType: VoucherTargetType;
  discountType: VoucherDiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  startDate: string;
  endDate: string;
  usageLimit?: number;
  perUserLimit?: number;
  isActive?: boolean;
  assignedUserIds?: number[];
  assignedUsageLimit?: number;
  expiresAt?: string;
  note?: string;
}

export interface UpdateVoucherPayload {
  name?: string;
  description?: string;
  targetType: VoucherTargetType;
  discountType: VoucherDiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxDiscountAmount?: number;
  startDate: string;
  endDate: string;
  usageLimit?: number;
  perUserLimit?: number;
  isActive: boolean;
  rowVersion?: string;
}

export interface AssignVoucherUsersPayload {
  userIds: number[];
  assignedUsageLimit: number;
  expiresAt?: string;
  note?: string;
}

export interface CustomerOption {
  id: number;
  fullName: string;
  email: string;
  phoneNumber?: string | null;
  userName: string;
}
