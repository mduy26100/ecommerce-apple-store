import React from "react";
import { Table, Tag, Switch, Button, Popconfirm, Tooltip, Progress } from "antd";
import type { ColumnsType, TablePaginationConfig } from "antd/es/table";
import {
  GiftOutlined,
  EditOutlined,
  UserAddOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import type { Voucher } from "../types/voucher.types";

interface VouchersTableProps {
  vouchers: Voucher[];
  loading: boolean;
  pagination?: TablePaginationConfig | false;
  onViewDetail: (voucher: Voucher) => void;
  onEdit: (voucher: Voucher) => void;
  onAssignUsers: (voucher: Voucher) => void;
  onDelete: (id: number) => void;
  onToggleStatus: (id: number) => void;
}

export const VouchersTable: React.FC<VouchersTableProps> = ({
  vouchers,
  loading,
  pagination = false,
  onViewDetail,
  onEdit,
  onAssignUsers,
  onDelete,
  onToggleStatus,
}) => {
  const formatCurrency = (val?: number | null) => {
    if (val === undefined || val === null) return "Không yêu cầu";
    return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(val);
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const columns: ColumnsType<Voucher> = [
    {
      title: "Mã ưu đãi",
      dataIndex: "code",
      key: "code",
      width: 200,
      render: (code: string, record) => (
        <div>
          <span className="font-mono font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg text-xs tracking-wider inline-flex items-center gap-1.5">
            <GiftOutlined className="text-blue-500" />
            {code}
          </span>
          {record.description && (
            <div className="text-xs text-slate-400 truncate mt-1 max-w-47.5">
              {record.description}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Đối tượng",
      dataIndex: "targetType",
      key: "targetType",
      width: 140,
      render: (targetType: string, record) => {
        if (targetType === "AssignedOnly") {
          return (
            <Tag color="gold" className="rounded-full text-xs font-semibold px-2.5 py-0.5 border-none">
              Đặc quyền ({record.assignedUsersCount})
            </Tag>
          );
        }
        if (targetType === "RegisteredOnly") {
          return (
            <Tag color="cyan" className="rounded-full text-xs font-semibold px-2.5 py-0.5 border-none">
              Thành viên
            </Tag>
          );
        }
        return (
          <Tag color="blue" className="rounded-full text-xs font-semibold px-2.5 py-0.5 border-none">
            Đại trà toàn sàn
          </Tag>
        );
      },
    },
    {
      title: "Mức giảm",
      key: "discount",
      width: 160,
      render: (_, record) => (
        <div>
          <span className="font-bold text-slate-900 text-sm">
            {record.discountType === "Percentage"
              ? `${record.discountValue}%`
              : formatCurrency(record.discountValue)}
          </span>
          {record.discountType === "Percentage" && record.maxDiscountAmount && (
            <div className="text-[11px] text-slate-400">
              Tối đa {formatCurrency(record.maxDiscountAmount)}
            </div>
          )}
        </div>
      ),
    },
    {
      title: "Đơn tối thiểu",
      dataIndex: "minOrderAmount",
      key: "minOrderAmount",
      width: 140,
      render: (val?: number | null) => (
        <span className="text-xs text-slate-600 font-medium">{formatCurrency(val)}</span>
      ),
    },
    {
      title: "Tiến độ lượt dùng",
      key: "usage",
      width: 160,
      render: (_, record) => {
        const hasLimit = record.usageLimit && record.usageLimit > 0;
        const percent = hasLimit ? Math.min(100, Math.round((record.usageCount / record.usageLimit!) * 100)) : 0;

        return (
          <div className="w-full">
            <div className="flex justify-between text-xs mb-1">
              <span className="font-semibold text-slate-700">{record.usageCount} lượt</span>
              <span className="text-slate-400">
                {hasLimit ? `/ ${record.usageLimit}` : "(Vô hạn)"}
              </span>
            </div>
            {hasLimit && (
              <Progress
                percent={percent}
                size="small"
                status={percent >= 100 ? "exception" : "normal"}
                showInfo={false}
              />
            )}
          </div>
        );
      },
    },
    {
      title: "Hiệu lực",
      key: "validity",
      width: 170,
      render: (_, record) => {
        const now = new Date().getTime();
        const start = new Date(record.startDate).getTime();
        const end = new Date(record.endDate).getTime();
        const isExpired = now > end;
        const isUpcoming = now < start;
        const isExpiringSoon = !isExpired && !isUpcoming && (end - now) < 3 * 24 * 60 * 60 * 1000;

        return (
          <div className="text-xs">
            <div className="text-slate-600 font-medium">
              {formatDate(record.startDate)} - {formatDate(record.endDate)}
            </div>
            {isExpired ? (
              <span className="text-rose-500 font-semibold text-[11px]">Đã hết hạn</span>
            ) : isUpcoming ? (
              <span className="text-slate-400 font-semibold text-[11px]">Chưa bắt đầu</span>
            ) : isExpiringSoon ? (
              <span className="text-amber-600 font-semibold text-[11px] bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Sắp hết hạn
              </span>
            ) : (
              <span className="text-emerald-600 font-semibold text-[11px]">Đang áp dụng</span>
            )}
          </div>
        );
      },
    },
    {
      title: "Trạng thái",
      dataIndex: "isActive",
      key: "isActive",
      width: 100,
      render: (isActive: boolean, record) => (
        <div onClick={(e) => e.stopPropagation()}>
          <Switch
            checked={isActive}
            onChange={() => onToggleStatus(record.id)}
            checkedChildren="Bật"
            unCheckedChildren="Tắt"
            className={isActive ? "bg-emerald-500" : "bg-slate-300"}
          />
        </div>
      ),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 110,
      align: "center",
      render: (_, record) => (
        <div className="flex items-center justify-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Tooltip title="Chỉnh sửa voucher">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit(record)}
              className="text-slate-600 hover:text-amber-600"
            />
          </Tooltip>
          {record.targetType === "AssignedOnly" && (
            <Tooltip title="Cấp phát cho khách hàng">
              <Button
                type="text"
                size="small"
                icon={<UserAddOutlined />}
                onClick={() => onAssignUsers(record)}
                className="text-slate-600 hover:text-purple-600"
              />
            </Tooltip>
          )}
          <Tooltip title="Xóa voucher">
            <Popconfirm
              title="Xóa voucher này?"
              description="Bạn có chắc chắn muốn xóa voucher này? Mã voucher sẽ được lưu trữ và không thể tái sử dụng."
              onConfirm={() => onDelete(record.id)}
              okText="Xóa"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
            >
              <Button
                type="text"
                size="small"
                icon={<DeleteOutlined />}
                className="text-slate-400 hover:text-rose-600"
              />
            </Popconfirm>
          </Tooltip>
        </div>
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      dataSource={vouchers}
      rowKey="id"
      loading={loading}
      pagination={pagination}
      scroll={{ x: 1080 }}
      className="custom-scrollbar"
      onRow={(record) => ({
        onClick: () => onViewDetail(record),
        className: "cursor-pointer hover:bg-slate-50/80 transition-colors",
      })}
    />
  );
};
