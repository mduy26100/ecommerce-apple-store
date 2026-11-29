import { useState, useMemo } from "react";
import { Card, Input, Select, Button } from "antd";
import { PlusOutlined, SearchOutlined, ReloadOutlined, GiftOutlined } from "@ant-design/icons";
import {
  VouchersTable,
  CreateVoucherModal,
  EditVoucherModal,
  VoucherDetailDrawer,
  AssignUsersModal,
  useVouchers,
  useCreateVoucher,
  useUpdateVoucher,
  useDeleteVoucher,
  useToggleVoucherStatus,
  useAssignVoucherUsers,
  useRemoveAssignedUser,
  type Voucher,
  type VoucherPagedParams,
  type VoucherTargetType,
  type VoucherDiscountType,
} from "@features/admin/vouchers";

export const VouchersPage = () => {
  const [params, setParams] = useState<VoucherPagedParams>({
    pageNumber: 1,
    pageSize: 10,
    searchTerm: "",
    targetType: undefined,
    discountType: undefined,
    isActive: undefined,
  });

  const [searchInput, setSearchInput] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [selectedVoucher, setSelectedVoucher] = useState<Voucher | null>(null);

  const { data, isLoading } = useVouchers(params);
  const { mutateAsync: createVoucher, isPending: isCreating } = useCreateVoucher();
  const { mutateAsync: updateVoucher, isPending: isUpdating } = useUpdateVoucher();
  const { mutate: deleteVoucher } = useDeleteVoucher();
  const { mutate: toggleStatus } = useToggleVoucherStatus();
  const { mutateAsync: assignUsers, isPending: isAssigning } = useAssignVoucherUsers();
  const { mutate: removeUser } = useRemoveAssignedUser();

  const voucherList = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).items)) return (data as any).items;
    return [];
  }, [data]);

  const paginationMeta = useMemo(() => {
    const meta = (data as any)?.meta?.cursorPagedResult;
    return {
      current: meta?.pageNumber || params.pageNumber || 1,
      pageSize: meta?.pageSize || params.pageSize || 10,
      total: meta?.totalCount ?? voucherList.length,
    };
  }, [data, params, voucherList]);

  const handleSearch = () => {
    setParams((prev) => ({ ...prev, pageNumber: 1, searchTerm: searchInput.trim() || undefined }));
  };

  const handleResetFilters = () => {
    setSearchInput("");
    setParams({
      pageNumber: 1,
      pageSize: 10,
      searchTerm: undefined,
      targetType: undefined,
      discountType: undefined,
      isActive: undefined,
    });
  };

  const handlePageChange = (page: number, pageSize?: number) => {
    setParams((prev) => ({
      ...prev,
      pageNumber: page,
      pageSize: pageSize || prev.pageSize,
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-widest">
            <GiftOutlined />
            <span>KHUYẾN MÃI &amp; CHIẾT KHẤU</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Quản Lý Voucher &amp; Mã Giảm Giá
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Thiết lập mã ưu đãi đại trà toàn sàn và chương trình cấp phát voucher đặc quyền cho khách hàng VIP.
          </p>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setCreateModalOpen(true)}
          className="bg-blue-600 hover:bg-blue-700 font-semibold text-xs rounded-xl h-10 px-5 shadow-xs"
        >
          Tạo voucher mới
        </Button>
      </div>

      <Card className="rounded-2xl border-slate-100 shadow-xs">
        <div className="flex flex-col lg:flex-row justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <Input
              id="voucherSearchInput"
              prefix={<SearchOutlined className="text-slate-400" />}
              placeholder="Tìm theo mã voucher hoặc mô tả..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onPressEnter={handleSearch}
              allowClear
              className="w-full sm:w-64 rounded-xl! text-xs py-1.5"
            />

            <Select
              placeholder="Hình thức áp dụng"
              allowClear
              value={params.targetType}
              onChange={(val: VoucherTargetType) =>
                setParams((prev) => ({ ...prev, pageNumber: 1, targetType: val }))
              }
              className="w-full sm:w-44 rounded-xl! text-xs"
              options={[
                { label: "Đại trà toàn sàn", value: "Public" },
                { label: "Thành viên", value: "RegisteredOnly" },
                { label: "Đặc quyền VIP", value: "AssignedOnly" },
              ]}
            />

            <Select
              placeholder="Loại chiết khấu"
              allowClear
              value={params.discountType}
              onChange={(val: VoucherDiscountType) =>
                setParams((prev) => ({ ...prev, pageNumber: 1, discountType: val }))
              }
              className="w-full sm:w-40 rounded-xl! text-xs"
              options={[
                { label: "Phần trăm (%)", value: "Percentage" },
                { label: "Số tiền cố định", value: "FixedAmount" },
              ]}
            />

            <Select
              placeholder="Trạng thái"
              allowClear
              value={params.isActive}
              onChange={(val: boolean) =>
                setParams((prev) => ({ ...prev, pageNumber: 1, isActive: val }))
              }
              className="w-full sm:w-36 rounded-xl! text-xs"
              options={[
                { label: "Đang bật", value: true },
                { label: "Đang tắt", value: false },
              ]}
            />
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Button
              type="primary"
              icon={<SearchOutlined />}
              onClick={handleSearch}
              className="bg-blue-600 hover:bg-blue-700 rounded-xl! text-xs font-semibold h-9 px-4 shadow-xs"
            >
              Tìm kiếm
            </Button>
            <Button
              icon={<ReloadOutlined />}
              onClick={handleResetFilters}
              className="rounded-xl! text-xs font-semibold h-9 px-4"
            >
              Làm mới
            </Button>
          </div>
        </div>

        <VouchersTable
          vouchers={voucherList}
          loading={isLoading}
          pagination={{
            current: paginationMeta.current,
            pageSize: paginationMeta.pageSize,
            total: paginationMeta.total,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            onChange: handlePageChange,
            showTotal: (total: number) => `Tổng cộng ${total} voucher`,
          }}
          onViewDetail={(v) => {
            setSelectedVoucher(v);
            setDetailDrawerOpen(true);
          }}
          onEdit={(v) => {
            setSelectedVoucher(v);
            setEditModalOpen(true);
          }}
          onAssignUsers={(v) => {
            setSelectedVoucher(v);
            setAssignModalOpen(true);
          }}
          onDelete={(id) => deleteVoucher(id)}
          onToggleStatus={(id) => toggleStatus(id)}
        />
      </Card>

      <CreateVoucherModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSubmit={createVoucher}
        loading={isCreating}
      />

      <EditVoucherModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedVoucher(null);
        }}
        voucher={selectedVoucher}
        onSubmit={(id, payload) => updateVoucher({ id, payload })}
        loading={isUpdating}
      />

      <AssignUsersModal
        open={assignModalOpen}
        onClose={() => {
          setAssignModalOpen(false);
          setSelectedVoucher(null);
        }}
        voucher={selectedVoucher}
        onSubmit={(voucherId, payload) => assignUsers({ voucherId, payload })}
        loading={isAssigning}
      />

      <VoucherDetailDrawer
        open={detailDrawerOpen}
        onClose={() => {
          setDetailDrawerOpen(false);
          setSelectedVoucher(null);
        }}
        voucher={selectedVoucher}
        onOpenAssignModal={(v) => {
          setSelectedVoucher(v);
          setAssignModalOpen(true);
        }}
        onRevokeUser={(voucherId, userId) => removeUser({ voucherId, userId })}
        onReassignUser={(v) => {
          setSelectedVoucher(v);
          setAssignModalOpen(true);
        }}
      />
    </div>
  );
};

export default VouchersPage;
