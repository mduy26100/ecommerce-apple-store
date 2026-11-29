import { useEffect } from "react";
import { Modal, Form, Input, Row, Col, message } from "antd";
import { UserOutlined, PhoneOutlined } from "@ant-design/icons";
import { useUpdateStaff } from "../hooks/useStaffs";
import type { StaffItem, UpdateStaffPayload } from "../types/staff.types";

interface EditStaffModalProps {
  staff: StaffItem | null;
  open: boolean;
  onCancel: () => void;
  onSuccess: () => void;
}

export const EditStaffModal = ({ staff, open, onCancel, onSuccess }: EditStaffModalProps) => {
  const [form] = Form.useForm();
  const { mutate: updateStaff, isPending } = useUpdateStaff();

  useEffect(() => {
    if (staff && open) {
      form.setFieldsValue({
        fullName: staff.fullName,
        phoneNumber: staff.phoneNumber || "",
      });
    }
  }, [staff, open, form]);

  const handleSubmit = (values: any) => {
    if (!staff) return;

    const payload: UpdateStaffPayload = {
      fullName: values.fullName.trim(),
      phoneNumber: values.phoneNumber ? values.phoneNumber.trim() : undefined,
    };

    updateStaff(
      { id: staff.id, payload },
      {
        onSuccess: () => {
          message.success("Cập nhật thông tin nhân viên thành công!");
          onSuccess();
        },
        onError: (error: any) => {
          const errorMsg =
            error?.response?.data?.error?.message ||
            error?.message ||
            "Cập nhật thông tin nhân viên thất bại!";
          message.error(errorMsg);
        },
      },
    );
  };

  return (
    <Modal
      open={open}
      title="Chỉnh Sửa Thông Tin Nhân Viên"
      okText="Lưu thay đổi"
      cancelText="Hủy"
      confirmLoading={isPending}
      onCancel={onCancel}
      onOk={() => form.submit()}
      destroyOnClose
      width={500}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit} className="mt-4">
        <Row gutter={16}>
          <Col xs={24}>
            <Form.Item
              name="fullName"
              label="Họ và tên"
              rules={[{ required: true, whitespace: true, message: "Vui lòng nhập họ và tên nhân viên!" }]}
            >
              <Input
                id="editStaffFullName"
                prefix={<UserOutlined className="text-slate-400 mr-1" />}
                className="rounded-lg py-2"
              />
            </Form.Item>
          </Col>
          <Col xs={24}>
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
                id="editStaffPhoneNumber"
                prefix={<PhoneOutlined className="text-slate-400 mr-1" />}
                placeholder="0912345678"
                className="rounded-lg py-2"
              />
            </Form.Item>
          </Col>
        </Row>
      </Form>
    </Modal>
  );
};
