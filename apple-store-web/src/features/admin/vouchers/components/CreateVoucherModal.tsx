import React, { useState } from "react";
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
  Divider,
} from "antd";
import { GiftOutlined, CrownOutlined } from "@ant-design/icons";
import type { CreateVoucherPayload, VoucherTargetType, VoucherDiscountType, CustomerOption } from "../types/voucher.types";
import { useCustomerOptions } from "../hooks/useVouchers";
import dayjs from "dayjs";

interface CreateVoucherModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateVoucherPayload) => Promise<any>;
  loading: boolean;
}

export const CreateVoucherModal: React.FC<CreateVoucherModalProps> = ({
  open,
  onClose,
  onSubmit,
  loading,
}) => {
  const [form] = Form.useForm();
  const [targetType, setTargetType] = useState<VoucherTargetType>("Public");
  const [discountType, setDiscountType] = useState<VoucherDiscountType>("Percentage");
  const [customerSearch, setCustomerSearch] = useState("");

  const { data: customerOptions = [], isLoading: isLoadingCustomers } = useCustomerOptions(customerSearch);

  const handleFinish = async (values: any) => {
    const payload: CreateVoucherPayload = {
      code: values.code?.trim().toUpperCase(),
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
      assignedUserIds: values.targetType === "AssignedOnly" ? values.assignedUserIds : undefined,
      assignedUsageLimit: values.targetType === "AssignedOnly" ? values.assignedUsageLimit || 1 : 1,
      note: values.targetType === "AssignedOnly" ? values.note : undefined,
    };

    await onSubmit(payload);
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
          <GiftOutlined className="text-blue-600 text-lg" />
          <span>Tạo Chương Trình Voucher Mới</span>
        </div>
      }
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText="Tạo voucher"
      cancelText="Hủy"
      width={720}
      centered
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        initialValues={{
          targetType: "Public",
          discountType: "Percentage",
          discountValue: 10,
          perUserLimit: 1,
          assignedUsageLimit: 1,
          isActive: true,
          dateRange: [dayjs(), dayjs().add(30, "day")],
        }}
        className="py-2"
      >
        <Form.Item
          name="code"
          label={<span className="text-xs font-semibold text-slate-700">Mã ưu đãi (Voucher Code)</span>}
          rules={[
            { required: true, message: "Vui lòng nhập mã ưu đãi!" },
            {
              pattern: /^[A-Za-z0-9_-]{3,50}$/,
              message: "Mã chỉ chứa 3-50 ký tự chữ, số, gạch nối hoặc gạch dưới!",
            },
          ]}
        >
          <Input
            placeholder="VD: APPLE2026, VIP1000K"
            className="w-full! rounded-xl! uppercase font-mono font-bold h-10!"
            onChange={(e) => {
              form.setFieldsValue({ code: e.target.value.toUpperCase() });
            }}
          />
        </Form.Item>

        <Form.Item
          name="description"
          label={<span className="text-xs font-semibold text-slate-700">Mô tả chi tiết</span>}
        >
          <Input.TextArea
            rows={2}
            placeholder="Mô tả quyền lợi và điều kiện áp dụng cho khách hàng..."
            className="w-full! rounded-xl!"
          />
        </Form.Item>

        <Row gutter={16}>
          <Col xs={24} sm={12}>
            <Form.Item
              name="targetType"
              label={<span className="text-xs font-semibold text-slate-700">Hình thức áp dụng (Target Type)</span>}
              rules={[{ required: true }]}
            >
              <Select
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
              rules={[{ required: true }]}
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
                placeholder="0 đ (Không ràng buộc)"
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
              label={<span className="text-xs font-semibold text-slate-700">Hạn mức toàn sàn (Tổng số lượt)</span>}
            >
              <InputNumber
                className="w-full! rounded-xl! h-10!"
                min={1}
                placeholder="Để trống nếu không giới hạn"
              />
            </Form.Item>
          </Col>
          {targetType !== "AssignedOnly" ? (
            <Col xs={24} sm={12}>
              <Form.Item
                name="perUserLimit"
                label={<span className="text-xs font-semibold text-slate-700">Lượt dùng tối đa / khách</span>}
                rules={[{ required: true, message: "Vui lòng nhập giới hạn trên mỗi khách!" }]}
              >
                <InputNumber
                  className="w-full! rounded-xl! h-10!"
                  min={1}
                />
              </Form.Item>
            </Col>
          ) : (
            <Col xs={24} sm={12}>
              <div className="pt-2 text-xs text-slate-400 italic">
                * Với voucher Đặc quyền (AssignedOnly), hạn mức được cấu hình riêng cho từng khách hàng bên dưới.
              </div>
            </Col>
          )}
        </Row>

        {targetType === "AssignedOnly" && (
          <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 mb-4">
            <div className="flex items-center gap-1.5 font-bold text-amber-800 text-xs mb-2">
              <CrownOutlined />
              <span>CẤP PHÁT ĐẶC QUYỀN CHO KHÁCH HÀNG (VIP ASSIGNMENT)</span>
            </div>

            <Row gutter={16}>
              <Col xs={24} sm={16}>
                <Form.Item
                  name="assignedUserIds"
                  label={<span className="text-xs font-semibold text-amber-900">Chọn khách hàng được cấp</span>}
                  rules={[{ required: true, message: "Vui lòng chọn ít nhất một khách hàng!" }]}
                >
                  <Select
                    mode="multiple"
                    placeholder="Tìm theo tên, email hoặc SĐT..."
                    className="w-full! rounded-xl!"
                    filterOption={false}
                    onSearch={(val) => setCustomerSearch(val)}
                    loading={isLoadingCustomers}
                    options={customerOptions.map((c: CustomerOption) => ({
                      label: `${c.fullName} (${c.email})`,
                      value: c.id,
                    }))}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={8}>
                <Form.Item
                  name="assignedUsageLimit"
                  label={<span className="text-xs font-semibold text-amber-900">Số lượt cấp / khách</span>}
                  rules={[{ required: true }]}
                >
                  <InputNumber
                    className="w-full! rounded-xl! h-10!"
                    min={1}
                  />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item
              name="note"
              label={<span className="text-xs font-semibold text-amber-900">Ghi chú cấp phát</span>}
              className="mb-0"
            >
              <Input
                placeholder="VD: Tri ân khách hàng thân thiết Apple VIP..."
                className="w-full! rounded-xl! h-10!"
              />
            </Form.Item>
          </div>
        )}

        <Divider className="my-2" />

        <Form.Item name="isActive" valuePropName="checked" className="mb-0">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-slate-800 text-xs">Kích hoạt voucher ngay lập tức</div>
              <div className="text-[11px] text-slate-400">Cho phép khách hàng áp dụng mã ngay khi tạo thành công</div>
            </div>
            <Switch defaultChecked />
          </div>
        </Form.Item>
      </Form>
    </Modal>
  );
};
