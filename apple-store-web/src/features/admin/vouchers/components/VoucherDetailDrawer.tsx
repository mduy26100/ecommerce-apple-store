import React from "react";
import { Drawer, Tag, Button, Table, Card, Popconfirm, Empty, Spin } from "antd";
import type { ColumnsType } from "antd/es/table";
import {
  GiftOutlined,
  CrownOutlined,
  UserAddOutlined,
  UndoOutlined,
  StopOutlined,
  CheckCircleOutlined,
} from "@ant-design/icons";
import type { Voucher, AssignedUser } from "../types/voucher.types";
import { useVoucherDetail } from "../hooks/useVouchers";

interface VoucherDetailDrawerProps {
  open: boolean;
  onClose: () => void;
  voucher: Voucher | null;
  onOpenAssignModal: (voucher: Voucher) => void;
  onRevokeUser: (voucherId: number, userId: number) => void;
  onReassignUser: (voucher: Voucher) => void;
}

export const VoucherDetailDrawer: React.FC<VoucherDetailDrawerProps> = ({
  open,
  onClose,
  voucher,
  onOpenAssignModal,
  onRevokeUser,
  onReassignUser,
}) => {
  const { data: detail, isLoading } = useVoucherDetail(voucher?.id || 0, open);

  const formatCurrency = (val?: number | null) => {
    if (val === undefined || val === null) return "0 đ";
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);
  };

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const userColumns: ColumnsType<AssignedUser> = [
    {
      title: "Khách hàng",
      key: "customer",
      render: (_, record) => (
        <div>
          <div className="font-semibold text-slate-800 text-xs">{record.fullName}</div>
          <div className="text-[11px] text-slate-400">{record.email}</div>
          {record.phoneNumber && (
            <div className="text-[11px] text-slate-400">{record.phoneNumber}</div>
          )}
        </div>
      ),
    },
    {
      title: "Lượt dùng",
      key: "usage",
      width: 110,
      render: (_, record) => (
        <div className="text-xs">
          <span className="font-bold text-slate-700">{record.usedCount}</span>
          <span className="text-slate-400"> / {record.assignedUsageLimit}</span>
          <div className="text-[11px] text-emerald-600 font-semibold mt-0.5">
            Còn {record.remainingUses} lượt
          </div>
        </div>
      ),
    },
    {
      title: "Hạn dùng",
      dataIndex: "expiresAt",
      key: "expiresAt",
      width: 100,
      render: (val?: string | null) => (
        <span className="text-xs text-slate-600 font-medium">{formatDate(val)}</span>
      ),
    },
    {
      title: "Trạng thái",
      key: "status",
      width: 110,
      render: (_, record) =>
        record.isActive ? (
          <Tag color="green" className="rounded-full text-[11px] font-medium border-none">
            Khả dụng
          </Tag>
        ) : (
          <Tag color="volcano" className="rounded-full text-[11px] font-medium border-none">
            Đã thu hồi
          </Tag>
        ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 100,
      align: "center",
      render: (_, record) =>
        record.isActive ? (
          <Popconfirm
            title="Thu hồi quyền sử dụng?"
            description="Khách hàng sẽ không thể nhìn thấy và không dùng được voucher này nữa."
            onConfirm={() => voucher && onRevokeUser(voucher.id, record.userId)}
            okText="Thu hồi"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button
              type="text"
              size="small"
              danger
              icon={<StopOutlined />}
              className="text-xs"
            >
              Thu hồi
            </Button>
          </Popconfirm>
        ) : (
          <Button
            type="text"
            size="small"
            icon={<UndoOutlined />}
            onClick={() => voucher && onReassignUser(voucher)}
            className="text-xs text-blue-600 hover:text-blue-700"
          >
            Cấp lại
          </Button>
        ),
    },
  ];

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={720}
      title={
        <div className="flex items-center gap-2 text-slate-800 font-bold text-base">
          <GiftOutlined className="text-blue-600 text-lg" />
          <span>Chi Tiết Voucher #{voucher?.code}</span>
        </div>
      }
      destroyOnClose
    >
      {isLoading ? (
        <div className="py-24 flex flex-col items-center justify-center gap-3">
          <Spin size="default" />
          <span className="text-xs text-slate-400">Đang tải thông tin chi tiết voucher...</span>
        </div>
      ) : !detail ? (
        <Empty description="Không tìm thấy thông tin voucher" className="py-12" />
      ) : (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono font-extrabold text-blue-600 text-base tracking-wider bg-white px-3 py-1 rounded-xl border border-blue-200">
                  {detail.code}
                </span>
                {detail.targetType === "AssignedOnly" && (
                  <Tag color="gold" className="rounded-full text-xs font-semibold px-2.5 py-0.5">
                    <CrownOutlined /> Đặc quyền VIP
                  </Tag>
                )}
                {detail.targetType === "RegisteredOnly" && (
                  <Tag color="cyan" className="rounded-full text-xs font-semibold px-2.5 py-0.5">
                    Thành viên
                  </Tag>
                )}
                {detail.targetType === "Public" && (
                  <Tag color="blue" className="rounded-full text-xs font-semibold px-2.5 py-0.5">
                    Đại trà toàn sàn
                  </Tag>
                )}
              </div>
              {detail.description && (
                <p className="text-xs text-slate-500 mt-2">{detail.description}</p>
              )}
            </div>

            <div>
              {detail.isActive ? (
                <Tag color="emerald" className="rounded-full text-xs px-3 py-1 font-semibold flex items-center gap-1">
                  <CheckCircleOutlined /> Đang hoạt động
                </Tag>
              ) : (
                <Tag color="rose" className="rounded-full text-xs px-3 py-1 font-semibold flex items-center gap-1">
                  <StopOutlined /> Tạm ngừng
                </Tag>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Card className="border-slate-100 rounded-xl shadow-2xs" styles={{ body: { padding: 16 } }}>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Mức Giảm</div>
              <div className="text-lg font-extrabold text-slate-800 mt-1">
                {detail.discountType === "Percentage"
                  ? `${detail.discountValue}%`
                  : formatCurrency(detail.discountValue)}
              </div>
              {detail.discountType === "Percentage" && detail.maxDiscountAmount && (
                <div className="text-[11px] text-slate-400 mt-0.5">
                  Tối đa {formatCurrency(detail.maxDiscountAmount)}
                </div>
              )}
            </Card>

            <Card className="border-slate-100 rounded-xl shadow-2xs" styles={{ body: { padding: 16 } }}>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Lượt Dùng Toàn Sàn</div>
              <div className="text-lg font-extrabold text-blue-600 mt-1">
                {detail.usageCount}
                <span className="text-xs font-normal text-slate-400">
                  {detail.usageLimit ? ` / ${detail.usageLimit}` : " (Vô hạn)"}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                {detail.targetType !== "AssignedOnly" ? `Tối đa ${detail.perUserLimit} lượt / khách` : "Hạn mức theo từng khách"}
              </div>
            </Card>

            <Card className="border-slate-100 rounded-xl shadow-2xs col-span-2 sm:col-span-1" styles={{ body: { padding: 16 } }}>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Tổng Tiền Đã Giảm</div>
              <div className="text-lg font-extrabold text-emerald-600 mt-1">
                {formatCurrency(detail.totalDiscountAmount)}
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5">Tiết kiệm cho khách hàng</div>
            </Card>
          </div>

          <div className="p-4 border border-slate-100 rounded-2xl bg-white space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-medium">Đơn hàng tối thiểu:</span>
              <span className="font-semibold text-slate-700">{formatCurrency(detail.minOrderAmount)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-medium">Ngày bắt đầu hiệu lực:</span>
              <span className="font-semibold text-slate-700">{formatDate(detail.startDate)}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-50">
              <span className="text-slate-400 font-medium">Ngày kết thúc hiệu lực:</span>
              <span className="font-semibold text-slate-700">{formatDate(detail.endDate)}</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400 font-medium">Khả năng sửa hình thức:</span>
              <span className={detail.canChangeTargetType ? "font-semibold text-emerald-600" : "font-semibold text-amber-600"}>
                {detail.canChangeTargetType ? "Có thể đổi đối tượng" : "Đã khóa (Do đã có dữ liệu sử dụng)"}
              </span>
            </div>
          </div>

          {detail.targetType === "AssignedOnly" && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <div className="flex items-center gap-2">
                  <CrownOutlined className="text-amber-500 text-base" />
                  <span className="font-bold text-slate-800 text-sm">
                    Khách Hàng Được Cấp Phát ({detail.assignedUsers?.length || 0})
                  </span>
                </div>
                <Button
                  type="primary"
                  size="small"
                  icon={<UserAddOutlined />}
                  onClick={() => voucher && onOpenAssignModal(voucher)}
                  className="bg-blue-600 font-semibold text-xs rounded-lg"
                >
                  Cấp thêm khách hàng
                </Button>
              </div>

              <Table
                columns={userColumns}
                dataSource={detail.assignedUsers || []}
                rowKey="userId"
                pagination={{ pageSize: 5 }}
                size="small"
                className="border border-slate-100 rounded-xl overflow-hidden"
              />
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
};
