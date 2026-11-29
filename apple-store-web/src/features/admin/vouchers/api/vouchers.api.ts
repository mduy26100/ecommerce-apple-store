import { api } from "@core/api/axios.config";
import type {
  Voucher,
  VoucherDetail,
  VoucherPagedParams,
  CreateVoucherPayload,
  UpdateVoucherPayload,
  AssignVoucherUsersPayload,
  AssignedUser,
  CustomerOption,
} from "../types/voucher.types";

export const voucherApi = {
  getVouchers: async (params?: VoucherPagedParams) => {
    return await api.get<Voucher[]>("/api/manager/vouchers", { params });
  },

  getVoucherById: async (id: number) => {
    return await api.get<VoucherDetail>(`/api/manager/vouchers/${id}`);
  },

  createVoucher: async (payload: CreateVoucherPayload) => {
    return await api.post<{ id: number }>("/api/manager/vouchers", payload);
  },

  updateVoucher: async (id: number, payload: UpdateVoucherPayload) => {
    return await api.put<void>(`/api/manager/vouchers/${id}`, payload);
  },

  deleteVoucher: async (id: number) => {
    return await api.delete<void>(`/api/manager/vouchers/${id}`);
  },

  toggleVoucherStatus: async (id: number) => {
    return await api.put<void>(`/api/manager/vouchers/${id}/toggle-status`);
  },

  getAssignedUsers: async (voucherId: number) => {
    return await api.get<AssignedUser[]>(`/api/manager/vouchers/${voucherId}/assigned-users`);
  },

  assignVoucherUsers: async (voucherId: number, payload: AssignVoucherUsersPayload) => {
    return await api.post<void>(`/api/manager/vouchers/${voucherId}/assign-users`, payload);
  },

  removeAssignedUser: async (voucherId: number, userId: number) => {
    return await api.delete<void>(`/api/manager/vouchers/${voucherId}/assigned-users/${userId}`);
  },

  getCustomerOptions: async (search?: string) => {
    return await api.get<CustomerOption[]>("/api/manager/vouchers/customer-options", {
      params: { search },
    });
  },
};
