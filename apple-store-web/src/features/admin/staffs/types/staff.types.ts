export interface StaffItem {
  id: number;
  email: string;
  userName: string;
  fullName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  lockoutEnd?: string;
  isLocked: boolean;
  lockoutDaysRemaining?: number;
}

export interface StaffDetail {
  id: number;
  email: string;
  userName: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber?: string;
  avatarUrl?: string;
  isActive: boolean;
  emailConfirmed: boolean;
  lockoutEnd?: string;
  isLocked: boolean;
  lockoutDaysRemaining?: number;
}

export interface StaffPagedParams {
  pageNumber?: number;
  pageSize?: number;
  search?: string;
  status?: string;
}

export interface CreateStaffPayload {
  fullName: string;
  email: string;
  userName?: string;
  phoneNumber?: string;
  password: string;
  confirmPassword?: string;
}

export interface UpdateStaffPayload {
  fullName: string;
  phoneNumber?: string;
}

export interface LockStaffPayload {
  days: number;
  reason?: string;
}

export interface ResetStaffPasswordPayload {
  newPassword: string;
  confirmPassword: string;
}
