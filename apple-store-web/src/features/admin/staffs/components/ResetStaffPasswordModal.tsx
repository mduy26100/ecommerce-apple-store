import { useEffect } from "react";
import { Modal, Form, Input, Alert, message } from "antd";
import { LockOutlined } from "@ant-design/icons";
import { useResetStaffPassword } from "../hooks/useStaffs";
import type { StaffItem, ResetStaffPasswordPayload } from "../types/staff.types";

interface ResetStaffPasswordModalProps {
  staff: StaffItem | null;
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

export const ResetStaffPasswordModal = ({
  staff,
  open,
  onCancel,
  onSuccess,
}: ResetStaffPasswordModalProps) => {
  const [form] = Form.useForm();
  const { mutate: resetPassword, isPending } = useResetStaffPassword();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const handleSubmit = (values: any) => {
    if (!staff) return;

    const payload: ResetStaffPasswordPayload = {
      newPassword: values.newPassword,
      confirmPassword: values.confirmPassword,
    };

    resetPassword(
      { id: staff.id, payload },
      {
        onSuccess: () => {
          message.success(`Đặt lại mật khẩu cho nhân viên ${staff.fullName || staff.email} thành công!`);
          form.resetFields();
          onSuccess();
        },
        onError: (error: any) => {
          const errorMsg =
            error?.response?.data?.error?.message ||
            error?.message ||
            "Đặt lại mật khẩu nhân viên thất bại!";
          message.error(errorMsg);
        },
      },
    );
  };

  return (
    <Modal
      open={open}
      title="Đặt Lại Mật Khẩu Nhân Viên"
      okText="Cập nhật mật khẩu"
      cancelText="Hủy"
      confirmLoading={isPending}
      onCancel={onCancel}
      onOk={() => form.submit()}
      destroyOnClose
      width={460}
    >
      <Alert
        message="Thiết lập mật khẩu bảo mật mới"
        description={`Mật khẩu mới sẽ được gán cho nhân viên ${staff?.fullName || staff?.email}. Tất cả phiên đăng nhập hiện tại của nhân viên này sẽ bị thu hồi ngay lập tức.`}
        type="info"
        showIcon
        className="mb-4"
      />

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="newPassword"
          label="Mật khẩu mới"
          rules={[
            { required: true, whitespace: true, message: "Vui lòng nhập mật khẩu mới!" },
            { min: 6, message: "Mật khẩu phải có ít nhất 6 ký tự!" },
          ]}
        >
          <Input.Password
            id="resetStaffNewPassword"
            prefix={<LockOutlined className="text-slate-400 mr-1" />}
            placeholder="Tối thiểu 6 ký tự"
            className="rounded-lg py-2"
          />
        </Form.Item>

        <Form.Item
          name="confirmPassword"
          label="Xác nhận mật khẩu mới"
          dependencies={["newPassword"]}
          rules={[
            { required: true, whitespace: true, message: "Vui lòng xác nhận mật khẩu mới!" },
            ({ getFieldValue }) => ({
              validator(_, value) {
                if (!value || getFieldValue("newPassword") === value) {
                  return Promise.resolve();
                }
                return Promise.reject(new Error("Mật khẩu xác nhận không khớp!"));
              },
            }),
          ]}
        >
          <Input.Password
            id="resetStaffConfirmPassword"
            prefix={<LockOutlined className="text-slate-400 mr-1" />}
            placeholder="Nhập lại mật khẩu mới"
            className="rounded-lg py-2"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
