import React, { useEffect, useState } from "react";
import {
  Modal,
  Form,
  Input,
  Select,
  InputNumber,
  DatePicker,
  Switch,
  Row,
  Col,
  Tooltip,
} from "antd";
import { EditOutlined, LockOutlined } from "@ant-design/icons";
import type { Voucher, UpdateVoucherPayload, VoucherTargetType, VoucherDiscountType } from "../types/voucher.types";
import dayjs from "dayjs";

interface EditVoucherModalProps {
  open: boolean;
  onClose: () => void;
  voucher: Voucher | null;
  onSubmit: (id: number, payload: UpdateVoucherPayload) => Promise<any>;
  loading: boolean;
}

export const EditVoucherModal: React.FC<EditVoucherModalProps> = ({
  open,
  onClose,
  voucher,
  onSubmit,
  loading,
}) => {
  const [form] = Form.useForm();
  const [discountType, setDiscountType] = useState<VoucherDiscountType>("Percentage");
  const [targetType, setTargetType] = useState<VoucherTargetType>("Public");

  const isTargetTypeLocked = voucher
    ? voucher.usageCount > 0 || voucher.assignedUsersCount > 0
    : false;

  useEffect(() => {
    if (voucher) {
      setDiscountType(voucher.discountType);
      setTargetType(voucher.targetType);
      form.setFieldsValue({
        code: voucher.code,
        description: voucher.description || "",
        targetType: voucher.targetType,
        discountType: voucher.discountType,
        discountValue: voucher.discountValue,
        minOrderAmount: voucher.minOrderAmount || undefined,
        maxDiscountAmount: voucher.maxDiscountAmount || undefined,
        usageLimit: voucher.usageLimit || undefined,
        perUserLimit: voucher.perUserLimit || 1,
        isActive: voucher.isActive,
        dateRange: [dayjs(voucher.startDate), dayjs(voucher.endDate)],
      });
    }
  }, [voucher, form]);

  const handleFinish = async (values: any) => {
    if (!voucher) return;

    const payload: UpdateVoucherPayload = {
      description: values.description?.trim(),
      targetType: values.targetType,
      discountType: values.discountType,
      discountValue: values.discountValue,
      minOrderAmount: values.minOrderAmount || undefined,
      maxDiscountAmount: values.discountType === "Percentage" ? values.maxDiscountAmount : undefined,
      startDate: values.dateRange[0].toISOString(),
      endDate: values.dateRange[1].toISOString(),
      usageLimit: values.usageLimit || undefined,
      perUserLimit: values.targetType === "AssignedOnly" ? 1 : values.perUserLimit || 1,
      isActive: values.isActive ?? true,
      rowVersion: voucher.rowVersion || undefined,
    };

    await onSubmit(voucher.id, payload);
    onClose();
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      title={
        <div className="flex items-center gap-2 text-slate-800 font-bold text-base pb-2 border-b border-slate-100">
          <EditOutlined className="text-amber-600 text-lg" />
          <span>Chỉnh Sửa Voucher #{voucher?.code}</span>
        </div>
      }
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText="Lưu thay đổi"
      cancelText="Hủy"
      width={700}
      centered
      destroyOnClose
    >
      <Form form={form} layout="vertical" onFinish={handleFinish} className="py-2">
        <Form.Item
          name="code"
          label={<span className="text-xs font-semibold text-slate-700">Mã ưu đãi (Không thể thay đổi)</span>}
        >
          <Input disabled className="w-full! rounded-xl! font-mono font-bold bg-slate-50 text-slate-600 h-10!" />
        </Form.Item>

        <Form.Item
          name="description"
          label={<span className="text-xs font-semibold text-slate-700">Mô tả chi tiết</span>}
        >
          <Input.TextArea rows={2} className="w-full! rounded-xl!" />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="targetType"
              label={
                <span className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                  Hình thức áp dụng
                  {isTargetTypeLocked && (
                    <Tooltip title="Không thể đổi hình thức khi voucher đã có lượt dùng hoặc danh sách cấp phát">
                      <LockOutlined className="text-amber-500 cursor-help" />
                    </Tooltip>
                  )}
                </span>
              }
            >
              <Select
                disabled={isTargetTypeLocked}
                className="w-full! rounded-xl! h-10!"
                onChange={(val) => setTargetType(val)}
                options={[
                  { label: "Đại trà toàn sàn (Public)", value: "Public" },
                  { label: "Thành viên đăng nhập (RegisteredOnly)", value: "RegisteredOnly" },
                  { label: "Đặc quyền tài khoản chỉ định (AssignedOnly)", value: "AssignedOnly" },
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="discountType"
              label={<span className="text-xs font-semibold text-slate-700">Loại chiết khấu</span>}
            >
              <Select
                className="w-full! rounded-xl! h-10!"
                onChange={(val) => setDiscountType(val)}
                options={[
                  { label: "Theo phần trăm (%)", value: "Percentage" },
                  { label: "Số tiền cố định (VND)", value: "FixedAmount" },
                ]}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={discountType === "Percentage" ? 12 : 24}>
            <Form.Item
              name="discountValue"
              label={
                <span className="text-xs font-semibold text-slate-700">
                  {discountType === "Percentage" ? "Mức giảm (%)" : "Số tiền giảm (VND)"}
                </span>
              }
              rules={[
                { required: true, message: "Vui lòng nhập mức giảm!" },
                {
                  validator: async (_, val) => {
                    if (val <= 0) return Promise.reject(new Error("Mức giảm phải lớn hơn 0!"));
                    if (discountType === "Percentage" && val > 100) {
                      return Promise.reject(new Error("Phần trăm giảm không được vượt quá 100%!"));
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <InputNumber
                className="w-full! rounded-xl! h-10!"
                min={1}
                max={discountType === "Percentage" ? 100 : undefined}
              />
            </Form.Item>
          </Col>
          {discountType === "Percentage" && (
            <Col xs={24} sm={12}>
              <Form.Item
                name="maxDiscountAmount"
                label={<span className="text-xs font-semibold text-slate-700">Giảm tối đa (VND)</span>}
              >
                <InputNumber
                  className="w-full! rounded-xl! h-10!"
                  min={0}
                  placeholder="Không giới hạn"
                />
              </Form.Item>
            </Col>
          )}
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="minOrderAmount"
              label={<span className="text-xs font-semibold text-slate-700">Giá trị đơn tối thiểu (VND)</span>}
            >
              <InputNumber
                className="w-full! rounded-xl! h-10!"
                min={0}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item
              name="dateRange"
              label={<span className="text-xs font-semibold text-slate-700">Thời gian hiệu lực</span>}
              rules={[{ required: true, message: "Vui lòng chọn thời gian hiệu lực!" }]}
            >
              <DatePicker.RangePicker
                className="w-full! rounded-xl! h-10!"
                format="DD/MM/YYYY"
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="usageLimit"
              label={
                <span className="text-xs font-semibold text-slate-700">
                  Hạn mức toàn sàn (Tối thiểu {voucher?.usageCount || 0})
                </span>
              }
              rules={[
                {
                  validator: async (_, val) => {
                    if (val !== undefined && val !== null && voucher && val < voucher.usageCount) {
                      return Promise.reject(
                        new Error(`Hạn mức không thể nhỏ hơn số lượt đã dùng thực tế (${voucher.usageCount})!`),
                      );
                    }
                    return Promise.resolve();
                  },
                },
              ]}
            >
              <InputNumber
                className="w-full! rounded-xl! h-10!"
                min={voucher?.usageCount || 1}
              />
            </Form.Item>
          </Col>
          {targetType !== "AssignedOnly" && (
            <Col xs={24} sm={12}>
              <Form.Item
                name="perUserLimit"
                label={<span className="text-xs font-semibold text-slate-700">Lượt dùng tối đa / khách</span>}
                rules={[{ required: true, message: "Vui lòng nhập lượt dùng tối đa!" }]}
              >
                <InputNumber
                  className="w-full! rounded-xl! h-10!"
                  min={1}
                />
              </Form.Item>
            </Col>
          )}
        </Row>

        <Form.Item name="isActive" valuePropName="checked" className="mb-0 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-slate-800 text-xs">Trạng thái kích hoạt</span>
            <Switch />
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};
