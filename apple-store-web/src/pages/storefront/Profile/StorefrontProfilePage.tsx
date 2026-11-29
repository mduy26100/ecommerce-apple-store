import { useState, useEffect, useRef } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Row,
  Col,
  Avatar,
  Tag,
  Divider,
  Tabs,
  Empty,
  Spin,
  message,
} from "antd";
import type { UploadFile } from "antd";
import {
  UserOutlined,
  MailOutlined,
  PhoneOutlined,
  KeyOutlined,
  LockOutlined,
  ShoppingOutlined,
  LogoutOutlined,
  GiftOutlined,
  CopyOutlined,
  CameraOutlined,
} from "@ant-design/icons";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuthStore, useLogout, AUTH_STATUS } from "@features/auth";
import { api } from "@core/api/axios.config";
import { ImageCropperModal } from "@shared/components/image-cropper";
import { orderApi, type UserVoucher } from "@features/storefront/orders";

export const StorefrontProfilePage = () => {
  const { user, setAuth, accessToken, status } = useAuthStore();
  const { mutate: logout } = useLogout("/");
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("vouchers");
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [passwordForm] = Form.useForm();

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [cropperOpen, setCropperOpen] = useState(false);
  const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [vouchers, setVouchers] = useState<UserVoucher[]>([]);
  const [loadingVouchers, setLoadingVouchers] = useState(false);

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

  const fetchVouchers = async () => {
    try {
      setLoadingVouchers(true);
      const res = await orderApi.getMyWallet();
      setVouchers(res || []);
    } catch {
      message.error("Không thể tải danh sách mã giảm giá ưu đãi.");
    } finally {
      setLoadingVouchers(false);
    }
  };

  useEffect(() => {
    const fetchLatestProfile = async () => {
      try {
        const profile = await api.get<any>("/api/auth/me");
        if (profile && accessToken && user) {
          setAuth(accessToken, {
            ...user,
            fullName: profile.fullName || user.fullName,
            phoneNumber: profile.phoneNumber || user.phoneNumber,
            avatarUrl: profile.avatarUrl || user.avatarUrl,
            email: profile.email || user.email,
          });
        }
      } catch {
      }
    };

    if (user) {
      fetchLatestProfile();
      fetchVouchers();
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setCropImageSrc(reader.result as string);
      setCropperOpen(true);
    };
    reader.readAsDataURL(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleCropComplete = async (fileObj: UploadFile) => {
    const file = fileObj.originFileObj as File;
    setCropperOpen(false);
    setCropImageSrc(null);

    try {
      setUploadingAvatar(true);
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post<{ avatarUrl: string }>("/api/auth/avatar", formData);

      if (accessToken && user) {
        setAuth(accessToken, {
          ...user,
          avatarUrl: response.avatarUrl,
        });
      }

      message.success("Cập nhật ảnh đại diện thành công!");
    } catch (error: any) {
      const errorMsg = error?.response?.data?.error?.message || error?.message || "Cập nhật ảnh đại diện thất bại!";
      message.error(errorMsg);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleUpdateProfile = async (values: { firstName?: string; lastName?: string; phoneNumber?: string }) => {
    try {
      setUpdatingProfile(true);
      await api.put("/api/auth/profile", {
        firstName: values.firstName,
        lastName: values.lastName,
        phoneNumber: values.phoneNumber,
        fullName: `${values.lastName || ""} ${values.firstName || ""}`.trim(),
      });

      if (accessToken && user) {
        setAuth(accessToken, {
          ...user,
          firstName: values.firstName,
          lastName: values.lastName,
          fullName: `${values.lastName || ""} ${values.firstName || ""}`.trim(),
          phoneNumber: values.phoneNumber,
        });
      }

      message.success("Cập nhật thông tin cá nhân thành công!");
    } catch (error: any) {
      const errorMsg = error?.response?.data?.error?.message || error?.message || "Cập nhật thông tin thất bại!";
      message.error(errorMsg);
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (values: { currentPassword: string; newPassword: string; confirmPassword: string }) => {
    try {
      setChangingPassword(true);
      await api.post("/api/auth/change-password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
        confirmPassword: values.confirmPassword,
      });

      message.success("Đổi mật khẩu thành công!");
      passwordForm.resetFields();
    } catch (error: any) {
      const errorMsg = error?.response?.data?.error?.message || error?.message || "Đổi mật khẩu thất bại. Vui lòng thử lại!";
      message.error(errorMsg);
    } finally {
      setChangingPassword(false);
    }
  };

  if (status === AUTH_STATUS.CHECKING_AUTH) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
          <span className="text-xs text-slate-500">Đang tải thông tin...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const tabItems = [
    {
      key: "vouchers",
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
          <GiftOutlined className="text-blue-600" />
          <span className="hidden sm:inline">Mã Giảm Giá Của Tôi</span>
          <span className="sm:hidden">Mã giảm giá</span>
          <span>({vouchers.length})</span>
        </span>
      ),
      children: (
        <Card
          className="border-slate-100 shadow-xs rounded-2xl lg:h-135! flex flex-col overflow-hidden [&>.ant-card-body]:flex-1 [&>.ant-card-body]:overflow-y-auto [&>.ant-card-body]:custom-scrollbar [&>.ant-card-body]:p-5"
          title={
            <div>
              <span className="text-sm font-bold text-slate-800 hidden sm:inline">
                Kho Voucher &amp; Đặc Quyền Mua Sắm
              </span>
              <span className="text-sm font-bold text-slate-800 sm:hidden">Kho Voucher</span>
              <p className="text-xxs text-slate-400 font-normal mt-0.5 hidden sm:block">
                Bao gồm các mã ưu đãi toàn sàn, quyền lợi thành viên và mã voucher được cấp riêng cho bạn.
              </p>
            </div>
          }
        >
          {loadingVouchers ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3">
              <Spin />
              <span className="text-xs text-slate-400">Đang kiểm tra kho mã giảm giá...</span>
            </div>
          ) : vouchers.length === 0 ? (
            <Empty description="Hiện tại chưa có mã giảm giá nào khả dụng cho bạn." className="py-12" />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vouchers.map((v) => {
                const isAssigned = v.targetType === "AssignedOnly";
                const isRegistered = v.targetType === "RegisteredOnly";
                const now = new Date().getTime();
                const expiry = v.expiresAt ? new Date(v.expiresAt).getTime() : null;
                const isExpired = expiry ? now > expiry : false;
                const isExpiringSoon = expiry && !isExpired && (expiry - now) < 3 * 24 * 60 * 60 * 1000;

                return (
                  <div
                    key={v.id || v.code}
                    className={`relative border rounded-2xl p-4 transition-all flex flex-col justify-between ${
                      isAssigned
                        ? "bg-linear-to-br from-amber-50/70 via-orange-50/30 to-amber-50/50 border-amber-200 shadow-2xs"
                        : "bg-white border-slate-100 hover:border-blue-200 hover:shadow-xs"
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-blue-600 bg-blue-50 border border-blue-200 px-2.5 py-1 rounded-lg text-xs tracking-wider inline-flex items-center gap-1">
                            <GiftOutlined className="text-blue-500" />
                            {v.code}
                          </span>
                          <Button
                            type="text"
                            size="small"
                            icon={<CopyOutlined />}
                            onClick={() => {
                              navigator.clipboard.writeText(v.code);
                              message.success(`Đã sao chép mã ${v.code}!`);
                            }}
                            className="text-slate-400 hover:text-blue-600"
                            title="Sao chép mã"
                          />
                        </div>

                        <div>
                          {isAssigned ? (
                            <Tag color="gold" className="rounded-full text-xxs font-bold px-2 py-0.5 border-none">
                              Đặc quyền VIP
                            </Tag>
                          ) : isRegistered ? (
                            <Tag color="cyan" className="rounded-full text-xxs font-bold px-2 py-0.5 border-none">
                              Thành viên
                            </Tag>
                          ) : (
                            <Tag color="blue" className="rounded-full text-xxs font-bold px-2 py-0.5 border-none">
                              Toàn sàn
                            </Tag>
                          )}
                        </div>
                      </div>

                      {v.description && (
                        <p className="text-xs text-slate-500 line-clamp-2 mt-1 mb-2">
                          {v.description}
                        </p>
                      )}

                      <div className="flex items-baseline gap-1.5 my-2">
                        <span className="text-xl font-black text-slate-900 tracking-tight">
                          {v.discountType === "Percentage"
                            ? `Giảm ${v.discountValue}%`
                            : `Giảm ${formatCurrency(v.discountValue)}`}
                        </span>
                        {v.discountType === "Percentage" && v.maxDiscountAmount && (
                          <span className="text-xxs text-slate-400">
                            (Tối đa {formatCurrency(v.maxDiscountAmount)})
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100/80">
                        <div className="flex justify-between items-center">
                          <span>Đơn tối thiểu:</span>
                          <span className="font-semibold text-slate-700">
                            {v.minOrderAmount ? formatCurrency(v.minOrderAmount) : "Không giới hạn"}
                          </span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span>Lượt dùng còn lại:</span>
                          <span className="font-bold text-emerald-600">
                            Còn {v.remainingUses} lượt
                          </span>
                        </div>

                        <div className="flex justify-between items-center pt-0.5">
                          <span>Thời hạn:</span>
                          <div className="flex items-center gap-1">
                            {isExpiringSoon && (
                              <Tag color="warning" className="rounded-full text-[10px] px-1.5 py-0 border-none">
                                Sắp hết hạn
                              </Tag>
                            )}
                            <span className="font-medium text-slate-600 text-xxs">
                              {v.expiresAt ? formatDate(v.expiresAt) : "Vô thời hạn"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex justify-end">
                      <Button
                        type="primary"
                        size="small"
                        onClick={() => navigate("/cart")}
                        className="bg-blue-600 hover:bg-blue-700 rounded-lg text-xs font-semibold h-8 px-4 border-none shadow-xs"
                      >
                        Sử dụng ngay
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      ),
    },
    {
      key: "profile",
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
          <UserOutlined className="text-blue-600" />
          <span className="hidden sm:inline">Thông Tin Cá Nhân</span>
          <span className="sm:hidden">Thông tin</span>
        </span>
      ),
      children: (
        <Card
          className="border-slate-100 shadow-xs rounded-2xl lg:h-135! flex flex-col overflow-hidden [&>.ant-card-body]:flex-1 [&>.ant-card-body]:overflow-y-auto [&>.ant-card-body]:custom-scrollbar [&>.ant-card-body]:p-6"
          title={<span className="text-sm font-bold text-slate-800">Thông Tin Cá Nhân &amp; Nhận Hàng</span>}
        >
          <Form
            layout="vertical"
            initialValues={{
              lastName: user.lastName || "",
              firstName: user.firstName || "",
              email: user.email || "",
              phoneNumber: user.phoneNumber || "",
            }}
            onFinish={handleUpdateProfile}
          >
            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span className="text-xs font-semibold text-slate-600">Họ và tên đệm</span>}
                  name="lastName"
                  rules={[{ required: true, message: "Vui lòng nhập họ và tên đệm!" }]}
                >
                  <Input className="rounded-xl py-2 text-xs" placeholder="Nguyễn Văn" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span className="text-xs font-semibold text-slate-600">Tên</span>}
                  name="firstName"
                  rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
                >
                  <Input className="rounded-xl py-2 text-xs" placeholder="An" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item label={<span className="text-xs font-semibold text-slate-600">Địa chỉ Email</span>} name="email">
                  <Input prefix={<MailOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2 text-xs bg-slate-50 cursor-not-allowed" disabled />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span className="text-xs font-semibold text-slate-600">Số điện thoại liên hệ</span>}
                  name="phoneNumber"
                >
                  <Input prefix={<PhoneOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2 text-xs" placeholder="0912 345 678" />
                </Form.Item>
              </Col>
            </Row>

            <Button
              type="primary"
              htmlType="submit"
              loading={updatingProfile}
              className="bg-blue-600 hover:bg-blue-700 font-semibold text-xs rounded-xl h-10 px-6 mt-1 border-none shadow-xs"
            >
              Lưu thay đổi thông tin
            </Button>
          </Form>
        </Card>
      ),
    },
    {
      key: "password",
      label: (
        <span className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
          <KeyOutlined className="text-blue-600" />
          <span className="hidden sm:inline">Đổi Mật Khẩu</span>
          <span className="sm:hidden">Mật khẩu</span>
        </span>
      ),
      children: (
        <Card
          className="border-slate-100 shadow-xs rounded-2xl lg:h-135! flex flex-col overflow-hidden [&>.ant-card-body]:flex-1 [&>.ant-card-body]:overflow-y-auto [&>.ant-card-body]:custom-scrollbar [&>.ant-card-body]:p-6"
          title={<span className="text-sm font-bold text-slate-800">Đổi Mật Khẩu Bảo Mật</span>}
        >
          <Form form={passwordForm} layout="vertical" onFinish={handleChangePassword}>
            <Form.Item
              label={<span className="text-xs font-semibold text-slate-600">Mật khẩu hiện tại</span>}
              name="currentPassword"
              rules={[{ required: true, message: "Vui lòng nhập mật khẩu hiện tại!" }]}
            >
              <Input.Password prefix={<KeyOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2 text-xs" placeholder="••••••••" />
            </Form.Item>

            <Row gutter={16}>
              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span className="text-xs font-semibold text-slate-600">Mật khẩu mới</span>}
                  name="newPassword"
                  rules={[
                    { required: true, message: "Vui lòng nhập mật khẩu mới!" },
                    { min: 6, message: "Mật khẩu tối thiểu 6 ký tự!" },
                  ]}
                >
                  <Input.Password prefix={<LockOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2 text-xs" placeholder="••••••••" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item
                  label={<span className="text-xs font-semibold text-slate-600">Xác nhận mật khẩu mới</span>}
                  name="confirmPassword"
                  dependencies={["newPassword"]}
                  rules={[
                    { required: true, message: "Vui lòng xác nhận lại mật khẩu!" },
                    ({ getFieldValue }) => ({
                      validator(_, value) {
                        if (!value || getFieldValue("newPassword") === value) {
                          return Promise.resolve();
                        }
                        return Promise.reject(new Error("Mật khẩu nhập lại không khớp!"));
                      },
                    }),
                  ]}
                >
                  <Input.Password prefix={<LockOutlined className="text-slate-400 mr-1" />} className="rounded-xl py-2 text-xs" placeholder="••••••••" />
                </Form.Item>
              </Col>
            </Row>

            <Button
              type="primary"
              htmlType="submit"
              loading={changingPassword}
              className="bg-blue-600 hover:bg-blue-700 font-semibold text-xs rounded-xl h-10 px-6 mt-1 border-none shadow-xs"
            >
              Xác nhận đổi mật khẩu
            </Button>
          </Form>
        </Card>
      ),
    },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 select-none">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span className="text-xxs font-bold text-blue-600 uppercase tracking-widest">TÀI KHOẢN CỦA TÔI</span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">Hồ Sơ Khách Hàng</h1>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/" className="text-xs font-semibold text-slate-500 hover:text-blue-600">
            &larr; Tiếp tục mua sắm
          </Link>
        </div>
      </div>

      <Row gutter={[24, 24]} align="top" className="items-start">
        <Col xs={24} lg={8} className="self-start">
          <div className="hidden lg:flex items-center gap-2 h-11 mb-4 px-1">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
              <UserOutlined className="text-blue-600" />
              Thông Tin Khách Hàng
            </span>
          </div>
          <Card
            className="border-slate-100 shadow-xs rounded-2xl text-center lg:h-135! h-auto overflow-hidden [&>.ant-card-body]:h-full [&>.ant-card-body]:p-6 [&>.ant-card-body]:flex [&>.ant-card-body]:flex-col [&>.ant-card-body]:justify-between"
          >
            <div className="h-full flex flex-col justify-between py-1">
              <div>
                <div className="relative inline-block mb-3 mx-auto group">
                  <Avatar
                    size={84}
                    src={user?.avatarUrl || undefined}
                    onError={() => false}
                    icon={<UserOutlined className="text-3xl text-slate-400" />}
                    className="bg-blue-600 text-white font-bold text-3xl border-4 border-blue-50 shadow-sm flex items-center justify-center overflow-hidden cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {!user?.avatarUrl && (user.fullName ? user.fullName.charAt(0).toUpperCase() : (user.userName ? user.userName.charAt(0).toUpperCase() : "U"))}
                  </Avatar>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="absolute bottom-0 right-0 w-7 h-7 bg-white border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-500 rounded-full z-10 shadow-sm flex items-center justify-center cursor-pointer transition-colors"
                    title="Thay đổi ảnh đại diện"
                  >
                    <CameraOutlined className="text-xs" />
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="absolute inset-0 rounded-full bg-black/45 text-white flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                    title="Thay đổi ảnh đại diện"
                  >
                    <CameraOutlined className="text-xl mb-0.5" />
                    <span className="text-[10px] font-medium">Đổi ảnh</span>
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileChange}
                />

                <h3 className="text-lg font-bold text-slate-800 tracking-tight">
                  {user.fullName || user.userName || "Khách Hàng Apple"}
                </h3>
                <p className="text-xs text-slate-500 font-medium mt-0.5">{user.email}</p>

                <div className="mt-2.5 flex justify-center flex-wrap gap-1.5">
                  <Tag color="cyan" className="rounded-full text-xxs px-2.5 py-0.5 font-medium border-none">
                    Thành viên
                  </Tag>
                  <Tag color="purple" className="rounded-full text-xxs px-2.5 py-0.5 font-bold border-none">
                    <GiftOutlined className="mr-1" />
                    {vouchers.length} mã ưu đãi
                  </Tag>
                  <Tag color="green" className="rounded-full text-xxs px-2.5 py-0.5 font-medium border-none">
                    Đang hoạt động
                  </Tag>
                </div>
              </div>

              <Divider className="my-3 border-slate-100" />

              <div className="space-y-2.5 text-xs text-left px-1">
                <div className="flex justify-between items-center py-0.5 border-b border-slate-50">
                  <span className="text-slate-400 font-medium">Tên đăng nhập:</span>
                  <span className="font-semibold text-slate-700">@{user.userName || user.email?.split("@")[0]}</span>
                </div>
                <div className="flex justify-between items-center py-0.5 border-b border-slate-50">
                  <span className="text-slate-400 font-medium">Số điện thoại:</span>
                  <span className="font-semibold text-slate-700">{user.phoneNumber || "Chưa cập nhật"}</span>
                </div>
                <div className="flex justify-between items-center py-0.5 border-b border-slate-50">
                  <span className="text-slate-400 font-medium">Kho voucher:</span>
                  <span className="font-bold text-blue-600">{vouchers.length} mã khả dụng</span>
                </div>
                <div className="flex justify-between items-center py-0.5">
                  <span className="text-slate-400 font-medium">Quyền hạn:</span>
                  <span className="font-semibold text-slate-700">Khách hàng thành viên</span>
                </div>
              </div>

              <Divider className="my-3 border-slate-100" />

              <div className="flex flex-col gap-2 pt-0.5">
                <Button
                  icon={<ShoppingOutlined />}
                  onClick={() => navigate("/orders")}
                  className="w-full h-9 rounded-xl text-xs font-semibold border-slate-200 hover:border-blue-500 hover:text-blue-600 transition-colors"
                >
                  Lịch sử đơn hàng
                </Button>
                <Button
                  danger
                  icon={<LogoutOutlined />}
                  onClick={() => logout()}
                  className="w-full h-9 rounded-xl text-xs font-semibold border-rose-200 bg-rose-50/40 hover:bg-rose-50 text-rose-600 transition-colors"
                >
                  Đăng xuất tài khoản
                </Button>
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={16}>
          <Tabs
            activeKey={activeTab}
            onChange={(key) => setActiveTab(key)}
            items={tabItems}
            className="custom-tabs"
          />
        </Col>
      </Row>

      <ImageCropperModal
        isOpen={cropperOpen}
        imageSrc={cropImageSrc}
        aspect={1}
        cropShape="round"
        title="Cắt ảnh đại diện (Tỉ lệ 1:1)"
        onCancel={() => {
          setCropperOpen(false);
          setCropImageSrc(null);
        }}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
};

export default StorefrontProfilePage;
