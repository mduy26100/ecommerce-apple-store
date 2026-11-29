import { useEffect } from "react";
import { Modal, Form, Select, Input, Alert, message } from "antd";
import { useLockStaff } from "../hooks/useStaffs";
import type { StaffItem, LockStaffPayload } from "../types/staff.types";

interface LockStaffModalProps {
  staff: StaffItem | null;
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

export const LockStaffModal = ({ staff, open, onCancel, onSuccess }: LockStaffModalProps) => {
  const [form] = Form.useForm();
  const { mutate: lockStaff, isPending } = useLockStaff();

  useEffect(() => {
    if (open) {
      form.setFieldsValue({
        days: 7,
        reason: "",
      });
    }
  }, [open, form]);

  const handleSubmit = (values: any) => {
    if (!staff) return;

    const payload: LockStaffPayload = {
      days: values.days,
      reason: values.reason ? values.reason.trim() : undefined,
    };

    lockStaff(
      { id: staff.id, payload },
      {
        onSuccess: () => {
          message.success(`Đã khóa tài khoản nhân viên ${staff.fullName || staff.email} thành công!`);
          onSuccess();
        },
        onError: (error: any) => {
          const errorMsg =
            error?.response?.data?.error?.message ||
            error?.message ||
            "Khóa tài khoản nhân viên thất bại!";
          message.error(errorMsg);
        },
      },
    );
  };

  return (
    <Modal
      open={open}
      title="Khóa Tài Khoản Nhân Viên"
      okText="Xác nhận khóa"
      okButtonProps={{ danger: true }}
      cancelText="Hủy"
      confirmLoading={isPending}
      onCancel={onCancel}
      onOk={() => form.submit()}
      destroyOnClose
      width={480}
    >
      <Alert
        message="Cảnh báo thao tác quản trị"
        description={`Bạn đang thực hiện khóa quyền truy cập của nhân viên ${staff?.fullName || staff?.email}. Trong thời gian bị khóa, nhân viên sẽ không thể đăng nhập vào hệ thống quản trị.`}
        type="warning"
        showIcon
        className="mb-4"
      />

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="days"
          label="Thời hạn khóa tài khoản"
          rules={[{ required: true, message: "Vui lòng chọn thời hạn khóa!" }]}
        >
          <Select id="lockStaffDaysSelect" className="h-10">
            <Select.Option value={1}>1 ngày</Select.Option>
            <Select.Option value={3}>3 ngày</Select.Option>
            <Select.Option value={7}>7 ngày (1 tuần)</Select.Option>
            <Select.Option value={14}>14 ngày (2 tuần)</Select.Option>
            <Select.Option value={30}>30 ngày (1 tháng)</Select.Option>
            <Select.Option value={90}>90 ngày (3 tháng)</Select.Option>
            <Select.Option value={365}>365 ngày (1 năm)</Select.Option>
          </Select>
        </Form.Item>

        <Form.Item name="reason" label="Lý do khóa tài khoản (Tùy chọn)">
          <Input.TextArea
            id="lockStaffReasonInput"
            rows={3}
            placeholder="Nhập lý do khóa tài khoản nhân viên..."
            className="rounded-lg"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
