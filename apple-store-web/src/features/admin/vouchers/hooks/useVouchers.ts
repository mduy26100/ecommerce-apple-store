import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { voucherApi } from "../api/vouchers.api";
import type {
  VoucherPagedParams,
  CreateVoucherPayload,
  UpdateVoucherPayload,
  AssignVoucherUsersPayload,
} from "../types/voucher.types";
import { message } from "antd";

export const VOUCHER_QUERY_KEYS = {
  all: ["admin-vouchers"] as const,
  lists: () => [...VOUCHER_QUERY_KEYS.all, "list"] as const,
  list: (params?: VoucherPagedParams) => [...VOUCHER_QUERY_KEYS.lists(), params] as const,
  details: () => [...VOUCHER_QUERY_KEYS.all, "detail"] as const,
  detail: (id: number) => [...VOUCHER_QUERY_KEYS.details(), id] as const,
  assignedUsers: (id: number) => [...VOUCHER_QUERY_KEYS.detail(id), "assigned-users"] as const,
  customerOptions: (search?: string) => [...VOUCHER_QUERY_KEYS.all, "customer-options", search] as const,
};

export const useVouchers = (params?: VoucherPagedParams) => {
  return useQuery({
    queryKey: VOUCHER_QUERY_KEYS.list(params),
    queryFn: () => voucherApi.getVouchers(params),
  });
};

export const useVoucherDetail = (id: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: VOUCHER_QUERY_KEYS.detail(id),
    queryFn: () => voucherApi.getVoucherById(id),
    enabled: enabled && id > 0,
  });
};

export const useAssignedUsers = (voucherId: number, enabled: boolean = true) => {
  return useQuery({
    queryKey: VOUCHER_QUERY_KEYS.assignedUsers(voucherId),
    queryFn: () => voucherApi.getAssignedUsers(voucherId),
    enabled: enabled && voucherId > 0,
  });
};

export const useCustomerOptions = (search?: string) => {
  return useQuery({
    queryKey: VOUCHER_QUERY_KEYS.customerOptions(search),
    queryFn: () => voucherApi.getCustomerOptions(search),
  });
};

export const useCreateVoucher = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateVoucherPayload) => voucherApi.createVoucher(payload),
    onSuccess: () => {
      message.success("Tạo chương trình voucher mới thành công!");
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.lists() });
    },
    onError: (err: any) => {
      const errMsg = err?.response?.data?.message || err?.message || "Không thể tạo voucher. Vui lòng kiểm tra lại.";
      message.error(errMsg);
    },
  });
};

export const useUpdateVoucher = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: UpdateVoucherPayload }) =>
      voucherApi.updateVoucher(id, payload),
    onSuccess: (_, { id }) => {
      message.success("Cập nhật thông tin voucher thành công!");
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.detail(id) });
    },
    onError: (err: any) => {
      const errMsg = err?.response?.data?.message || err?.message || "Cập nhật thất bại. Vui lòng thử lại.";
      message.error(errMsg);
    },
  });
};

export const useDeleteVoucher = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => voucherApi.deleteVoucher(id),
    onSuccess: () => {
      message.success("Xóa voucher thành công!");
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.lists() });
    },
    onError: (err: any) => {
      const errMsg = err?.response?.data?.message || err?.message || "Không thể xóa voucher.";
      message.error(errMsg);
    },
  });
};

export const useToggleVoucherStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => voucherApi.toggleVoucherStatus(id),
    onSuccess: () => {
      message.success("Thay đổi trạng thái voucher thành công!");
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.lists() });
    },
    onError: (err: any) => {
      const errMsg = err?.response?.data?.message || err?.message || "Không thể thay đổi trạng thái voucher.";
      message.error(errMsg);
    },
  });
};

export const useAssignVoucherUsers = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ voucherId, payload }: { voucherId: number; payload: AssignVoucherUsersPayload }) =>
      voucherApi.assignVoucherUsers(voucherId, payload),
    onSuccess: (_, { voucherId }) => {
      message.success("Cấp phát voucher cho khách hàng thành công!");
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.detail(voucherId) });
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.assignedUsers(voucherId) });
    },
    onError: (err: any) => {
      const errMsg = err?.response?.data?.message || err?.message || "Cấp phát voucher thất bại.";
      message.error(errMsg);
    },
  });
};

export const useRemoveAssignedUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ voucherId, userId }: { voucherId: number; userId: number }) =>
      voucherApi.removeAssignedUser(voucherId, userId),
    onSuccess: (_, { voucherId }) => {
      message.success("Đã thu hồi quyền sử dụng voucher của khách hàng!");
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.lists() });
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.detail(voucherId) });
      queryClient.invalidateQueries({ queryKey: VOUCHER_QUERY_KEYS.assignedUsers(voucherId) });
    },
    onError: (err: any) => {
      const errMsg = err?.response?.data?.message || err?.message || "Không thể thu hồi quyền sử dụng voucher.";
      message.error(errMsg);
    },
  });
};
