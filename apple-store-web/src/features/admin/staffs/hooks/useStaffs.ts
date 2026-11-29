import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { staffsApi } from "../api/staffs.api";
import type {
  StaffPagedParams,
  CreateStaffPayload,
  UpdateStaffPayload,
  LockStaffPayload,
  ResetStaffPasswordPayload,
} from "../types/staff.types";

export const STAFF_QUERY_KEYS = {
  all: ["admin", "staffs"] as const,
  list: (params?: StaffPagedParams) => ["admin", "staffs", "list", params] as const,
  detail: (id?: number) => ["admin", "staffs", "detail", id] as const,
};

export const useStaffs = (params?: StaffPagedParams) => {
  return useQuery({
    queryKey: STAFF_QUERY_KEYS.list(params),
    queryFn: () => staffsApi.getPaged(params),
    placeholderData: (previousData) => previousData,
  });
};

export const useStaffDetail = (id?: number) => {
  return useQuery({
    queryKey: STAFF_QUERY_KEYS.detail(id),
    queryFn: () => staffsApi.getById(id!),
    enabled: typeof id === "number" && id > 0,
  });
};

export const useCreateStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateStaffPayload) => staffsApi.create(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.all });
    },
  });
};

export const useUpdateStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateStaffPayload }) =>
      staffsApi.update(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.detail(id) });
    },
  });
};

export const useLockStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: LockStaffPayload }) =>
      staffsApi.lock(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.detail(id) });
    },
  });
};

export const useUnlockStaff = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => staffsApi.unlock(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.detail(id) });
    },
  });
};

export const useResetStaffPassword = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: ResetStaffPasswordPayload }) =>
      staffsApi.resetPassword(id, payload),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.all });
      queryClient.invalidateQueries({ queryKey: STAFF_QUERY_KEYS.detail(id) });
    },
  });
};
