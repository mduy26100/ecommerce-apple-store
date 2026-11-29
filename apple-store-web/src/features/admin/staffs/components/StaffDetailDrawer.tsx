import { Drawer, Avatar, Tag, Descriptions, Spin } from "antd";
import { UserOutlined, MailOutlined } from "@ant-design/icons";
import { useStaffDetail } from "../hooks/useStaffs";

interface StaffDetailDrawerProps {
  staffId: number | null;
  open: boolean;
  onClose: () => void;
}

export const StaffDetailDrawer = ({ staffId, open, onClose }: StaffDetailDrawerProps) => {
  const { data: staff, isLoading } = useStaffDetail(staffId ?? undefined);

  return (
    <Drawer
      title="Chi Tiết Tài Khoản Nhân Viên"
      placement="right"
      onClose={onClose}
      open={open}
      width={480}
    >
      {isLoading ? (
        <div className="flex justify-center items-center h-64">
          <Spin size="large" />
        </div>
      ) : staff ? (
        <div className="space-y-6">
          <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <Avatar
              size={64}
              src={staff.avatarUrl || undefined}
              icon={<UserOutlined />}
              className="bg-blue-600 text-white shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-bold text-slate-800 truncate">
                {staff.fullName || staff.userName || staff.email}
              </h3>
              <p className="text-xs text-slate-500 truncate flex items-center gap-1 mt-0.5">
                <MailOutlined className="text-slate-400" />
                {staff.email}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <Tag color="cyan">Nhân viên cửa hàng</Tag>
                {staff.isLocked ? (
                  <Tag color="error">Đã khóa</Tag>
                ) : (
                  <Tag color="success">Đang hoạt động</Tag>
                )}
              </div>
            </div>
          </div>

          <Descriptions title="Thông tin cơ bản" column={1} bordered size="small">
            <Descriptions.Item label="Mã nhân viên">{staff.id}</Descriptions.Item>
            <Descriptions.Item label="Tên đăng nhập">{staff.userName}</Descriptions.Item>
            <Descriptions.Item label="Họ và tên">{staff.fullName}</Descriptions.Item>
            <Descriptions.Item label="Địa chỉ Email">{staff.email}</Descriptions.Item>
            <Descriptions.Item label="Số điện thoại">
              {staff.phoneNumber || <span className="text-slate-400">Chưa cập nhật</span>}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              {staff.isLocked ? (
                <span className="text-red-600 font-semibold">
                  Tài khoản bị khóa {staff.lockoutDaysRemaining ? `(Còn ${staff.lockoutDaysRemaining} ngày)` : ""}
                </span>
              ) : (
                <span className="text-emerald-600 font-semibold">Bình thường</span>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Xác thực Email">
              {staff.emailConfirmed ? (
                <Tag color="blue">Đã xác thực</Tag>
              ) : (
                <Tag color="default">Chưa xác thực</Tag>
              )}
            </Descriptions.Item>
          </Descriptions>
        </div>
      ) : (
        <div className="text-center py-12 text-slate-400">
          Không tìm thấy thông tin nhân viên.
        </div>
      )}
    </Drawer>
  );
};
