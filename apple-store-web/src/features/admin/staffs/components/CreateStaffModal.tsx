import { useEffect } from "react";
import { Modal, Form, Input, Row, Col, message } from "antd";
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined } from "@ant-design/icons";
import { useCreateStaff } from "../hooks/useStaffs";
import type { CreateStaffPayload } from "../types/staff.types";

interface CreateStaffModalProps {
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

export const CreateStaffModal = ({ open, onCancel, onSuccess }: CreateStaffModalProps) => {
  const [form] = Form.useForm();
  const { mutate: createStaff, isPending } = useCreateStaff();

  useEffect(() => {
    if (open) {
      form.resetFields();
    }
  }, [open, form]);

  const handleSubmit = (values: any) => {
    const payload: CreateStaffPayload = {
      fullName: values.fullName.trim(),
      email: values.email.trim().toLowerCase(),
      userName: values.userName ? values.userName.trim() : undefined,
      phoneNumber: values.phoneNumber ? values.phoneNumber.trim() : undefined,
      password: values.password,
      confirmPassword: values.confirmPassword,
    };

    createStaff(payload, {
      onSuccess: () => {
        message.success("Cấp tài khoản nhân viên mới thành công!");
        form.resetFields();
        onSuccess();
      },
      onError: (error: any) => {
        const errorMsg =
          error?.response?.data?.error?.message ||
          error?.message ||
          "Cấp tài khoản nhân viên thất bại!";
        message.error(errorMsg);
      },
    });
  };

  return (
    <Modal
      open={open}
      title="Cấp Tài Khoản Nhân Viên Mới"
      okText="Tạo tài khoản"
      cancelText="Hủy"
      confirmLoading={isPending}
      onCancel={onCancel}
      onOk={() => form.submit()}
      destroyOnClose
      width={560}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} className="mt-4">
        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="fullName"
              label="Họ và tên nhân viên"
              rules={[{ required: true, whitespace: true, message: "Vui lòng nhập họ và tên nhân viên!" }]}
            >
              <Input
                id="createStaffFullName"
                prefix={<UserOutlined className="text-slate-400 mr-1" />}
                placeholder="Nguyễn Văn A"
                className="rounded-lg py-2"
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="email"
              label="Địa chỉ Email"
              rules={[
                { required: true, whitespace: true, message: "Vui lòng nhập địa chỉ email!" },
                { type: "email", message: "Địa chỉ email không đúng định dạng!" },
              ]}
            >
              <Input
                id="createStaffEmail"
                prefix={<MailOutlined className="text-slate-400 mr-1" />}
                placeholder="staff@apple-store.com"
                className="rounded-lg py-2"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item name="userName" label="Tên đăng nhập (Tùy chọn)">
              <Input
                id="createStaffUserName"
                prefix={<UserOutlined className="text-slate-400 mr-1" />}
                placeholder="Để trống sẽ dùng email"
                className="rounded-lg py-2"
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="phoneNumber"
              label="Số điện thoại"
              rules={[
                {
                  pattern: /^[0-9+]{9,15}$/,
                  message: "Số điện thoại không hợp lệ (9-15 chữ số)!",
                },
              ]}
            >
              <Input
                id="createStaffPhoneNumber"
                prefix={<PhoneOutlined className="text-slate-400 mr-1" />}
                placeholder="0912345678"
                className="rounded-lg py-2"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} md={12}>
            <Form.Item
              name="password"
              label="Mật khẩu khởi tạo"
              rules={[
                { required: true, whitespace: true, message: "Vui lòng nhập mật khẩu khởi tạo!" },
                { min: 6, message: "Mật khẩu phải có ít nhất 6 ký tự!" },
              ]}
            >
              <Input.Password
                id="createStaffPassword"
                prefix={<LockOutlined className="text-slate-400 mr-1" />}
                placeholder="Tối thiểu 6 ký tự"
                className="rounded-lg py-2"
              />
            </Form.Item>
          </Col>
          <Col xs={24} md={12}>
            <Form.Item
              name="confirmPassword"
              label="Xác nhận mật khẩu"
              dependencies={["password"]}
              rules={[
                { required: true, whitespace: true, message: "Vui lòng xác nhận mật khẩu!" },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue("password") === value) {
                      return Promise.resolve();
                    }
                    return Promise.reject(new Error("Mật khẩu xác nhận không khớp!"));
                  },
                }),
              ]}
            >
              <Input.Password
                id="createStaffConfirmPassword"
                prefix={<LockOutlined className="text-slate-400 mr-1" />}
                placeholder="Nhập lại mật khẩu"
                className="rounded-lg py-2"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};
