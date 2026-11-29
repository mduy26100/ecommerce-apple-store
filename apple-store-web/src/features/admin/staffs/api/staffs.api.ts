import { api } from "@core/api/axios.config";
import type {
  StaffDetail,
  StaffItem,
  StaffPagedParams,
  CreateStaffPayload,
  UpdateStaffPayload,
  LockStaffPayload,
  ResetStaffPasswordPayload,
} from "../types/staff.types";

export const staffsApi = {
  getPaged: async (params?: StaffPagedParams): Promise<StaffItem[]> => {
    const response = await api.get<StaffItem[]>("/api/manager/staffs", {
      params,
    });
    return response;
  },

  getById: async (id: number): Promise<StaffDetail> => {
    const response = await api.get<StaffDetail>(`/api/manager/staffs/${id}`);
    return response;
  },

  create: async (payload: CreateStaffPayload): Promise<{ id: number }> => {
    const response = await api.post<{ id: number }>("/api/manager/staffs", payload);
    return response;
  },

  update: async (id: number, payload: UpdateStaffPayload): Promise<void> => {
    await api.put(`/api/manager/staffs/${id}`, payload);
  },

  lock: async (id: number, payload: LockStaffPayload): Promise<void> => {
    await api.post(`/api/manager/staffs/${id}/lock`, payload);
  },

  unlock: async (id: number): Promise<void> => {
    await api.post(`/api/manager/staffs/${id}/unlock`);
  },

  resetPassword: async (id: number, payload: ResetStaffPasswordPayload): Promise<void> => {
    await api.post(`/api/manager/staffs/${id}/reset-password`, payload);
  },
};
