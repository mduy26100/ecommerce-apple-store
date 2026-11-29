import React, { useState } from "react";
import { Modal, Form, Select, InputNumber, DatePicker, Input } from "antd";
import { CrownOutlined } from "@ant-design/icons";
import { useCustomerOptions } from "../hooks/useVouchers";
import type { Voucher, AssignVoucherUsersPayload, CustomerOption } from "../types/voucher.types";
import dayjs from "dayjs";

interface AssignUsersModalProps {
  open: boolean;
  onClose: () => void;
  voucher: Voucher | null;
  onSubmit: (voucherId: number, payload: AssignVoucherUsersPayload) => Promise<any>;
  loading: boolean;
}

export const AssignUsersModal: React.FC<AssignUsersModalProps> = ({
  open,
  onClose,
  voucher,
  onSubmit,
  loading,
}) => {
  const [form] = Form.useForm();
  const [search, setSearch] = useState("");
  const { data: customerOptions = [], isLoading } = useCustomerOptions(search);

  const handleFinish = async (values: any) => {
    if (!voucher) return;

    const payload: AssignVoucherUsersPayload = {
      userIds: values.userIds,
      assignedUsageLimit: values.assignedUsageLimit || 1,
      expiresAt: values.expiresAt ? values.expiresAt.toISOString() : undefined,
      note: values.note?.trim(),
    };

    await onSubmit(voucher.id, payload);
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      open={open}
      onCancel={() => {
        form.resetFields();
        onClose();
      }}
      title={
        <div className="flex items-center gap-2 text-slate-800 font-bold text-base pb-2 border-b border-slate-100">
          <CrownOutlined className="text-amber-500 text-lg" />
          <span>Cấp Phát Voucher #{voucher?.code} Cho Khách Hàng</span>
        </div>
      }
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText="Xác nhận cấp phát"
      cancelText="Hủy"
      width={600}
      centered
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          assignedUsageLimit: 1,
          expiresAt: voucher ? dayjs(voucher.endDate) : undefined,
        }}
        className="py-2"
      >
        <Form.Item
          name="userIds"
          label={<span className="text-xs font-semibold text-slate-700">Chọn khách hàng nhận voucher</span>}
          rules={[{ required: true, message: "Vui lòng chọn ít nhất một khách hàng!" }]}
        >
          <Select
            mode="multiple"
            placeholder="Tìm theo tên, email hoặc số điện thoại..."
            className="w-full! rounded-xl!"
            filterOption={false}
            onSearch={(val) => setSearch(val)}
            loading={isLoading}
            options={customerOptions.map((c: CustomerOption) => ({
              label: `${c.fullName} (${c.email})`,
              value: c.id,
            }))}
          />
        </Form.Item>

        <Form.Item
          name="assignedUsageLimit"
          label={<span className="text-xs font-semibold text-slate-700">Số lượt sử dụng được cấp / khách</span>}
          rules={[{ required: true, message: "Vui lòng nhập số lượt sử dụng!" }]}
        >
          <InputNumber
            className="w-full! rounded-xl! h-10!"
            min={1}
          />
        </Form.Item>

        <Form.Item
          name="expiresAt"
          label={<span className="text-xs font-semibold text-slate-700">Hạn sử dụng riêng (Tùy chọn)</span>}
        >
          <DatePicker
            className="w-full! rounded-xl! h-10!"
            format="DD/MM/YYYY"
            placeholder="Theo hạn voucher gốc"
          />
        </Form.Item>

        <Form.Item
          name="note"
          label={<span className="text-xs font-semibold text-slate-700">Ghi chú cấp phát</span>}
        >
          <Input
            placeholder="VD: Khách hàng đạt hạn mức Platinum..."
            className="w-full! rounded-xl! h-10!"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};
