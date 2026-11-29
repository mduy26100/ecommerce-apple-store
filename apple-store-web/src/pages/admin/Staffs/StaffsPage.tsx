import { useState, useMemo } from "react";
import {
  Table,
  Tag,
  Button,
  Input,
  Select,
  Space,
  Card,
  Avatar,
  Popconfirm,
  Tooltip,
  message,
} from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  PlusOutlined,
  EditOutlined,
  LockOutlined,
  UnlockOutlined,
  KeyOutlined,
  EyeOutlined,
  UserOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import PageHeader from "@shared/components/page-header/PageHeader";
import {
  useStaffs,
  useUnlockStaff,
  CreateStaffModal,
  EditStaffModal,
  LockStaffModal,
  ResetStaffPasswordModal,
  StaffDetailDrawer,
  type StaffItem,
  type StaffPagedParams,
} from "@features/admin/staffs";

export const StaffsPage = () => {
  const [params, setParams] = useState<StaffPagedParams>({
    pageNumber: 1,
    pageSize: 10,
    search: "",
    status: "all",
  });

  const [searchInput, setSearchInput] = useState("");
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalStaff, setEditModalStaff] = useState<StaffItem | null>(null);
  const [lockModalStaff, setLockModalStaff] = useState<StaffItem | null>(null);
  const [resetPasswordStaff, setResetPasswordStaff] = useState<StaffItem | null>(null);
  const [detailStaffId, setDetailStaffId] = useState<number | null>(null);

  const queryParams = useMemo(() => {
    return {
      pageNumber: params.pageNumber,
      pageSize: params.pageSize,
      search: params.search || undefined,
      status: params.status === "all" ? undefined : params.status,
    };
  }, [params]);

  const { data, isLoading, refetch, isFetching } = useStaffs(queryParams);
  const { mutate: unlockStaff, isPending: isUnlocking } = useUnlockStaff();

  const staffsList = useMemo(() => {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).items)) return (data as any).items;
    return [];
  }, [data]);

  const paginationMeta = useMemo(() => {
    const meta = (data as any)?.meta?.cursorPagedResult;
    return {
      current: meta?.pageNumber || params.pageNumber || 1,
      pageSize: meta?.pageSize || params.pageSize || 10,
      total: meta?.totalCount ?? staffsList.length,
    };
  }, [data, params, staffsList]);

  const handleSearch = (value?: string) => {
    const term = typeof value === "string" ? value : searchInput;
    setParams((prev) => ({
      ...prev,
      pageNumber: 1,
      search: term.trim(),
    }));
  };

  const handleStatusChange = (val: string) => {
    setParams((prev) => ({
      ...prev,
      pageNumber: 1,
      status: val,
    }));
  };

  const handleUnlock = (staff: StaffItem) => {
    unlockStaff(staff.id, {
      onSuccess: () => {
        message.success(`Đã mở khóa tài khoản nhân viên ${staff.fullName || staff.email} thành công!`);
      },
      onError: (error: any) => {
        const errorMsg =
          error?.response?.data?.error?.message ||
          error?.message ||
          "Mở khóa tài khoản nhân viên thất bại!";
        message.error(errorMsg);
      },
    });
  };

  const columns: ColumnsType<StaffItem> = [
    {
      title: "Nhân viên",
      key: "staff",
      width: 260,
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Avatar
            src={record.avatarUrl || undefined}
            icon={<UserOutlined />}
            className="bg-blue-600 text-white shrink-0"
            size="large"
          />
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-slate-800 text-sm truncate">
              {record.fullName || record.userName || "Chưa đặt tên"}
            </div>
            <div className="text-xs text-slate-400 truncate mt-0.5">{record.email}</div>
          </div>
        </div>
      ),
    },
    {
      title: "Tên đăng nhập",
      dataIndex: "userName",
      key: "userName",
      width: 160,
      render: (val) => <span className="font-mono text-xs text-slate-600 font-medium">{val}</span>,
    },
    {
      title: "Số điện thoại",
      dataIndex: "phoneNumber",
      key: "phoneNumber",
      width: 150,
      render: (val) => val || <span className="text-slate-400 text-xs">Chưa cập nhật</span>,
    },
    {
      title: "Trạng thái",
      key: "status",
      width: 160,
      render: (_, record) => {
        if (record.isLocked) {
          return (
            <Tooltip
              title={
                record.lockoutDaysRemaining
                  ? `Còn ${record.lockoutDaysRemaining} ngày khóa`
                  : undefined
              }
            >
              <Tag color="error" className="font-medium px-2 py-0.5 rounded-full border-none">
                Đã khóa {record.lockoutDaysRemaining ? `(${record.lockoutDaysRemaining} ngày)` : ""}
              </Tag>
            </Tooltip>
          );
        }
        return (
          <Tag color="success" className="font-medium px-2 py-0.5 rounded-full border-none">
            Đang hoạt động
          </Tag>
        );
      },
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 180,
      fixed: "right",
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="Xem chi tiết">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => setDetailStaffId(record.id)}
              className="text-slate-500 hover:text-blue-600 hover:bg-blue-50"
            />
          </Tooltip>

          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => setEditModalStaff(record)}
              className="text-slate-500 hover:text-blue-600 hover:bg-blue-50"
            />
          </Tooltip>

          {record.isLocked ? (
            <Popconfirm
              title="Mở khóa tài khoản"
              description={`Bạn có chắc muốn mở khóa cho nhân viên ${record.fullName || record.email}?`}
              onConfirm={() => handleUnlock(record)}
              okText="Mở khóa"
              cancelText="Hủy"
            >
              <Tooltip title="Mở khóa tài khoản">
                <Button
                  type="text"
                  size="small"
                  icon={<UnlockOutlined />}
                  loading={isUnlocking}
                  className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                />
              </Tooltip>
            </Popconfirm>
          ) : (
            <Tooltip title="Khóa tài khoản">
              <Button
                type="text"
                size="small"
                icon={<LockOutlined />}
                onClick={() => setLockModalStaff(record)}
                className="text-rose-500 hover:text-rose-600 hover:bg-rose-50"
              />
            </Tooltip>
          )}

          <Tooltip title="Đặt lại mật khẩu">
            <Button
              type="text"
              size="small"
              icon={<KeyOutlined />}
              onClick={() => setResetPasswordStaff(record)}
              className="text-amber-500 hover:text-amber-600 hover:bg-amber-50"
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Quản Lý Nhân Viên Cửa Hàng"
        breadcrumbs={["HỆ THỐNG", "NHÂN SỰ", "DANH SÁCH"]}
        extra={
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateModalOpen(true)}
            className="h-10 rounded-xl px-4 bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 font-medium"
          >
            Cấp tài khoản nhân viên
          </Button>
        }
      />

      <Card className="rounded-2xl border-slate-100 shadow-xs">
        <div className="flex flex-col sm:flex-row justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-3">
            <Input.Search
              id="staffSearchInput"
              placeholder="Tìm theo họ tên, email, SĐT..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              onSearch={handleSearch}
              allowClear
              className="w-full sm:w-72"
            />

            <Select
              id="staffStatusFilter"
              value={params.status}
              onChange={handleStatusChange}
              className="w-40"
              options={[
                { value: "all", label: "Tất cả trạng thái" },
                { value: "active", label: "Đang hoạt động" },
                { value: "locked", label: "Đã bị khóa" },
              ]}
            />
          </div>

          <Button
            icon={<ReloadOutlined />}
            onClick={() => refetch()}
            loading={isFetching}
            className="rounded-xl"
          >
            Làm mới
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={staffsList}
          rowKey="id"
          loading={isLoading}
          scroll={{ x: "max-content" }}
          pagination={{
            current: paginationMeta.current,
            pageSize: paginationMeta.pageSize,
            total: paginationMeta.total,
            showSizeChanger: true,
            pageSizeOptions: ["10", "20", "50"],
            onChange: (page, pageSize) => {
              setParams((prev) => ({
                ...prev,
                pageNumber: page,
                pageSize: pageSize,
              }));
            },
            showTotal: (total) => `Tổng số ${total} nhân viên`,
          }}
          className="custom-scrollbar"
        />
      </Card>

      <CreateStaffModal
        open={createModalOpen}
        onCancel={() => setCreateModalOpen(false)}
        onSuccess={() => {
          setCreateModalOpen(false);
          refetch();
        }}
      />

      <EditStaffModal
        staff={editModalStaff}
        open={Boolean(editModalStaff)}
        onCancel={() => setEditModalStaff(null)}
        onSuccess={() => {
          setEditModalStaff(null);
          refetch();
        }}
      />

      <LockStaffModal
        staff={lockModalStaff}
        open={Boolean(lockModalStaff)}
        onCancel={() => setLockModalStaff(null)}
        onSuccess={() => {
          setLockModalStaff(null);
          refetch();
        }}
      />

      <ResetStaffPasswordModal
        staff={resetPasswordStaff}
        open={Boolean(resetPasswordStaff)}
        onCancel={() => setResetPasswordStaff(null)}
        onSuccess={() => {
          setResetPasswordStaff(null);
          refetch();
        }}
      />

      <StaffDetailDrawer
        staffId={detailStaffId}
        open={Boolean(detailStaffId)}
        onClose={() => setDetailStaffId(null)}
      />
    </div>
  );
};

export default StaffsPage;
